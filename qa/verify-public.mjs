import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.argv[2];
if (!base || !/^https:\/\//.test(base)) throw new Error('Pass the public HTTPS homepage URL');
const browser = await chromium.launch();
const issues = [];
const downloads = new Set();
await mkdir('qa', { recursive: true });
for (const [device, width, height] of [['desktop',1440,1000],['tablet',768,1024],['mobile',390,844]]) {
 const context = await browser.newContext({viewport:{width,height}, reducedMotion:'reduce'});
 const page = await context.newPage();
 page.on('pageerror',e=>issues.push(e.message));
 page.on('response',r=>{if(r.status()>=400)issues.push(`${r.status()} ${r.url()}`)});
 for (const [name,path] of [['home',''],['case','liquid-death.html']]) {
  const response=await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});
  if(response.status()!==200)issues.push(`${name} ${response.status()}`);
  if(name==='home')await page.waitForFunction(()=>document.querySelector('#universe-scene')?.dataset.ready==='true');
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))issues.push(`${device} ${name}: horizontal overflow`);
  for(const href of await page.locator('a[href]').evaluateAll(a=>a.map(x=>x.href)))if(/\.(pdf|docx|pptx)$/.test(href))downloads.add(href);
  await page.screenshot({path:`qa/public-${device}-${name}-viewport.png`});
  await page.screenshot({path:`qa/public-${device}-${name}.png`,fullPage:true});
 }
 await context.close();
}
for(const url of downloads){const r=await fetch(url);if(!r.ok)issues.push(`${r.status} ${url}`);else if((await r.arrayBuffer()).byteLength<100)issues.push(`Empty download: ${url}`)}
await browser.close();
const result={base,checkedDownloads:[...downloads],issues};
await writeFile('/tmp/portfolio-public-check.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
if(issues.length)process.exitCode=1;
