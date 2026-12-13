/* Run: node tests/audit.cjs — no dependencies. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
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
  if(type==="linear"){const [x,y]=v.map(A.rv);assert(close(d.a*x-d.b*y,d.c)&&close(d.b*x+d.a*y,d.d),"linear");}
  if(type==="square"||type==="quadratic"){for(let i=0;i<4;i+=2){const [x,y]=v.slice(i,i+2).map(A.rv);assert(type==="square"?close(x*x-y*y,d.a)&&close(2*x*y,0):close(d.a*(x*x-y*y)+d.b*x+d.c,0)&&close(2*d.a*x*y+d.b*y,0),"roots");}}
  if(type==="trigMul"||type==="trigDiv"){const [a,b]=polar(d.r,d.t),[c,e]=polar(d.r2,d.t2),den=c*c+e*e,expected=type==="trigMul"?[a*c-b*e,a*e+b*c]:[(a*c+b*e)/den,(b*c-a*e)/den];assert(polar(...v).every((x,i)=>close(x,expected[i])),"trig");}
  const model=V.model(q);if(model){const svg=V.draw(model);assert(svg&&!/NaN|Infinity|undefined/.test(svg),"diagram "+type);figures++;}
  count++;
 }});
 for(const track of Object.keys(P.tracks)){
  const ws=P.route(track),state=P.init({errors:[]});
  for(let i=0;i<ws.length;i++)for(let level=1;level<=3;level++){const next=P.nextMission(state,ws);assert(next.world===i&&next.level===level,"next mission");assert(!P.clear(state,i,level,5,8,ws).passed,"threshold");assert(P.clear(state,i,level,8,8,ws).passed,"clear");}
  assert(P.nextMission(state,ws)===null&&P.medals(state,ws)===ws.length*3,"complete");
 }
 const review=P.init({errors:[]},0),q=M.make("mod",1);P.review(review,q,false,0);assert(P.pendingReviews(review,599999).length===0,"review not due");let entry=review.reviews[q.id];for(let i=0;i<=5;i++)P.review(review,q,true,entry.due);assert(entry.mastered,"review mastery");
 assert(Y.expression("i^n").includes("<msup>"),"symbolic exponent");
 assert(Y.expression("z̄").includes("&#x0305;"),"conjugate accent");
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
  const nodes=new Map();function elem(s){if(!nodes.has(s))nodes.set(s,{innerHTML:"",textContent:"",hidden:false,style:{},classList:{contains:()=>true,add(){},remove(){}},querySelector:k=>elem(s+" "+k),querySelectorAll:()=>[],addEventListener(){},setAttribute(){},append(){},insertBefore(){},scrollIntoView(){},focus(){}});return nodes.get(s);}
  const document={createElement:elem,querySelector:elem,addEventListener(){},hidden:false},window={scrollTo(){}};const timers=[];
  const AstraPlayers={track:()=>track,current:()=>({name:"Test",avatar:1}),avatarUrl:()=>"avatar",store:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))}};
  new Function("document","window","AstraPlayers","AstraSound","AstraVisual","screens","showScreen","goHome","matchMedia","setInterval","confirm","setTimeout",progress+t+a+y+patched)(document,window,AstraPlayers,{play(){}},{attach(){}},{},()=>{},()=>{},()=>({matches:false}),()=>{},()=>true,(fn,ms)=>{timers.push({fn,ms});});
  return {api:window.audit,elem,timers};
 }
 let b=boot();assert(b.elem("#campaignHome").innerHTML.includes("star-map"),"star chart");b.api.start("campaign",1,0);assert(!b.api.run(),"campaign locked initially");b.api.start("real",2);assert(!b.api.run(),"training level locked initially");b.api.start("real",1);let run=b.api.run();while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().stars.real===1,"first star");b.elem("#trainNext").onclick();run=b.api.run();assert(run.level===2,"next training");while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().stars.real===2,"second star");for(const skill of P.route("expert")[0].skills)b.api.profile().stars[skill]=2;b.api.start("campaign",1,0);run=b.api.run();assert(run.questions.slice(0,4).map(q=>q.type).join(",")==="real,imag,real,imag","first lesson components");const first=key(run.questions);b.api.answer(run.questions[0].answer,false);const xp=b.api.profile().xp;
 b=boot();b.api.start("campaign",1,0);run=b.api.run();assert(run.index===1&&run.score===1&&key(run.questions)===first&&b.api.profile().xp===xp,"campaign resume");
 while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}
 assert(b.api.profile().campaign.aurora.cleared===1&&!Object.keys(b.api.profile().pendingCampaign.expert).length,"campaign completion");b.elem("#missionContinue").onclick();assert(b.api.run().level===2,"next");
 b.api.start("survival",1);run=b.api.run();for(let i=0;i<3;i++){b.api.answer(null,true);b.elem("#missionNext").onclick();}assert(run.finished&&run.lives===0&&run.index===2,"survival loss");
 b.api.start("survival",1);run=b.api.run();while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(b.api.profile().arcade.expert.best===30,"survival victory");
 b.api.start("daily",2);run=b.api.run();const qs=key(run.questions);b.api.answer(run.questions[0].answer,false);b=boot();b.api.start("daily",2);run=b.api.run();assert(run.index===1&&key(run.questions)===qs,"daily resume");while(!run.finished){b.api.answer(run.questions[run.index].answer,false);b.elem("#missionNext").onclick();}assert(Object.values(b.api.profile().daily.records).some(r=>r.score===10)&&!b.api.profile().daily.pending,"daily completion");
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
