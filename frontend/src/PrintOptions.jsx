import React, {useEffect, useId, useRef, useState} from 'react';
import {Printer, ChevronDown, FileText, X} from 'lucide-react';
import {emailPrintReport} from './api/client.js';
import './printOptions.css';

export default function PrintOptions({result,home,pillars,products=[],advice}) {
  const [open,setOpen]=useState(false);
  const [kind,setKind]=useState('');
  const [email,setEmail]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [url,setUrl]=useState('');
  const trigger=useRef(null), input=useRef(null), viewer=useRef(null);
  const pending=useRef(false), id=useId();
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url);},[url]);
  useEffect(()=>{
    if(!open)return;
    const dismiss=event=>{if(event.key==='Escape'&&!pending.current){setOpen(false);trigger.current?.focus();}};
    document.addEventListener('keydown',dismiss);
    return()=>document.removeEventListener('keydown',dismiss);
  },[open]);
  useEffect(()=>{if(kind&&!url)input.current?.focus();},[kind,url]);
  const choose=value=>{setKind(value);setUrl('');setError('');};
  const print=()=>{
    try{viewer.current.contentWindow.focus();viewer.current.contentWindow.print();}
    catch{setError('Your browser could not open printing here. Open the PDF below and use its Print button.');}
  };
  const submit=async event=>{
    event.preventDefault();if(pending.current)return;
    pending.current=true;setBusy(true);setError('');
    try{
      const {buildPrintModel}=await import('./printReport.js');
      const model=buildPrintModel(result,home,pillars,products,advice);
      const response=await emailPrintReport({email:email.trim(),kind,model});
      const bytes=Uint8Array.from(atob(response.pdfBase64),character=>character.charCodeAt(0));
      const blob=new Blob([bytes],{type:'application/pdf'});
      setUrl(URL.createObjectURL(blob));
    }catch(err){setError(err.message || 'We could not prepare your report. Please retry.');}
    finally{pending.current=false;setBusy(false);}
  };
  return <div className="printOptions">
    <button type="button" ref={trigger} className="printOptionsTrigger" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(value=>!value)} disabled={busy}>
      <Printer size={17}/><span>Print Options</span><ChevronDown size={15}/>
    </button>
    {open&&<section id={id} className={`printOptionsPanel${url?' printOptionsReady':''}`} aria-label="Print and email your results">
      <div className="printOptionsTop"><h3>Print your results</h3><button type="button" className="printClose" aria-label="Close print options" disabled={busy} onClick={()=>{setOpen(false);trigger.current?.focus();}}><X size={18}/></button></div>
      <div className="printChoices" role="group" aria-label="Report format">
        <button type="button" aria-pressed={kind==='scorecard'} disabled={busy} onClick={()=>choose('scorecard')}><Printer size={20}/><span><strong>Print Scorecard Only</strong><small>Property, overall score, and seven pillar scores.</small></span></button>
        <button type="button" aria-pressed={kind==='full'} disabled={busy} onClick={()=>choose('full')}><FileText size={20}/><span><strong>Print Full Report</strong><small>Scorecard, supporting findings, and recommended next steps.</small></span></button>
      </div>
      {kind&&!url&&<form onSubmit={submit}>
        <label htmlFor={`${id}-email`}>Email address <span>(required)</span></label>
        <input id={`${id}-email`} ref={input} type="email" required maxLength={254} autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} disabled={busy} aria-describedby={`${id}-note`}/>
        <p id={`${id}-note`}>We’ll email you a PDF copy of your selected report, then open it here for printing.</p>
        <button className="printSubmit" disabled={busy} type="submit"><Printer size={17}/>{busy?'Preparing and emailing…':error?'Retry Email & Print':'Email & Print'}</button>
      </form>}
      {error&&<p className="printError" role="alert">{error}</p>}
      {url&&<>
        <p role="status" className="printSuccess">Email copy sent to {email.trim()}. Your report is ready to print.</p>
        <div className="printReadyActions"><button type="button" className="printSubmit" onClick={print}><Printer size={17}/>Print now</button><a href={url} target="_blank" rel="noopener noreferrer">Open PDF</a><a href={url} download={`vpsf-${kind==='full'?'full-report':'scorecard'}.pdf`}>Download PDF</a></div>
        <iframe ref={viewer} src={url} title="Printable VPSF report" className="printPreview"/>
      </>}
    </section>}
  </div>;
}
