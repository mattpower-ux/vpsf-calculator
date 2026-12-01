// Run against a production preview. Provide Playwright through NODE_PATH if not installed locally.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = process.env.ADMIN_PREVIEW_URL || 'http://127.0.0.1:5192';
const model = {version:'audit-test',certificationLibraryVersion:'certifications-v3',pillars:{energy:200,water:100,health:200,resilience:200,carbon:150,financial:100,community:50},factors:[],customFields:[]};
(async () => {
 const browser = await chromium.launch({channel:'chrome',headless:true});
 try {
  const page = await browser.newPage();
  const reads = [], failures = [];
  let failModel = true;
  await page.route('**/api/**', async route => {
   const request = route.request(), url = new URL(request.url()), path = url.pathname;
   reads.push({path,origin:url.origin,method:request.method()});
   if (path.endsWith('/scoring/model') && failModel) { failModel = false; return route.fulfill({status:503,json:{detail:'Temporary outage'}}); }
   if(path.endsWith('/scoring/candidates')) return route.fulfill({status:503,json:{detail:'Candidate suggestions unavailable'}});
   let data = [];
   if(path.endsWith('/session')) data={token:'test-session'};
   if(path.endsWith('/scoring/model')) data=model;
   if(path.endsWith('/scoring/draft')) data={model:{...model,certificationLibraryVersion:null},revision:1};
   if(path.endsWith('/certifications')) data={library:{version:'test',programs:[{id:'test-program',name:'Test program',editions:[]}]},revision:1};
   await route.fulfill({json:data});
  });
  await page.goto(`${origin}/?admin=true`);
  await page.getByPlaceholder('Passcode').fill('test-only');
  await page.getByRole('button',{name:'Unlock Admin'}).click();
  await page.getByRole('button',{name:'Scores and Weighting',exact:true}).click();
  await page.getByRole('button',{name:'Retry loading scoring rules'}).click();
  await page.getByRole('heading',{name:'Point budget'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Publish',exact:true}).isDisabled(),true);
  await page.getByRole('spinbutton').first().fill('190');
  await page.getByPlaceholder('Factor name',{exact:true}).fill('Unfinished factor');
  const before = reads.filter(r=>r.path.includes('/scoring/')).length;
  await page.getByRole('button',{name:'Properties',exact:true}).click();
  await page.getByRole('button',{name:'Scores and Weighting',exact:true}).click();
  await page.getByRole('heading',{name:'Point budget'}).waitFor();
  try { assert.equal(await page.getByRole('spinbutton').first().inputValue(),'190'); assert.equal(await page.getByPlaceholder('Factor name',{exact:true}).inputValue(),'Unfinished factor'); assert.equal(reads.filter(r=>r.path.includes('/scoring/')).length,before); } catch(e) { failures.push('Navigation loses editor state or refetches scoring: '+e.message); }
  await page.getByRole('button',{name:'Certifications',exact:true}).click();
  await page.getByRole('button',{name:/Test program/}).waitFor();
  try { assert.equal(reads.find(r=>r.path.endsWith('/certifications')).origin,'https://vpsf-api.onrender.com'); } catch(e) { failures.push('Production certification API points to the wrong host: '+e.message); }
  await page.getByRole('button',{name:'Properties',exact:true}).click();
  await page.getByRole('button',{name:'Certifications',exact:true}).click();
  await page.getByRole('button',{name:/Test program/}).waitFor();
  try { assert.equal(reads.filter(r=>r.path.endsWith('/certifications')).length,1); } catch(e) { failures.push('Certification library refetched on navigation: '+e.message); }
  await page.getByRole('button',{name:'Scores and Weighting',exact:true}).click();
  try { assert.equal(await page.getByRole('button',{name:'Publish',exact:true}).isDisabled(),true); } catch(e) { failures.push('Obsolete scoring draft still offers Publish: '+e.message); }
  await page.getByRole('button',{name:'Properties',exact:true}).click();
  const queriesBefore = reads.filter(r=>r.path.endsWith('/property-queries')).length;
  await page.getByRole('button',{name:'Refresh data'}).click();
  await page.getByRole('button',{name:'Refresh data'}).waitFor();
  assert.equal(reads.filter(r=>r.path.endsWith('/property-queries')).length,queriesBefore+1);
  assert.deepEqual(failures,[]);
  console.log('PASS: production API host, retained editor state, scoring and certification reads reused on navigation');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

