import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeAddressForSearch, resolveAddressSearch } from "./addressSearch.js";

test("address search distinguishes a verified match from a manually accepted address", async () => {
  const verified = await resolveAddressSearch(" 7 55th St., Yankeetown, FL ", async () => ({
    address: "7 55th Street",
    city: "Yankeetown",
    state: "FL",
    zip: "34498",
  }));
  assert.deepEqual(verified, {
    address: "7 55th Street, Yankeetown, FL 34498",
    confirmed: true,
  });

  const manual = await resolveAddressSearch(" 7 55th St., Yankeetown, FL ", async () => {
    throw new Error("geocoder unavailable");
  });
  assert.deepEqual(manual, {
    address: "7 55th St., Yankeetown, FL",
    confirmed: false,
  });
});

test("photo search uses the geocoder's complete normalized address", async () => {
  const calls = [];
  const result = await normalizeAddressForSearch("22 dow Street, portland, main", async address => {
    calls.push(address);
    return {
      normalizedAddress: "22 Dow Street, Portland, Maine 04102, United States",
      address: "22 Dow Street",
      city: "Portland",
      state: "ME",
      zip: "04102",
    };
  });

  assert.deepEqual(calls, ["22 dow Street, portland, main"]);
  assert.equal(result, "22 Dow Street, Portland, ME 04102");
});

test("the address field provides an immediate Search action with Enter-key form submission", () => {
  const app = readFileSync(new URL("./App.jsx", import.meta.url), "utf8");
  assert.match(app, /<form className="addressLookup" onSubmit=\{searchAddress\}>/);
  assert.match(app, /type="submit"[\s\S]*aria-label="Search address"/);
  assert.match(app, /<Search size=\{18\}/);
  assert.match(app, /resolveAddressSearch\(query, geocodeProperty\)[\s\S]*setPhotoSearchRequest/);
  assert.match(app, /onChange=\{\(event\) => \{[^\r\n]*setScanNote\(""\);[^\r\n]*setAddress\(event\.target\.value\)/);
});

test("exterior-photo discovery runs only from an explicit search request without a typing delay", () => {
  const source = readFileSync(new URL("./AddressPhoto.jsx", import.meta.url), "utf8");
  assert.match(source, /searchRequest/);
  assert.match(source, /getPropertyPhoto\(searchRequest\.address/);
  assert.doesNotMatch(source, /setTimeout\(/);
  assert.match(source, /Searching for an exterior photo/);
  assert.match(source, /No exterior photo was found/);
  assert.match(source, /found\?\.sourceUrl/);
  assert.match(source, /rel="noopener noreferrer"/);
});

test("the entry photo exposes a desktop property caption without replacing mobile content", () => {
  const source = readFileSync(new URL("./AddressPhoto.jsx", import.meta.url), "utf8");
  assert.match(source, /desktopPropertyCaption/);
  assert.match(source, /Property found/);
});

test("the entry screen renders one reserved exterior-photo status region", () => {
  const source = readFileSync(new URL("./AddressPhoto.jsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("./desktopEntry.css", import.meta.url), "utf8");
  assert.match(source, /const photoStatusMessage =/);
  assert.match(source, /photoStatusMessage && <p className="photoStatusMessage"/);
  assert.doesNotMatch(source, /className="photoAvailability"/);
  assert.match(css,/\.desktopCalculator\[data-stage="1"\] \.addressPhoto \.photoStatusMessage[\s\S]*grid-row:\s*4;/);
});
