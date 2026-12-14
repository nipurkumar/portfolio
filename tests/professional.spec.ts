import {expect,test} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const pages=['about','education','experience','skills','certifications','achievements','resume','contact'];
const dir='screenshots/rebuild-02';

test('eight professional pages render their WebGL scenes on desktop',async({page})=>{
 await mkdir(dir,{recursive:true});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.setViewportSize({width:1366,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const route of pages){
  await page.goto('/'+route);
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true',{timeout:12000});
  await expect(page.locator('.pro-scene')).toHaveAttribute('data-motion','reduced');
  await page.screenshot({path:`${dir}/${route}.png`,fullPage:route!=='skills'});
 }
 expect(errors).toEqual([]);
});

test('professional controls and history work in Chromium',async({page,context,request})=>{
 await mkdir(dir,{recursive:true});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1200,height:850});
 await page.goto('/education');
 await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'2019',exact:true}).click();
 await expect(page.getByRole('button',{name:'2019',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByText('CBSE · 85.83%')).toBeInViewport();
 await page.goto('/experience');
 await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:/SubLabs/}).click();
 await expect(page.getByText(/NFT publishing/)).toBeVisible();
 await page.goto('/skills');
 await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
 await page.getByRole('searchbox').fill('FastAPI');
 await expect(page.getByText('1 matching skill')).toBeVisible();
 await page.getByRole('button',{name:'FastAPI',exact:true}).click();
 await expect(page.getByRole('heading',{name:'FastAPI',exact:true})).toBeVisible();
 await page.getByLabel('Technical domain').selectOption('0');
 await expect(page.getByText('0 matching skills')).toBeVisible();
 await page.goto('/certifications');
 await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'Enlarge certificate'}).click();
 const preview=page.getByRole('dialog',{name:'Certificate preview'});
 await expect(preview).toBeVisible();
 await page.screenshot({path:`${dir}/certificate-preview.png`});
 await page.keyboard.press('Escape');
 await expect(preview).toHaveCount(0);
 await page.getByRole('button',{name:'Next credential'}).click();
 await expect(page.getByRole('heading',{name:/Amazon Managed Blockchain/})).toBeVisible();
 await page.goto('/resume');
 await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('link',{name:'Download PDF'}).click();
 expect((await downloadPromise).suggestedFilename()).toBe('Nipur_Kumar_Resume.pdf');
 const pdf=await request.get('/assets/Nipur_Kumar_Resume.pdf');
 expect((await pdf.body()).subarray(0,4).toString()).toBe('%PDF');
 expect(pdf.headers()['x-frame-options']).toBe('SAMEORIGIN');
 await page.getByRole('button',{name:'PDF viewer'}).click();
 await expect(page.locator('iframe[title="Nipur Kumar résumé PDF"]')).toHaveAttribute('src','/assets/Nipur_Kumar_Resume.pdf');
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.goto('/contact');
 await page.getByRole('button',{name:'Copy email'}).click();
 await expect(page.getByText('Email copied.')).toBeVisible();
 await expect(page.getByRole('link',{name:'nipurkumar84@gmail.com'})).toHaveAttribute('href','mailto:nipurkumar84@gmail.com');
 await expect(page.getByRole('link',{name:/84333/})).toHaveAttribute('href','tel:+918433325953');
 await expect(page.getByRole('button',{name:'Open email draft'})).toBeEnabled();
 await page.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:'About'}).click();
 await expect(page).toHaveURL(/\/about$/);
 await page.evaluate(()=>history.back());
 await expect(page).toHaveURL(/\/contact$/);
 await page.evaluate(()=>history.forward());
 await expect(page).toHaveURL(/\/about$/);
});

test('mobile, light mode and ambient geometry',async({page})=>{
 await mkdir(dir,{recursive:true});
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/about');
 await page.getByRole('button',{name:'Menu'}).click();
 await page.getByRole('button',{name:'Light theme'}).click();
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 for(const route of ['about','education','skills','resume','contact']){
  await page.goto('/'+route);
  await expect(page.locator('main h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  if(route!=='resume')await expect(page.locator('.pro-scene')).toHaveAttribute('data-ready','true');
  await page.screenshot({path:`${dir}/mobile-${route}.png`});
 }
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/contact');
 const stage=page.locator('.scene-contact');
 await expect(stage).toHaveAttribute('data-ready','true');
 const image=stage.locator('canvas');
 const first=await image.screenshot();
 const second=await image.screenshot();
 expect(first.equals(second)).toBe(false);
 await page.locator('.contact-grid').scrollIntoViewIfNeeded();
 await page.getByRole('button',{name:'Open email draft'}).scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-active','false');
});

test('route animation follows real navigation and clears on interruption',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   if(type.startsWith('webgl'))return null;
   return Reflect.apply(original,this,[type,...args]);
  }});
 });
 await page.goto('/experience');
 await expect(page.getByRole('heading',{name:'Experience',exact:true})).toBeVisible();
 await page.evaluate(()=>{
  const node=document.querySelector('.route-motion');
  if(!node)throw new Error('Missing route animation stage');
  const observer=new MutationObserver(()=>{
   if(getComputedStyle(node).visibility==='visible')document.documentElement.dataset.routeAnimated='yes';
  });
  observer.observe(node,{attributes:true});
 });
 const primary=page.getByRole('navigation',{name:'Primary'});
 await primary.getByRole('link',{name:'About'}).click();
 await expect(page).toHaveURL(/\/about$/);
 await expect(page.locator('html')).toHaveAttribute('data-route-animated','yes');
 await primary.getByRole('link',{name:'Contact'}).click();
 await expect(page).toHaveURL(/\/contact$/);
 await expect(page.locator('.route-motion')).toBeHidden();
});
