"""Public listing previews only; no JavaScript execution, login or challenge bypass.

JSON-LD fields follow https://schema.org/SingleFamilyResidence and
https://schema.org/floorSize. Missing values stay absent, never scoring defaults.
"""
import asyncio
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import http.client
import httpx
import json
import re
import socket
from threading import BoundedSemaphore, Timer, Event
import time
from typing import Literal
from urllib.parse import unquote, urljoin, urlsplit

from bs4 import BeautifulSoup
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from app.config import get_settings
from app.ocr.document_urls import public_destination, PinnedHTTPSConnection

router = APIRouter(tags=['listing-import'])
MAX_BYTES = 2 * 1024 * 1024
DEADLINE = 20
DOMAINS = {'zillow': 'zillow.com', 'realtor': 'realtor.com', 'redfin': 'redfin.com'}
HOME_TYPES = {'SingleFamilyResidence', 'House', 'Apartment', 'Residence', 'Accommodation'}
FALLBACK = 'This public listing could not be read. Enter the address manually or upload listing documents. Login and CAPTCHA pages are not supported.'
CRAWL4AI_ZILLOW_URL = 'https://api.crawl4ai.com/tools/zillow-property'
CRAWL4AI_SCRAPE_URL = 'https://api.crawl4ai.com/tools/scrape'
_pool = ThreadPoolExecutor(max_workers=4, thread_name_prefix='listing-import')
_slots = BoundedSemaphore(4)


class ListingRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    source: Literal['zillow', 'realtor', 'redfin', 'mls']
    url: str = Field(default='', max_length=4096)
    listingId: str = Field(default='', max_length=120)
    market: str = Field(default='', max_length=160)


def unavailable():
    return HTTPException(422, FALLBACK)


def validate_source_url(source, url):
    try:
        parsed = urlsplit(url)
        host = (parsed.hostname or '').encode('idna').decode('ascii').lower()
        if (len(url) > 4096 or parsed.scheme != 'https' or not host or parsed.username
                or parsed.password or parsed.port not in (None, 443)
                or any(ord(char) < 32 or ord(char) == 127 for char in url)):
            raise ValueError()
        domain = DOMAINS.get(source)
        if domain and host != domain and not host.endswith('.' + domain):
            raise ValueError()
        if source not in {*DOMAINS, 'mls'}:
            raise ValueError()
    except (ValueError, UnicodeError):
        raise unavailable()


def close_socket(sock):
    # shutdown interrupts buffered response reads even when HTTPConnection has
    # transferred ownership of a Connection: close socket to HTTPResponse.
    try:
        sock.shutdown(socket.SHUT_RDWR)
    except OSError:
        pass


def download_listing(source, url):
    deadline = time.monotonic() + DEADLINE
    expired = Event()
    def expire(sock):
        expired.set()
        close_socket(sock)
    try:
        for _ in range(4):
            validate_source_url(source, url)
            host, ip, path = public_destination(url)  # DNS checked and pinned anew per redirect.
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise unavailable()
            connection = PinnedHTTPSConnection(host, ip, min(8, remaining))
            timer = None
            try:
                connection.connect()
                sock = connection.sock
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise unavailable()
                timer = Timer(remaining, expire, args=(sock,))
                timer.daemon = True
                timer.start()
                connection.request('GET', path, headers={'Accept': 'text/html', 'Accept-Encoding': 'identity', 'User-Agent': 'VPSF-Listing-Reader/1.0'})
                response = connection.getresponse()
                if expired.is_set():
                    raise unavailable()
                if response.status in (301, 302, 303, 307, 308):
                    location = response.getheader('Location')
                    if not location:
                        raise unavailable()
                    url = urljoin(url, location)
                    continue
                if response.status != 200:
                    raise unavailable()
                mime = response.getheader('Content-Type', '').split(';')[0].strip().lower()
                if mime not in {'text/html', 'application/xhtml+xml'}:
                    raise unavailable()
                if response.getheader('Content-Encoding', 'identity').lower() not in {'', 'identity'}:
                    raise unavailable()
                length = response.getheader('Content-Length')
                if length is not None and (int(length) < 0 or int(length) > MAX_BYTES):
                    raise unavailable()
                data = bytearray()
                while True:
                    remaining = deadline - time.monotonic()
                    if expired.is_set() or remaining <= 0:
                        raise unavailable()
                    sock.settimeout(min(8, remaining))
                    chunk = response.read1(min(65536, MAX_BYTES + 1 - len(data)))
                    if not chunk:
                        break
                    data.extend(chunk)
                    if len(data) > MAX_BYTES:
                        raise unavailable()
                if expired.is_set() or time.monotonic() >= deadline:
                    raise unavailable()
                html = data.decode('utf-8', errors='replace')
                visible = BeautifulSoup(html, 'html.parser').get_text(' ', strip=True).lower()
                if visible == 'captcha' or any(marker in visible for marker in ('verify you are human', 'verify that you are human', 'access to this page has been denied', 'sign in to view this listing', 'log in to view this listing')):
                    raise unavailable()
                return html
            finally:
                if timer:
                    timer.cancel()
                connection.close()
        raise unavailable()
    except (OSError, http.client.HTTPException, ValueError, UnicodeError, HTTPException):
        raise unavailable() from None


