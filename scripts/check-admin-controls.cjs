const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:Number(process.env.ADMIN_TEST_WIDTH||1440),height:1000}});
 const products=[{id:'p1',brand:'Acme',product:'Heat pump',pillar:'Energy',category:'HVAC',weight:'Standard'},{id:'p2',brand:'Water Co',product:'Faucet',pillar:'Water',category:'Fixtures',weight:'Standard'}];
 let failWeight=true,failQueries=false;const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',async route=>{
  const req=route.request(),u=new URL(req.url());let data=[];
  if(u.pathname.endsWith('/session'))data={token:'test'};
  if(u.pathname.endsWith('/property-queries')){
   if(failQueries)return route.fulfill({status:503,json:{detail:'Temporary outage'}});
   data=[{id:1,address:'Test street',maxScreen:29,maxScreenLabel:'Unknown',vpsfScore:0,productClicks:0}];
  }
  if(u.pathname.endsWith('/products')){
   if(req.method()==='POST'){const p={...req.postDataJSON(),id:'custom-test',weight:'Hidden'};products.push(p);data=p;}else data=products;
  }
  if(u.pathname.endsWith('/weighting')){
   if(failWeight){failWeight=false;return route.fulfill({status:503,json:{detail:'Save unavailable'}});}
   const p=products.find(p=>u.pathname.includes('/'+p.id+'/'));p.weight=u.searchParams.get('weight');data=p;
  }
  if(u.pathname.endsWith('/overview'))data={queries:1,productClicks:7,scoreRuns:3,averageScore:0,leads:2,products:2,sessions:1,scope:'All stored records',generatedAt:'2026-12-01T00:00:00Z'};
  if(u.pathname.endsWith('/system-status'))data={modelVersion:'current',certificationLibraryVersion:'v3',emailConfigured:true};
  await route.fulfill({json:data});
 });
 await page.goto('http://127.0.0.1:5192/?admin=true');
 await page.getByPlaceholder('Passcode').fill('test-only');await page.getByRole('button',{name:'Unlock Admin'}).click();
 await page.getByText('Test street',{exact:true}).waitFor();
 assert.ok((await page.getByRole('table').first().innerText()).includes('Superior analysis'));
 assert.ok(!(await page.getByRole('table').first().innerText()).includes('Not scored'));
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV',exact:true}).click();assert.equal((await download).suggestedFilename(),'vpsf-property-queries.csv');
 failQueries=true;await page.getByRole('button',{name:'Refresh data'}).click();await page.getByText('queries: Temporary outage',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Unlock Admin'}).count(),0);
 await page.getByRole('button',{name:'Products',exact:true}).click();
 await page.getByPlaceholder('Search brand or product...').fill('HVAC');assert.equal(await page.getByRole('combobox',{name:'Recommendation weighting'}).count(),1);
 await page.getByRole('combobox',{name:'Recommendation weighting'}).selectOption('Priority');await page.getByText(/Could not save Heat pump/).waitFor();assert.equal(await page.getByRole('combobox',{name:'Recommendation weighting'}).inputValue(),'Standard');
 await page.getByRole('button',{name:'Hide',exact:true}).click();await page.getByRole('button',{name:'Restore',exact:true}).waitFor();assert.equal(products[0].weight,'Hidden');
 await page.getByRole('button',{name:'Restore',exact:true}).click();await page.getByRole('button',{name:'Hide',exact:true}).waitFor();assert.equal(products[0].weight,'Standard');
 await page.getByRole('button',{name:'Add Product',exact:true}).click();await page.getByLabel('brand',{exact:true}).fill('Test');await page.getByLabel('product',{exact:true}).fill('New system');await page.getByLabel('category',{exact:true}).fill('HVAC');await page.getByRole('button',{name:'Create hidden product'}).click();await page.getByText(/Product added as Hidden/).waitFor();assert.equal(products.at(-1).weight,'Hidden');
 await page.getByRole('button',{name:'Dashboard',exact:true}).click();await page.getByText('All stored records.',{exact:false}).waitFor();assert.ok(!(await page.getByRole('main').first().innerText()).includes('+22%'));
 await page.getByRole('button',{name:'Activity',exact:true}).click();await page.getByText(/Sessions are anonymous browser sessions/).waitFor();
 await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByText('Configured',{exact:true}).waitFor();
 await page.screenshot({path:`output/admin-controls-${process.env.ADMIN_TEST_WIDTH||1440}.png`,fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errors,[]);console.log('PASS: CSV, historical labels, zero scores, transient error recovery, search, failed-save feedback, Hide/Restore, hidden product creation, real dashboard/activity and system status');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
