import React, {useState} from 'react';
import DocumentUpload from './DocumentUpload.jsx';
import GuidedHomeWalk from './GuidedHomeWalk.jsx';

export default function EvidenceUpload({home, onApply}) {
  const [kind,setKind] = useState('documents');
  const [photosOpened,setPhotosOpened] = useState(false);
  return <div className="evidenceUpload">
    <p>Upload records or photos, then review the findings before applying them to your home.</p>
    <div className="evidenceUploadChoices" role="group" aria-label="Upload type">
      <button type="button" aria-pressed={kind === 'documents'} onClick={()=>setKind('documents')}>Documents &amp; equipment labels</button>
      <button type="button" aria-pressed={kind === 'photos'} onClick={()=>{setPhotosOpened(true);setKind('photos');}}>Home photos</button>
    </div>
    <div hidden={kind !== 'documents'}><DocumentUpload onApply={(facts,review)=>onApply(facts,review,'documents')}/></div>
    {photosOpened && <div hidden={kind !== 'photos'}><GuidedHomeWalk home={home} demo={!!home?.demoScenario} onApply={(facts,review)=>onApply(facts,review,'walk')}/></div>}
  </div>;
}
