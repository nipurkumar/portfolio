import { chromium,firefox,webkit } from '@playwright/test';
import { strict as assert } from 'node:assert';
import { mkdir,writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const [address,output='screenshots/release/cross-engine.json']=process.argv.slice(2);
if(!address)throw new Error('Pass the running production URL as the first argument.');

const engines={chromium,firefox,webkit};
const paths=['/','/about','/education','/experience','/skills','/projects','/projects/noctyrax',
 '/projects/evinexus','/projects/scanchain','/projects/worksync','/projects/fras',
 '/projects/aws-investigation','/projects/insider-threat','/certifications','/achievements','/resume','/contact'];
const report=[];
for(const [name,engine] of Object.entries(engines)){
 const result={engine:name,version:null,routes:0,scenes:{},scenarios:[],failures:[]};
 report.push(result);
 let browser;
 try{
  browser=await engine.launch(name==='chromium'?{
   executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
   args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  }:{});
 }catch(error){
  result.failures.push('Browser launch: '+error.message);
  continue;
 }
 try{
  result.version=browser.version();
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const go=path=>page.goto(address+path,{waitUntil:'domcontentloaded',timeout:35000});
  const button=name=>page.getByRole('button',{name,exact:true});
  const verify=async(name,action)=>{
   try{await action();result.scenarios.push(name);}
   catch(error){result.failures.push(name+': '+error.message);}
  };
  for(const route of paths){
   await verify(route,async()=>{
    const response=await go(route);
    assert.equal(response.status(),200);
    await page.locator('main h1').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    result.routes++;
   });
  }
  await verify('visible scene or accessible fallback',async()=>{
   for(const route of ['/','/projects','/projects/fras']){
    await go(route);
    const stage=page.locator('.gateway-stage,.pro-scene,.exhibit-stage').first();
    await stage.evaluate(node=>node.scrollIntoView({block:'center'}));
    await page.waitForFunction(()=>!!document.querySelector('[data-graphics=ready],[data-graphics=unavailable],[data-graphics=lost]'));
    const state=await stage.getAttribute('data-graphics');
    assert.ok(['ready','unavailable','lost'].includes(state));
    result.scenes[route]=state;
    if(state!=='ready')await button('Retry 3D preview').waitFor();
   }
  });
  await verify('keyboard menu, light-mode persistence and history',async()=>{
   await go('/projects');
   await button('Menu').focus();await page.keyboard.press('Enter');
   await page.getByRole('dialog').waitFor();
   await button('Light theme').click();
   await page.keyboard.press('Escape');
   await page.getByRole('dialog').waitFor({state:'hidden'});
   assert.equal(await button('Menu').evaluate(node=>node===document.activeElement),true);
   await page.reload({waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   await button('Menu').click();
   await page.getByRole('dialog').getByRole('link',{name:'Résumé',exact:true}).click();
   await page.waitForURL('**/resume');
   await page.goBack();await page.waitForURL('**/projects');
  });
  await verify('NocTyraX rule evaluation',async()=>{
   await go('/projects/noctyrax#soc-lab');
   await page.getByLabel('Telemetry sample').selectOption('login');
   await button('Ingest event').click();await button('Evaluate rule').click();
   await button('Triage alert').click();
   await page.locator('.lab-status').filter({hasText:/triaged/i}).waitFor();
  });
  await verify('EviNexus SHA-256 registration',async()=>{
   await go('/projects/evinexus#evidence-lab');
   await button('Calculate SHA-256').click();
   await page.locator('.digest code').first().waitFor();
   await button('Register evidence').click();
   await page.locator('.lab-status').filter({hasText:'immutable version 1'}).waitFor();
  });
  await verify('ScanChain AES-GCM round-trip',async()=>{
   await go('/projects/scanchain#scan-lab');
   await button('Encrypt, inspect and record').click();
   await page.locator('.lab-status').filter({hasText:'Message accepted'}).waitFor();
   await page.locator('summary').filter({hasText:'Browser cryptography output'}).click();
   await page.getByText('Local decryption verified:',{exact:false}).waitFor();
  });
  await verify('WorkSync escrow and release',async()=>{
   await go('/projects/worksync#worksync-lab');
   for(const name of ['Create job','Submit application','Select freelancer','Fund escrow','Submit work and hash','Approve work','Release payment'])await button(name).click();
   await page.locator('.lab-status').filter({hasText:'Escrow paid freelancer'}).waitFor();
  });
  await verify('FRAS compare and reject duplicate',async()=>{
   await go('/projects/fras#fras-lab');
   await button('Generate and compare').click();
   await button('Record attendance').click();await button('Record attendance').click();
   await page.locator('.lab-status').filter({hasText:'Duplicate rejected'}).waitFor();
  });
  await verify('Cloud DDoS recorded counts and local model',async()=>{
   await go('/projects/aws-investigation#cloud-results');
   await page.getByLabel('Documented experiment').selectOption({label:'Rate limiting'});
   await page.locator('.experiment-highlight').getByText('59.02%').waitFor();
   await button('Replay model flows').click();
   await page.locator('.lab-status').filter({hasText:'locally generated'}).waitFor();
  });
  await verify('Forensic SHA-256 and mismatch',async()=>{
   await go('/projects/insider-threat#forensic-acquisition');
   await button('Segment 18').click();await button('Verify sample SHA-256').click();
   await page.locator('.lab-status').filter({hasText:'hash matched'}).waitFor();
   await page.getByLabel('Modify sample before verifying').check();
   await button('Verify sample SHA-256').click();
   await page.locator('.lab-status').filter({hasText:'hash mismatch'}).waitFor();
  });
 }finally{
  await browser.close();
  await pause(200);
 }
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(report,null,2)+'\n');
for(const result of report)console.log(result.engine,result.version,result.routes,result.scenarios.length,result.scenes,result.failures);
if(report.some(result=>result.failures.length))process.exitCode=1;
