import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const programs = Array.from({length:8}, (_,index) => ({id:`program-${index + 1}`,name:`Certification ${index + 1}`}));

test('multiple certifications retain independent editions and levels without duplicating claims', async () => {
  const {homeWithCertificationChoice}=await import('./certificationGateway.js');
  const home={address:'12 Main Street',certifications:[]};
  const selections=[{programId:'passive-house',edition:'phi',level:'Plus'},{programId:'watersense-homes',edition:'2.0',level:'Certified'}];
  const result=homeWithCertificationChoice(home,selections);
  assert.deepEqual(result.certifications.map(({programId,edition,level})=>({programId,edition,level})),selections);
  assert.equal(homeWithCertificationChoice(result,selections).certifications.length,2);
  assert.deepEqual(home.certifications,[]);
});

test('multiple selection requires all pathways and rejects duplicate programs', async () => {
  const {certificationChoicesDetails}=await import('./certificationGateway.js');
  const {fallbackCertificationCatalog:catalog}=await import('./certificationCatalogFallback.js');
  const water={programId:'watersense-homes',edition:'2.0',level:'Certified'};
  assert.equal(certificationChoicesDetails([water,{programId:'passive-house'}],catalog).complete,false);
  assert.equal(certificationChoicesDetails([water,water],catalog).complete,false);
  assert.equal(certificationChoicesDetails([{programId:'none-known'}],catalog).complete,true);
});

test('the built-in catalog keeps all recognized programs available when the API is offline', async () => {
  const {fallbackCertificationCatalog} = await import('./certificationCatalogFallback.js');
  assert.equal(fallbackCertificationCatalog.programs.length,8);
  assert.deepEqual(fallbackCertificationCatalog.programs.map(program => program.id),[
    'watersense-homes','energy-star-homes','indoor-airplus','leed-residential',
    'ngbs-green','passive-house','fortified','wildfire-prepared-home',
  ]);
  for (const program of fallbackCertificationCatalog.programs) {
    assert.ok(program.editions.length > 0,program.id);
  }
});