def text_value(value, maximum=300):
    if isinstance(value, str) and 0 < len(value.strip()) <= maximum and not any(ord(c) < 32 for c in value):
        return value.strip()
    return None


def number(value, minimum, maximum, integer=False):
    if isinstance(value, dict):
        value = value.get('value')
    if isinstance(value, bool) or not isinstance(value, (str, int, float)):
        return None
    raw = str(value).strip()
    if not re.fullmatch(r'(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?', raw):
        return None
    numeric = float(raw.replace(',', ''))
    if not minimum <= numeric <= maximum or (integer and not numeric.is_integer()):
        return None
    return str(int(numeric)) if numeric.is_integer() else str(numeric)


def home_facts(node):
    address = node.get('address')
    facts = {}
    if isinstance(address, dict):
        for source, target in [('streetAddress', 'address'), ('addressLocality', 'city'), ('addressRegion', 'state'), ('postalCode', 'zip')]:
            value = text_value(address.get(source))
            if value:
                facts[target] = value
    elif text_value(address):
        facts['address'] = address.strip()
    if 'address' not in facts:
        return {}
    for source, target, minimum, maximum, integer in [
        ('yearBuilt', 'yearBuilt', 1600, datetime.now(timezone.utc).year + 5, True),
        ('numberOfBedrooms', 'bedrooms', 0, 100, True),
        ('numberOfBathroomsTotal', 'bathrooms', 0, 100, False),
    ]:
        value = number(node.get(source), minimum, maximum, integer)
        if value is not None:
            facts[target] = value
    area = node.get('floorSize')
    if isinstance(area, dict):
        unit = str(area.get('unitCode') or area.get('unitText') or '').lower().strip()
        if unit in {'ftk', 'sqft', 'sq ft', 'square feet', 'square foot', 'ft²'}:
            value = number(area.get('value'), 100, 1000000)
            if value:
                facts['squareFeet'] = value
    return facts


def parse_listing(html):
    if len(html.encode('utf-8')) > MAX_BYTES:
        raise unavailable()
    soup = BeautifulSoup(html, 'html.parser')
    candidates = []
    for script in soup.find_all('script', attrs={'type': 'application/ld+json'}, limit=64):
        try:
            root = json.loads(script.string or '')
        except (ValueError, RecursionError):
            continue
        stack, visited = [(root, 0)], 0
        while stack and visited < 5000:
            node, depth = stack.pop()
            visited += 1
            if depth > 30:
                continue
            if isinstance(node, dict):
                types = node.get('@type', [])
                types = [types] if isinstance(types, str) else types
                if isinstance(types, list) and any(isinstance(kind, str) and kind.rsplit('/', 1)[-1] in HOME_TYPES for kind in types):
                    facts = home_facts(node)
                    if facts:
                        candidates.append(facts)
                stack.extend((child, depth + 1) for child in node.values() if isinstance(child, (dict, list)))
            elif isinstance(node, list):
                stack.extend((child, depth + 1) for child in node)
    identities = {tuple(item.get(key, '').casefold() for key in ('address', 'city', 'state', 'zip')) for item in candidates}
    if len(identities) != 1:
        raise unavailable()  # Never choose an arbitrary result or nearby/recommended home.
    merged = {}
    for field in ('address', 'city', 'state', 'zip', 'squareFeet', 'yearBuilt', 'bedrooms', 'bathrooms'):
        values = {item[field] for item in candidates if field in item}
        if len(values) == 1:
            merged[field] = values.pop()
    return merged


