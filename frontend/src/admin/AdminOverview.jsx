import React,{useEffect,useState} from 'react';
import {getAdminOverview,getAdminSystemStatus,getAdminDeliveries} from '../api/client';
import {downloadCsv} from './adminData';

function useStoredRead(read,token){
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let current=true;setLoading(true);setError('');read(token).then(v=>{if(current)setData(v);}).catch(e=>{if(current)setError(e.message);}).finally(()=>{if(current)setLoading(false);});return()=>{current=false;};},[read,token,revision]);
 return {data,error,loading,refresh:()=>setRevision(v=>v+1)};
}
function Status({state}){return <>{state.error&&<p role="alert">{state.error} Previously loaded data is retained.</p>}<button onClick={state.refresh} disabled={state.loading}>{state.loading?'Refreshing...':'Refresh'}</button></>;}
export function Dashboard({token,activity=false}){
 const state=useStoredRead(getAdminOverview,token),d=state.data;
 return <section className="panel" style={{padding:24}}><h2>{activity?'Recorded activity':'Calculator overview'}</h2><Status state={state}/>{d&&<>
 <p>{d.scope}. Updated {new Date(d.generatedAt).toLocaleString()}.</p>
 <div className="gridPage">{[['Property searches',d.queries],['Score runs',d.scoreRuns],['Average score per run',d.averageScore==null?'Not available':Math.round(d.averageScore)],['Product clicks',d.productClicks],['Product inquiries',d.leads],['Tracked sessions',d.sessions],['Catalog products',d.products]].map(([label,value])=><div className="metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 {activity&&<p>Sessions are anonymous browser sessions, not verified people or registered accounts. No identities, roles or IP addresses are inferred. Report-email requests are separate from product inquiries.</p>}
 <button onClick={()=>downloadCsv('vpsf-activity.csv',['Metric','Value','Scope','Updated'],Object.entries(d).filter(([k])=>!['scope','generatedAt'].includes(k)).map(([k,v])=>[k,v,d.scope,d.generatedAt]))}>Export activity CSV</button>
 </>}</section>;
}
export function SystemSettings({token,onLogout}){
 const state=useStoredRead(getAdminSystemStatus,token),d=state.data;
 return <section className="panel" style={{padding:24}}><h2>System status</h2><Status state={state}/>{d&&<dl><dt>Published scoring model</dt><dd>{d.modelVersion}</dd><dt>Certification library</dt><dd>{d.certificationLibraryVersion||'Not linked'}</dd><dt>Report email</dt><dd>{d.emailConfigured?'Configured':'Not configured'}</dd></dl>}
 <p>Admin reads saved records and does not generate AI responses. Loaded sections are retained in memory until this page is closed or reloaded. API credentials and email settings are managed in Render.</p><button onClick={onLogout}>Sign out</button></section>;
}
export function ReportDeliveryActivity({token}){
 const state=useStoredRead(getAdminDeliveries,token);
 return <section className="panel" style={{padding:24,marginTop:24}}><h2>Report email activity</h2><Status state={state}/><p>Latest 100 attempts recorded since this feature was deployed. Accepted means the email provider accepted the message; it does not confirm inbox delivery. Recipient addresses and report contents are not stored in this activity log.</p>
 {state.data&&(state.data.length?<><button onClick={()=>downloadCsv('vpsf-report-email-activity.csv',['ID','Report','Status','Time'],state.data.map(r=>[r.id,r.kind,r.status,r.createdAt]))}>Export email activity CSV</button><table><thead><tr><th>Report</th><th>Status</th><th>Time</th></tr></thead><tbody>{state.data.map(r=><tr key={r.id}><td>{r.kind==='full'?'Full report':'Scorecard'}</td><td>{r.status}</td><td>{new Date(r.createdAt).toLocaleString()}</td></tr>)}</tbody></table></>:<p>No report email attempts recorded yet.</p>)}</section>;
}
