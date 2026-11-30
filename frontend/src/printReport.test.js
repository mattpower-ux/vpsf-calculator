import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPrintModel } from './printReport.js';

const pillars = ['energy','water','health','resilience','carbon','financial','community'].map((key,i) => ({key, short:key[0].toUpperCase()+key.slice(1),max:[200,100,200,200,150,100,50][i]}));
const result = {total:200, scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}, improvements:[{title:'Review ventilation',copy:'Measure delivered airflow before selecting equipment.',pillar:'health',gainPoints:10}], effectiveInput:{address:'12 Test Lane',hvac:'Heat Pump (Electric)'}};
const home = {address:'Old address',hvac:'Gas furnace',provenance:{hvac:{origin:'user-confirmed'}}};

test('print model keeps scored snapshot, evidence status, and recommendations', () => {
  const model = buildPrintModel(result,home,pillars,[]);
  assert.equal(model.address,'12 Test Lane');
  assert.equal(model.findings[0].fields.find(f=>f.label==='Heating and cooling system').value,'Heat Pump (Electric)');
  assert.equal(model.completeness.reported,1);
  assert.equal(model.recommendations[0].gainPoints,10);
});

test('demo reports retain the selected demo property and label', () => {
  const model=buildPrintModel(result,{...home,demoScenario:'example'},pillars,[]);
  assert.equal(model.isDemo,true);
});
