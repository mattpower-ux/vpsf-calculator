import React, { useEffect, useState } from 'react';
import { isPresentationAddress } from './presentationHome.js';
import { getPropertyPhoto } from './api/client.js';
import demoExterior from './assets/demo-california-exterior.png';
import './addressPhoto.css';
import ExteriorPhotoDialog from './ExteriorPhotoDialog.jsx';
import CertificationGateway from './CertificationGateway.jsx';
import ListingGateway from './ListingGateway.jsx';
import { analysisGatewayInitialState, analysisGatewayReducer } from './listingGateway.js';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function AddressPhoto({ address, searchRequest, flow, onFlowAction, onChooseLevel, certificationCatalog, busy = false }) {
  const [editing,setEditing] = useState(false);
  const [gateway,dispatchGateway] = React.useReducer(analysisGatewayReducer,analysisGatewayInitialState);
  const [remote, setRemote] = useState(null), [local, setLocal] = useState(null);
  const [error, setError] = useState('');
  const demo = isPresentationAddress(address);
  useEffect(() => {
    setRemote(null); setError(''); setEditing(false);
  }, [address, demo]);
  useEffect(() => {
    if (demo || !searchRequest?.id || searchRequest.address.trim().length < 5) return;
    const controller = new AbortController();
    const target = searchRequest.address.trim();
    setRemote({ address: target, status:'loading' });
    getPropertyPhoto(searchRequest.address.trim(), controller.signal).then(result => setRemote({ ...result, address: target }))
      .catch(err => { if (err.name !== 'AbortError') setRemote({ address: target, status:'unavailable' }); });
    return () => controller.abort();
  }, [searchRequest, demo]);
  useEffect(() => () => { if (local?.image) URL.revokeObjectURL(local.image); }, [local]);
  const imported = local?.address === address ? local : null;
  const found = remote?.address === address.trim() ? remote : null;
  const image = imported?.image || (demo ? demoExterior : found?.image);
  const photoStatusMessage = found?.status === 'loading'
    ? 'Searching for an exterior photo…'
    : found && ['unavailable','not_configured'].includes(found.status)
      ? 'No exterior photo was found. You can upload one below or continue without it.'
      : !image && !busy ? 'You can continue without an exterior photo.' : '';
  const imageFailed = () => { setRemote(null); setLocal(null); setError('This photo could not be displayed. Please choose another.'); };
  return <section className="addressPhoto analysisChoices" aria-label={flow.page === 'depth' ? 'Your home analysis' : 'Start the Calculation'} aria-busy={busy}>
    {flow.page === 'address' ? <>
      {image && <figure className="mainExteriorPhoto"><img referrerPolicy="no-referrer" src={image} alt={`Exterior of ${address}`} onError={imageFailed}/><figcaption className="desktopPropertyCaption"><small>Property found</small><strong>{address}</strong></figcaption></figure>}
      {image && !demo && !imported && <p className="photoAttribution">
        {found?.sourceUrl
          ? <a href={found.sourceUrl} target="_blank" rel="noopener noreferrer">{found?.attribution || 'Property photo source'}</a>
          : (found?.attribution || 'Google Street View')}
        {found?.date ? ` · ${found.date}` : ''}
      </p>}
      <button type="button" className="addressPhotoUpload" disabled={busy} onClick={() => setEditing(true)}>{image ? 'Change exterior photo' : 'Upload exterior photo'}</button>
      {photoStatusMessage && <p className="photoStatusMessage" role="status">{photoStatusMessage}</p>}
      <button type="button" className="primaryButton addressPhotoStart" disabled={busy || address.trim().length < 5} onClick={() => onFlowAction({type:'open-depth'})}>Start the Calculation! <ArrowRight size={18}/></button>
    </> : <>
      <header className="analysisOverviewHeader">
        <button type="button" className="analysisOverviewBack" aria-label="Back to property" disabled={busy} onClick={() => onFlowAction({type:'back'})}><ArrowLeft size={20}/><span>Back to property</span></button>
        <h2>Your home analysis</h2>
      </header>
      <article className="propertyAnalysisOverview">
        <figure className="propertyAnalysisPhoto">
          {image ? <img referrerPolicy="no-referrer" src={image} alt={`Exterior of ${address}`} onError={imageFailed}/> : <div className="propertyAnalysisPhotoMissing">{found?.status === 'loading' ? 'Finding an exterior photo…' : 'An exterior photo is not available. You can still analyze this home.'}</div>}
          <figcaption>{address}</figcaption>
          {image && !demo && !imported && <div className="photoAttribution">{found?.sourceUrl ? <a href={found.sourceUrl} target="_blank" rel="noopener noreferrer">{found?.attribution || 'Property photo source'}</a> : (found?.attribution || 'Google Street View')}{found?.date ? ` · ${found.date}` : ''}</div>}
        </figure>
        <div className="propertyAnalysisCopy">
          <p className="propertyAnalysisIntro">Get to know your home through its features, photos, and property details.</p>
          <h3>What you will learn:</h3>
          <ul>
            <li>Your home's strengths and weaknesses on key performance metrics.</li>
            <li>How your home compares to similar properties.</li>
            <li>Improvements you can make to improve your VPSF score.</li>
            <li>Key tips on reducing maintenance over time.</li>
            <li>Which products can make your home more sustainable.</li>
          </ul>
          <button type="button" className="primaryButton" disabled={busy || address.trim().length < 5} onClick={() => dispatchGateway({type:'choose-analysis',level:'inclusive'})}>{busy ? 'Loading…' : 'Start Analysis'} <ArrowRight size={20}/></button>
        </div>
      </article>
      {busy && <p role="status">Loading the available property information…</p>}
    </>}
    {editing && <ExteriorPhotoDialog onClose={()=>setEditing(false)} onUse={image=>{setError('');setLocal({address,image});setEditing(false);}}/>}
    {gateway.stage === 'certification' && <CertificationGateway level={gateway.level} catalogState={certificationCatalog} onCancel={()=>dispatchGateway({type:'reset'})} onContinue={selection => dispatchGateway({type:'choose-certification',selection})}/>}
    {gateway.stage === 'listing' && (
      <ListingGateway onBack={()=>dispatchGateway({type:'back-to-certification'})} onContinue={listing => {
        const ready = analysisGatewayReducer(gateway,{type:'finish-listing',listing});
        dispatchGateway({type:'finish-listing',listing});
        onChooseLevel(ready.level,ready.certification,ready.listing?.facts || null);
      }}/>
    )}
    {error && <p role="alert">{error}</p>}
  </section>;
}
