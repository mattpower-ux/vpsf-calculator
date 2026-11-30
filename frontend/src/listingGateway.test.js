import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

test('No skips listing import and begins with no listing facts', async () => {
  const { resolveListingChoice } = await import('./listingGateway.js');
  let imported = false;
  const result = await resolveListingChoice({hasListing:false}, async () => { imported = true; });
  assert.equal(imported, false);
  assert.deepEqual(result, {facts:null, source:null});
});

test('clicking No immediately continues instead of revealing a second confirmation screen', async () => {
  const { handleListingAnswer } = await import('./listingGateway.js');
  const calls=[];
  handleListingAnswer('no', {
    setAnswer:value=>calls.push(['answer',value]),
    setError:value=>calls.push(['error',value]),
    onContinue:value=>calls.push(['continue',value]),
  });
  assert.deepEqual(calls,[['error',''],['continue',{facts:null,source:null}]]);
});

test('Yes sends the selected listing service and returns useful nonblank facts', async () => {
  const { resolveListingChoice } = await import('./listingGateway.js');
  const result = await resolveListingChoice({
    hasListing:true,
    source:'redfin',
    url:' https://www.redfin.com/example ',
    listingId:' 12345 ',
    market:' ignored ',
  }, async payload => {
    assert.deepEqual(payload, {
      source:'redfin',
      url:'https://www.redfin.com/example',
      listingId:'12345',
      market:'',
    });
    return {facts:{squareFeet:1840,yearBuilt:1998,city:'',state:null},suggestedAddress:'30 60th St, Yankeetown, FL 34498'};
  });
  assert.deepEqual(result, {
    source:'redfin',
    facts:{squareFeet:1840,yearBuilt:1998,address:'30 60th St, Yankeetown, FL 34498'},
  });
});

test('listing facts enrich the home without erasing its entered address or known values with blanks', async () => {
  const { mergeListingFacts } = await import('./listingGateway.js');
  assert.deepEqual(mergeListingFacts(
    {address:'30 60th Street, Yankeetown, FL',city:'Yankeetown',yearBuilt:'Unknown'},
    {address:'',city:'',yearBuilt:'1998',squareFeet:'1840'},
  ), {
    address:'30 60th Street, Yankeetown, FL',city:'Yankeetown',yearBuilt:'1998',squareFeet:'1840',
  });
});

test('the listing question offers Yes and No before analysis begins', async t => {
  const server = await createServer({root:fileURLToPath(new URL('..',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  t.after(() => server.close());
  const {default:ListingGateway} = await server.ssrLoadModule('/src/ListingGateway.jsx');
  const html = renderToStaticMarkup(React.createElement(ListingGateway,{onBack:()=>{},onContinue:()=>{}}));
  assert.match(html,/Is there an existing real estate listing for this property\?/);
  assert.match(html,/>Yes</);
  assert.match(html,/>No</);
});

test('the Yes branch supports every listing provider already handled by the importer', async () => {
  const { LISTING_PROVIDER_OPTIONS } = await import('./listingGateway.js');
  assert.deepEqual(LISTING_PROVIDER_OPTIONS, [
    ['mls','MLS'],['zillow','Zillow'],['realtor','Realtor.com'],['redfin','Redfin'],
  ]);
});

test('certification always advances to listing choice before analysis becomes ready', async () => {
  const { analysisGatewayInitialState, analysisGatewayReducer } = await import('./listingGateway.js');
  const certification = {programId:'watersense-homes',edition:'2.0',level:'Certified'};
  const chosen = analysisGatewayReducer(analysisGatewayInitialState,{type:'choose-analysis',level:'inclusive'});
  assert.deepEqual(chosen,{stage:'certification',level:'inclusive',certification:null,listing:null});
  const certified = analysisGatewayReducer(chosen,{type:'choose-certification',selection:certification});
  assert.deepEqual(certified,{stage:'listing',level:'inclusive',certification,listing:null});
  const ready = analysisGatewayReducer(certified,{type:'finish-listing',listing:{source:'zillow',facts:{yearBuilt:1998}}});
  assert.deepEqual(ready,{stage:'ready',level:'inclusive',certification,listing:{source:'zillow',facts:{yearBuilt:1998}}});
});

test('back from listing returns to the certification question without losing the analysis level', async () => {
  const { analysisGatewayReducer } = await import('./listingGateway.js');
  const state = {stage:'listing',level:'broad',certification:'none-known',listing:null};
  assert.deepEqual(analysisGatewayReducer(state,{type:'back-to-certification'}),{
    stage:'certification',level:'broad',certification:null,listing:null,
  });
});
