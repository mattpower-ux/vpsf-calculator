import test from 'node:test';
import assert from 'node:assert/strict';
import {analysisContextText} from './analysisContextLine.js';

test('analysis context shows only the address without requiring ZIP',()=>{
  assert.equal(analysisContextText({analysisLevel:'broad',address:'22 Dow St',city:'Portland',state:'ME'}),'22 Dow St, Portland, ME');
  assert.equal(analysisContextText({analysisLevel:'inclusive',address:'18 Merrill Road',city:'Freeport',state:'ME',zip:'04032'}),'18 Merrill Road, Freeport, ME, 04032');
});
