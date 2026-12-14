import {expect,test,type Page} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {projects} from '../src/content';

const shots='screenshots/rebuild-03';
test.use({actionTimeout:8000});
test.beforeEach(async({page})=>{
 await mkdir(shots,{recursive:true});
 await page.setViewportSize({width:1366,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
});
async function ready(page:Page){
 const viewport=page.locator('.exhibit-stage');
 await viewport.scrollIntoViewIfNeeded();
 await expect(viewport).toHaveAttribute('data-ready','true');
 return viewport;
}
const click=(page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click();
const status=(page:Page)=>page.getByRole('status');

test('museum shows all seven entrances and travels between selections',async({page})=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.goto('/projects');
 const stage=await ready(page);
 const frame=await stage.locator('canvas').screenshot();
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`${shots}/museum.png`,fullPage:true});
 const chooser=page.getByRole('navigation',{name:'Choose an exhibition'});
 for(const project of projects){
  await chooser.getByRole('button',{name:project.name,exact:true}).click();
  await expect(page.getByRole('link',{name:'Enter exhibition'})).toHaveAttribute('href','/projects/'+project.slug);
 }
 await chooser.getByRole('button',{name:'NocTyraX'}).click();
 await expect(chooser.getByRole('button',{name:'NocTyraX'})).toHaveAttribute('aria-pressed','true');
 expect(frame.equals(await stage.locator('canvas').screenshot())).toBe(false);
 await chooser.getByRole('button',{name:'NocTyraX'}).press('ArrowRight');
 await expect(chooser.getByRole('button',{name:'EviNexus'})).toHaveAttribute('aria-pressed','true');
 await chooser.getByRole('button',{name:'EviNexus'}).press('Home');
 await expect(page.getByRole('button',{name:'Overview'})).toHaveAttribute('aria-pressed','true');
 await stage.locator('canvas').click({position:{x:Math.floor((await stage.boundingBox())!.width/2),y:Math.floor((await stage.boundingBox())!.height*.48)}});
 await expect(page.getByRole('link',{name:'Enter exhibition'})).toBeVisible();
 await page.getByRole('link',{name:'Enter exhibition'}).click();
 await expect(page).toHaveURL(/\/projects\//);
 expect(errors).toEqual([]);
});

test('NocTyraX completes a real synthetic investigation and independent approval',async({page})=>{
 await page.goto('/projects/noctyrax');
 const scene=await ready(page);
 await click(page,'Evaluate rule');
 await expect(status(page)).toContainText('ingested event');
 await page.getByLabel('Telemetry sample').selectOption('routine');
 await click(page,'Ingest event');
 await click(page,'Evaluate rule');
 await expect(status(page)).toContainText('No alert');
 await page.getByLabel('Telemetry sample').selectOption('process');
 await click(page,'Ingest event');
 await page.getByLabel('Telemetry sample').selectOption('login');
 await click(page,'Ingest event');
 await click(page,'Evaluate rule');
 await click(page,'Triage alert');
 await click(page,'Escalate alert');
 await click(page,'Open incident');
 await expect(page.getByRole('button',{name:'Unusual process inventory event'})).toBeVisible();
 await click(page,'Attach evidence');
 await click(page,'Request simulated response');
 await click(page,'Approve request');
 await expect(status(page)).toContainText('independent supervisor');
 await page.getByLabel('Demonstration role').selectOption('supervisor');
 await click(page,'Approve request');
 await expect(status(page)).toContainText('No action was executed');
 await expect(page.locator('summary').filter({hasText:'Investigation timeline'})).toBeVisible();
 await expect(page.locator('.case-links').getByRole('link',{name:'GitHub'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Live application'})).toHaveAttribute('href','https://noctyrax.vercel.app');
 await scene.scrollIntoViewIfNeeded();
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`${shots}/noctyrax.png`,fullPage:true,timeout:30_000});
 await click(page,'Reset demonstration');
 await expect(page.getByText('Open an incident first.',{exact:true})).toHaveCount(0);
 await expect(page.getByText('Escalate a matching alert',{exact:false})).toBeVisible();
});

test('EviNexus preserves registered evidence through custody, versioning, and mismatch',async({page})=>{
 await page.goto('/projects/evinexus');
 await ready(page);
 await page.getByLabel('Evidence item').selectOption('E-102');
 await click(page,'Register evidence');
 await expect(status(page)).toContainText('Calculate a digest');
 await click(page,'Calculate SHA-256');
 await expect(page.locator('.digest code').first()).toHaveText(/^[a-f0-9]{64}$/);
 await click(page,'Register evidence');
 await expect(status(page)).toContainText('immutable version 1');
 await page.getByLabel('Transfer as').selectOption('Review examiner');
 await click(page,'Transfer custody');
 await expect(status(page)).toContainText('Only the current custodian');
 await page.getByLabel('Transfer as').selectOption('Collection analyst');
 await click(page,'Transfer custody');
 await expect(status(page)).toContainText('Review examiner');
 await click(page,'Create new version');
 await expect(page.getByLabel('Registered version')).toHaveValue('2');
 await click(page,'Compare hashes');
 await expect(page.getByRole('heading',{name:'Hashes match'})).toBeVisible();
 await click(page,'Modify separate copy');
 await click(page,'Compare hashes');
 await expect(page.getByRole('heading',{name:'Hash mismatch'})).toBeVisible();
 await expect(page.getByText('Collection analyst · Transferred custody',{exact:false})).toBeVisible();
 await expect(page.getByRole('link',{name:'GitHub'})).toHaveAttribute('href','https://github.com/nipurkumar/EviNexus');
 await expect(page.getByRole('link',{name:'Live application'})).toHaveAttribute('href','https://evinexus.vercel.app');
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`${shots}/evinexus.png`,fullPage:true});
 await page.getByLabel('Registered version').selectOption('1');
 await click(page,'Compare hashes');
 await expect(page.getByRole('heading',{name:'Hashes match'})).toBeVisible();
 await click(page,'Reset demonstration');
 await expect(page.getByLabel('Evidence item')).toHaveValue('E-101');
});

