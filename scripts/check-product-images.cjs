const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const catalog=await (await fetch('https://vpsf-api.onrender.com/api/products/recommendations')).json();
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {for(const [width,mode] of [[390,'mobile'],[1440,'desktop']]) {
  const page=await browser.newPage({viewport:{width,height:1000}});
  page.setDefaultTimeout(15000);
  await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(r.request().url().includes('/products/recommendations')?catalog:[])}));
  await page.goto('http://127.0.0.1:5193/?view='+mode);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.getByText('Products & Value',{exact:true}).click();
  await page.getByRole('button',{name:'Recommended Products',exact:true}).click();
  await page.getByRole('button',{name:'Browse all products',exact:true}).click();
  while(await page.getByRole('button',{name:/Show more products/}).count()) await page.getByRole('button',{name:/Show more products/}).click();
  const images=await page.locator('.productList img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
   img.loading='eager';try{await img.decode();}catch{}
   return {src:img.src,loaded:img.naturalWidth>0,fit:getComputedStyle(img).objectFit};
  })));
  const failures=images.filter(i=>!i.loaded||i.fit!=='contain');
  console.log(JSON.stringify({mode,products:await page.locator('.productList article').count(),images:images.length,failures}));
  assert.equal(failures.length,0);
  await page.locator('.adviceFilters label').filter({hasText:'Pillar'}).locator('select').selectOption('energy');
  assert.match(await page.locator('.productList article').first().innerText(),/Trane 15 Single-Stage/);
  await page.locator('.productList article').first().getByRole('button',{name:'More Details'}).click();
  const hero=page.locator('.productHeroCard img');await hero.evaluate(img=>img.decode());
  assert.equal(await hero.evaluate(img=>getComputedStyle(img).objectFit),'contain');
  await page.screenshot({path:'output/trane-product-'+mode+'.png',fullPage:true});
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
