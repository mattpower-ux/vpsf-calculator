import React, {useId} from 'react';
import {dataConfidence} from './analysisCompleteness.js';
import './dataConfidence.css';

export default function DataConfidence({home, onReview}) {
  const data = dataConfidence(home);
  const id = useId();
  return <section className="dataConfidence" aria-labelledby={`${id}-title`}>
    <div className="dataConfidenceHeading"><h3 id={`${id}-title`}>Data Confidence</h3><strong>{data.percent}% supported</strong></div>
    <div className="dataConfidenceTrack" role="meter" aria-label="Data Confidence" aria-valuemin={0} aria-valuemax={data.total} aria-valuenow={data.supported} aria-valuetext={`${data.supported} of ${data.total} key details supported; ${data.percent}% completeness`} aria-describedby={`${id}-note`}>
      <span className="dataConfidenceMarker" style={{left:`${data.percent}%`}}/>
    </div>
    <div className="dataConfidenceScale" aria-hidden="true"><span>Less evidence</span><span>More evidence</span></div>
    <p>{data.supported} of {data.total} key details supported by records or homeowner answers.</p>
    <p id={`${id}-note`} className="dataConfidenceNote">Based on assessment completeness, not guaranteed accuracy. Details awaiting review do not count.</p>
    {onReview && <button type="button" onClick={onReview}>{data.percent === 100 ? 'Review details' : 'Review missing details'}</button>}
  </section>;
}