test('ScanChain records actual cryptography, rejection and sender trust',async({page})=>{
 await page.goto('/projects/scanchain');
 await ready(page);
 await page.getByLabel('Recipient',{exact:true}).selectOption('ALPHA');
 await click(page,'Encrypt, inspect and record');
 await expect(status(page)).toContainText('different participants');
 await page.getByLabel('Recipient',{exact:true}).selectOption('BRAVO');
 await click(page,'Encrypt, inspect and record');
 await expect(status(page)).toContainText('Message accepted');
 await expect(page.getByLabel('ALPHA trust score')).toHaveAttribute('value','51');
 await page.locator('summary').filter({hasText:'Browser cryptography output'}).click();
 await expect(page.getByText('Local decryption verified:',{exact:false})).toBeVisible();
 await page.getByLabel('Synthetic attachment').selectOption('marker');
 await click(page,'Encrypt, inspect and record');
 await expect(status(page)).toContainText('Synthetic marker blocked');
 await expect(page.getByLabel('ALPHA trust score')).toHaveAttribute('value','41');
 await expect(page.getByLabel('Inspect record')).toHaveValue('2');
 await expect(page.getByRole('link',{name:'GitHub'})).toHaveAttribute('href','https://github.com/nipurkumar/ScanChain');
 await expect(page.getByRole('link',{name:'Live application'})).toHaveAttribute('href','https://scanchain.vercel.app');
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`${shots}/scanchain.png`,fullPage:true});
 await click(page,'Reset demonstration');
 await expect(page.getByLabel('ALPHA trust score')).toHaveAttribute('value','50');
 await expect(page.getByLabel('Inspect record')).toHaveCount(0);
});

test('mobile controls work and exhibits suspend offscreen with real motion when enabled',async({page})=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:844});
 for(const route of ['projects','projects/noctyrax','projects/evinexus','projects/scanchain']){
  await page.goto('/'+route);
  const scene=await ready(page);
  await expect(scene).toHaveAttribute('data-motion','reduced');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({path:`${shots}/mobile-${route.split('/').at(-1)}.png`});
 }
 await page.emulateMedia({reducedMotion:'no-preference'});
 const stage=await ready(page);
 const first=await stage.locator('canvas').screenshot({path:`${shots}/motion-a.png`});
 const second=await stage.locator('canvas').screenshot({path:`${shots}/motion-b.png`});
 expect(first.equals(second)).toBe(false);
 await page.getByRole('navigation',{name:'Other exhibitions'}).scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-active','false');
 for(const name of ['Project museum','ScanChain','Project museum','NocTyraX']){
  if(name==='Project museum'){
   await page.getByRole('link',{name,exact:true}).first().click();
   await expect(page).toHaveURL(/\/projects$/);
  }else{
   await page.locator('#project-directory').getByRole('link',{name,exact:true}).click();
   await expect(page).toHaveURL(new RegExp('/'+name.toLowerCase()+'$'));
  }
  await ready(page);
  await expect(page.locator('canvas')).toHaveCount(1);
 }
 expect(errors).toEqual([]);
});
