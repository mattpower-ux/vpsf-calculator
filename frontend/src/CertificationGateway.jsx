import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { certificationChoicesDetails, NONE_KNOWN_CERTIFICATION } from './certificationGateway.js';
import './certificationGateway.css';

export function gatewayActionLabel(selection) {
  if (Array.isArray(selection)) return selection.length > 1 ? 'Apply certifications and begin' : gatewayActionLabel(selection[0]?.programId);
  return selection && selection !== NONE_KNOWN_CERTIFICATION
    ? 'Apply certification and begin'
    : 'Begin analysis';
}

export default function CertificationGateway({level,catalogState = {},onCancel,onContinue}) {
  const [selections,setSelections] = useState([{programId:NONE_KNOWN_CERTIFICATION}]);
  const programs = catalogState.data?.programs || [];
  const loading = !catalogState.data && !catalogState.error;
  const choices = certificationChoicesDetails(selections,catalogState.data);
  const chooseProgram = (index,value) => setSelections(current=>value===NONE_KNOWN_CERTIFICATION
    ? [{programId:value}] : current.map((choice,i)=>i===index?{programId:value}:choice));
  const update = (index,patch) => setSelections(current=>current.map((choice,i)=>i===index?{...choice,...patch}:choice));
  const canAdd = selections.every(choice=>choice.programId && choice.programId!==NONE_KNOWN_CERTIFICATION) && selections.length<programs.length;
  return <div className="certificationGatewayBackdrop">
    <section className="certificationGateway" role="dialog" aria-modal="true" aria-labelledby="certification-gateway-title">
      <button type="button" className="certificationGatewayClose" aria-label="Cancel certification question" onClick={onCancel}><X size={20}/></button>
      <h2 id="certification-gateway-title">Before we begin, does this house have any <span className="certificationGatewayTitleSecondLine">third-party certifications?</span></h2>
      <p>Select every certification this home has. Recognized programs can fill supported details in the seven pillars. You can review or correct every answer later.</p>
      {selections.map((selection,index)=>{
        const details=choices.details[index];
        return <fieldset className="certificationGatewayChoice" key={index}>
          {selections.length>1 && <legend>Certification {index+1}</legend>}
      <label>
        <span>{selections.length>1 ? `Certification program ${index+1}` : 'Certification program'}</span>
        <select value={selection.programId} onChange={event => chooseProgram(index,event.target.value)} disabled={loading}>
          <option value="">Select one</option>
          {index===0 && <option value={NONE_KNOWN_CERTIFICATION}>None known</option>}
          {programs.map(program => <option key={program.id} value={program.id} disabled={selections.some((choice,i)=>i!==index && choice.programId===program.id)}>{program.name}</option>)}
        </select>
      </label>
      {details.program && details.editions.length > 1 && <label>
        <span>Certification edition or pathway</span>
        <select value={details.edition} onChange={event => update(index,{edition:event.target.value,level:''})}>
          <option value="">Select edition or pathway</option>
          {details.editions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>}
      {details.program && details.edition && details.levels.length > 1 && <label>
        <span>Certification level</span>
        <select value={details.level} onChange={event => update(index,{level:event.target.value})}>
          <option value="">Select certification level</option>
          {details.levels.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>}
      {selections.length>1 && <button type="button" className="textLink certificationGatewayRemove" onClick={()=>setSelections(current=>current.filter((_,i)=>i!==index))}>Remove certification {index+1}</button>}
      </fieldset>;
      })}
      {canAdd && <button type="button" className="secondaryButton certificationGatewayAdd" onClick={()=>setSelections(current=>[...current,{programId:''}])}>Add another certification</button>}
      {loading && <p role="status">Loading certification programs…</p>}
      {catalogState.error && <p role="status">{catalogState.error}</p>}
      <div className="certificationGatewayActions">
        <button type="button" className="secondaryButton" onClick={onCancel}>Cancel</button>
        <button type="button" className="primaryButton" disabled={!choices.complete} onClick={() => onContinue(choices.payload)}>
          {gatewayActionLabel(selections)} <ArrowRight size={18}/>
        </button>
      </div>
    </section>
  </div>;
}
