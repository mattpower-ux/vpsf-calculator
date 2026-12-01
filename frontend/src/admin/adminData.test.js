import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProducts, csvText, screenLabel, settleAdminReads } from './adminData.js';

test('product search combines pillar and text without changing the catalog', () => {
 const rows=[{brand:'Acme',product:'Heat Pump',pillar:'Energy',category:'HVAC'},{brand:'Other',product:'Faucet',pillar:'Water'}];
 assert.equal(filterProducts(rows,'Energy',' hvac ').length,1);
 assert.equal(filterProducts(rows,'Water','Acme').length,0);
 assert.equal(rows.length,2);
});
test('exports escape CSV and neutralize spreadsheet formulas', () => {
 const csv=csvText(['Name','Count'],[['=HYPERLINK("x")',0],['a,b\nc',2]]);
 assert.ok(csv.includes('"\'=HYPERLINK(""x"")"'));
 assert.ok(csv.includes('"a,b\nc"'));
 assert.ok(csv.includes('"0"'));
});
test('new and historical analysis screens resolve consistently', () => {
 assert.equal(screenLabel(29,'Unknown'),'Superior analysis');
 assert.equal(screenLabel(30),'Analysis depth');
 assert.equal(screenLabel(31,'Archive'),'Archive');
});
test('optional failure preserves successful data; authentication failure is distinct', async () => {
 const r=await settleAdminReads({products:()=>Promise.resolve([]),queries:()=>Promise.reject(new Error('offline'))});
 assert.deepEqual(r.data.products,[]); assert.equal(r.errors.length,1); assert.equal(r.unauthorized,false);
 const auth=await settleAdminReads({products:()=>Promise.reject(Object.assign(new Error('expired'),{status:401}))});
 assert.equal(auth.unauthorized,true);
});
