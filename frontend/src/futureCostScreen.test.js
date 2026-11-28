import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildFutureCosts } from './futureCosts.js';

const appSource = readFileSync(new URL('./App.jsx', import.meta.url), 'utf8');

test('future cost screen requests all three major replacement actions and retains fallback', () => {
  for (const action of ['roof-replacement', 'hvac-replacement', 'water-heater-replacement']) {
    assert.ok(appSource.includes(action));
  }
  assert.match(appSource, /getCostEstimates/);
  assert.match(appSource, /buildFutureCosts/);
  assert.match(appSource, /catch/);
  assert.match(appSource, /fallbackRows/);
  assert.match(appSource, /'roof-replacement':'roof'/);
  assert.match(appSource, /'water-heater-replacement':'waterHeater'/);
  assert.match(appSource, /includedInTotal: Boolean\(prior\.includedInTotal\)/);
  assert.doesNotMatch(appSource, /includedInTotal: true/);
});

test('future cost screen exposes region typical confidence scope assumptions sources and questions', () => {
  for (const copy of ['Planning region', 'Typical planning value', 'confidence', 'Included work', 'Not included', 'Assumptions', 'reviewedAt', 'Improve this estimate']) {
    assert.ok(appSource.includes(copy), `missing screen contract: ${copy}`);
  }
});

test('normal and fallback contracts contain no dead-end copy', () => {
  const fallback = buildFutureCosts({roof:'Unknown',hvac:'Unknown',waterHeater:'Unknown'});
  const forbidden = /Local quote needed|Cost unestimated|Not enough information for a subtotal/;
  assert.doesNotMatch(JSON.stringify(fallback), forbidden);
  const screenFunction = appSource.slice(appSource.indexOf('function FutureCostExposureScreen'), appSource.indexOf('function CompetingHomeComparisonScreen'));
  assert.doesNotMatch(screenFunction, forbidden);
});
