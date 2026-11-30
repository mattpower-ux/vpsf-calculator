export const LISTING_PROVIDER_OPTIONS = Object.freeze([
  ['mls','MLS'],
  ['zillow','Zillow'],
  ['realtor','Realtor.com'],
  ['redfin','Redfin'],
]);

export const analysisGatewayInitialState = Object.freeze({stage:'closed',level:null,certification:null,listing:null});

export function handleListingAnswer(answer,{setAnswer,setError,onContinue}) {
  setError('');
  if (answer === 'no') {
    onContinue({facts:null,source:null});
    return;
  }
  setAnswer('yes');
}

export function analysisGatewayReducer(state, action) {
  if (action?.type === 'choose-analysis') return {stage:'certification',level:action.level,certification:null,listing:null};
  if (action?.type === 'choose-certification' && state.stage === 'certification') {
    return {...state,stage:'listing',certification:action.selection,listing:null};
  }
  if (action?.type === 'back-to-certification' && state.stage === 'listing') {
    return {...state,stage:'certification',certification:null,listing:null};
  }
  if (action?.type === 'finish-listing' && state.stage === 'listing') {
    return {...state,stage:'ready',listing:action.listing};
  }
  if (action?.type === 'reset') return analysisGatewayInitialState;
  return state;
}

const meaningfulFacts = facts => Object.fromEntries(
  Object.entries(facts || {}).filter(([,value]) => value !== null && value !== undefined && String(value).trim()),
);

export async function resolveListingChoice(choice, importer) {
  if (!choice?.hasListing) return {facts:null,source:null};
  const source = choice.source || 'mls';
  const result = await importer({
    source,
    url:(choice.url || '').trim(),
    listingId:(choice.listingId || '').trim(),
    market:source === 'mls' ? (choice.market || '').trim() : '',
  });
  const facts = meaningfulFacts(result?.facts);
  if (result?.suggestedAddress && !facts.address) facts.address = result.suggestedAddress;
  return {source,facts};
}

export function mergeListingFacts(home, facts) {
  const useful = meaningfulFacts(facts);
  if (home?.address && !useful.address) useful.address = home.address;
  return {...home,...useful};
}
