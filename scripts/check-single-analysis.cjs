const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const shot=name=>path.resolve(__dirname,'../.impeccable/review',name);
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try { for(const width of [1440,390]) {
 const page=await browser.newPage({viewport:{width,height:1000}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({programs:[],home:{address:'53017 Double View Lane',city:'Idyllwild',state:'CA',demoScenario:'hardie',provenance:{}}})}));
 await page.goto('http://127.0.0.1:5193/?view='+ (width>720?'desktop':'mobile'));
 await page.getByRole('button',{name:'Start the Calculation!'}).click();
 await page.getByRole('heading',{name:'What you will learn:'}).waitFor();
 assert.equal(await page.locator('.propertyAnalysisOverview img').count(),1);
 assert.equal(await page.getByRole('button',{name:'Start Analysis',exact:true}).count(),1);
 assert.equal(await page.getByText(/Superior|Start Basic|Depth of Scoring Desired/).count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:shot('analysis-'+width+'.png'),fullPage:true});
 await page.getByRole('button',{name:'Start Analysis',exact:true}).scrollIntoViewIfNeeded();
 await page.screenshot({path:shot('analysis-bottom-'+width+'.png'),fullPage:true});
 await page.getByRole('button',{name:'Start Analysis',exact:true}).click();
 await page.getByRole('dialog').waitFor();
 await page.getByRole('button',{name:'Begin analysis',exact:true}).click();
 await page.getByRole('heading',{name:'Is there an existing real estate listing for this property?'}).waitFor();
 await page.getByRole('button',{name:'No',exact:true}).click();
 await page.getByRole('heading',{name:width>720?'Energy':'Document Your Home',exact:true}).waitFor({timeout:10000});
 await page.getByRole('button',{name:'Upload Documents/Photos',exact:true}).click();
 await page.getByRole('group',{name:'Upload type'}).waitFor();
 await page.screenshot({path:shot('upload-'+width+'.png'),fullPage:true});
 await page.getByRole('button',{name:'Home photos',exact:true}).click();
 await page.getByRole('button',{name:/Analyze selected photos/}).waitFor();
 await page.getByRole('button',{name:'Documents & equipment labels',exact:true}).click();
 await page.getByRole('button',{name:'Read documents',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Analyze my Photos',exact:true}).count(),0);
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(width+' passed single-property overview and full-analysis gateway');await page.close();
} } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
