import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('evidence tools expose one upload action and a listing action', () => {
  const source = readFileSync(new URL('./AnalysisFlow.jsx', import.meta.url), 'utf8');
  assert.match(source, /Upgrade Your Analysis\?/);
  assert.match(source, /Upload Documents\/Photos/);
  assert.match(source, /Import\/Replace a Listing/);
  assert.doesNotMatch(source, /Analyze my Photos|<GuidedHomeWalk/);
  assert.match(source, /<EvidenceUpload/);
});

test('single overview provides an accessible return to property entry', () => {
  const source = readFileSync(new URL('./AddressPhoto.jsx', import.meta.url), 'utf8');
  assert.match(source, /aria-label="Back to property"/);
  assert.match(source, /onFlowAction\(\{type:'back'\}\)/);
  assert.doesNotMatch(source, /<h4>Pros|<h4>Cons/);
});
