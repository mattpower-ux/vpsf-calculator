import React, { useEffect, useRef, useState } from 'react';
import { DRAFT_KEY, loadAnalysisDraft, deleteAnalysisDraft } from './analysisDraft.js';

import {saveDraftEverywhere, recoverDraft, deleteSavedDraftOnline, validDraftKey} from './cloudDraft.js';
import './analysisDraft.css';

const CHANGE_EVENT = 'vpsf-analysis-draft-changed';
const notify = () => window.dispatchEvent(new Event(CHANGE_EVENT));

export function AnalysisDraft({ home, compact=false }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const latestHome = useRef(home);
  latestHome.current = home;
  useEffect(()=>{setResult(null);setError('');},[home]);
  const save = async () => {
    if(pending.current)return;
    pending.current=true;setBusy(true);setResult(null);setError('');
    try {
      const saved = await saveDraftEverywhere(home);
      if(latestHome.current !== home) saved.message += ' You made more changes while saving. Save again to include them.';
      setResult(saved);
    }
    catch(failure){setError(failure.message);}
    finally{pending.current=false;setBusy(false);}
  };
  return <section className={compact ? 'mobileDraftBar' : 'analysisDraftSave'} aria-label="Save analysis draft">
    <div className="draftSaveRow"><span>{compact ? 'Keep your progress' : 'Save your progress'}</span>
      <button type="button" className="secondaryButton" disabled={busy} onClick={save}>{busy?'Saving…':'Save draft'}</button>
    </div>
    {!compact && <p>Save entered property details online and on this device. Photos and documents are not saved. Saving replaces your previous draft.</p>}
    {result && <p role={result.online?'status':'alert'}>{result.message}</p>}
    {result?.link && <details><summary>Recovery link &amp; saved details</summary>
      <p>Keep this private link to resume on another device. Anyone with the link can view and edit this draft. Saving again replaces it. Photos and documents are not saved.</p>
      <a href={result.link}>Resume this draft</a>
      <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(result.link);setError('');setResult({...result,message:'Recovery link copied. Draft saved online and on this device.'});}catch{setError('Could not copy. Copy the Resume this draft link instead.');}}}>Copy recovery link</button>
    </details>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

export function ResumeAnalysisDraft({ onResume }) {
  const [linkToken] = useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('draft'));
  const [busy,setBusy]=useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    const refresh = event => {
      if (event?.type === 'storage' && event.key !== null && event.key !== DRAFT_KEY) return;
      try { setDraft(loadAnalysisDraft()); setError(''); }
      catch (failure) { setDraft(null); setError(failure.message); }
    };
    if(linkToken) history.replaceState(null,'',location.pathname+location.search);
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(CHANGE_EVENT, refresh);
    };
  }, []);
  if (!draft && !error && !linkToken) return message ? <p role="status">{message}</p> : null;
  return <section aria-label="Saved analysis draft">
    {linkToken && <div><p>Resume the online draft from your private link.</p><button type="button" className="primaryButton" disabled={busy} onClick={async()=>{
      if(!validDraftKey(linkToken)){setError('This draft link is invalid.');return;}
      setBusy(true);setError('');
      try{onResume(await recoverDraft(linkToken));}catch(failure){setError(failure.message);}finally{setBusy(false);}
    }}>{busy?'Loading draft…':'Resume online draft'}</button></div>}
    {draft && <>
      <p><strong>{draft.home.address}</strong>{draft.home.demoScenario ? ' · Demo draft' : ''}<br />
        Saved <time dateTime={draft.savedAt}>{new Date(draft.savedAt).toLocaleString()}</time> on this device.</p>
      <button type="button" className="primaryButton" onClick={() => {
        try {
          const current = loadAnalysisDraft();
          if (!current) { setDraft(null); setMessage('The saved draft is no longer available.'); return; }
          onResume(current.home);
        } catch (failure) { setError(failure.message); }
      }}>Resume draft</button>
    </>}
    <button type="button" className="textLink" disabled={busy} onClick={async () => {
      setBusy(true);
      try {
        await deleteSavedDraftOnline();
        deleteAnalysisDraft(); setDraft(null); setError(''); setMessage('Draft deleted online and from this device.'); notify();
      } catch (failure) { setError('Could not delete the online draft. Try again when connected.'); } finally {setBusy(false);}
    }}>Delete draft</button>
    {error && <p role="alert">{error}</p>}
  </section>;
}

export default AnalysisDraft;
