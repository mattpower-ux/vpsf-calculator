import {saveAnalysisDraft, prepareDraftHome} from './analysisDraft.js';
import {saveOnlineDraft, loadOnlineDraft, deleteOnlineDraft} from './api/client.js';
export const CLOUD_DRAFT_KEY = 'vpsf.analysisDraft.privateKey.v1';
export const validDraftKey = token => /^[a-f0-9]{64}$/.test(token || '');
export const savedDraftKey = () => localStorage.getItem(CLOUD_DRAFT_KEY);
const makeKey = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b=>b.toString(16).padStart(2,'0')).join('');
export const recoveryLink = token => `${location.origin}${location.pathname}#draft=${token}`;
export async function saveDraftEverywhere(home) {
  const draft = saveAnalysisDraft(home);
  window.dispatchEvent(new Event('vpsf-analysis-draft-changed'));
  try {
    let token = savedDraftKey();
    if (!validDraftKey(token)) {token=makeKey();localStorage.setItem(CLOUD_DRAFT_KEY,token);}
    await saveOnlineDraft(token,draft.home);
    return {online:true,link:recoveryLink(token),message:'Draft saved online and on this device.'};
  } catch {
    return {online:false,message:'Saved on this device only. Online saving failed. Check your connection and try Save draft again.'};
  }
}
export async function recoverDraft(token) {
  if(!validDraftKey(token)) throw new Error('This draft link is invalid.');
  const draft=await loadOnlineDraft(token);
  const home=prepareDraftHome(draft.home);
  saveAnalysisDraft(home);
  localStorage.setItem(CLOUD_DRAFT_KEY,token);
  window.dispatchEvent(new Event('vpsf-analysis-draft-changed'));
  return home;
}
export async function deleteSavedDraftOnline() {
  const token=savedDraftKey();
  if(validDraftKey(token)) await deleteOnlineDraft(token);
  localStorage.removeItem(CLOUD_DRAFT_KEY);
}
