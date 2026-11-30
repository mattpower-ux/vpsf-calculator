import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { WARRANTY_SYSTEMS, parseWarrantyRecords, warrantyPoints, warrantySummary, windMitigationSignals } from './financialRiskDetails.js';
import './financialRiskDetails.css';

export function InsuranceDetail({home,update,Field,options}) {
  const signals=windMitigationSignals(home);
  return <div className="financialDetailCard">
    <Field label="Insurance discount status" help="Use a confirmed discount only when an insurer or policy document verifies it." value={home.insurance ?? ''} onChange={value=>update('insurance',value)} options={options.insurance}/>
    <div className="financialDetailBody">
      <strong>Potential insurance credits to verify</strong>
      {signals.length ? <ul>{signals.map(signal=><li key={signal}>{signal}</li>)}</ul> : <p>No wind-mitigation features are documented yet.</p>}
      <small>Features can indicate eligibility, but the insurer and jurisdiction determine the actual credit. A qualified inspection may be required.</small>
    </div>
  </div>;
}

const blankRecord=()=>({system:'Roof',status:'active',remainingYears:'',coverage:'unknown',transferability:'unknown',proration:'unknown',documented:false});

export function WarrantyDetail({home,update}) {
  const records=parseWarrantyRecords(home.warrantyRecords);
  const save=next=>{
    update('warrantyRecords',next);
    update('warranty',warrantySummary(next));
  };
  const change=(index,key,value)=>save(records.map((record,i)=>i===index?{...record,[key]:value}:record));
  return <section className="financialDetailCard warrantyDetail" aria-label="System warranties">
    <header><div><strong>Active system warranties</strong><p>{warrantySummary(records)}</p></div><span>{warrantyPoints(records)} / 15 points</span></header>
    <p className="warrantyIntro">Record remaining buyer-usable coverage. “Lifetime” alone does not establish value; transferability, labor, proration, registration, and documents matter.</p>
    {records.map((record,index)=><div className="warrantyRecord" key={`${record.system}-${index}`}>
      <label>System<select value={record.system} onChange={event=>change(index,'system',event.target.value)}>{WARRANTY_SYSTEMS.map(system=><option key={system}>{system}</option>)}</select></label>
      <label>Status<select value={record.status} onChange={event=>change(index,'status',event.target.value)}><option value="active">Active</option><option value="expired">Expired</option><option value="unknown">Unknown</option></select></label>
      <label>Years remaining<input type="number" min="0" max="100" value={record.remainingYears} onChange={event=>change(index,'remainingYears',event.target.value)}/></label>
      <label>Coverage<select value={record.coverage} onChange={event=>change(index,'coverage',event.target.value)}><option value="parts-labor">Parts and labor</option><option value="workmanship">Workmanship / installation</option><option value="product">Product replacement</option><option value="parts">Parts only</option><option value="performance">Performance only</option><option value="unknown">Unknown</option></select></label>
      <label>Transferable<select value={record.transferability} onChange={event=>change(index,'transferability',event.target.value)}><option value="verified">Verified transferable</option><option value="unknown">Unknown</option><option value="no">Not transferable</option></select></label>
      <label>Proration<select value={record.proration} onChange={event=>change(index,'proration',event.target.value)}><option value="nonprorated">Nonprorated</option><option value="prorated">Prorated</option><option value="unknown">Unknown</option></select></label>
      <label className="warrantyCheck"><input type="checkbox" checked={!!record.documented} onChange={event=>change(index,'documented',event.target.checked)}/> Warranty registered and documented</label>
      <button type="button" className="warrantyRemove" onClick={()=>save(records.filter((_,i)=>i!==index))} aria-label={`Remove ${record.system} warranty`}><Trash2 size={16}/> Remove</button>
    </div>)}
    <button type="button" className="secondaryButton warrantyAdd" onClick={()=>save([...records,blankRecord()])}><Plus size={16}/> Add a system warranty</button>
  </section>;
}
