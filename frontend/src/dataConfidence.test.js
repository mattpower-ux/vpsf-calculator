import test from 'node:test';
import assert from 'node:assert/strict';
import {dataConfidence, evidenceGroups} from './analysisCompleteness.js';
test('confidence follows supported completeness, not the performance score',()=>{
 assert.equal(dataConfidence({}).percent,0);
 const home={total:1000,hvac:'Heat Pump',solar:'Solar PV',provenance:{hvac:{origin:'user-confirmed'},solar:{origin:'inferred',source:'Photo analysis'}}};
 const data=dataConfidence(home);
 assert.equal(data.supported,1);
 assert.equal(data.percent,Math.round(100/data.total));
 assert.equal(data.review,1);
});
test('all supported checklist details reach the green endpoint',()=>{
 const home={provenance:{}};
 for(const field of evidenceGroups.flatMap(g=>g.fields)) {home[field.key]='Confirmed';home.provenance[field.key]={origin:'user-confirmed'};}
 // Regional evidence uses structured available values.
 home.wildfire={status:'available',level:'Moderate',nationalPercentile:50};home.epaWalkability={status:'available',value:10};
 const data=dataConfidence(home);
 assert.equal(data.percent,100);assert.equal(data.supported,data.total);
});
