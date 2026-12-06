import {chromium} from '@playwright/test';
const browser=await chromium.launch();const page=await browser.newPage({reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
for(const [name,width,height] of [['desktop',1440,1000],['tablet-landscape',1024,768],['tablet',768,1024],['mobile',390,844]]){
 await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5174');await page.waitForFunction(()=>Number(document.querySelector('#universe-scene')?.dataset.frames)>0);await page.screenshot({path:`qa/enhancement-${name}-home.png`});
 await page.locator('.space-stage').screenshot({path:`qa/enhancement-${name}-stage.png`});
 await page.goto('http://127.0.0.1:5174/liquid-death.html');await page.screenshot({path:`qa/enhancement-${name}-case.png`});
}
console.log(JSON.stringify({runtimeErrors:errors}));await browser.close();
