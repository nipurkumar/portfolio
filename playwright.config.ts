import { defineConfig } from '@playwright/test';

const binary=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
export default defineConfig({
 testDir:'tests',
 testMatch:'**/*.spec.ts',
 workers:1,
 timeout:120_000,
 use:{
  baseURL:'http://127.0.0.1:3198',
  screenshot:'only-on-failure',
  launchOptions:{
   executablePath:binary,
   args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  }
 },
 webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3198',url:'http://127.0.0.1:3198',timeout:30_000}
});
