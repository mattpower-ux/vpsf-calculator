import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { importListing } from './api/client.js';
import { LISTING_PROVIDER_OPTIONS, resolveListingChoice } from './listingGateway.js';
import './certificationGateway.css';

export default function ListingGateway({onBack,onContinue}) {
  const [answer,setAnswer] = useState('');
  const [source,setSource] = useState('mls');
  const [url,setUrl] = useState('');
  const [listingId,setListingId] = useState('');
  const [market,setMarket] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const canImport = Boolean(url.trim() || listingId.trim());

  const continueWithoutListing = () => onContinue({facts:null,source:null});
  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await resolveListingChoice({hasListing:true,source,url,listingId,market},importListing);
      if (!Object.keys(result.facts || {}).length) throw new Error('No usable home details were found in this listing.');
      onContinue(result);
    } catch (reason) {
      setError(reason?.message || 'The listing could not be imported.');
    } finally {
      setBusy(false);
    }
  };

  return <div className="certificationGatewayBackdrop listingGatewayBackdrop">
    <section className="certificationGateway listingGateway" role="dialog" aria-modal="true" aria-labelledby="listing-gateway-title">
      <button type="button" className="certificationGatewayClose" aria-label="Back to certification question" onClick={onBack}><X size={20}/></button>
      <h2 id="listing-gateway-title">Is there an existing real estate listing for this property?</h2>
      <p>A public listing can add property details before your analysis begins.</p>
      <div className="listingGatewayChoices" role="group" aria-label="Existing real estate listing">
        <button type="button" className={answer === 'yes' ? 'selected' : ''} aria-pressed={answer === 'yes'} onClick={()=>{setAnswer('yes');setError('');}}>Yes</button>
        <button type="button" className={answer === 'no' ? 'selected' : ''} aria-pressed={answer === 'no'} onClick={()=>{setAnswer('no');setError('');}}>No</button>
      </div>
      {answer === 'yes' && <form className="listingGatewayForm" onSubmit={submit}>
        <label><span>Listing service</span><select value={source} onChange={event=>setSource(event.target.value)} disabled={busy}>
          {LISTING_PROVIDER_OPTIONS.map(([value,label])=><option key={value} value={value}>{label}</option>)}
        </select></label>
        <label><span>Public listing URL</span><input type="url" value={url} onChange={event=>setUrl(event.target.value)} placeholder="https://…" disabled={busy}/></label>
        <label><span>Listing number or ID</span><input value={listingId} onChange={event=>setListingId(event.target.value)} placeholder="Optional when using a URL" disabled={busy}/></label>
        {source === 'mls' && <label><span>MLS or market name</span><input value={market} onChange={event=>setMarket(event.target.value)} placeholder="For example, California Regional MLS" disabled={busy}/></label>}
        <p className="listingGatewayHint">A public URL works best. Number-only searches require access to the listing service.</p>
        {error && <p className="listingGatewayError" role="alert">{error}</p>}
        <div className="certificationGatewayActions">
          {error ? <button type="button" className="secondaryButton" onClick={continueWithoutListing}>Continue Without Listing</button> : <button type="button" className="secondaryButton" onClick={onBack}><ArrowLeft size={17}/> Back</button>}
          <button type="submit" className="primaryButton" disabled={busy || !canImport}>{busy ? 'Importing Listing…' : 'Import Listing and Begin Analysis'} <ArrowRight size={18}/></button>
        </div>
      </form>}
      {answer === 'no' && <div className="certificationGatewayActions">
        <button type="button" className="secondaryButton" onClick={onBack}><ArrowLeft size={17}/> Back</button>
        <button type="button" className="primaryButton" onClick={continueWithoutListing}>Begin Analysis <ArrowRight size={18}/></button>
      </div>}
    </section>
  </div>;
}
