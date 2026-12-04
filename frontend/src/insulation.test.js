import test from 'node:test';
import assert from 'node:assert/strict';
import {saveAnalysisDraft,loadAnalysisDraft} from './analysisDraft.js';
import {saveEvaluation,loadEvaluations} from './evaluationArchive.js';
import {assessmentCompleteness} from './analysisCompleteness.js';

test('attic and wall answers survive drafts and scored archives independently',()=>{
 const data={};const storage={getItem:k=>data[k]||null,setItem:(k,v)=>data[k]=v};
 const home={address:'123 Insulation Test Lane',analysisLevel:'inclusive',insulationAttic:'R-34 plus',insulation:'R-19',provenance:{insulationAttic:{origin:'user-confirmed'},insulation:{origin:'user-confirmed'}}};
 saveAnalysisDraft(home,storage);
 const draft=loadAnalysisDraft(storage).home;
 assert.equal(draft.insulationAttic,'R-34 plus');assert.equal(draft.insulation,'R-19');
 assert.equal(assessmentCompleteness(draft).reported,2);
 saveEvaluation(draft,{total:215,scores:{energy:65,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}},storage);
 const archived=loadEvaluations(storage)[0].home;
 assert.equal(archived.insulationAttic,'R-34 plus');assert.equal(archived.insulation,'R-19');
});
