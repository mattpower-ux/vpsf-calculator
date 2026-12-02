import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisEntryInitialState, analysisEntryReducer } from './analysisEntryFlow.js';
import { analysisGatewayInitialState, analysisGatewayReducer } from './listingGateway.js';
test('overview offers one analysis without starting it', () => {
  assert.deepEqual(analysisEntryReducer(analysisEntryInitialState, {type:'open-depth'}), {page:'depth',expanded:'inclusive',confirmed:null});
});
test('removed Basic choice cannot reopen an alternate path', () => {
  const opened=analysisEntryReducer(analysisEntryInitialState,{type:'open-depth'});
  assert.deepEqual(analysisEntryReducer(opened,{type:'toggle-level',level:'broad'}),opened);
  for(const level of ['broad','moderate','inclusive',undefined]) {
    assert.equal(analysisGatewayReducer(analysisGatewayInitialState,{type:'choose-analysis',level}).level,'inclusive');
  }
});
test('back returns to address without beginning analysis', () => {
  assert.deepEqual(analysisEntryReducer({page:'depth',expanded:'inclusive',confirmed:null},{type:'back'}),analysisEntryInitialState);
});
