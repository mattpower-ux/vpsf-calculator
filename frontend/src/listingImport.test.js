import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('an address recovered from a blocked listing is offered as a one-click continuation', () => {
  const source = readFileSync(new URL('./ListingImport.jsx', import.meta.url), 'utf8');
  assert.match(source, /result\.suggestedAddress/);
  assert.match(source, /setAddress\(result\.suggestedAddress\)/);
  assert.match(source, /Continue with this address/);
});

test('listing imports allow the provider-recommended fallback window', () => {
  const source = readFileSync(new URL('./api/client.js', import.meta.url), 'utf8');
  const importBlock = source.slice(source.indexOf('export async function importListing'), source.indexOf('export async function', source.indexOf('export async function importListing') + 1));
  assert.match(importBlock, /AbortSignal\.timeout\(60000\)/);
});
