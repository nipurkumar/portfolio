import {expect,test} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const evidence='screenshots/identity-reconstruction';
test('About reconstruction renders and remains accessible in both motion modes',async({page})=>{
 await mkdir(evidence,{recursive:true});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.setViewportSize({width:1366,height:900});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/about');
 const stage=page.locator('.scene-about');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:20000});
 await expect(page.locator('main h1')).toBeVisible();
 await expect(stage.locator('canvas')).toBeVisible();
 // Allow the time-based GPU reconstruction to settle before capturing evidence.
 await page.waitForTimeout(3000);
 await stage.screenshot({path:`${evidence}/desktop-rest.png`});
 const bounds=await stage.boundingBox();
 if(!bounds)throw new Error('Missing About scene bounds');
 await page.mouse.move(bounds.x+bounds.width*.51,bounds.y+bounds.height*.45);
 await page.waitForTimeout(450);
 await stage.screenshot({path:`${evidence}/desktop-pointer.png`});
 await page.mouse.move(2,2);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(stage).toHaveAttribute('data-motion','reduced');
 await stage.screenshot({path:`${evidence}/desktop-reduced.png`});
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('main h1')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 await stage.scrollIntoViewIfNeeded();
 await stage.screenshot({path:`${evidence}/mobile-reduced.png`});
 expect(errors).toEqual([]);
});

test('About keeps the original portrait and biography when WebGL is unavailable',async({page})=>{
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   if(type.startsWith('webgl'))return null;
   return Reflect.apply(original,this,[type,...args]);
  }});
 });
 await page.goto('/about');
 const stage=page.locator('.scene-about');
 await stage.scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-graphics','unavailable');
 await expect(page.locator('main h1')).toBeVisible();
 await expect(page.getByText('3D preview unavailable.')).toBeVisible();
 await expect(stage).toHaveCSS('background-image',/portrait\.webp/);
});
