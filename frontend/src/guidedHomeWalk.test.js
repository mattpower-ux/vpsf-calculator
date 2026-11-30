import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frameTimes, confirmedFacts, validateVideo, createLocalPhotoItems } from './guidedHomeWalk.js';

test('selected photos become local preview items before optional storage succeeds', () => {
  const files = [
    new File(['one'], 'faucet.jpg', { type: 'image/jpeg' }),
    new File(['two'], 'toilet.png', { type: 'image/png' }),
  ];
  let nextId = 0;
  const items = createLocalPhotoItems(files, 'bath', {
    idFactory: () => `photo-${++nextId}`,
    urlFactory: file => `blob:${file.name}`,
  });

  assert.deepEqual(items.map(({ id, topic, url, file }) => ({ id, topic, url, name: file.name })), [
    { id: 'photo-1', topic: 'bath', url: 'blob:faucet.jpg', name: 'faucet.jpg' },
    { id: 'photo-2', topic: 'bath', url: 'blob:toilet.png', name: 'toilet.png' },
  ]);
});

test('the photo workflow exposes an explicit selected-photo analysis action', () => {
  const source = readFileSync(new URL('./GuidedHomeWalk.jsx', import.meta.url), 'utf8');
  assert.match(source, /Analyze selected photos/);
  assert.doesNotMatch(source, />PROCESS<\/button>/);
});

test('video sampling covers the clip and stays bounded', () => {
  const times = frameTimes(60, 6);
  assert.equal(times.length, 6);
  assert.ok(times[0] < 1 && times[5] > 55 && times[5] < 60);
  assert.throws(() => frameTimes(61, 6));
  assert.throws(() => frameTimes(Infinity, 6));
  assert.throws(() => frameTimes(5, 0));
});
test('video size and type rejected before decoding', () => {
  assert.throws(() => validateVideo({ size: 101 * 1024 * 1024, type: 'video/mp4' }));
  assert.throws(() => validateVideo({ size: 1, type: 'text/plain' }));
});
test('only explicitly confirmed allowlisted facts leave the review', () => {
  assert.deepEqual(confirmedFacts([
    { field: 'roof', value: 'Metal Roof', confirmed: true },
    { field: 'solar', value: 'Solar PV', confirmed: false },
    { field: 'yearBuilt', value: '2001', confirmed: true },
    { field: 'roof', value: 'fake', confirmed: true },
  ]), { roof: 'Metal Roof' });
});

test('frame extraction releases source URL and samples real decoded frames', async () => {
  const { extractVideoFrames } = await import('./guidedHomeWalk.js');
  const originalDocument = globalThis.document;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  let revoked = 0;
  let drawn = 0;
  const seeks = [];
  class Video extends EventTarget {
    duration = 12; videoWidth = 1920; videoHeight = 1080;
    canPlayType() { return 'probably'; }
    load() { if (this.src) queueMicrotask(() => this.dispatchEvent(new Event('loadeddata'))); }
    set currentTime(value) { seeks.push(value); queueMicrotask(() => this.dispatchEvent(new Event('seeked'))); }
    pause() {}
    removeAttribute() { this.src = ''; }
  }
  globalThis.document = { createElement: kind => kind === 'video' ? new Video() : {
    getContext: () => ({ drawImage: () => drawn++ }),
    toBlob: callback => callback(new Blob(['frame'], { type: 'image/jpeg' })),
  } };
  URL.createObjectURL = () => 'blob:local-video';
  URL.revokeObjectURL = () => revoked++;
  try {
    const frames = await extractVideoFrames(new File(['video'], 'walk.mp4', { type: 'video/mp4' }), 6);
    assert.equal(frames.length, 6);
    assert.equal(drawn, 6);
    assert.equal(revoked, 1);
    assert.ok(seeks[5] > 11);
    assert.ok(frames.every(frame => frame.type === 'image/jpeg'));
    const controller = new AbortController(); controller.abort();
    await assert.rejects(extractVideoFrames(new File(['video'], 'walk.mp4', { type: 'video/mp4' }), 6, controller.signal), { name: 'AbortError' });
    assert.equal(revoked, 2);
  } finally {
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
});

test('batches bound both count and multipart bytes without dropping images', async () => {
  const { imageBatches } = await import('./guidedHomeWalk.js');
  const large = Array.from({ length: 12 }, () => ({ file: { size: 5 * 1024 * 1024 } }));
  const batches = imageBatches(large);
  assert.deepEqual(batches.map(batch => batch.length), [4, 4, 4]);
  assert.equal(batches.flat().length, 12);
  assert.deepEqual(imageBatches(large.map(() => ({ file: { size: 50 } }))).map(batch => batch.length), [6, 6]);
});

test('confirmed observations remain separate from core assessment fields', () => {
  assert.deepEqual(confirmedFacts([
    { field: 'roof', value: 'Metal Roof', confirmed: true },
    { field: 'paintCondition', value: 'Peeling or flaking paint visible', confirmed: true },
    { field: 'faucetBrandModel', value: 'Acme model A', confirmed: true },
    { field: 'toiletRatedFlush', value: '1.28 gpf', confirmed: false },
    { field: 'kitchenAppliances', value: 'x'.repeat(301), confirmed: true },
  ]), { roof: 'Metal Roof', photoObservations: {paintCondition: 'Peeling or flaking paint visible', faucetBrandModel: 'Acme model A'} });
});

test('every observation field has input metadata and a review label', async () => {
  const { OPTIONS, TEXT_FIELDS, FIELD_META, FIELD_LABELS, validWalkValue } = await import('./guidedHomeWalk.js');
  for (const field of Object.keys(OPTIONS)) {
    assert.ok(FIELD_LABELS[field], field);
    assert.equal(FIELD_META[field].input, TEXT_FIELDS.has(field) ? 'text' : 'select');
  }
  assert.equal(FIELD_META.faucetBrandModel.target, 'photoObservations');
  assert.equal(FIELD_META.roofAge.target, 'roofAge');
  assert.equal(validWalkValue('faucetRatedFlow', 'efficient'), false);
  assert.equal(validWalkValue('faucetRatedFlow', '1.5 gpm'), true);
  assert.equal(validWalkValue('toiletRatedFlush', 'Unknown'), false);
});
