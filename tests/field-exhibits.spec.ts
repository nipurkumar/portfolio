import {expect,test,type Page} from '@playwright/test';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';

const shots='screenshots/rebuild-04';
const screenshotTimeout=30_000;
const exhibits=['worksync','fras','aws-investigation','insider-threat'] as const;
const status=(page:Page)=>page.locator('.lab-status');
const click=(page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click();
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
test.use({actionTimeout:9_000});
test.beforeEach(async({page})=>{
 await mkdir(shots,{recursive:true});
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'reduce'});
});

async function sceneReady(page:Page){
 const stage=page.locator('.exhibit-stage');
 await stage.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
 await expect(stage).toHaveAttribute('data-ready','true');
 return stage;
}
async function capture(page:Page,slug:string){
 await page.locator('.exhibit-stage').evaluate(node=>node.scrollIntoView({block:'center'}));
 await page.locator('.exhibit-stage').screenshot({path:`${shots}/${slug}-desktop-scene.png`,timeout:screenshotTimeout});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`${shots}/${slug}-desktop.png`,fullPage:true,timeout:screenshotTimeout});
}

test('WorkSync rejects out-of-order actions and settles the approved revision once',async({page})=>{
 await page.goto('/projects/worksync');
 const stage=await sceneReady(page);
 const before=await stage.locator('canvas').screenshot();
 await click(page,'Release payment');
 await expect(status(page)).toContainText('Requires Approved');
 await page.getByLabel('Job title').fill('');
 await click(page,'Create job');
 await expect(status(page)).toContainText('Enter a job title');
 await page.getByLabel('Job title').fill('Training contract');
 for(const action of ['Create job','Submit application','Select freelancer','Fund escrow'])await click(page,action);
 await expect(page.getByLabel('Simulated balances')).toContainText('40');
 await click(page,'Submit work and hash');
 await expect(page.locator('.digest code')).toHaveText(digest('WorkSync example deliverable v1'));
 await click(page,'Reject work');
 await click(page,'Submit work and hash');
 await expect(status(page)).toContainText('Change the synthetic work');
 await click(page,'Release payment');
 await expect(status(page)).toContainText('Requires Approved');
 await page.getByLabel('Synthetic work').fill('Approved revision');
 for(const action of ['Submit work and hash','Approve work','Release payment'])await click(page,action);
 await expect(page.locator('.digest code')).toHaveText(digest('Approved revision'));
 await expect(page.locator('.balance-tape')).toContainText('Settled');
 await expect(page.getByRole('table').locator('tbody tr').last()).toContainText('Escrow paid freelancer');
 await click(page,'Release payment');
 await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(9);
 await click(page,'Distributed storage');
 await expect(page.getByRole('button',{name:'Distributed storage'})).toHaveAttribute('aria-pressed','true');
 expect(before.equals(await stage.locator('canvas').screenshot())).toBe(false);
 await capture(page,'worksync');
 await click(page,'Reset demonstration');
 await expect(page.getByText('No transactions recorded.')).toBeVisible();
 await expect(page.locator('.balance-tape')).toContainText('Draft');
});

test('FRAS scores vectors, exposes all matching outcomes and rejects duplicate attendance',async({page})=>{
 await page.goto('/projects/fras');
 const stage=await sceneReady(page);
 const before=await stage.locator('canvas').screenshot();
 await page.getByLabel('Synthetic identity').selectOption('2');
 await click(page,'Generate and compare');
 await expect(page.locator('.match-output strong')).toHaveText('Accepted');
 await expect(page.locator('.match-output').getByText('Cato')).toBeVisible();
 await page.getByRole('slider',{name:'Similarity threshold'}).press('End');
 await expect(page.locator('.match-output strong')).toHaveText('Rejected');
 await click(page,'Record attendance');
 await expect(status(page)).toContainText('requires an accepted match');
 await page.getByRole('slider',{name:'Similarity threshold'}).press('Home');
 await page.getByLabel('Sample profile').selectOption('1');
 await click(page,'Generate and compare');
 await expect(page.locator('.match-output strong')).toHaveText('Ambiguous');
 await page.getByLabel('Sample profile').selectOption('2');
 await click(page,'Generate and compare');
 await expect(page.locator('.match-output strong')).toHaveText('Rejected');
 await page.getByLabel('Sample profile').selectOption('0');
 await click(page,'Generate and compare');
 await page.getByLabel('Session open').uncheck();
 await click(page,'Record attendance');
 await expect(status(page)).toContainText('session is closed');
 await page.getByLabel('Session open').check();
 await click(page,'Record attendance');
 await click(page,'Record attendance');
 await expect(status(page)).toContainText('Duplicate rejected');
 await page.getByRole('combobox',{name:'Attendance session',exact:true}).selectOption('Afternoon lab');
 await click(page,'Record attendance');
 await expect(page.getByLabel('Synthetic attendance records').locator('li')).toHaveCount(2);
 await click(page,'Brow and eyes');
 expect(before.equals(await stage.locator('canvas').screenshot({timeout:screenshotTimeout}))).toBe(false);
 await capture(page,'fras');
 await click(page,'Reset demonstration');
 await expect(page.locator('.match-output')).toHaveCount(0);
 await expect(page.getByLabel('Synthetic attendance records').locator('li')).toHaveCount(0);
});

