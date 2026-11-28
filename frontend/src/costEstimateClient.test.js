import test from 'node:test';
import assert from 'node:assert/strict';
import { getCostEstimates, normalizeCostEstimateResponse } from './api/client.js';

const valid = {
  catalogVersion: 'cost-catalog-v1',
  estimatedAt: '2026-11-28T12:00:00+00:00',
  region: {id:'south', label:'US South', basis:'Broad state group for FL'},
  estimates: [{
    actionId:'hvac-replacement', name:'Primary HVAC replacement',
    installed:{low:7000, typical:14000, high:30000}, confidence:'preliminary',
    confidenceReasons:['Home size is unknown'], assumptions:['National capacity proxy'], questions:[], assemblies:[],
  }],
  total:{low:7000, typical:14000, high:30000},
};

test('cost estimate client posts the complete request and forwards the signal', async () => {
  const original = globalThis.fetch;
  const controller = new AbortController();
  let call;
  globalThis.fetch = async (url, options) => {
    call = {url, options};
    return {ok:true, json:async()=>valid};
  };
  try {
    const result = await getCostEstimates({state:'FL'}, ['hvac-replacement'], {hvacTons:3}, controller.signal);
    assert.match(call.url, /\/api\/cost-estimates$/);
    assert.equal(call.options.method, 'POST');
    assert.equal(call.options.signal, controller.signal);
    assert.deepEqual(JSON.parse(call.options.body), {home:{state:'FL'}, actionIds:['hvac-replacement'], corrections:{hvacTons:3}});
    assert.equal(result.catalogVersion, 'cost-catalog-v1');
    assert.equal(result.region.label, 'US South');
    assert.equal(result.estimates[0].confidence, 'preliminary');
  } finally {
    globalThis.fetch = original;
  }
});

test('normalizer rejects zero nonfinite and reversed ranges', () => {
  for (const installed of [
    {low:0, typical:1, high:2},
    {low:3, typical:2, high:4},
    {low:1, typical:2, high:Infinity},
  ]) {
    const value = structuredClone(valid);
    value.estimates[0].installed = installed;
    assert.equal(normalizeCostEstimateResponse(value), null);
  }
  assert.equal(normalizeCostEstimateResponse(null), null);
  assert.deepEqual(normalizeCostEstimateResponse(valid), valid);
});
