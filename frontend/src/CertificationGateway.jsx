import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { NONE_KNOWN_CERTIFICATION } from './certificationGateway.js';
import './certificationGateway.css';

export function gatewayActionLabel(selection) {
  return selection && selection !== NONE_KNOWN_CERTIFICATION
    ? 'Apply certification and begin'
    : 'Begin analysis';
}

export default function CertificationGateway({level,catalogState = {},onCancel,onContinue}) {
  const [selection,setSelection] = useState(NONE_KNOWN_CERTIFICATION);
  const programs = catalogState.data?.programs || [];
  const loading = !catalogState.data && !catalogState.error;
  return <div className="certificationGatewayBackdrop">
    <section className="certificationGateway" role="dialog" aria-modal="true" aria-labelledby="certification-gateway-title">
      <button type="button" className="certificationGatewayClose" aria-label="Cancel certification question" onClick={onCancel}><X size={20}/></button>
      <h2 id="certification-gateway-title">Before we begin, does this house have any third-party certifications?</h2>
      <p>If so, which one? A recognized program can fill supported details in the seven pillars. You can review or correct every answer later.</p>
      <label>
        <span>Certification program</span>
        <select value={selection} onChange={event => setSelection(event.target.value)} disabled={loading}>
          <option value="">Select one</option>
          <option value={NONE_KNOWN_CERTIFICATION}>None known</option>
          {programs.map(program => <option key={program.id} value={program.id}>{program.name}</option>)}
        </select>
      </label>
      {loading && <p role="status">Loading certification programs…</p>}
      {catalogState.error && <p role="status">{catalogState.error}</p>}
      <div className="certificationGatewayActions">
        <button type="button" className="secondaryButton" onClick={onCancel}>Cancel</button>
        <button type="button" className="primaryButton" disabled={!selection} onClick={() => onContinue(selection)}>
          {gatewayActionLabel(selection)} <ArrowRight size={18}/>
        </button>
      </div>
    </section>
  </div>;
}
