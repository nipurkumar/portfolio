import { expect,test,type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { projects } from '../src/content';

const paths=['/','/about','/education','/experience','/skills','/projects',
 ...projects.map(({slug})=>'/projects/'+slug),'/certifications','/achievements','/resume','/contact'];
const sizes=[[1920,1080],[1440,900],[1366,768],[1024,768],[768,1024],[390,844],[360,800]] as const;
const anchors=['soc-lab','evidence-lab','scan-lab','worksync-lab','fras-lab','cloud-lab','forensic-lab'];
const shots='screenshots/rebuild-05';
const fileName=(path:string)=>path.slice(1).replaceAll('/','-')||'home';
const scene=(page:Page)=>page.locator('.gateway-stage,.pro-scene,.exhibit-stage').first();

async function showScene(page:Page){
 const target=scene(page);
 if(await target.isVisible()){
  await target.evaluate(node=>node.scrollIntoView({block:'center'}));
  await expect(target).toHaveAttribute('data-ready','true',{timeout:20_000});
  await expect(target.locator('canvas')).toBeVisible();
 }
}
async function capture(page:Page,theme:string,path:string){
 await showScene(page);
 if(process.env.PLAYWRIGHT_CAPTURE_FULL_PAGES==='0')return;
 await mkdir(`${shots}/${theme}`,{recursive:true});
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 // Eager-load only the images needed for the final full-page review.
 await page.evaluate(async()=>{await Promise.all(Array.from(document.images,img=>{
  img.loading='eager';
  return img.decode().catch(()=>undefined);
 }));});
 await page.screenshot({path:`${shots}/${theme}/${fileName(path)}.png`,fullPage:true,timeout:30_000});
}
async function disableWebGL(page:Page){
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   return type.startsWith('webgl')?null:Reflect.apply(original,this,[type,...args]);
  } as typeof original;
 });
}

test('all routes load, refresh, render and expose production metadata',async({page,request})=>{
 test.setTimeout(320_000);
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 for(const path of paths){
  expect((await page.goto(path))?.status(),path).toBe(200);
  await expect(page.locator('main h1'),path).toBeVisible();
  await expect(page.locator('meta[name=description]'),path).toHaveAttribute('content',/.{35,}/);
  await expect(page.locator('meta[property="og:title"]'),path).toHaveAttribute('content',/.+/);
  const canonical=page.locator('link[rel=canonical]');
  if(process.env.PORTFOLIO_URL){
   const url=new URL(path,process.env.PORTFOLIO_URL).href;
   const preview=new URL('/assets/social.jpg',process.env.PORTFOLIO_URL).href;
   expect(new URL((await canonical.getAttribute('href'))!).href,path).toBe(url);
   const socialUrl=await page.locator('meta[property="og:url"]').getAttribute('content');
   expect(new URL(socialUrl!).href,path).toBe(url);
   await expect(page.locator('meta[property="og:image"]'),path).toHaveAttribute('content',preview);
   await expect(page.locator('meta[name="twitter:image"]'),path).toHaveAttribute('content',preview);
  }else await expect(canonical,path).toHaveCount(0);
  if(path==='/'||path.startsWith('/projects/')){
   const structured=JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
   expect(structured['@type'],path).toBe(path==='/'?'Person':'CreativeWork');
  }
  await capture(page,'desktop-dark',path);
  expect((await page.reload({waitUntil:'domcontentloaded'}))?.status(),path).toBe(200);
  await expect(page.locator('main h1'),path).toBeVisible();
 }
 const sitemap=await (await request.get('/sitemap.xml')).text();
 expect((sitemap.match(/<loc>/g)||[]).length).toBe(process.env.PORTFOLIO_URL?17:0);
 const robots=await (await request.get('/robots.txt')).text();
 expect(robots).toContain(process.env.PORTFOLIO_URL?'Allow: /':'Disallow: /');
 if(process.env.PORTFOLIO_URL)expect(robots).toContain('/sitemap.xml');
 expect(errors).toEqual([]);
});

test('all 17 routes fit seven viewports in both themes and keep HTML controls available',async({page})=>{
 test.setTimeout(220_000);
 await page.emulateMedia({reducedMotion:'reduce'});
 await disableWebGL(page);
 for(const theme of ['dark','light']){
  await page.goto('/');
  await page.evaluate(saved=>localStorage.setItem('nk-theme',saved),theme);
  for(const path of paths){
   await page.goto(path);
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    const layout=await page.evaluate(()=>{
     const heading=document.querySelector('main h1');
     if(!heading)return null;
     const text=document.createRange();
     text.selectNodeContents(heading);
     const limits=[...text.getClientRects()].filter(rect=>rect.width>0);
     return {width:document.documentElement.scrollWidth,clips:limits.some(rect=>rect.right>innerWidth+1||rect.left< -1)};
    });
    expect(layout,`${theme} ${path} ${width}×${height}`).toEqual({width,clips:false});
   }
  }
 }
});

