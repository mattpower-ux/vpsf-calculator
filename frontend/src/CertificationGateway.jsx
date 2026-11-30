import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { certificationSelectionDetails, NONE_KNOWN_CERTIFICATION } from './certificationGateway.js';
import './certificationGateway.css';

export function gatewayActionLabel(selection) {
  return selection && selection !== NONE_KNOWN_CERTIFICATION
    ? 'Apply certification and begin'
    : 'Begin analysis';
}

export default function CertificationGateway({level,catalogState = {},onCancel,onContinue}) {
  const [selection,setSelection] = useState(NONE_KNOWN_CERTIFICATION);
  const [edition,setEdition] = useState('');
  const [certificationLevel,setCertificationLevel] = useState('');
  const programs = catalogState.data?.programs || [];
  const loading = !catalogState.data && !catalogState.error;
  const details = certificationSelectionDetails(selection,catalogState.data,edition,certificationLevel);
  const chooseProgram = value => {
    setSelection(value);
    setEdition('');
    setCertificationLevel('');
  };
  const chooseEdition = value => {
    setEdition(value);
    setCertificationLevel('');
  };
  const canContinue = selection === NONE_KNOWN_CERTIFICATION || details.complete;
  return <div className="certificationGatewayBackdrop">
    <section className="certificationGateway" role="dialog" aria-modal="true" aria-labelledby="certification-gateway-title">
      <button type="button" className="certificationGatewayClose" aria-label="Cancel certification question" onClick={onCancel}><X size={20}/></button>
      <h2 id="certification-gateway-title">Before we begin, does this house have any <span className="certificationGatewayTitleSecondLine">third-party certifications?</span></h2>
      <p>If so, which one? A recognized program can fill supported details in the seven pillars. You can review or correct every answer later.</p>
      <label>
        <span>Certification program</span>
        <select value={selection} onChange={event => chooseProgram(event.target.value)} disabled={loading}>
          <option value="">Select one</option>
          <option value={NONE_KNOWN_CERTIFICATION}>None known</option>
          {programs.map(program => <option key={program.id} value={program.id}>{program.name}</option>)}
        </select>
      </label>
      {details.program && details.editions.length > 1 && <label>
        <span>Certification edition or pathway</span>
        <select value={details.edition} onChange={event => chooseEdition(event.target.value)}>
          <option value="">Select edition or pathway</option>
          {details.editions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>}
      {details.program && details.edition && details.levels.length > 1 && <label>
        <span>Certification level</span>
        <select value={details.level} onChange={event => setCertificationLevel(event.target.value)}>
          <option value="">Select certification level</option>
          {details.levels.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>}
      {loading && <p role="status">Loading certification programs…</p>}
      {catalogState.error && <p role="status">{catalogState.error}</p>}
      <div className="certificationGatewayActions">
        <button type="button" className="secondaryButton" onClick={onCancel}>Cancel</button>
        <button type="button" className="primaryButton" disabled={!canContinue} onClick={() => onContinue(selection === NONE_KNOWN_CERTIFICATION ? selection : details.payload)}>
          {gatewayActionLabel(selection)} <ArrowRight size={18}/>
        </button>
      </div>
    </section>
  </div>;
}
