/* Run: node tests/audit.cjs — no dependencies. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// A text-only fallback can load successfully while losing OpenType math layout.
{
 const root=path.join(__dirname,'..');
 const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
 const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const fonts=Array.from(css.matchAll(/url\("(assets\/fonts\/[^"]+)"\)/g),m=>m[1]);
 assert.equal(fonts.length,3);
 for(const file of fonts){
  assert(fs.existsSync(path.join(root,file)),file);
  assert(worker.includes("'./"+file+"'"),'offline '+file);
 }
 const w=fs.readFileSync(path.join(root,'assets/fonts/STIXTwoMath-Regular.woff'));
 assert.equal(w.toString('ascii',0,4),'wOFF');
 assert.equal(w.readUInt32BE(8),w.length);
 assert(Array.from({length:w.readUInt16BE(12)},(_,i)=>w.toString('ascii',44+20*i,48+20*i)).includes('MATH'));
}
(function audit(read,assert,log){
 const files=["progress.js","mission.js","trig.js","advanced.js","math-render.js","visual.js","app.js","geometry.js","workshop.js","game-ui.js","pwa.js","sw.js"];
 for(const path of files)new Function(read(path));
 const p=read("progress.js"),m=read("mission.js"),t=read("trig.js"),a=read("advanced.js"),y=read("math-render.js"),v=read("visual.js");
 const progress=p.slice(0,p.indexOf("const AstraPlayers")),math=m.slice(0,m.indexOf("(function campaign"));
 const {P,M,T,A,Y,V}=new Function(progress+math+t+a+y+v+"return {P:AstraProgress,M:AstraMath,T:AstraTrig,A:AstraAdvanced,Y:AstraTypography,V:AstraVisual};")();
 const key=JSON.stringify,rat=x=>{const [n,d=1]=String(x).split("/").map(Number);return n/d},close=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),polar=(r,t)=>[Math.sqrt(rat(r))*Math.cos(Math.PI*rat(t)),Math.sqrt(rat(r))*Math.sin(Math.PI*rat(t))];
 let count=0,figures=0;
 P.seeded("astra-audit-v1",()=>{for(const engine of [M,T,A])for(const type of engine.types)for(let l=1;l<=3;l++)for(let j=0;j<100;j++){
  const q=engine.make(type,l),d=q.data||{},v=q.answer;
  assert(q.options.length===4&&new Set(q.options.map(key)).size===4&&q.options.some(x=>key(x)===key(v)),"options "+type);
  assert(new Set(q.options.map(x=>Y.mixed(T.formatNotation(engine.display(q,x))))).size===4,"rendered choices "+type);
  if(["real","imag"].includes(type)){
   const number=s=>s.includes("√")?A.rv(T.parseRoot(s)):rat(s);
   assert(!/[×÷]|\)\s*\//.test(q.question),"no premature complex operations");
   assert(close(number(d.A),d.a)&&close(number(d.B),d.b));
   if(Array.isArray(v)){
    assert.deepEqual(v,[d.A,d.B]);
    assert.deepEqual(M.parse(q,q.mode==="pair"?v:[M.z(...v)]),v,"inverse input");
   }else{
    assert(close(number(v),type==="real"?d.a:d.b),"real/imag exact");
    assert.equal(M.parse(q,[v]),v,"real/imag manual");
    assert.equal(M.parse(q,["i"]),null,"imaginary part is real");
    if(type==="imag"&&v!=="0"){
     const term=M.z("0",v);
     assert(q.options.includes(term),"imaginary term distractor");
     assert.equal(M.parse(q,[term]),null);
    }
   }
  }
  if(engine===A)assert(key(A.parse(q,A.manualValues(q,v)))===key(v),"manual input "+type);
  if(["add","sub","mul","quot"].includes(type)){const {a,b,c,d:e}=d,den=c*c+e*e,expected=type==="add"?[a+c,b+e]:type==="sub"?[a-c,b-e]:type==="mul"?[a*c-b*e,a*e+b*c]:[(a*c+b*e)/den,(b*c-a*e)/den];assert(v.every((x,i)=>close(rat(x),expected[i])),"arithmetic "+type);}
  if(type==="linear"){
   const [x,y]=v.map(A.rv);
   assert(close(d.a*x-d.b*y,d.c)&&close(d.b*x+d.a*y,d.d),"linear");
   const lhs=q.question.slice(1,q.question.indexOf(" = "));
   const signed=n=>String(n).replace("-","−");
   const imag=Math.abs(d.b)===1?"i":Math.abs(d.b)+"i";
   const expected=d.b?"("+signed(d.a)+(d.b<0?" − ":" + ")+imag+")z":d.a===1?"z":d.a===-1?"−z":signed(d.a)+"z";
   assert.equal(lhs,expected);
   assert.equal(q.steps.some(s=>s.includes("conjugué")),!!d.b);
   if(d.b||Math.abs(d.a)>1)assert(q.steps.some(s=>Y.mixed(s).includes("<mfrac>")));
  }
  if(type==="quadratic"){
   const saved=JSON.parse(JSON.stringify(q));
   saved.steps[0]="old";
   A.refreshEquation(saved);
   assert.equal(key(saved),key(q));
   assert(saved.steps[0].endsWith(" = "+(d.b*d.b-4*d.a*d.c)+"§."));
   assert(!/[(][0-9]+[)]/.test(q.steps[0]),"redundant parentheses in discriminant");
   if(d.b<0)assert(q.steps[0].includes("(−"+Math.abs(d.b)+")²"));
   if(d.c<0)assert(q.steps[0].includes("× (−"+Math.abs(d.c)+")"));
  }
  if(type==="square"||type==="quadratic"){for(let i=0;i<4;i+=2){const [x,y]=v.slice(i,i+2).map(A.rv);assert(type==="square"?close(x*x-y*y,d.a)&&close(2*x*y,0):close(d.a*(x*x-y*y)+d.b*x+d.c,0)&&close(2*d.a*x*y+d.b*y,0),"roots");}}
  if(type==="trigMul"||type==="trigDiv"){const [a,b]=polar(d.r,d.t),[c,e]=polar(d.r2,d.t2),den=c*c+e*e,expected=type==="trigMul"?[a*c-b*e,a*e+b*c]:[(a*c+b*e)/den,(b*c-a*e)/den];assert(polar(...v).every((x,i)=>close(x,expected[i])),"trig");}
  if(type==="conj")assert.deepEqual(v,[String(d.a),String(-d.b)]);
  if(type==="mod"){
   if(l<3)assert.equal(+v,d.a*d.a+d.b*d.b);
   else{assert.equal(q.mode,"missingCoordinate");assert.equal(+v,d.b*d.b);assert(d.b>=0);assert(q.question.includes(M.rad(d.a*d.a+d.b*d.b)));}
  }
  if(type==="arg"){
   assert(close(rat(v),Math.atan2(d.b,d.a)/Math.PI));
   assert(rat(v)>-1&&rat(v)<=1);
  }
  if(type==="pow"){
   const [x,y]=v.map(Number);
   assert(close(x,Math.cos(Math.PI*d.n/2))&&close(y,Math.sin(Math.PI*d.n/2)));
  }
  if(type==="affix"){
   assert.equal(l===1,d.kind==="point");assert.equal(l===3,d.kind==="distance");
   const u=d.A.map((a,i)=>d.B[i]-a);
   const target=d.kind==="point"?d.A:d.kind==="vector"?u:d.kind==="mid"?d.A.map((a,i)=>(a+d.B[i])/2):[Math.hypot(...u)];
   assert(v.every((x,i)=>close(A.rv(x),target[i])));
  }
  if(type==="triangle"){
   const squared=(a,b)=>a.reduce((s,x,i)=>s+(x-b[i])**2,0);
   const ab=squared(d.A,d.B),ac=squared(d.A,d.C),bc=squared(d.B,d.C);
   assert.equal(+v[0],(ab+ac===bc?2:0)+(ab===ac?1:0));
  }
  if(["toTrig","toAlg","exp"].includes(type)){
   const rect=d.v.map(A.rv),coords=polar(d.r,d.t);
   assert(rect.every((x,i)=>close(x,coords[i])));
   assert.deepEqual(v,type==="toAlg"||q.mode==="complex"?d.v:[d.r,d.t]);
  }
  if(engine===T){
   const inputs=v.map((s,i)=>i===1&&type!=="toAlg"?s:T.root(s));
   assert.deepEqual(T.parse(q,inputs),v);
  }
  if(type==="unity"){
   assert(close(rat(v[0])-2*d.j/d.n,2*Math.round((rat(v[0])-2*d.j/d.n)/2)));
   assert(rat(v[0])>-1&&rat(v[0])<=1);
  }
  if(type==="nth"||type==="moivre"){
   const [radius,theta]=type==="nth"?v:[d.r,d.t],target=type==="nth"?[d.w,d.t]:v;
   const difference=d.n*rat(theta)-rat(target[1]);
   assert(close(rat(radius)**d.n,rat(target[0]))&&close(difference,2*Math.round(difference/2)));
   const principal=type==="nth"?d.n*rat(theta):rat(target[1]);
   assert(principal>-1&&principal<=1);
  }
  for(const s of [q.question,...q.steps,q.prompt||""]){
   const html=Y.mixed(T.formatNotation(s));
   assert(!/(?:<mo>[/^]|undefined|NaN|§)/.test(html),type+" : "+s);
  }
  const model=V.model(q);if(model){const svg=V.draw(model);assert(svg&&!/NaN|Infinity|undefined/.test(svg),"diagram "+type);figures++;}
  count++;
 }});
 // The review key is stable across the change to conventional real multipliers.
 for(const [op,level,args,expected] of [
  ["add",1,[1,2,2,0],"(1 + 2i) + 2"],
  ["sub",1,[0,-1,2,0],"−i − 2"],
  ["add",2,[0,3,0,1],"3i + i"],
  ["sub",2,[3,0,0,-2],"3 − (−2i)"],
  ["mul",1,[0,1,1,2],"i × (1 + 2i)"],
  ["mul",2,[-2,0,0,-1],"−2 × (−i)"],
  ["sub",3,[1,-2,0,3],"(−2i + 1) − 3i"],
  ["add",3,[0,0,1,-1],"0 + (−i + 1)"]
 ]){
  const q=M.arithmetic(op,level,...args);
  assert.equal(q.question,expected);
  assert.equal(Y.mixed(q.question),Y.expression(expected));
 }
 assert.equal(M.arithmetic("add",1,1,2,2,0).id,"add|(1 + 2i) + (2)");
 assert(Y.expression(Y.operation("2","÷","i")).includes("<mfrac>"));
 const random=P.random;
 try{
  for(const [index,lhs] of ["−3z","−2z","−z","z","2z","3z"].entries()){
   const draws=[0,0,(index+.5)/6,7.5/13,7.5/13];
   P.random=()=>draws.shift()??.5;
   const q=A.make("linear",1),legacy="§("+["−3","−2","−1","1","2","3"][index]+")z = 1 + i§";
   assert.equal(q.question,"§"+lhs+" = 1 + i§");
   assert.equal(q.id,"linear|"+q.prompt+"|"+legacy);
   const saved={...q,question:legacy,steps:["old"]};
   A.refreshEquation(saved);
   assert.deepEqual(saved,q);
  }
 }finally{P.random=random;}
 for(const track of Object.keys(P.tracks)){
  const ws=P.route(track),state=P.init({errors:[]});
  for(let i=0;i<ws.length;i++)for(let level=1;level<=3;level++){const next=P.nextMission(state,ws);assert(next.world===i&&next.level===level,"next mission");assert(!P.clear(state,i,level,5,8,ws).passed,"threshold");assert(P.clear(state,i,level,8,8,ws).passed,"clear");}
  assert(P.nextMission(state,ws)===null&&P.medals(state,ws)===ws.length*3,"complete");
 }
 const review=P.init({errors:[]},0),q=M.make("mod",1);P.review(review,q,false,0);assert(P.pendingReviews(review,599999).length===0,"review not due");let entry=review.reviews[q.id];for(let i=0;i<=5;i++)P.review(review,q,true,entry.due);assert(entry.mastered,"review mastery");
 assert(Y.expression("i^n").includes("<msup>"),"symbolic exponent");
 for(const formula of ["z̄","z̄ = a − bi","z̄ = 3 − 2i","Donc z̄ = 3 − 2i."]){
  const html=Y.mixed(formula);
  assert(html.includes(Y.conjugate)&&!html.includes("<mover"),"stable conjugate "+formula);
 }
 const vectors=[["Déterminez l’affixe du vecteur AB.",1],["Les affixes des vecteurs AB et AC sont §1+i§ et §2−i§.",2],["L’affixe du vecteur AB vaut §z_(B) − z_(A)§.",1],["Calculez la distance AB.",0],["Déterminez l’affixe du milieu du segment AB.",0],["Les carrés des longueurs sont §AB² = 5§ et §AC² = 2§.",0]];
 for(const [s,n] of vectors){const out=Y.mixed(s);assert((out.match(/<mover/g)||[]).length===n,"vector typography");assert((out.match(/class="astra-math astra-vector"/g)||[]).length===n,"inline vector class");}
 for(const kind of ["vector","distance"])assert(V.draw(V.model({type:"affix",data:{A:[1,2],B:[3,-1],kind}})).includes("av-arrow")===(kind==="vector"),"vector drawing");
 const storage=new Map([["astra-reset-4.4","done"],["astra-player-registry-v1",JSON.stringify({active:"p1",players:[{id:"p1",name:"Test",track:"first",avatar:1}]})],["astra-player:p1:astra-missions-v3","{\"xp\":123}"]]);
 const localStorage={get length(){return storage.size},key:i=>[...storage.keys()][i]??null,getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const nodes=new Map(),buttons=Array.from({length:16},(_,i)=>({dataset:{avatar:String(i+1)},setAttribute(){}}));
 const get=id=>{if(!nodes.has(id))nodes.set(id,{value:"",textContent:"",classList:{toggle(){},contains(){return true}},setAttribute(){},getAttribute(){return ""},addEventListener(){},showModal(){},close(){},focus(){},querySelectorAll(){return buttons},replaceChildren(...args){this.value=args.find(a=>a.selected)?.value||"";}});return nodes.get(id)};
 let reloads=0;new Function("document","window","localStorage","location","confirm",p)({querySelector:s=>get(s.slice(1)),getElementById:get,createElement:()=>({})},{},localStorage,{reload(){reloads++}},()=>true);
 assert(!get("playerDelete").hidden,"delete last profile visible");get("playerDelete").onclick();const reg=JSON.parse(storage.get("astra-player-registry-v1"));assert(reg.players.length===1&&reg.active!=="p1"&&!storage.has("astra-player:p1:astra-missions-v3")&&reloads===1,"delete last profile");
 storage.delete("astra-reset-4.4");storage.set("astra-player:p2:astra-flight-v1","{}");storage.set("unrelated-game","keep");new Function("document","window","localStorage","location","confirm",p)({querySelector:s=>get(s.slice(1)),getElementById:get,createElement:()=>({})},{},localStorage,{reload(){}},()=>true);assert(storage.get("astra-reset-4.4")==="done"&&!storage.has("astra-player:p2:astra-flight-v1")&&storage.get("unrelated-game")==="keep","one-time scoped reset");
 const patched=m.replace('screens.mission=root;window.AstraCampaign=', 'window.audit={start,answer,finish,run:()=>run,profile:()=>profile};screens.mission=root;window.AstraCampaign='),store=new Map();
 function boot(track="expert"){
  const nodes=new Map();function elem(s){if(!nodes.has(s))nodes.set(s,{innerHTML:"",textContent:"",hidden:false,style:{},classList:{contains:()=>true,add(){},remove(){}},closest:k=>elem(k),querySelector:k=>elem(s+" "+k),querySelectorAll:()=>[],addEventListener(){},setAttribute(){},append(){},insertBefore(){},scrollIntoView(){},focus(){}});return nodes.get(s);}
  const document={createElement:elem,querySelector:elem,addEventListener(){},hidden:false},window={scrollTo(){}};const timers=[];
  const AstraPlayers={track:()=>track,current:()=>({name:"Test",avatar:1}),avatarUrl:()=>"avatar",store:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))}};
  new Function("document","window","AstraPlayers","AstraSound","AstraVisual","screens","showScreen","goHome","matchMedia","setInterval","confirm","setTimeout",progress+t+a+y+read("cira.js")+patched)(document,window,AstraPlayers,{play(){}},{attach(){}},{},()=>{},()=>{},()=>({matches:false}),()=>{},()=>true,(fn,ms)=>{timers.push({fn,ms});});
  return {api:window.audit,elem,timers};
 }
 let b=boot();assert(b.elem("#campaignHome").innerHTML.includes("star-map"),"star chart");b.api.start("campaign",1,0);assert(!b.api.run(),"campaign locked initially");b.api.start("real",2);assert(!b.api.run(),"training level locked initially");b.api.start("real",1);let run=b.api.run();while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().stars.real===1,"first star");b.elem("#trainNext").onclick();run=b.api.run();assert(run.level===2,"next training");while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().stars.real===2,"second star");for(const skill of P.route("expert")[0].skills)b.api.profile().stars[skill]=2;b.api.start("campaign",1,0);run=b.api.run();assert(run.questions.slice(0,4).map(q=>q.type).join(",")==="real,imag,real,imag","first lesson components");const first=key(run.questions);b.api.answer(run.questions[0].answer,false);const xp=b.api.profile().xp;
 b=boot();b.api.start("campaign",1,0);run=b.api.run();assert(run.index===1&&run.score===1&&key(run.questions)===first&&b.api.profile().xp===xp,"campaign resume");
 while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}
 assert(b.api.profile().campaign.aurora.cleared===1&&!Object.keys(b.api.profile().pendingCampaign.expert).length,"campaign completion");b.elem("#missionContinue").onclick();assert(b.api.run().level===2,"next");
 for(const t of ["real","imag"]){
  b.api.profile().stars[t]=2;
  b.api.start(t,3);run=b.api.run();
  assert.deepEqual(run.questions.map(q=>q.data.slot).sort(),[0,1,2,3,4,5,6,7]);
  for(let i=0;i<8;i++){
   assert(b.elem("#missionScreen").innerHTML.includes('id="missionForm"'));
   assert(!b.elem("#missionScreen").innerHTML.includes("data-choice="));
   b.api.answer(run.questions[i].answer,false);b.elem("#missionNext").onclick();
  }
 }
 b.api.profile().campaign.aurora.cleared=3;
 b.api.profile().campaign.nebula={cleared:2,best:{}};
 for(const t of P.route("expert")[1].skills)b.api.profile().stars[t]=3;
 b.api.start("campaign",3,1);run=b.api.run();
 const synthesis=run.questions.filter(q=>q.mode==="projection");
 assert.equal(synthesis.length,2);
 for(const q of synthesis){
  assert.equal(q.answer,q.data.result[q.data.index]);
  assert.equal(new Set(q.options).size,4);
  assert.equal(M.parse(q,[q.answer]),q.answer);
  assert(V.draw(V.model(q)));
 }
 b.api.start("survival",1);run=b.api.run();for(let i=0;i<3;i++){b.api.answer(null,true);b.elem("#missionNext").onclick();}assert(run.finished&&run.lives===0&&run.index===2,"survival loss");
 b.api.start("survival",1);run=b.api.run();while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().arcade.expert.best===30,"survival victory");
 b.api.start("daily",2);run=b.api.run();const qs=key(run.questions);b.api.answer(run.questions[0].answer,false);b=boot();b.api.start("daily",2);run=b.api.run();assert(run.index===1&&key(run.questions)===qs,"daily resume");while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(Object.values(b.api.profile().daily.records).some(r=>r.score===10)&&!b.api.profile().daily.pending,"daily completion");
 // Play the entire BTS campaign, including a change of unit mid-mission.
 store.clear();
 b=boot("cira");
 for(const [w,world] of P.route("cira").entries())for(let l=1;l<=3;l++){
  for(const t of world.skills)b.api.profile().stars[t]=l;
  b.api.start("campaign",l,w);run=b.api.run();
  assert.equal(run.world,w);assert.equal(run.level,l);
  if(w===7&&l===3)assert.equal(new Set(run.questions.map(q=>q.type)).size,24);
  if(w===6&&l===2){
   const series=key(run.questions);b.api.answer(run.questions[0].answer,false);
   store.set("astra-unit","j");b=boot("cira");b.api.start("campaign",l,w);run=b.api.run();
   assert.equal(run.index,1);assert.equal(key(run.questions),series);
   assert(b.elem("#missionHome").innerHTML.includes("Puissances de j"));
  }
  while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}
  assert.equal(b.api.profile().campaign[world.id].cleared,l);
 }
 assert.equal(P.medals(b.api.profile(),P.route("cira")),24);
 const ids=[...read("index.html").matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert(new Set(ids).size===ids.length,"unique html IDs");
 log({questions:count,figures,choices:count*4,skills:[...M.types,...T.types,...A.types].length,status:"ok",note:"Engine tests and simulated DOM, not browser layout."});
})(name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8'),assert,console.log);

// Orbital engine and portable saves.
{const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');const source=read('flight.js');const E=new Function(source.slice(0,source.indexOf('const AstraFlight ='))+'return AstraFlightEngine')();for(const track of ['first','terminal','expert'])for(let level=1;level<=3;level++)for(let j=0;j<100;j++){const q=E.make(track,level),ops=E.available(track,level),route=E.shortest(q.start,q.target,ops);assert.equal(route.length,q.optimal);assert.equal(q.fuel,q.optimal+1);let x=q.start;for(const id of route)x=ops.find(o=>o.id===id).fn(x);assert(E.eq(x,q.target));const d=E.dock(track,level);assert(E.eq(E.actions.find(o=>o.id===d.op).fn(d.start),d.target));const a=E.reasoning(level);assert.equal(a.rows.filter(r=>r.false).length,1);assert(a.rows[a.answer].false);}const B=new Function(read('backup.js')+'return AstraBackup')(),payload={format:'astra-complex-player',version:1,player:{name:'Test',track:'first',avatar:2},data:{'astra-global-best':'10'}};assert.deepEqual(B.validate(payload),{player:payload.player,data:payload.data});assert.throws(()=>B.validate({...payload,data:{'unknown':'x'}}));assert.throws(()=>B.validate({...payload,data:{'astra-missions-v3':'{"stars":{"add":99}}'}}));console.log('Orbital engine and backup validation: OK');}

// Navigation headings use the shortest turn, even across the ±180° seam.
{
 const source=fs.readFileSync(path.join(__dirname,'..','flight.js'),'utf8');
 const E=new Function(source.split('const AstraFlight =')[0]+'return AstraFlightEngine')();
 for(const x of [-4,0,4])for(const y of [-3,0,3])for(const op of E.actions){
  const from=[x,y],to=op.fn(from);
  for(const initial of [-180,-20,0,90,170,270]){
   const h=E.course(from,to,initial);
   assert(Math.abs(h-initial)<=180.00001);
   if(E.eq(from,to)){assert.equal(h,initial);continue}
   const [dx,dy]=[to[0]-x,to[1]-y],length=Math.hypot(dx,dy);
   assert(Math.abs(Math.sin(h*Math.PI/180)-dx/length)<1e-8);
   assert(Math.abs(Math.cos(h*Math.PI/180)-dy/length)<1e-8);
  }
 }
}

// Independent reachability in at most d steps, without using the generator's search.
{
 const source=fs.readFileSync(path.join(__dirname,'..','flight.js'),'utf8');
 const E=new Function(source.split('const AstraFlight =')[0]+'return AstraFlightEngine')();
 for(const track of ['first','terminal','expert'])for(const level of [1,2,3]){
  for(const [wins,d] of [2,3,5,6,7].entries()){
   assert.equal(E.minimum(wins),d);
   for(const random of [()=>0,()=>.5,()=>.999999]){
    const q=E.make(track,level,random,d);
    let reachable=new Set([q.start.join()]);
    for(let step=0;step<d;step++){
     assert(!reachable.has(q.target.join()));
     for(const key of [...reachable])for(const op of E.available(track,level)){
      const w=op.fn(key.split(',').map(Number));
      if(E.inside(w))reachable.add(w.join());
     }
    }
    assert(reachable.has(q.target.join()));
    assert.equal(q.path.length,d);
    assert.equal(q.optimal,d);assert.equal(q.fuel,d+1);
   }
  }
 }
}

// CIRA uses the same canonical answers and IDs for both display conventions.
{
 const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
 const {P,C,M,Y,B,I}=new Function(read('progress.js').split('const AstraPlayers')[0]+
  'const AstraPlayers={store:{getItem(){},setItem(){}}};'+read('math-render.js')+read('mission.js').split('(function campaign')[0]+
  read('cira.js')+read('backup.js')+read('industry.js').split('AstraIndustry.init();')[0]+
  'return {P:AstraProgress,C:AstraCira,M:AstraMath,Y:AstraTypography,B:AstraBackup,I:AstraIndustry};')();
 for(const [track,size] of Object.entries({first:13,terminal:18,expert:23,cira:24})){
  const skills=P.route(track).flatMap(w=>w.skills);
  assert.equal(new Set(skills).size,size);assert.equal(skills.length,size);
  for(const t of C.types)assert.equal(skills.includes(t),track==='cira');
 }
 const user={format:'astra-complex-player',version:1,player:{name:'CIRA',track:'cira',avatar:2},data:{'astra-unit':'j'}};
 assert.equal(Y.unit,'i');Y.setUnit('j');
 assert.equal(Y.expression('Im(2i) = 2').match(/<mi>j<\/mi>/g).length,1);
 assert(Y.expression('e^(i(π/3))').includes('<mi>j</mi>'));
 assert.equal(B.validate(user).data['astra-unit'],'j');
 assert.throws(()=>B.validate({...user,data:{'astra-unit':'k'}}));
 const equations=new Set();
 const readAngle=v=>{const [n,d=1]=v.replace('−','-').split('/');
  return Number(n==='π'?1:n==='-π'?-1:n.replace('π',''))*Math.PI/d;};
 const signed=s=>s.replace(/−/g,'-').replaceAll(' ','');
 const coef=s=>s==='-'?-1:s==='+'||s===''?1:Number(s);
 const offset=s=>{
  const a=s.match(/^([+-]\d+)?([+-]\d*i)?$/);assert(a,s);
  return [Number(a[1]||0),a[2]?coef(a[2].slice(0,-1)):0];
 };
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
 P.seeded('cira-2026',()=>{
  for(const t of C.types)for(let l=1;l<=3;l++)for(let r=0;r<100;r++){
   const q=C.make(t,l,r),a=q.answer;
   assert.equal(new Set(q.options.map(v=>Y.mixed(C.display(q,v)))).size,4);
   assert(q.options.some(v=>JSON.stringify(v)===JSON.stringify(a)));
   assert(!Y.mixed(q.question).includes('<mi>i</mi>'));
   user.data['astra-missions-v3']=JSON.stringify({errors:[q]});B.validate(user);
   equations.add(q.id);
   const expr=signed(q.question.slice(1,-1));
   if(t==='strategy'){
    if(l===3)assert.deepEqual(C.parse(q,a),a);
    if(expr.match(/^\(1[+-]i\)\^/)&&l===3){
     const n=Number(expr.split('^')[1]),arg=expr.includes('-')?-Math.PI/4:Math.PI/4;
     near(Number(a[0]),2**(n/2)*Math.cos(n*arg));near(Number(a[1]),2**(n/2)*Math.sin(n*arg));
    }
    continue;
   }
   const [lhs,rhs]=expr.split('=');
   const [factor,tail]=lhs.replace(/^(Re\(|Im\(|arg\(|\|)/,'').slice(0,-1).split('z');
   const [u,v]=offset(tail);
   if(t==='lineRe'||t==='lineIm'){
    for(const k of [-10,0,10]){
     const x=a[0]==='x'?+a[1]:k,y=a[0]==='y'?+a[1]:k;
     near(t==='lineRe'?(factor==='i'?-y:x*coef(factor))+u:(factor==='i'?x:y*coef(factor))+v,+rhs);
    }
   }else{
    const [x,y,k]=a.map(Number);
    if(t==='circle'){
     near(x*coef(factor)+u,0);near(y*coef(factor)+v,0);near(k*coef(factor),+rhs);
    }else{
     near((factor==='i'?-y:x)+u,0);near((factor==='i'?x:y)+v,0);
     near(Math.cos(k*Math.PI/4+(factor==='i'?Math.PI/2:0)-readAngle(rhs)),1);
    }
   }
  }
 });
 for(let model=0;model<3;model++)for(let i=0;i<=400;i++){
  const w=10**((i-200)/100),p=I.response(model,w);
  const modulus=[2/Math.hypot(1,w),1/(Math.hypot(1,w)*Math.hypot(1,w/10)),1/(w*Math.hypot(1,w))][model];
  const phase=-Math.atan(w)-[0,Math.atan(w/10),Math.PI/2][model];
  near(p.db,20*Math.log10(modulus));near(p.phase,180*phase/Math.PI);
  near(p.x,modulus*Math.cos(phase));near(p.y,modulus*Math.sin(phase));
 }
 console.log('CIRA: 1,500 questions, '+equations.size+' distinct IDs, 1,203 frequency samples, backups OK');
}
