import test from 'node:test';
import assert from 'node:assert/strict';
import { insurancePoints, parseWarrantyRecords, warrantyPoints, warrantySummary, windMitigationSignals } from './financialRiskDetails.js';

test('insurance awards full credit only for insurer-verified discounts', () => {
  assert.equal(insurancePoints('Verified insurer discount'), 15);
  assert.equal(insurancePoints('Wind-mitigation inspection documents qualifying features'), 8);
  assert.equal(insurancePoints('Potential discount eligibility'), 0);
});

test('documented transferable roof coverage is worth more than an undocumented parts warranty', () => {
  const strong = warrantyPoints([{system:'Roof',status:'active',remainingYears:12,coverage:'parts-labor',transferability:'verified',proration:'nonprorated',documented:true}]);
  const weak = warrantyPoints([{system:'Roof',status:'active',remainingYears:12,coverage:'parts',transferability:'unknown',proration:'prorated',documented:false}]);
  assert.ok(strong > weak);
  assert.equal(strong, 5);
  assert.ok(weak <= 1);
});

test('expired and nontransferable warranties add no buyer-value credit', () => {
  assert.equal(warrantyPoints([{system:'HVAC',status:'expired',remainingYears:0,coverage:'parts-labor',transferability:'verified',proration:'nonprorated',documented:true}]), 0);
  assert.equal(warrantyPoints([{system:'HVAC',status:'active',remainingYears:8,coverage:'parts-labor',transferability:'no',proration:'nonprorated',documented:true}]), 0);
});

test('warranty score is capped at fifteen points', () => {
  const records=['Structure','Roof','HVAC','Solar panels','Battery storage','Windows and doors'].map(system => ({system,status:'active',remainingYears:20,coverage:'parts-labor',transferability:'verified',proration:'nonprorated',documented:true}));
  assert.equal(warrantyPoints(records), 15);
});

test('warranty summary reports active and transferable coverage', () => {
  const records=[
    {system:'Roof',status:'active',remainingYears:12,transferability:'verified'},
    {system:'HVAC',status:'active',remainingYears:4,transferability:'unknown'},
    {system:'Water heater',status:'expired',remainingYears:0,transferability:'verified'}
  ];
  assert.equal(warrantySummary(records), '2 active warranties · 1 transferable · coverage up to 12 years');
});

test('known roof and wind details become potential insurance-credit signals', () => {
  const signals=windMitigationSignals({roof:'Metal',windProtection:'Third nail roof-to-wall connection',fortified:'FORTIFIED Silver',windows:'Impact-rated windows'});
  assert.ok(signals.some(item=>/metal roof/i.test(item)));
  assert.ok(signals.some(item=>/third nail/i.test(item)));
  assert.ok(signals.some(item=>/FORTIFIED/i.test(item)));
  assert.ok(signals.some(item=>/impact-rated openings/i.test(item)));
});

test('warranty records round trip through the bounded JSON storage field', () => {
  const records=[{system:'Roof',status:'active',remainingYears:12,coverage:'parts-labor',transferability:'verified',proration:'nonprorated',documented:true}];
  assert.deepEqual(parseWarrantyRecords(JSON.stringify(records)),records);
  assert.deepEqual(parseWarrantyRecords('{bad'),[]);
});
