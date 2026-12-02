const {chromium}=require('playwright');
const assert=require('node:assert/strict');const path=require('node:path');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});
try {for(const width of [1440,390]) {const page=await browser.newPage({viewport:{width,height:1000}});
page.on('pageerror',e=>console.log('PAGE ERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text())});page.setDefaultTimeout(10000);
await page.route('**/confidence-check',r=>r.fulfill({contentType:'text/html',body:`<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">
import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
const React=(await import('/node_modules/.vite/deps/react.js')).default;const {createRoot}=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;const {default:DataConfidence}=await import('/src/DataConfidence.jsx');const {evidenceGroups}=await import('/src/analysisCompleteness.js');
const full={provenance:{}};for(const f of evidenceGroups.flatMap(g=>g.fields)){full[f.key]='Confirmed';full.provenance[f.key]={origin:'user-confirmed'};}full.wildfire={status:'available',nationalPercentile:50};full.epaWalkability={status:'available',value:10};
const partial=structuredClone(full);for(const f of evidenceGroups.flatMap(g=>g.fields).slice(24)){delete partial.provenance[f.key];}
createRoot(document.getElementById('root')).render(React.createElement('main',{style:{maxWidth:580,margin:'24px auto',padding:16,fontFamily:'Arial, sans-serif',background:'#f2f7f4'}},[{},partial,full].map((home,i)=>React.createElement(DataConfidence,{key:i,home,onReview:()=>{}}))));
</script></body></html>`}));
await page.goto('http://127.0.0.1:5194/confidence-check');await page.getByRole('meter').nth(2).waitFor();
assert.equal(await page.getByRole('meter').nth(0).getAttribute('aria-valuenow'),'0');
assert.equal(await page.getByRole('meter').nth(2).getAttribute('aria-valuenow'),'47');
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
await page.screenshot({path:path.resolve(__dirname,'../.impeccable/review/confidence-'+width+'.png'),fullPage:true});
console.log(width+' confidence 0%, partial, 100% passed');await page.close();}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