def parse_zillow_tool(payload):
    if not isinstance(payload, dict):
        return {}
    rows = payload.get('rows')
    if not isinstance(rows, list) and isinstance(payload.get('data'), dict):
        rows = payload['data'].get('rows')
    if not isinstance(rows, list) or not rows or not isinstance(rows[0], dict):
        return {}
    row = rows[0]
    address = row.get('address') if isinstance(row.get('address'), dict) else row
    facts = {}
    for source, target in [('streetAddress', 'address'), ('city', 'city'), ('state', 'state'), ('zipcode', 'zip')]:
        value = text_value(address.get(source))
        if value:
            facts[target] = value
    if 'address' not in facts:
        return {}
    for source, target, minimum, maximum, integer in [
        ('livingArea', 'squareFeet', 100, 1000000, False),
        ('yearBuilt', 'yearBuilt', 1600, datetime.now(timezone.utc).year + 5, True),
        ('bedrooms', 'bedrooms', 0, 100, True),
        ('bathrooms', 'bathrooms', 0, 100, False),
    ]:
        value = number(row.get(source), minimum, maximum, integer)
        if value is not None:
            facts[target] = value
    return facts


def address_from_zillow_url(url):
    try:
        parsed = urlsplit(url)
        parts = [unquote(part) for part in parsed.path.split('/') if part]
        index = parts.index('homedetails')
        tokens = [token for token in parts[index + 1].split('-') if token]
    except (ValueError, IndexError):
        return ''
    if len(tokens) < 5 or not re.fullmatch(r'[A-Za-z]{2}', tokens[-2]) or not re.fullmatch(r'\d{5}(?:\d{4})?', tokens[-1]):
        return ''
    suffixes = {'st', 'street', 'rd', 'road', 'ave', 'avenue', 'dr', 'drive', 'ln', 'lane', 'ct', 'court', 'blvd', 'boulevard', 'way', 'pl', 'place', 'trl', 'trail', 'pkwy', 'parkway', 'cir', 'circle', 'hwy', 'highway'}
    street_end = next((position for position, token in enumerate(tokens[:-2]) if token.casefold() in suffixes), None)
    if street_end is None or street_end + 1 >= len(tokens) - 2:
        return ''
    street = ' '.join(tokens[:street_end + 1])
    city = ' '.join(tokens[street_end + 1:-2])
    return f'{street}, {city}, {tokens[-2].upper()} {tokens[-1]}' if street and city else ''


def address_from_listing_url(source, url):
    if source == 'zillow':
        return address_from_zillow_url(url)
    try:
        parts = [unquote(part) for part in urlsplit(url).path.split('/') if part]
        if source == 'redfin':
            state, city, slug = parts[0], parts[1], parts[2]
            tokens = [token for token in slug.split('-') if token]
            if not re.fullmatch(r'[A-Za-z]{2}', state) or not re.fullmatch(r'\d{5}', tokens[-1]):
                return ''
            return f"{' '.join(tokens[:-1])}, {city.replace('-', ' ')}, {state.upper()} {tokens[-1]}"
        if source == 'realtor':
            index = parts.index('realestateandhomes-detail')
            tokens = parts[index + 1].split('_')
            if len(tokens) < 4 or not re.fullmatch(r'[A-Za-z]{2}', tokens[-3]) or not re.fullmatch(r'\d{5}', tokens[-2]):
                return ''
            return f"{tokens[0].replace('-', ' ')}, {tokens[-4].replace('-', ' ')}, {tokens[-3].upper()} {tokens[-2]}"
    except (ValueError, IndexError):
        return ''
    return ''


