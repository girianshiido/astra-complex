/* Browser smoke and compact-screen layout checks; run with Node and Playwright installed. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!pathname.startsWith('/astra-complex/')){res.writeHead(404).end();return;}
  const file=path.resolve(root,pathname.slice('/astra-complex/'.length)||'index.html');
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);
 }catch{res.writeHead(404).end();}
});
async function visible(page,selector){await page.locator(selector).waitFor({state:'visible',timeout:10000});}
async function layout(page,label){
 const metrics=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,height:document.documentElement.clientHeight}));
 assert(metrics.scroll<=metrics.viewport+2,label+' horizontal overflow '+JSON.stringify(metrics));
 console.log(label,metrics);
}
async function session(browser,name,viewport,url){
 const context=await browser.newContext({viewport,deviceScaleFactor:viewport.width>900?1:2,isMobile:viewport.width<900,hasTouch:viewport.width<900,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(String(err)));
 page.on('dialog',d=>d.accept());
 await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('test-seeded'))return;
  sessionStorage.setItem('test-seeded','1');
  localStorage.setItem('astra-player-registry-v1',JSON.stringify({active:'old',players:[{id:'old',name:'Old',track:'first',avatar:1}]}));
  localStorage.setItem('astra-player:old:astra-missions-v3','{"xp":999}');
  localStorage.setItem('another-app-test','keep');
 });
 try{
  await page.goto(url);await visible(page,'#titlePlay');
  assert.equal(await page.evaluate(()=>localStorage.getItem('astra-player:old:astra-missions-v3')),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem('another-app-test')),'keep');
  await layout(page,name+' title');
  await page.locator('#titlePlay').click();await visible(page,'#playerDialog');
  await page.locator('#playerName').fill('Test Mobile');await page.locator('#playerTrack').selectOption('first');
  await page.locator('[data-avatar="4"]').click();await page.locator('#playerSwitch').click();
  await page.waitForFunction(()=>document.querySelector('#titlePlayerName')?.textContent==='Test Mobile'&&!document.querySelector('#playerDialog').open);
  await page.locator('#titlePlay').click();await visible(page,'#gameMenu');await layout(page,name+' menu');
  await page.locator('#startCampaign').click();await visible(page,'[data-train-level="1"]');assert(await page.locator('[data-train-level="2"]').isDisabled());await page.locator('#skillCampaign').click();await visible(page,'#continueCampaign');await layout(page,name+' campaign');assert(await page.locator('[data-prepare]').count()>0);await page.evaluate(()=>{const registry=JSON.parse(localStorage.getItem('astra-player-registry-v1'));const k='astra-player:'+registry.active+':astra-missions-v3';const p=JSON.parse(localStorage.getItem(k));for(const t of ['real','imag','conj','mod','arg','affix'])p.stars[t]=1;localStorage.setItem(k,JSON.stringify(p));});await page.reload();await visible(page,'#titlePlay');await page.locator('#titlePlay').click();await page.locator('#mapAccess').click();
  await page.locator('#continueCampaign').click();await visible(page,'#missionScreen .mission-tag');
  assert.match(await page.locator('#missionScreen .mission-tag').textContent(),/Partie réelle/);
  const correct=await page.evaluate(()=>{const registry=JSON.parse(localStorage.getItem('astra-player-registry-v1'));const profile=JSON.parse(localStorage.getItem('astra-player:'+registry.active+':astra-missions-v3'));const q=profile.pendingCampaign.first['aurora:1'].questions[0];return q.options.findIndex(x=>JSON.stringify(x)===JSON.stringify(q.answer));});
  await page.locator('[data-choice="'+correct+'"]').click();await visible(page,'.auto-next');await page.waitForFunction(()=>document.querySelector('.mission-tag')?.textContent.includes('Partie imaginaire'));await layout(page,name+' auto advance');
  await page.reload();await visible(page,'#titlePlay');await page.locator('#titlePlay').click();await page.locator('#mapAccess').click();await page.locator('#continueCampaign').click();
  assert.match(await page.locator('#missionScreen .mission-tag').textContent(),/Partie imaginaire/);
  await page.locator('#missionQuit').click();await visible(page,'#campaignPanel');await page.locator('#campaignPanel [data-menu-back]').click();await page.locator('#discoverButton').click();
  await page.locator('#missionManual').check();await page.locator('[data-mission="real"]').click();await page.locator('[data-train-level="1"]').click();await visible(page,'#missionForm');
  assert.equal(await page.locator('#missionForm input').count(),1);
  await page.locator('#missionForm input').fill('0');await page.locator('#missionForm button[type=submit]').click();await visible(page,'#missionFeedback .mission-feedback');await layout(page,name+' manual');
  await page.locator('#missionQuit').click();await visible(page,'#trainingPanel');await page.locator('#trainingPanel [data-menu-back]').click();await page.locator('#menuSpecial').click();await page.locator('#specialFlight').click();await visible(page,'.flight-grid');await layout(page,name+' flight');
  // Reproduce the top-of-axis collision at 5i, even on a large desktop.
  await page.evaluate(()=>{
   AstraFlightEngine.make=()=>({start:[0,4],target:[3,2],fuel:5,optimal:5,ops:['east','west','north','south','conj']});
   AstraFlight.open('flight');
  });
  const control=id=>page.locator('[data-command="'+id+'"]');
  await control('north').click();
  if(name==="Edge desktop"){

   for(let j=0;j<1;j++){
    const src=(await page.locator('.flight-shell').screenshot({type:'jpeg',quality:73,scale:'css'})).toString('base64');
    for(let i=0;i<src.length;i+=2000)console.log('FLIGHT'+j+':'+src.slice(i,i+2000));
   }
  }
  const valid=await page.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect();
   const labels=[...document.querySelectorAll('.flight-legend,.flight-tick')].map(e=>e.getBoundingClientRect());
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const board=box('.flight-grid');
   return labels.every((a,i)=>a.top>=board.top&&a.bottom<=board.bottom&&a.left>=board.left&&a.right<=board.right&&
    !labels.slice(i+1).some(b=>overlap(a,b)))&&!overlap(box('.flight-ship'),box('.flight-legend:last-of-type'));
  });
  assert(valid,name+' overlapping marks at 5i');
  assert.equal(await page.locator('.flight-ship animateTransform').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await control('east').click();
  assert.equal(await page.locator('.flight-heading animateTransform').count(),1);
  await page.waitForFunction(()=>{
   const pose=sel=>document.querySelector(sel).transform.animVal.getItem(0).matrix;
   return Math.abs(pose('.flight-heading').b-1)<.01&&Math.abs(pose('.flight-ship').e-185)<.05;
  },null,{timeout:4000});
  await control('conj').click();
  await page.waitForFunction(()=>{
   const pose=sel=>document.querySelector(sel).transform.animVal.getItem(0).matrix;
   return Math.abs(pose('.flight-heading').a+1)<.01&&Math.abs(pose('.flight-ship').f-270)<.05;
  },null,{timeout:4000});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(errors.length,0,errors.join('\n'));
  if(name.startsWith('Chromium')){
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
   await context.setOffline(true);await page.reload();await visible(page,'#titlePlay');await context.setOffline(false);
  }
  console.log(name+' browser journey OK');
 }finally{await context.close();}
}
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/astra-complex/';
 const edge=process.argv.includes('--edge');
 const engines=edge?[['Edge',chromium]]:[['Chromium',chromium],['WebKit',webkit]];
 const viewports=[['desktop',{width:1366,height:768}],['portrait',{width:375,height:667}],['landscape',{width:667,height:375}]];
 try{for(const [name,engine] of engines){const browser=await engine.launch({headless:true,...(edge?{channel:'msedge'}:{})});try{for(const [orientation,viewport] of viewports)await session(browser,name+' '+orientation,viewport,url);}finally{await browser.close();}}}
 finally{server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
