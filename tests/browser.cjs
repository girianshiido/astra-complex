/* Browser smoke and compact-screen layout checks; run with Node and Playwright installed. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.ttf':'font/ttf','.woff':'font/woff','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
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
async function checkFonts(page){
 const result=await page.evaluate(async()=>{
  const faces=await Promise.all([
   document.fonts.load('600 18px "Astra Sans"','Énoncé'),
   document.fonts.load('20px "Astra Math"','√π∑−ℂ'),
   document.fonts.load('italic 18px "Astra Italic"','iz')
  ]);
  await document.fonts.ready;
  return {loaded:faces.map(list=>list.length>0&&list.every(face=>face.status==='loaded')),
   ui:getComputedStyle(document.body).fontFamily,
   external:performance.getEntriesByType('resource').filter(e=>e.name.startsWith('http')&&new URL(e.name).origin!==location.origin).map(e=>e.name)};
 });
 assert.deepEqual(result.loaded,[true,true,true]);
 assert.match(result.ui,/^["']?Astra Sans/);
 assert.deepEqual(result.external,[]);
}
async function layout(page,label){
 const metrics=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,height:document.documentElement.clientHeight}));
 assert(metrics.scroll<=metrics.viewport+2,label+' horizontal overflow '+JSON.stringify(metrics));
 console.log(label,metrics);
}
async function checkConjugate(page,container){
 const glyph=page.locator(container+' .astra-conjugate');
 assert.equal(await glyph.count(),1,container);
 assert.equal(await glyph.getAttribute('aria-label'),'Conjugué de z');
 const geometry=await glyph.evaluate(svg=>{
  const bounds=svg.getBoundingClientRect();
  const bar=svg.querySelector('rect').getBoundingClientRect();
  const z=svg.querySelector('path').getBoundingClientRect();
  return {centerOffset:Math.abs(bar.left+bar.right-z.left-z.right)/2,gap:z.top-bar.bottom,
   inside:bar.top>=bounds.top&&bar.left>=bounds.left&&bar.right<=bounds.right&&z.bottom<=bounds.bottom,
   width:bar.width,height:bar.height};
 });
 assert(geometry.inside&&geometry.centerOffset<0.6&&geometry.gap>1&&geometry.width>6&&geometry.height>0,
  container+' misplaced conjugate '+JSON.stringify(geometry));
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
  await page.goto(url);await visible(page,'#titlePlay');await checkFonts(page);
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
  await page.reload();await visible(page,'#titlePlay');await page.locator('#titlePlay').click();await visible(page,'#startCampaign');
  assert.equal(await page.locator('#startCampaign strong').textContent(),'Reprendre la mission');
  const subtitle=page.locator('#startCampaign small');
  assert.equal(await subtitle.textContent(),'Aurore · niveau\u00a01');
  const gap=await subtitle.evaluate(el=>{
   const range=document.createRange(),node=el.firstChild,end=node.length;
   range.setStart(node,end-2);range.setEnd(node,end-1);
   return range.getBoundingClientRect().width;
  });
  assert(gap>=3.5,name+' resume level gap '+gap+'px');
  await page.locator('#mapAccess').click();await page.locator('#continueCampaign').click();
  assert.match(await page.locator('#missionScreen .mission-tag').textContent(),/Partie imaginaire/);
  await page.locator('#missionQuit').click();await visible(page,'#campaignPanel');await page.locator('#campaignPanel [data-menu-back]').click();await page.locator('#discoverButton').click();
  await page.locator('#missionManual').check();await page.locator('[data-mission="real"]').click();await page.locator('[data-train-level="1"]').click();await visible(page,'#missionForm');
  assert.equal(await page.locator('#missionForm input').count(),1);
  const tap=key=>page.locator('.math-keyboard [data-token="'+key+'"]').click({timeout:3000});
  const field=page.locator('#missionForm input');
  assert.equal(await field.getAttribute('inputmode'),'none');
  assert(await field.evaluate(input=>input.readOnly));
  await field.press('7');
  assert.equal(await field.inputValue(),'');
  await tap('↵');
  assert.equal(await page.locator('#missionInvalid').textContent(),'Saisissez une réponse.');
  await tap('1');await tap('3');await tap('←');await tap('2');
  assert.equal(await field.inputValue(),'123');
  await tap('⌫');await tap('→');await tap('⌫');
  assert.equal(await field.inputValue(),'1');
  await tap('C');await tap('0');
  await page.locator('#missionForm button[type=submit]').click();
  assert.equal(await page.locator('.math-keyboard').count(),0);
  await visible(page,'#missionFeedback .mission-feedback');await layout(page,name+' manual');
  await page.locator('#missionQuit').click();await visible(page,'#trainingPanel');await page.locator('#trainingPanel [data-menu-back]').click();await page.locator('#menuSpecial').click();await page.locator('#specialFlight').click();await visible(page,'.flight-grid');await layout(page,name+' flight');
  // Check both the requested example and a longer operand with a leading minus.
  for(const [a,b,operand] of [[.6,.3,'1 − i'],[0,.9,'−3 + 3i']]){
   await page.evaluate(([a,b])=>{
    const E=AstraFlightEngine,reasoning=E.reasoning;
    const draws=[a,b,.6,.6,.9];
    E.reasoning=()=>reasoning(1,()=>draws.shift()??.5);
    try{AstraFlight.open('reason');}finally{E.reasoning=reasoning;}
   },[a,b]);
   const bar=page.locator('.flight-overline');
   assert.equal(await bar.getAttribute('aria-label'),'Conjugué de ('+operand+')');
   assert.equal((await bar.textContent()).replace(/ /g,''),operand.replace(/ /g,''));
   assert(!((await page.locator('.flight-reason').textContent()).includes('Conjugué de')));
   assert(await bar.evaluate(el=>{
    const line=getComputedStyle(el,'::before'),term=el.querySelector('math').getBoundingClientRect();
    const box=el.getBoundingClientRect(),button=el.closest('button').getBoundingClientRect();
    return parseFloat(line.borderTopWidth)>=1&&parseFloat(line.top)+parseFloat(line.borderTopWidth)<0&&
     Math.abs(parseFloat(line.width)-term.width)<1&&box.top-button.top>3;
   }));
   await bar.click();
   assert.equal(await page.locator('.wrong-equality .flight-overline').count(),1);
   assert.match(await page.locator('.flight-feedback').textContent(),/Bien vu/);
  }
  // Force conjugation in both prompts and a failed route, independently of the random draw.
  await page.evaluate(()=>{
   const E=AstraFlightEngine,dock=E.dock;
   E.dock=()=>({start:[2,1],target:[2,-1],op:'conj'});
   try{AstraFlight.open('dock');}finally{E.dock=dock;}
  });
  await checkConjugate(page,'.flight-readout');
  const readout=await page.locator('.flight-readout').textContent();
  const cell=(x,y)=>page.locator('[data-cell="'+x+','+y+'"]');
  await cell(-2,1).click();
  assert.equal(await page.locator('.flight-ship animateTransform').count(),0);
  assert.equal(await page.locator('.flight-ship').getAttribute('transform'),'translate(110 120)');
  assert.equal(await page.locator('#dockX').inputValue(),'-2');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await cell(2,-1).click();
  assert.equal(await page.locator('.flight-heading animateTransform').count(),1);
  assert.equal(await page.locator('.flight-ship > animateTransform').count(),1);
  await page.waitForFunction(()=>{
   const ship=document.querySelector('.flight-ship').transform.animVal.getItem(0).matrix;
   const nose=document.querySelector('.flight-heading').transform.animVal.getItem(0).matrix;
   return Math.abs(ship.e-210)<.05&&Math.abs(ship.f-170)<.05&&Math.abs(nose.b-2/Math.sqrt(5))<.01&&nose.a<0;
  },null,{timeout:4000});
  assert.equal(await page.locator('.flight-target').count(),0);
  // Redirect twice without waiting for either landing.
  await page.evaluate(()=>{
   for(const dest of ['-5,5','4,0'])document.querySelector('[data-cell="'+dest+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
  });
  assert.equal(await page.locator('#dockY').inputValue(),'0');
  await page.locator('#dockX').selectOption('2');
  await page.locator('#dockY').selectOption('-1');
  assert.equal(await page.locator('.flight-readout').textContent(),readout);
  assert.equal(await page.locator('.flight-start').getAttribute('cy'),'120');
  assert.equal(await page.locator('.flight-target').count(),0);
  await page.locator('#dockValidate').click();
  await visible(page,'circle.flight-target');
  assert.equal(await page.locator('.flight-ship').getAttribute('transform'),'translate(210 170)');
  assert.match(await page.locator('.flight-top').textContent(),/1 ✓/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{
   const E=AstraFlightEngine,make=E.make;
   E.make=()=>({start:[2,1],target:[2,-1],fuel:2,optimal:1,ops:['east','conj'],path:['conj']});
   try{AstraFlight.open('flight');}finally{E.make=make;}
  });
  await checkConjugate(page,'[data-command="conj"]');
  for(let i=0;i<2;i++)await page.locator('[data-command="east"]').click();
  await checkConjugate(page,'.flight-feedback');
  // Reproduce the top-of-axis collision at 5i, even on a large desktop.
  await page.evaluate(()=>{
   AstraFlightEngine.make=()=>({start:[0,4],target:[3,2],fuel:5,optimal:5,ops:['east','west','north','south','conj']});
   AstraFlight.open('flight');
  });
  const control=id=>page.locator('[data-command="'+id+'"]');
  await control('north').click();
  const collisions=await page.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect();
   const labels=[...document.querySelectorAll('.flight-legend,.flight-tick')].map(e=>e.getBoundingClientRect());
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const board=box('.flight-grid');
   const problems=[];
   labels.forEach((a,i)=>{
    if(a.top<board.top||a.bottom>board.bottom||a.left<board.left||a.right>board.right)problems.push('outside '+i);
    labels.forEach((b,j)=>{if(j>i&&overlap(a,b))problems.push([i,j]);});
   });
   if(overlap(box('.flight-ship'),box('.flight-legend:last-of-type')))problems.push('ship and Im');
   return problems;
  });
  assert.deepEqual(collisions,[],name+' overlapping marks at 5i '+JSON.stringify(collisions));
  assert.equal(await page.locator('.flight-ship animateTransform').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  // Check real hit targets as well as layout boxes: a MathML minus sign in
  // the south command used to intercept clicks on the east command above it.
  await page.locator('.flight-commands').scrollIntoViewIfNeeded();
  const intercepted=await page.locator('.flight-commands button').evaluateAll(buttons=>{
   const errors=[];
   for(const button of buttons){
    const rect=button.getBoundingClientRect();
    for(const fraction of [.25,.5,.75]){
     const hit=document.elementFromPoint(rect.left+rect.width*fraction,rect.top+rect.height/2);
     if(hit?.closest('button')!==button)errors.push([button.dataset.command,fraction,hit?.closest('button')?.dataset.command]);
    }
   }
   return errors;
  });
  assert.deepEqual(intercepted,[],name+' flight hit targets');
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
   await context.setOffline(true);await page.reload();await visible(page,'#titlePlay');await checkFonts(page);await context.setOffline(false);
  }
  console.log(name+' browser journey OK');
 }finally{await context.close();}
}
// Expose the renderer only in this isolated HTTP fixture. Never change real saves.
async function cira(browser,name,url,viewports){
 const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(String(err)));
  const source=await fs.readFile(path.join(root,'mission.js'),'utf8');
  const patched=source.replace('screens.mission=root;',`
   window.testQuestion=(q,style,manual=false)=>{
    notation=style;showScreen('mission');
    run={type:q.type,level:q.level,questions:[q],index:0,manual,results:{},score:0,streak:0,xp:0,best:0};render();
   };
   window.testGuide=t=>{trainingSkill=t;renderHome();};
   screens.mission=root;`);
  await page.route('**/*',route=>{
   const target=route.request().url();
   if(!target.startsWith(url))return route.abort();
   return target.endsWith('/mission.js')?route.fulfill({contentType:'text/javascript; charset=utf-8',body:patched}):route.continue();
  });
  await page.addInitScript(()=>{
   if(localStorage.getItem('astra-reset-4.4'))return;
   localStorage.setItem('astra-reset-4.4','done');
   localStorage.setItem('astra-player-registry-v1',JSON.stringify({active:'math',players:[{id:'math',name:'Test',avatar:1,track:'cira'}]}));
  });
  await page.goto(url);await checkFonts(page);
  assert.equal(await page.locator('#playerTrack option[value=cira]').count(),1);
  const training=async()=>{await page.click('#titlePlay');await page.click('#discoverButton');};
  await training();
  assert.equal(await page.locator('[data-mission]').count(),24);
  assert.equal(await page.locator('[data-unit=i]').getAttribute('aria-pressed'),'true');
  await page.click('[data-notation=expanded]');await page.click('[data-unit=j]');
  await page.reload();await training();
  for(const s of ['[data-unit=j]','[data-notation=expanded]'])assert.equal(await page.locator(s).getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('[data-mission=pow]').textContent(),/Puissances de j/);
  assert.match(await page.locator('[data-notation=expanded]').textContent(),/j/);
  for(const [orientation,viewport] of viewports){
   await page.setViewportSize(viewport);
   const report=await page.evaluate(()=>{
    let count=0;
    const issues=[];
    const $=s=>document.querySelector(s);
    function inspect(t,selector){
     if(document.documentElement.scrollWidth>innerWidth+2)issues.push([t,'page overflow']);
     for(const el of document.querySelectorAll(selector)){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+3)issues.push([t,'overflow',el.className,el.scrollWidth-el.clientWidth]);
      if([...el.querySelectorAll('mi')].some(mi=>mi.textContent==='i'))issues.push([t,'unit mismatch']);
     }
    }
    AstraProgress.seeded('BTS CIRA',()=>{
     goHome();AstraMenu.panel('training');testGuide(null);inspect('menu','#missionHome');
     for(const t of AstraProgress.route('cira').flatMap(w=>w.skills)){
      testGuide(t);
      if(document.querySelectorAll('[data-train-level]').length!==3)throw Error('Missing guide '+t);
      inspect(t,'.skill-guide,.skill-level');
     }
     for(const engine of [AstraMath,AstraTrig,AstraAdvanced,AstraCira])for(const t of engine.types.filter(t=>AstraProgress.allows('cira',t)))for(let l=1;l<=3;l++){
      const q=engine.make(t,l);
      for(const style of ['compact','expanded']){
       testQuestion(q,style);
       inspect(t+l,'.mission-question,.mission-question h2,.mission-options button,.locus,.locus-fields');
       if(q.mode==='locus'&&l>1){
        const selects=[...document.querySelectorAll('.locus select')];
        if(selects.length!==q.answer.length)throw Error('Missing control '+t);
        selects.forEach((s,i)=>{s.value=q.answer[i];s.onchange();});
        $('.locus-fields button').click();
        if(!$('.mission-feedback.success'))throw Error('Locus construction '+t);
       }else if(engine===AstraCira&&l<3){
        const i=q.options.findIndex(v=>JSON.stringify(v)===JSON.stringify(q.answer));
        $('[data-choice="'+i+'"]').click();
        if(!$('.mission-feedback.success'))throw Error('CIRA choice '+t);
       }else $('#missionSkip').click();
       inspect(t+l,'.feedback-heading strong,.feedback-method li');
       count++;
      }
     }
     const q=AstraMath.make('real',3,7);
     testQuestion(q,'expanded');
     for(const token of AstraMath.z(...q.answer).replaceAll(' ','').replace('i','j'))$('.math-keyboard [data-token="'+token+'"]').click();
     if(!$('#missionForm input').value.includes('j'))throw Error('Keyboard notation');
     $('#missionForm').requestSubmit();
     if(!$('.mission-feedback.success'))throw Error('Answer in j');
     goHome();AstraMenu.panel('special');$('#industryOpen').click();
     const select=$('.industry-tools select'),slider=$('#omega');
     for(let i=0;i<3;i++){
      select.selectedIndex=i;select.onchange();
      slider.value=i===1?250:200;slider.oninput();
      $('.industry-task button').click();
      if(!$('.industry-task [role=status]').textContent.includes('Exact')||document.querySelectorAll('.industrial-plots circle').length!==3)throw Error('Frequency challenge '+i);
      inspect('Bode '+i,'.industry,.transfer,.industrial-plots article');
     }
     goHome();
    });
    return {issues:issues.slice(0,8),count};
   });
   console.log(name,orientation,'BTS CIRA',JSON.stringify(report));
   assert.equal(report.count,144);assert.deepEqual(report.issues,[]);
  }
  if(name==='Edge'){
   await page.setViewportSize({width:375,height:667});
   for(const [type,level,slot] of [['ray',1],['circle',3],['strategy',2,3],['industry'],['training']]){
    await page.evaluate(([t,l,i])=>{
     goHome();
     if(t==='industry'){AstraMenu.panel('special');document.getElementById('industryOpen').click();}
     else if(t==='training'){document.getElementById('discoverButton').click();}
     else testQuestion(AstraCira.make(t,l,i),'expanded');
    },[type,level,slot]);
    await page.evaluate(()=>document.fonts.ready);
    const picture=await page.screenshot({type:'jpeg',quality:68,fullPage:type==='industry'});
    for(const chunk of picture.toString('base64').match(/.{1,4096}/g))console.log('layout-'+type,chunk);
   }
   await page.evaluate(()=>goHome());
  }
  await page.click('#discoverButton');await page.click('[data-unit=i]');
  assert.equal(await page.locator('[data-notation=expanded]').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('[data-mission=pow]').textContent(),/Puissances de i/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
async function matrix(browser,name,url,viewports){
 const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',err=>errors.push(String(err)));
  const source=await fs.readFile(path.join(root,'mission.js'),'utf8');
  const patched=source.replace('screens.mission=root;',`
   window.exercise=(q,style,manual=false)=>{
    notation=style;showScreen('mission');
    run={type:q.type,level:q.level,questions:[q],index:0,manual,results:{},score:0,streak:0,xp:0,best:0};render();
   };
   window.guideFor=t=>{trainingSkill=t;renderHome();};
   screens.mission=root;`);
  await page.route('**/*',route=>{
   const target=route.request().url();
   if(!target.startsWith(url))return route.abort();
   return target.endsWith('/mission.js')?route.fulfill({contentType:'text/javascript; charset=utf-8',body:patched}):route.continue();
  });
  await page.addInitScript(()=>{
   localStorage.setItem('astra-reset-4.4','done');
   localStorage.setItem('astra-player-registry-v1',JSON.stringify({active:'math',players:[{id:'math',name:'Test',avatar:1,track:'expert'}]}));
  });
  await page.goto(url);
  await checkFonts(page);
  // A saved question from the previous generator must render as 2z, with a proper fraction in the solution.
  await page.evaluate(()=>{
   const q=AstraAdvanced.make('linear',1);
   Object.assign(q,{data:{a:2,b:0,c:1,d:1},answer:['1/4','1/4'],question:'§(2)z = 1 + i§',steps:['old']});
   exercise(q,'compact',true);
  });
  assert.equal(await page.locator('.mission-question h2 math').textContent(),'2z=1+i');
  await page.locator('#missionSkip').click();
  assert.equal(await page.locator('.feedback-method li mfrac').first().textContent(),'1+i2');
  await page.evaluate(()=>{
   const q=AstraMath.arithmetic('add',1,1,2,2,0);
   q.question='(1 + 2i) + (2)';
   exercise(q,'compact');
  });
  assert.equal(await page.locator('.mission-question h2 math').textContent(),'(1+2i)+2');
  // Light theme on a narrow phone. Check the right edge of the prompt and all four powers.
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(()=>{
   const html=document.documentElement,theme=html.dataset.theme;
   html.dataset.theme='light';
   const q=AstraAdvanced.make('moivre',2);
   q.question='§z = (cos(−π/6) + i sin(−π/6))§'+String.fromCharCode(10)+'§z^5 = ?§';
   q.options=['-5/6','5/6','1/3','-1/6'].map(t=>['1',t]);
   q.answer=q.options[0];
   exercise(q,'compact');
   const nodes=document.querySelectorAll('.mission-question .trig-operand,.mission-options button,.mission-question math,.mission-question msup,.mission-question mfrac');
   for(const node of nodes){
    const css=getComputedStyle(node);
    if(['auto','scroll'].includes(css.overflowY)||!node.getBoundingClientRect().width)throw Error('Moivre scroll container '+node.tagName);
   }
   if(document.querySelectorAll('.mission-options msup mfrac').length!==4||!document.querySelector('.trig-operand mtext')?.textContent.includes('?'))throw Error('Moivre layout');
   if(theme===undefined)delete html.dataset.theme;else html.dataset.theme=theme;
  });
  await page.evaluate(()=>{
   const press=key=>{
    const button=document.querySelector('.math-keyboard [data-token="'+key+'"]');
    if(!button||button.disabled)throw Error('Missing key '+key);
    button.click();
   };
   const value=()=>Array.from(document.querySelectorAll('#missionForm input'),input=>input.value);
   exercise(AstraMath.make('mod',1),'compact',true);
   for(const k of '2×√5')press(k);
   if(value()[0]!=='2×√5')throw Error('Root entry');
   exercise(AstraMath.make('imag',3,4),'compact',true);press('√');
   exercise(AstraMath.make('real',3,7),'compact',true);
   for(const k of '3−i')press(k);
   if(value()[0]!=='3−i')throw Error('Complex entry');
   exercise(AstraAdvanced.make('moivre',2),'compact',true);
   for(const k of '√2⇥−1/3')press(k);
   if(value().join(';')!=='√2;−1/3')throw Error('Angle entry');
  });
  // Drive five real rounds, with all nine operations available by round three.
  const distances=await page.evaluate(()=>{
   const make=AstraFlightEngine.make;
   let current;
   AstraFlightEngine.make=(...args)=>current=make(...args);
   try{
    AstraFlight.open('flight');
    const result=[];
    for(let i=0;i<5;i++){
     const {path,optimal}=current;
     const caption=document.querySelector('.flight-minimum').textContent;
     if(!caption.includes(optimal+' coups'))throw Error('Displayed minimum');
     result.push(optimal);
     for(const id of path)document.querySelector('[data-command="'+id+'"]').click();
     if(!document.querySelector('.flight-feedback').textContent.includes('Trajet optimal'))throw Error('Optimal route refused');
     document.querySelector('#flightNext').click();
    }
    if(!document.querySelector('.flight-result-score').textContent.includes('5 / 5'))throw Error('Flight score');
    return result;
   }finally{AstraFlightEngine.make=make;}
  });
  assert.deepEqual(distances,[2,3,5,6,7]);
  for(const [orientation,viewport] of viewports){
   await page.setViewportSize(viewport);
   const report=await page.evaluate(()=>{
    let count=0,guides=0;
    const issues=[];
    // Measure both baselines in the same line box. Empty inline blocks and
    // depth-zero MathML spaces have their baseline at the bottom edge.
    let baselines=0,maxOffset=0;
    function inlineAudit(id,selector){
     const probes=[];
     for(const parent of document.querySelectorAll(selector)){
      // An isolated formula is checked for centering, not alignment with absent prose.
      if(parent.childNodes.length===1&&parent.firstElementChild?.matches('math')){
       const box=parent.getBoundingClientRect(),eq=parent.firstElementChild.getBoundingClientRect();
       if(getComputedStyle(parent).textAlign==='center'&&Math.abs(eq.left+eq.right-box.left-box.right)>2)
        issues.push([id,'off-center',eq.left,box.left]);
       continue;
      }
      for(const math of parent.querySelectorAll(':scope > math.astra-math')){
       const row=math.firstElementChild;
       if(!row||!math.getBoundingClientRect().width)continue;
       const probe=document.createElementNS(math.namespaceURI,'mspace');
       probe.setAttribute('width','0px');probe.setAttribute('height','1px');probe.setAttribute('depth','0px');
       const marker=document.createElement('span');
       marker.style.cssText='display:inline-block;width:0;height:1px;vertical-align:baseline;padding:0;margin:0;border:0';
       const end=marker.cloneNode();
       math.before(marker);math.after(end);row.append(probe);
       probes.push({math,probe,marker,end});
      }
     }
     for(const {math,probe,marker,end} of probes){
      const y=probe.getBoundingClientRect().bottom;
      // Either marker may wrap independently at a line break.
      const offset=Math.min(...[marker,end].map(el=>Math.abs(el.getBoundingClientRect().bottom-y)));
      maxOffset=Math.max(maxOffset,offset);baselines++;
      if(offset>1.5&&issues.length<12)issues.push([id,'baseline',math.textContent,offset]);
     }
     for(const {probe,marker,end} of probes){probe.remove();marker.remove();end.remove();}
    }
    const inspect=(id,selector)=>{
     const elements=[...document.querySelectorAll(selector)];
     for(const frame of document.querySelectorAll('#missionScreen.active .math-fit,#homeScreen.active .math-fit')){
      const outer=frame.getBoundingClientRect(),inner=frame.querySelector('math').getBoundingClientRect();
      if(inner.width&&(inner.right>outer.right+1||inner.left<outer.left-1||inner.bottom>outer.bottom+1||inner.top<outer.top-1))issues.push([id,'formula outside frame',outer.toJSON(),inner.toJSON()]);
     }
     for(const el of elements){
      if(!el.getBoundingClientRect().width)continue;
      if(el.scrollWidth>el.clientWidth+3)issues.push([id,el.className,el.scrollWidth-el.clientWidth]);
      if(/[§^]|undefined|NaN/.test(el.textContent))issues.push([id,'raw expression',el.textContent]);
     }
    };
    // Negative control: reject a deliberately lowered radical before inspecting real content.
    const control=document.createElement('p');
    control.id='baseline-control';
    control.innerHTML='Ainsi '+AstraTypography.expression('|z| = √(a² + b²)')+'.';
    document.body.append(control);
    control.querySelector('math').style.verticalAlign='-6px';
    inlineAudit('control','#baseline-control');
    control.remove();
    if(issues.length!==1||issues[0][1]!=='baseline')throw Error('Baseline probe missed a displaced formula');
    issues.length=0;baselines=0;maxOffset=0;
    openLab();
    inlineAudit('lab','#labRuleText');
    document.querySelector('#openAdvancedLab').click();
    for(const op of ['add','sub','mul','div']){
     document.querySelector('[data-geo-op="'+op+'"]').click();
     inlineAudit('geometry '+op,'#geoRule,#geoFormula');
    }
    AstraFlight.open('dock');inlineAudit('dock','.flight-readout span');
    AstraFlight.open('flight');inlineAudit('flight','.flight-readout span');
    goHome();AstraMenu.panel('training');
    for(const engine of [AstraMath,AstraTrig,AstraAdvanced])for(const t of engine.types){
     guideFor(t);
     for(const button of document.querySelectorAll('[data-train-level]')){
      const label=button.querySelector('.level-copy strong');
      if(!label.textContent.startsWith('Niveau\u00a0'+button.dataset.trainLevel+' ·')||parseFloat(getComputedStyle(label).wordSpacing)<1)
       issues.push([t,'level spacing',label.textContent]);
     }
     inlineAudit(t,".skill-rule,.skill-example p,.skill-formula");
     for(const formula of document.querySelectorAll('.skill-guide math')){
      if(!/^["']?Astra Math/.test(getComputedStyle(formula).fontFamily))issues.push([t,'wrong math family']);
      if(getComputedStyle(formula).verticalAlign!=='baseline')issues.push([t,'inline baseline']);
     }
     if(t==='mod'){
      const rule=document.querySelector('.skill-rule').getBoundingClientRect();
      const eq=document.querySelector('.skill-formula math').getBoundingClientRect();
      const powers=[...document.querySelectorAll('.skill-formula msqrt msup mn')].map(n=>n.getBoundingClientRect().top);
      if(eq.top<rule.bottom||!eq.width||powers.length!==2||Math.abs(powers[0]-powers[1])>1)
       issues.push(['module alignment',rule.bottom,eq.top,powers]);
     }
     if(t==='conj'){
      const glyphs=document.querySelectorAll('.skill-guide math .astra-conjugate');
      if(glyphs.length!==2)issues.push(['conj','missing glyphs',glyphs.length]);
      for(const svg of glyphs){
       const bar=svg.querySelector('rect').getBoundingClientRect(),z=svg.querySelector('path').getBoundingClientRect();
       if(bar.width<5||bar.height<=0||bar.bottom>=z.top||Math.abs(bar.left+bar.right-z.left-z.right)>1)issues.push(['conj','bad overline']);
      }
     }
     inspect(t,'.skill-rule,.skill-example p,.skill-level');guides++;
    }
    // Measure the actual gap between the last letter and the formula,
    // even if the source text already contains a trailing space.
    const conjugate=AstraMath.make('conj',1);
    conjugate.question='Conjugué de 2 − 3i';
    exercise(conjugate,'compact');
    const heading=document.querySelector('.mission-question h2');
    const formula=heading.querySelector('math'),prefix=heading.firstChild;
    const range=document.createRange();
    range.setStart(prefix,0);range.setEnd(prefix,prefix.textContent.trimEnd().length);
    const textBox=range.getBoundingClientRect(),mathBox=formula.getBoundingClientRect();
    const gap=(mathBox.left-textBox.right)/parseFloat(getComputedStyle(heading).fontSize);
    if(prefix.textContent.trimEnd()!=='Conjugué de'||formula.textContent!=='2−3i'||
       textBox.bottom<=mathBox.top||mathBox.bottom<=textBox.top||gap<.22||gap>.45)
     issues.push(['conj','text and formula spacing',gap]);
    AstraProgress.seeded('layout-v52',()=>{
     for(const engine of [AstraMath,AstraTrig,AstraAdvanced])for(const t of engine.types)for(let l=1;l<=3;l++){
      const q=engine.make(t,l);
      for(const style of ['compact','expanded']){
       exercise(q,style);
       inlineAudit(t+l+style,'.mission-question h2:not(.trig-question),.trig-prompt,.mission-instruction');
       inspect(t+l+style,'.mission-question,.mission-question h2,.trig-operand,.mission-options button,.trig-prompt,#missionForm');
       document.querySelector('#missionSkip').click();
       inlineAudit(t+l+style,'.feedback-heading strong,.feedback-method li');
       inspect(t+l+style,'.feedback-heading strong,.feedback-method li');
       count++;
      }
     }
    });
    for(const t of ['real','imag'])for(let i=0;i<8;i++){
     const q=AstraMath.make(t,3,i);exercise(q,'compact');
     const inputs=[...document.querySelectorAll('#missionForm input')];
     const values=q.mode==='pair'?q.answer:q.mode==='build'?[AstraMath.z(...q.answer)]:[q.answer];
     if(inputs.length!==values.length||document.querySelector('[data-choice]'))throw Error(t+i+' free answer');
     if(inputs.some(el=>!el.readOnly))throw Error('Native keyboard enabled');
     const enter=key=>{
      const btn=document.querySelector('.math-keyboard [data-token="'+key+'"]');
      if(!btn||btn.disabled)throw Error(t+i+' missing key '+key);
      btn.click();
     };
     values.forEach((value,j)=>{
      if(j)enter('⇥');
      for(const token of value.replace(/ /g,'').replace(/-/g,'−'))enter(token);
     });
     document.querySelector('#missionForm').requestSubmit();
     if(!document.querySelector('.mission-feedback.success'))throw Error(t+i+' validation');
    }
    return {count,guides,issues,baselines,maxOffset,conjugateGapEm:gap};
   });
   console.log(name,orientation,'math matrix',JSON.stringify(report));
   assert(report.baselines>200);assert.equal(report.count,138);assert.equal(report.guides,23);
   assert.deepEqual(report.issues,[]);
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/astra-complex/';
 const edge=process.argv.includes('--edge');
 const engines=edge?[['Edge',chromium]]:[['Chromium',chromium],['WebKit',webkit]];
 const viewports=[['desktop',{width:1366,height:768}],['portrait',{width:375,height:667}],['landscape',{width:667,height:375}]];
 try{for(const [name,engine] of engines){const browser=await engine.launch({headless:true,...(edge?{channel:'msedge'}:{})});try{await cira(browser,name,url,viewports);await matrix(browser,name,url,viewports);for(const [orientation,viewport] of viewports)await session(browser,name+' '+orientation,viewport,url);}finally{await browser.close();}}}
 finally{server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