test('project deep links, browser history, keyboard menu and 404 recovery',async({page,request})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await disableWebGL(page);
 await page.setViewportSize({width:390,height:844});
 for(let i=0;i<projects.length;i++){
  const path='/projects/'+projects[i].slug+'#'+anchors[i];
  await page.goto(path);
  await expect(page.locator('#'+anchors[i])).toBeInViewport();
  await page.reload();
  await expect(page).toHaveURL(new RegExp(anchors[i]+'$'));
 }
 const response=await request.get('/projects/__missing_exhibit__');
 expect(response.status()).toBe(404);
 await page.goto('/projects/__missing_exhibit__');
 await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 await page.getByRole('link',{name:'Return home'}).click();
 await expect(page).toHaveURL(/\/$/);
 await page.keyboard.press('Tab');
 // The desktop and mobile header both keep the résumé one click away.
 await expect(page.getByRole('banner').getByRole('link',{name:'Résumé'})).toBeVisible();
 const menuButton=page.getByRole('button',{name:'Menu'});
 await menuButton.focus();
 await page.keyboard.press('Enter');
 const menu=page.getByRole('dialog',{name:'Portfolio menu'});
 await expect(menu).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(menu).toBeHidden();
 await expect(menuButton).toBeFocused();
 await menuButton.click();
 await menu.getByRole('link',{name:'Education'}).click();
 await expect(page).toHaveURL(/\/education$/);
 await page.goBack();
 await expect(page).toHaveURL(/\/$/);
 await page.goForward();
 await expect(page).toHaveURL(/\/education$/);
});

test('graphics loss recovers, preferences persist and restricted browser storage is safe',async({page,browser})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/projects/worksync');
 await showScene(page);
 const canvas=scene(page).locator('canvas');
 const initial=await canvas.evaluate(node=>(node as HTMLCanvasElement).width);
 await page.getByRole('button',{name:'Menu'}).click();
 await page.getByRole('button',{name:'Light theme'}).click();
 await page.getByLabel('Graphics quality').selectOption('Low');
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect.poll(()=>canvas.evaluate(node=>(node as HTMLCanvasElement).width)).toBeLessThan(initial);
 const lost=await canvas.evaluate(node=>{
  const extension=(node as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context');
  extension?.loseContext();
  return !!extension;
 });
 expect(lost).toBe(true);
 await expect(scene(page)).toHaveAttribute('data-graphics','lost');
 await expect(page.getByText('3D preview unavailable.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Retry 3D preview'}).click();
 await showScene(page);
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:true});
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await expect(scene(page)).toHaveAttribute('data-active','false');
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:false});
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await expect(scene(page)).toHaveAttribute('data-active','true');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.getByRole('button',{name:'Menu'}).click();
 await expect(page.getByLabel('Graphics quality')).toHaveValue('Low');
 const restricted=await browser.newPage({reducedMotion:'reduce'});
 try{
  await disableWebGL(restricted);
  await restricted.addInitScript(()=>{
   for(const key of ['getItem','setItem'])Object.defineProperty(Storage.prototype,key,{value(){throw new DOMException('Storage disabled','SecurityError');}});
  });
  await restricted.goto(new URL('/contact',page.url()).href);
  await expect(restricted.getByRole('heading',{name:'Let’s talk.'})).toBeVisible();
  await restricted.getByRole('button',{name:'Menu'}).click();
  await restricted.getByRole('button',{name:'Light theme'}).click();
  await expect(restricted.locator('html')).toHaveAttribute('data-theme','light');
 }finally{await restricted.close();}
});

test('production policy, native résumé and contact validation remain compatible',async({page,request})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await disableWebGL(page);
 const home=await request.get('/');
 const headers=home.headers();
 expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
 expect(headers['content-security-policy']).toContain("base-uri 'none'");
 expect(headers['content-security-policy']).not.toContain("'unsafe-eval'");
 expect(headers['permissions-policy']).toContain('camera=()');
 expect(headers['permissions-policy']).toContain('microphone=()');
 expect(headers['x-content-type-options']).toBe('nosniff');
 const pdf=await request.get('/assets/Nipur_Kumar_Resume.pdf');
 expect(pdf.headers()['content-security-policy']).toContain("frame-ancestors 'self'");
 expect(pdf.headers()['x-frame-options']).toBe('SAMEORIGIN');
 await page.goto('/resume');
 await page.getByRole('button',{name:'PDF viewer'}).click();
 await expect(page.locator('iframe')).toHaveAttribute('src','/assets/Nipur_Kumar_Resume.pdf');
 await page.getByRole('button',{name:'Page preview'}).click();
 await expect(page.locator('iframe')).toHaveCount(0);
 await page.goto('/contact');
 const form=page.locator('.contact-composer form');
 const submit=page.getByRole('button',{name:'Open email draft'});
 await submit.click();
 expect(await form.evaluate(node=>(node as HTMLFormElement).checkValidity())).toBe(false);
 await page.getByLabel('Your name').fill('Training visitor');
 await page.getByLabel('Your email').fill('visitor@example.invalid');
 await page.getByLabel('Message').fill('Portfolio walkthrough.');
 expect(await form.evaluate(node=>(node as HTMLFormElement).checkValidity())).toBe(true);
});

test('light and mobile visual review captures render their WebGL scenes',async({page})=>{
 test.setTimeout(180_000);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('nk-theme','light'));
 for(const path of ['/','/about','/certifications','/projects','/projects/fras','/projects/insider-threat','/resume','/contact']){
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await capture(page,'desktop-light',path);
 }
 await page.evaluate(()=>localStorage.setItem('nk-theme','dark'));
 await page.setViewportSize({width:390,height:844});
 for(const path of ['/','/education','/skills','/projects','/projects/noctyrax','/projects/worksync','/projects/fras','/projects/aws-investigation','/projects/insider-threat','/resume','/contact']){
  await page.goto(path);
  await capture(page,'mobile',path);
 }
});