test('the pre-analysis prompt offers every certification plus None known', async t => {
  const server = await createServer({root:fileURLToPath(new URL('..',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  t.after(() => server.close());
  const {default:CertificationGateway} = await server.ssrLoadModule('/src/CertificationGateway.jsx');
  const html = renderToStaticMarkup(React.createElement(CertificationGateway,{
    level:'inclusive',
    catalogState:{data:{programs}},
    onCancel:()=>{},
    onContinue:()=>{},
  }));
  assert.match(html,/Before we begin, does this house have any /);
  assert.match(html,/third-party certifications\?/);
  assert.match(html,/None known/);
  for (const program of programs) assert.match(html,new RegExp(program.name));
  assert.match(html,/<option value="none-known" selected="">None known<\/option>/);
  assert.doesNotMatch(html,/<button[^>]+disabled=""[^>]*>Begin analysis/);
});

test('the certification question keeps third-party together on its second line', async t => {
  const server = await createServer({root:fileURLToPath(new URL('..',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  t.after(() => server.close());
  const {default:CertificationGateway} = await server.ssrLoadModule('/src/CertificationGateway.jsx');
  const html = renderToStaticMarkup(React.createElement(CertificationGateway,{
    level:'inclusive', catalogState:{data:{programs}}, onCancel:()=>{}, onContinue:()=>{},
  }));
  const css = await import('node:fs').then(({readFileSync}) => readFileSync(new URL('./certificationGateway.css',import.meta.url),'utf8'));
  assert.match(html,/any <span class="certificationGatewayTitleSecondLine">third-party certifications\?<\/span>/);
  assert.match(css,/\.certificationGatewayTitleSecondLine\s*\{[\s\S]*display:\s*block;[\s\S]*white-space:\s*nowrap;/);
});

test('an offline catalog still permits immediate analysis and certification selection', async t => {
  const server = await createServer({root:fileURLToPath(new URL('..',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  t.after(() => server.close());
  const [{default:CertificationGateway},{fallbackCertificationCatalog}] = await Promise.all([
    server.ssrLoadModule('/src/CertificationGateway.jsx'),
    server.ssrLoadModule('/src/certificationCatalogFallback.js'),
  ]);
  const html = renderToStaticMarkup(React.createElement(CertificationGateway,{
    level:'inclusive',
    catalogState:{data:fallbackCertificationCatalog,error:'Using the built-in certification list.'},
    onCancel:()=>{},
    onContinue:()=>{},
  }));
  assert.match(html,/WaterSense labeled homes/);
  assert.match(html,/Wildfire Prepared Home/);
  assert.match(html,/Begin analysis/);
  assert.doesNotMatch(html,/<button[^>]+disabled=""[^>]*>Begin analysis/);
});

test('the gateway action describes the next action instead of repeating the chosen analysis level', async t => {
  const server = await createServer({root:fileURLToPath(new URL('..',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  t.after(() => server.close());
  const {gatewayActionLabel} = await server.ssrLoadModule('/src/CertificationGateway.jsx');
  assert.equal(gatewayActionLabel(''), 'Begin analysis');
  assert.equal(gatewayActionLabel('none-known'), 'Begin analysis');
  assert.equal(gatewayActionLabel('watersense-homes'), 'Apply certification and begin');
});

test('every certification can produce a complete edition and level choice', async () => {
  const [{fallbackCertificationCatalog},{certificationSelectionDetails}] = await Promise.all([
    import('./certificationCatalogFallback.js'),
    import('./certificationGateway.js'),
  ]);
  for (const program of fallbackCertificationCatalog.programs) {
    const initial = certificationSelectionDetails(program.id, fallbackCertificationCatalog);
    const edition = initial.edition || program.editions[0].id;
    const selectedEdition = program.editions.find(item => item.id === edition);
    const level = initial.level || selectedEdition.levels[0];
    const complete = certificationSelectionDetails(program.id, fallbackCertificationCatalog, edition, level);
    assert.equal(complete.complete, true, program.id);
    assert.deepEqual(complete.payload, {programId:program.id,edition,level});
  }
});

test('multi-path certifications require the missing pathway choices', async () => {
  const [{fallbackCertificationCatalog},{certificationSelectionDetails}] = await Promise.all([
    import('./certificationCatalogFallback.js'),
    import('./certificationGateway.js'),
  ]);
  const wildfire = certificationSelectionDetails('wildfire-prepared-home', fallbackCertificationCatalog);
  assert.equal(wildfire.edition, '2025-12');
  assert.equal(wildfire.level, '');
  assert.equal(wildfire.complete, false);
  assert.deepEqual(wildfire.levels, ['Base','Plus']);

  const passive = certificationSelectionDetails('passive-house', fallbackCertificationCatalog);
  assert.equal(passive.edition, '');
  assert.equal(passive.complete, false);
  assert.ok(passive.editions.length > 1);
});

test('the live local preview is configured to use the hosted certification API', async () => {
  const {readFileSync} = await import('node:fs');
  const packageJson = JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
  const liveEnvironment = readFileSync(new URL('../live-preview.env',import.meta.url),'utf8');
  assert.equal(packageJson.scripts['dev:live'], 'node --env-file=live-preview.env ./node_modules/vite/bin/vite.js');
  assert.match(liveEnvironment,/^VITE_API_BASE_URL=https:\/\/vpsf-api\.onrender\.com\s*$/m);
});

test('an unambiguous WaterSense selection attaches its recognized edition and level', async () => {
  const {homeWithCertificationChoice} = await import('./certificationGateway.js');
  const home = {address:'12 Main Street',city:'Boston',state:'MA',zip:'02110',certifications:[]};
  assert.strictEqual(homeWithCertificationChoice(home,'none-known'),home);
  const catalog = {programs:[{id:'watersense-homes',name:'WaterSense labeled homes',editions:[{id:'2.0',label:'2.0',levels:['Certified']}]}]};
  const selected = homeWithCertificationChoice(home,'watersense-homes',catalog);
  assert.equal(selected.certifications.length,1);
  assert.equal(selected.certifications[0].programId,'watersense-homes');
  assert.equal(selected.certifications[0].edition,'2.0');
  assert.equal(selected.certifications[0].level,'Certified');
  assert.equal(selected.certifications[0].propertyAddress,'12 Main Street');
  assert.deepEqual(home.certifications,[]);
});

test('a multi-path Passive House selection keeps the chosen edition and level', async () => {
  const {homeWithCertificationChoice} = await import('./certificationGateway.js');
  const home = {address:'12 Main Street',certifications:[]};
  const catalog = {programs:[{id:'passive-house',editions:[
    {id:'phius',levels:['CORE Performance','ZERO Performance']},
    {id:'phi',levels:['Classic','Plus','Premium']},
  ]}]};
  const selected = homeWithCertificationChoice(home,{programId:'passive-house',edition:'phi',level:'Plus'},catalog);
  assert.equal(selected.certifications[0].edition,'phi');
  assert.equal(selected.certifications[0].level,'Plus');
});

test('analysis buttons enter the certification stage before the listing stage', async () => {
  const addressPhoto = await import('node:fs').then(({readFileSync}) => readFileSync(new URL('./AddressPhoto.jsx',import.meta.url),'utf8'));
  assert.match(addressPhoto,/dispatchGateway\(\{type:'choose-analysis',level:'inclusive'\}\)/);
  assert.match(addressPhoto,/<CertificationGateway/);
  assert.match(addressPhoto,/onContinue=\{selection => dispatchGateway\(\{type:'choose-certification',selection\}\)\}/);
  assert.match(addressPhoto,/<ListingGateway/);
});

test('both analysis paths present certification-effective data before scoring', async () => {
  const app = await import('node:fs').then(({readFileSync}) => readFileSync(new URL('./App.jsx',import.meta.url),'utf8'));
  assert.match(app,/presentationInput\(presentationInput\(home,\s*certificationPreview\.data\),\s*apiResult\)/);
  assert.match(app,/<BroadReview home=\{effectiveHome\}/);
  assert.match(app,/<DesktopPillarWizard home=\{effectiveHome\}/);
  assert.match(app,/<InclusiveEvidence home=\{effectiveHome\}/);
});

test('mobile gateway is contained by the phone shell instead of the browser viewport', async () => {
  const css = await import('node:fs').then(({readFileSync}) => readFileSync(new URL('./certificationGateway.css',import.meta.url),'utf8'));
  assert.match(css,/\.app\[data-view-mode="mobile"\] \.certificationGatewayBackdrop\s*\{[\s\S]*position:\s*absolute/);
  assert.match(css,/\.app\[data-view-mode="mobile"\] \.certificationGateway\s*\{[\s\S]*width:\s*100%/);
});
