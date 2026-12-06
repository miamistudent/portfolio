import { chromium } from '@playwright/test';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:5174');await page.waitForTimeout(1500);await page.screenshot({path:'qa/final-home-desktop.png'});
for(const id of ['work','about']){await page.locator(`#${id}`).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`qa/final-${id}.png`});}
await page.goto('http://127.0.0.1:5174/liquid-death.html');await page.screenshot({path:'qa/final-case-desktop.png'});
for(const id of ['overview','creative','journey','deliverables']){await page.locator(`#${id}`).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`qa/final-${id}.png`});}
await page.getByRole('button',{name:'Read blog page 1',exact:true}).click();await page.screenshot({path:'qa/final-reader.png'});await page.getByRole('button',{name:'Zoom in',exact:true}).click();console.log('zoom:',await page.locator('#lightbox').getAttribute('class'));await page.keyboard.press('Escape');
await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:5174');await page.waitForTimeout(1200);await page.screenshot({path:'qa/final-home-mobile.png'});await page.locator('[data-destination="mars"]').click();await page.screenshot({path:'qa/final-destination-mobile.png'});await page.goto('http://127.0.0.1:5174/liquid-death.html');await page.screenshot({path:'qa/final-case-mobile.png'});await page.getByRole('button',{name:'Read carousel frame 1',exact:true}).click();await page.screenshot({path:'qa/final-reader-mobile.png'});
await browser.close();