test('cloud measurements and local model are independently inspectable with no request traffic',async({page})=>{
 await page.goto('/projects/aws-investigation');
 const stage=await sceneReady(page);
 const before=await stage.locator('canvas').screenshot();
 const network:string[]=[];
 page.on('request',request=>{if(['fetch','xhr'].includes(request.resourceType()))network.push(request.url());});
 await page.getByLabel('Documented experiment').selectOption({label:'Rate limiting'});
 await expect(page.locator('tr[data-current="true"]')).toContainText('59.02%');
 await click(page,'Replay documented flows');
 await expect(status(page)).toContainText('300 successful and 432 rejected');
 await page.getByLabel('Documented experiment').selectOption({label:'Controlled multi-source'});
 await expect(page.locator('tr[data-current="true"]')).toContainText('20.00%');
 await page.getByRole('slider',{name:'Events allowed per source'}).press('End');
 await expect(page.locator('.model-counts')).toContainText('72 accepted · 0 rejected');
 await page.getByRole('slider',{name:'Source identities'}).press('Home');
 await page.getByRole('slider',{name:'Events allowed per source'}).press('Home');
 await expect(page.locator('.model-counts')).toContainText('4 accepted · 20 rejected (83.33%)');
 await click(page,'Replay model flows');
 await expect(status(page)).toContainText('locally generated');
 await click(page,'Separate AWS deployment');
 await expect(page.locator('figcaption').first()).toContainText('AWS EC2 deployment and CloudWatch monitoring only');
 await click(page,'CloudWatch');
 await stage.evaluate(node=>node.scrollIntoView({block:'center'}));
 await stage.screenshot({path:`${shots}/aws-deployment-desktop-scene.png`});
 expect(before.equals(await stage.locator('canvas').screenshot())).toBe(false);
 expect(network).toEqual([]);
 await click(page,'Replay documented flows');
 await capture(page,'aws-investigation');
 await click(page,'Reset demonstration');
 await expect(page.locator('tr[data-current="true"]')).toContainText('Baseline');
 await expect(page.locator('.model-counts')).toContainText('48 accepted · 24 rejected');
});

test('forensic chamber hashes sample bytes, exposes FAT32 entries and filters case events',async({page})=>{
 await page.goto('/projects/insider-threat');
 const stage=await sceneReady(page);
 const before=await stage.locator('canvas').screenshot();
 await page.getByLabel('Synthetic evidence source').selectOption({label:'Training USB B'});
 await expect(page.getByText('DEMO-B')).toBeVisible();
 await click(page,'Segment 18');
 expect(await page.getByLabel('Training acquisition segments').getByRole('button').count()).toBe(18);
 await click(page,'Verify sample SHA-256');
 await expect(status(page)).toContainText('hash matched');
 const expected=digest('Portfolio training acquisition | DEMO-B | sample segment 18 of 18\n');
 await expect(page.locator('.hash-compare code')).toHaveText([expected,expected]);
 await page.getByLabel('Modify sample before verifying').check();
 await click(page,'Verify sample SHA-256');
 await expect(status(page)).toContainText('hash mismatch');
 await expect(page.locator('.hash-compare')).toHaveAttribute('data-match','false');
 await click(page,'Budget notes.txt');
 await expect(page.getByText('Synthetic budget notes. Training record only.')).toBeVisible();
 await click(page,'TMP entry');
 await expect(page.getByText('Deleted entry',{exact:true})).toBeVisible();
 await page.getByLabel('Timeline filter').selectOption('Integrity');
 await expect(page.locator('.case-timeline').first().locator('li')).toHaveCount(2);
 await expect(page.getByText('The original Windows event-log export was lost',{exact:false})).toBeVisible();
 expect(before.equals(await stage.locator('canvas').screenshot())).toBe(false);
 await capture(page,'insider-threat');
 await click(page,'Reset demonstration');
 await expect(page.locator('.hash-compare')).toHaveCount(0);
 await expect(page.getByLabel('Timeline filter')).toHaveValue('All events');
});

for(const slug of exhibits){
 test(slug+' renders on mobile and animates on desktop',async({page})=>{
  test.setTimeout(220_000);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:393,height:852});
  await page.goto('/projects/'+slug);
  const stage=await sceneReady(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(393);
  await stage.screenshot({path:`${shots}/${slug}-mobile-scene.png`,timeout:screenshotTimeout});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:`${shots}/${slug}-mobile.png`,fullPage:true,timeout:screenshotTimeout});
  await page.setViewportSize({width:1440,height:1000});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await stage.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(stage).toHaveAttribute('data-motion','ambient');
  if(slug==='aws-investigation'){
   await page.getByLabel('Documented experiment').selectOption({label:'Rate limiting'});
   await click(page,'Replay documented flows');
  }
  await stage.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(stage).toHaveAttribute('data-active','true');
  const bounds=(await stage.boundingBox())!;
  const cdp=await page.context().newCDPSession(page);
  const frames:Buffer[]=[];
  cdp.on('Page.screencastFrame',({data,sessionId})=>{
   void cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
   if(frames.length<9)frames.push(Buffer.from(data,'base64'));
  });
  try{
   await cdp.send('Page.startScreencast',{format:'png',maxWidth:1440,maxHeight:1000,everyNthFrame:1});
   if(slug==='fras'){
    for(const fraction of [.2,.36,.52,.68,.8])await page.mouse.move(bounds.x+bounds.width*fraction,bounds.y+bounds.height*.43);
   }
   await expect.poll(()=>frames.length,{timeout:screenshotTimeout}).toBe(9);
  }finally{
   await cdp.send('Page.stopScreencast');
   await cdp.detach();
  }
  expect(frames.slice(1).some(frame=>!frame.equals(frames[0]))).toBe(true);
  await Promise.all(frames.map((frame,i)=>writeFile(`${shots}/${slug}-motion-${i}.png`,frame)));
  expect(errors).toEqual([]);
 });
}
