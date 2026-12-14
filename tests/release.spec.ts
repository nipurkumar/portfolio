import {test,expect} from '@playwright/test';
import {projects} from '../src/content';
import {demonstrationPath} from '../src/project-navigation';

test('the recruiter catalog links directly to each brief, lab and available resource',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#portfolio');
 const catalog=page.locator('#portfolio .project-catalog');
 for(const project of projects){
  const entry=catalog.getByRole('listitem').filter({has:page.getByRole('heading',{name:project.name,exact:true})});
  await expect(entry).toContainText(project.overview);
  await expect(entry.getByRole('link',{name:project.name,exact:true})).toHaveAttribute('href','/projects/'+project.slug);
  await expect(entry.getByRole('link',{name:`Open ${project.name} demonstration`})).toHaveAttribute('href',demonstrationPath(project.slug));
  if(project.repo)await expect(entry.getByRole('link',{name:`${project.name} GitHub repository`})).toHaveAttribute('href','https://github.com/nipurkumar/'+project.repo);
  if(project.demo)await expect(entry.getByRole('link',{name:`${project.name} live application`})).toHaveAttribute('href',project.demo);
 }
 await catalog.getByRole('link',{name:'Open WorkSync demonstration'}).click();
 await expect(page).toHaveURL(/\/projects\/worksync#worksync-lab$/);
 await expect(page.getByRole('heading',{name:'Follow the funds'})).toBeInViewport();
 const brief=page.getByRole('region',{name:'Engineering summary'});
 await expect(brief).toContainText('Problem');
 await expect(brief).toContainText('Approach');
 await expect(brief).toContainText('Outcome');
 await expect(brief).toContainText('Limitations');
});

test.describe('touch research navigation',()=>{
 test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
 test('cloud and forensic shortcuts, disclosures and interactive feedback stay usable with touch and zoom',async({page,context})=>{
  await page.goto('/projects/aws-investigation');
  await page.getByText('Experimental caveats',{exact:true}).tap();
  await expect(page.getByText('The increased-load run did not exhaust the service.',{exact:false})).toBeVisible();
  await page.getByRole('navigation',{name:'Research sections'}).getByRole('link',{name:'Demonstration'}).tap();
  await expect(page).toHaveURL(/#cloud-lab$/);
  await page.getByRole('link',{name:'Measured results',exact:true}).tap();
  await expect(page).toHaveURL(/#cloud-results$/);
  await page.getByLabel('Documented experiment').selectOption({label:'Rate limiting'});
  await expect(page.locator('.experiment-highlight')).toContainText('59.02%');
  const cdp=await context.newCDPSession(page);
  try{
   await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
   await expect.poll(()=>page.evaluate(()=>window.visualViewport?.scale)).toBeGreaterThanOrEqual(1.9);
   await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
  }finally{await cdp.detach();}
  await page.goto('/projects/insider-threat#forensic-lab');
  await page.getByRole('link',{name:'Verify a segment'}).tap();
  await expect(page).toHaveURL(/#forensic-acquisition$/);
  await page.getByRole('button',{name:'Segment 18',exact:true}).tap();
  await page.getByRole('button',{name:'Verify sample SHA-256'}).tap();
  await expect(page.locator('.lab-status')).toContainText('hash matched');
  await expect(page.locator('.lab-status')).toBeInViewport();
  await page.getByRole('link',{name:'Inspect files'}).tap();
  await expect(page).toHaveURL(/#forensic-files$/);
  await expect(page.getByRole('heading',{name:'Representative FAT32 tree'})).toBeInViewport();
 });
});