async def crawl4ai_zillow_facts(url):
    key = str(getattr(get_settings(), 'crawl4ai_api_key', '') or '').strip()
    if not key:
        return {}
    headers = {'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key}
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(10, connect=4), follow_redirects=False, trust_env=False) as client:
            response = await client.post(CRAWL4AI_ZILLOW_URL, headers=headers, json={'home': url})
            response.raise_for_status()
            if len(response.content) > 512 * 1024:
                return {}
            return parse_zillow_tool(response.json())
    except (httpx.HTTPError, ValueError, json.JSONDecodeError):
        return {}


def crawl4ai_html(payload):
    if not isinstance(payload, dict):
        return ''
    value = payload.get('data') if isinstance(payload.get('data'), dict) else payload
    html = value.get('html') if isinstance(value, dict) else None
    return html if isinstance(html, str) and len(html.encode('utf-8')) <= MAX_BYTES else ''


async def crawl4ai_listing_facts(url):
    key = str(getattr(get_settings(), 'crawl4ai_api_key', '') or '').strip()
    if not key:
        return {}
    headers = {'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key}
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(30, connect=5), follow_redirects=False, trust_env=False) as client:
            response = await client.post(CRAWL4AI_SCRAPE_URL, headers=headers, json={
                'url': url, 'format': 'html', 'parse': ['metadata'], 'timeout': 30,
            })
            response.raise_for_status()
            if len(response.content) > MAX_BYTES:
                return {}
            html = crawl4ai_html(response.json())
            return parse_listing(html) if html else {}
    except (httpx.HTTPError, ValueError, json.JSONDecodeError, HTTPException):
        return {}


def listing_fallback_payload(facts, source, url):
    suggested = address_from_listing_url(source, url)
    if facts:
        found = ', '.join(filter(None, [facts.get('address'), facts.get('city'), facts.get('state'), facts.get('zip')]))
        if suggested and re.sub(r'[^a-z0-9]', '', found.casefold()) != re.sub(r'[^a-z0-9]', '', suggested.casefold()):
            facts = {}
    return {
        'facts': facts,
        'sourceNote': 'Extracted from a public listing data service. Review every field; no score has changed.',
        **({'suggestedAddress': suggested} if not facts and suggested else {}),
    }


def zillow_fallback_payload(facts, url):
    return listing_fallback_payload(facts, 'zillow', url)


@router.post('/api/listing-import')
async def listing_import(payload: ListingRequest):
    url = payload.url.strip()
    if not url:
        if payload.source == 'mls':
            raise HTTPException(422, 'MLS ID lookup is unavailable: no MLS provider is connected for this market. Paste a public listing HTTPS URL, enter the address manually, or upload documents.')
        raise HTTPException(422, 'Paste a public HTTPS listing URL, or enter the address manually.')
    validate_source_url(payload.source, url)
    if not _slots.acquire(blocking=False):
        raise HTTPException(422, 'Listing import is busy. Try again shortly, enter the address manually, or upload documents.')
    try:
        future = _pool.submit(download_listing, payload.source, url)
    except BaseException:
        _slots.release()
        raise
    # Keep the slot until the worker actually ends, even after timeout/disconnect.
    future.add_done_callback(lambda _: _slots.release())
    try:
        try:
            html = await asyncio.wait_for(asyncio.wrap_future(future), timeout=DEADLINE + 1)
            facts = parse_listing(html)
            note = 'Extracted from public listing JSON-LD. Review every field; bathroom totals follow the listing data. No score has changed.'
        except (TimeoutError, HTTPException):
            if payload.source not in DOMAINS:
                raise unavailable() from None
            facts = await (crawl4ai_zillow_facts(url) if payload.source == 'zillow' else crawl4ai_listing_facts(url))
            return JSONResponse(listing_fallback_payload(facts, payload.source, url), headers={'Cache-Control': 'no-store'})
        return JSONResponse({'facts': facts, 'sourceNote': note}, headers={'Cache-Control': 'no-store'})
    except TimeoutError:
        raise unavailable() from None
