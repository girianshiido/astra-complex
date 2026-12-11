const AstraMath = (function mathEngine(){
 const rnd=(a,b)=>a+Math.floor(AstraProgress.random()*(b-a+1));
 const pick=a=>a[rnd(0,a.length-1)];
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
 const f=(n,d=1)=>{if(!d)throw Error("zero denominator");if(d<0){n=-n;d=-d}const g=gcd(n,d);return d/g===1?String(n/g):n/g+"/"+d/g};
 const neg=s=>s[0]==="-"?s.slice(1):s==="0"?"0":"-"+s;
 const frac=s=>{s=String(s).trim().replace(/−/g,"-").replace(/\s/g,"");if(!/^[+-]?\d+(?:\/[+-]?\d+)?$/.test(s)||s.length>22)return null;const [n,d=1]=s.split("/").map(Number);return d&&Number.isSafeInteger(n)&&Number.isSafeInteger(d)?f(n,d):null};
 const pretty=s=>String(s).replace(/-/g,"−");
 const z=(a,b)=>{a=String(a);b=String(b);const im=b[0]==="-"?b.slice(1):b;const i=im==="1"?"i":im.includes("/")?"("+im+")i":im+"i";return pretty(b==="0"?a:a==="0"?(b[0]==="-"?"-":"")+i:a+(b[0]==="-"?" − ":" + ")+i)};
 const rad=n=>{if(n===0)return "0";let k=1;for(let i=2;i*i<=n;i++)if(n%(i*i)===0)k=i;let r=n/(k*k);return r===1?String(k):(k===1?"":k)+"√"+r};
 const ang=s=>{if(s==="0")return "0";if(s==="1")return "π";if(s==="-1")return "−π";const [n,d]=s.split("/");return pretty((n==="1"?"":n==="-1"?"-":n)+"π"+(d?"/"+d:""))};
 const labels={conj:"Conjugué",mod:"Module",arg:"Argument",pow:"Puissances de i",quot:"Quotients exacts"};
 const descriptions={conj:"Symétrie et signes",mod:"Distances et radicaux",arg:"Directions et quadrants",pow:"Cycle de période 4",quot:"Fractions et conjugué"};
 const types=Object.keys(labels);
 function make(type,l){
  let a=rnd(-2*l-1,2*l+1), b=rnd(-2*l-1,2*l+1);
  if(!a&&!b)a=1;
  let p={type,level:l,answer:null,wrong:[],question:"",steps:[]};
  if(type==="conj"){
   if(!b)b=pick([-1,1])*l;
   p.question="Conjugué de "+z(a,b);p.answer=[String(a),String(-b)];p.wrong=[[String(-a),String(b)],[String(-a),String(-b)],[String(a),String(b)],[String(b),String(a)]];
   p.steps=["On conserve la partie réelle : "+pretty(a)+".","On change le signe de la partie imaginaire : "+pretty(-b)+".","Donc z̄ = "+z(a,-b)+"."];
  }else if(type==="mod"){
   if(l===1&&AstraProgress.random()<.6)[a,b]=pick([[3,4],[-3,4],[4,-3],[0,-4],[-5,0],[1,1],[2,2]]);
   const n=a*a+b*b;p.question="|"+z(a,b)+"|";p.answer=String(n);p.wrong=[String(n*n),String((Math.abs(a)+Math.abs(b))**2),String(Math.abs(a*a-b*b)),String(n+1)];
   p.steps=["|a + bi| = √(a² + b²).","|z| = √(("+pretty(a)+")² + ("+pretty(b)+")²) = √"+n+".","|z| = "+rad(n)+"."];
  }else if(type==="arg"){
   const angles=l===1?[0,2,4,-2]:l===2?[-3,-2,-1,0,1,2,3,4]:[-3,-2,-1,0,1,2,3,4];
   const k=pick(angles),d=pick(l===1?[1,2,3]:[1,2,3,4,5]);
   [a,b]=({0:[1,0],1:[1,1],2:[0,1],3:[-1,1],4:[-1,0],"-1":[1,-1],"-2":[0,-1],"-3":[-1,-1]})[k].map(x=>x*d);
   p.question="Argument dans ]−π ; π] de "+z(a,b);p.answer=f(k,4);p.wrong=shuffle(angles.filter(v=>v!==k)).map(v=>f(v,4));
   p.steps=["Le point a pour coordonnées ("+pretty(a)+" ; "+pretty(b)+").","Il appartient "+(a===0?"à l’axe imaginaire.":b===0?"à l’axe réel.":"au "+(a>0?(b>0?"premier":"quatrième"):(b>0?"deuxième":"troisième"))+" quadrant, sur une diagonale."),"L’argument demandé est "+ang(p.answer)+"."];
  }else if(type==="pow"){
   const n=l===1?rnd(2,15):l===2?rnd(16,100):pick([-1,1])*rnd(101,2026);
   const k=((n%4)+4)%4,values=[["1","0"],["0","1"],["-1","0"],["0","-1"]];
   p.question="i^"+pretty(n);p.answer=values[k];p.wrong=values.filter((_,i)=>i!==k);
   p.steps=["i⁴ = 1 : le cycle est de période 4.",n+" = 4 × ("+Math.floor(n/4)+") + "+k+".","Ainsi i^"+pretty(n)+" = i^"+k+" = "+z(...p.answer)+"."];
  }else if(type==="quot"){
   let c,d,den,u,v;
   do{a=rnd(-3*l,3*l);b=rnd(-3*l,3*l);c=rnd(-l-1,l+1);d=rnd(-l-1,l+1);den=c*c+d*d;u=a*c+b*d;v=b*c-a*d;}while(!den||!c||!d||(!a&&!b)||(u%den===0&&v%den===0));
   p.question="("+z(a,b)+") / ("+z(c,d)+")";p.answer=[f(u,den),f(v,den)];
   p.wrong=[[f(u,den),f(-v,den)],[f(a*c-b*d,den),f(b*c+a*d,den)],[String(u),String(v)],[f(v,den),f(u,den)]];
   p.steps=["On multiplie numérateur et dénominateur par "+z(c,-d)+".","Le numérateur devient "+z(u,v)+" et le dénominateur vaut "+"("+c+")² + ("+d+")² = "+den+".","On simplifie : "+z(...p.answer)+"."];
  }
  const key=x=>JSON.stringify(x);const used=new Set([key(p.answer)]);const opts=[p.answer];
  for(const x of p.wrong){if(!used.has(key(x))){used.add(key(x));opts.push(x)}if(opts.length===4)break}
  let j=1;while(opts.length<4){const x=type==="mod"?String(Number(p.answer)+j):type==="arg"?f(j-4,4):[String(j),"0"];j++;if(!used.has(key(x))){used.add(key(x));opts.push(x)}}
  p.options=shuffle(opts);delete p.wrong;p.id=type+"|"+p.question;return p;
 }
 const display=(p,value)=>p.type==="mod"?rad(Number(value)):p.type==="arg"?ang(value):z(...value);
 function parse(p,values){
  if(p.type==="mod"){
   let s=String(values[0]).trim().replace(/\s/g,"").replace(/−/g,"-").replace(/sqrt\((\d+)\)/gi,"√$1").replace(/sqrt(\d+)/gi,"√$1").replace(/\*/g,"");
   if(s.length>20)return null;
   if(/^\d+$/.test(s)){const x=Number(s);return Number.isSafeInteger(x*x)?String(x*x):null}
   const m=s.match(/^(\d*)√(\d+)$/);if(!m)return null;let x=Number(m[1]||1)**2*Number(m[2]);return Number.isSafeInteger(x)?String(x):null;
  }
  if(p.type==="arg")return frac(values[0]);
  const a=frac(values[0]),b=frac(values[1]);return a===null||b===null?null:[a,b];
 }
 return {types,labels,descriptions,make,display,parse,shuffle,z,rad,f,ang};
})();
(function campaign(M){
 const basicTypes = [...M.types], trigTypes = [...AstraTrig.types], advancedTypes = [...AstraAdvanced.types], original = M;
 const engine=t=>advancedTypes.includes(t)?AstraAdvanced:trigTypes.includes(t)?AstraTrig:original;
 M = {...original, types:[...basicTypes,...trigTypes,...advancedTypes], labels:{...original.labels,...AstraTrig.labels,...AstraAdvanced.labels}, descriptions:{...original.descriptions,...AstraTrig.descriptions,...AstraAdvanced.descriptions},
 make:(type,level)=>engine(type).make(type,level),
 display:(p,v)=>engine(p.type).display(p,v),
 parse:(p,v)=>engine(p.type).parse(p,v)};
 const $=s=>document.querySelector(s), root=$("#missionScreen"), home=$("#missionHome"), storeKey="astra-missions-v3";
 const load=()=>{try{return JSON.parse(AstraPlayers.store.getItem(storeKey)||"{}")||{}}catch{return {}}};
 const save=()=>{try{AstraPlayers.store.setItem(storeKey,JSON.stringify(profile))}catch{}};
 const profile=Object.assign({stars:{},seen:{},correct:{},errors:[],xp:0,rounds:0},load());
 let run=null;let manual=false;let selectedLevel=1;
 let notation="compact";try{if(AstraPlayers.store.getItem("astra-trig-notation")==="expanded")notation="expanded"}catch{}
 const setNotation=value=>{notation=value==="expanded"?"expanded":"compact";try{AstraPlayers.store.setItem("astra-trig-notation",notation)}catch{};home.querySelectorAll("[data-notation]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.notation===notation)));};
 const escape=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const math=s=>AstraTypography.mixed(AstraTrig.formatNotation(s,notation));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const star=n=>"★".repeat(n)+"☆".repeat(3-n);
 const title=t=>t==="review"?"Révision ciblée":t==="mix"?"Grande mission":t==="trigMix"?"Mission trigonométrique":t==="advancedMix"?"Mission avancée":M.labels[t];
 function renderHome(){
  const total=M.types.reduce((s,t)=>s+(profile.stars[t]||0),0);
  home.innerHTML='<div class="mission-heading"><div><p class="eyebrow"><span></span> Astra 3 · Académie orbitale</p><h2>Explorez de nouvelles orbites.</h2><p>Maîtrisez seize compétences, en QCM ou en réponse libre.</p></div><div class="mission-rank"><strong>'+total+' / '+(3*M.types.length)+' étoiles</strong><small>'+profile.xp+' XP · '+profile.rounds+' missions</small></div></div><div class="mission-settings"><label>Niveau <select id="missionLevel"><option value="1" '+(selectedLevel===1?"selected":"")+'>1 · Fondations</option><option value="2" '+(selectedLevel===2?"selected":"")+'>2 · Consolidation</option><option value="3" '+(selectedLevel===3?"selected":"")+'>3 · Expertise</option></select></label><label class="mission-toggle"><input type="checkbox" id="missionManual" '+(manual?"checked":"")+'> Réponse libre</label></div><h3 class="mission-section-title">Calcul algébrique et repères</h3><div class="mission-grid">'+basicTypes.map(t=>'<button data-mission="'+t+'" class="mission-tile"><strong>'+escape(M.labels[t])+'</strong><small>'+escape(M.descriptions[t])+'</small><span class="mission-stars" aria-label="'+(profile.stars[t]||0)+' étoiles sur 3">'+star(profile.stars[t]||0)+'</span><span class="mission-mastery">'+(profile.seen[t]?Math.round(100*(profile.correct[t]||0)/profile.seen[t])+" % · "+profile.seen[t]+" réponses":"À découvrir")+'</span></button>').join("")+'</div><h3 class="mission-section-title">Forme trigonométrique</h3><div class="notation-setting"><span id="notationLabel">Notation</span><div class="notation-switch" role="group" aria-labelledby="notationLabel"><button type="button" data-notation="compact" aria-pressed="'+(notation==="compact")+'">'+AstraTypography.expression("[ρ, θ]")+'</button><button type="button" data-notation="expanded" aria-pressed="'+(notation==="expanded")+'">'+AstraTypography.expression("ρ(cos(θ) + sin(θ)i)")+'</button></div></div><div class="mission-grid trig-grid">'+trigTypes.map(t=>'<button data-mission="'+t+'" class="mission-tile"><strong>'+escape(M.labels[t])+'</strong><small>'+escape(M.descriptions[t])+'</small><span class="mission-stars" aria-label="'+(profile.stars[t]||0)+' étoiles sur 3">'+star(profile.stars[t]||0)+'</span><span class="mission-mastery">'+(profile.seen[t]?Math.round(100*(profile.correct[t]||0)/profile.seen[t])+" % · "+profile.seen[t]+" réponses":"À découvrir")+'</span></button>').join("")+'</div><h3 class="mission-section-title">Complexes avancés</h3><div class="mission-grid advanced-grid">'+advancedTypes.map(t=>'<button data-mission="'+t+'" class="mission-tile"><strong>'+escape(M.labels[t])+'</strong><small>'+escape(M.descriptions[t])+'</small><span class="mission-stars" aria-label="'+(profile.stars[t]||0)+' étoiles sur 3">'+star(profile.stars[t]||0)+'</span><span class="mission-mastery">'+(profile.seen[t]?Math.round(100*(profile.correct[t]||0)/profile.seen[t])+" % · "+profile.seen[t]+" réponses":"À découvrir")+'</span></button>').join("")+'</div><div class="mission-actions"><button class="primary-button compact" data-mission="advancedMix">Mission avancée →</button><button class="mission-secondary" data-mission="trigMix">Mission trigonométrique →</button><button class="mission-secondary" data-mission="mix">Grande mission →</button><button class="mission-secondary" data-mission="review" '+(!profile.errors.length?"disabled":"")+'>Revoir les erreurs ('+profile.errors.length+')</button></div>';
  home.querySelectorAll("[data-notation]").forEach(b=>b.onclick=()=>setNotation(b.dataset.notation));
  $("#missionLevel").addEventListener("change",e=>selectedLevel=Number(e.target.value));
  $("#missionManual").addEventListener("change",e=>manual=e.target.checked);
  home.querySelectorAll("[data-mission]").forEach(b=>b.onclick=()=>start(b.dataset.mission,Number($("#missionLevel").value)));
 }
 function start(type,level){
  const count=type==="mix"?10:8;
  let questions=[];
  if(type==="review")questions=profile.errors.slice(0,10);
  else{
   let types=type==="mix"?M.shuffle(M.types):type==="trigMix"?[...M.shuffle(trigTypes),...M.shuffle(trigTypes)]:type==="advancedMix"?[...M.shuffle(advancedTypes),M.shuffle(advancedTypes)[0]]:Array(count).fill(type);
   let used=new Set();for(const t of types){let p,i=0;do{p=M.make(t,level);i++}while(used.has(p.id)&&i<50);used.add(p.id);questions.push(p)}
  }
  if(!questions.length)return;
  run={type,level,questions,index:0,score:0,streak:0,best:0,answered:false,manual,results:{},xp:0};
  showScreen("mission");render();
 }
 function render(){
  const p=run.questions[run.index];run.answered=false;
  const trig=trigTypes.includes(p.type),advanced=advancedTypes.includes(p.type),polar=trig&&p.type!=="toAlg";
  const free=run.manual&&p.mode!=="classification";
  const advancedFields=advanced?p.fields.map(label=>'<label>'+escape(label)+'<input autocomplete="off" spellcheck="false" placeholder="'+(label.includes("π")?"ex. −3/4":"ex. sqrt(3)/2")+'" required></label>').join(""):"";
  const instructions=advanced?(free?(p.mode==="unity"||p.mode==="polar"||p.mode==="family"?"Saisissez les valeurs exactes. Pour l’argument, entrez le coefficient de π.":"Saisissez les valeurs exactes, avec des fractions ou des radicaux si nécessaire."):"Choisissez la réponse exacte."):trig?(run.manual?(polar?"Saisissez le module exact et le coefficient de π (ex. −3/4).":"Saisissez les coefficients exacts (ex. −sqrt(3)/2)."):"Choisissez la forme exacte."):"";
  const trigFields=polar?'<label>Module<input autocomplete="off" spellcheck="false" placeholder="ex. sqrt(3)/2" required></label><label>Coefficient de π<input autocomplete="off" spellcheck="false" placeholder="ex. −3/4" required></label>':'<label>Partie réelle<input autocomplete="off" spellcheck="false" placeholder="ex. sqrt(3)" required></label><label>Partie imaginaire<input autocomplete="off" spellcheck="false" placeholder="ex. −1/2" required></label>';
  root.innerHTML='<div class="mission-shell"><div class="mission-top"><button class="back-button" id="missionQuit">← Accueil</button><div><small>'+escape(title(run.type))+'</small><strong>Question '+(run.index+1)+' / '+run.questions.length+'</strong></div><div class="mission-score"><strong>'+run.score+'</strong><small> Score · '+run.streak+' d’affilée</small></div></div><div class="mission-track"><i style="width:'+(run.index/run.questions.length*100)+'%"></i></div><div class="mission-question"><small class="mission-tag">'+escape(M.labels[p.type])+' · Niveau '+p.level+'</small>'+(p.prompt?'<p class="trig-prompt">'+math(p.prompt)+'</p>':'')+'<h2 class="'+(trig||advanced?'trig-question':'')+'">'+(trig||advanced?p.question.split('\n').map(line=>'<span class="trig-operand">'+math(line)+'</span>').join('<span class="trig-separator" aria-hidden="true">;</span>'):math(p.question))+'</h2><p class="mission-instruction">'+(trig||advanced?instructions:run.manual?(p.type==="mod"?"Saisissez la valeur exacte (ex. 2√5 ou 2sqrt(5)).":p.type==="arg"?"Saisissez le coefficient de π sous forme de fraction (ex. −3/4).":"Saisissez les deux coefficients exacts, entiers ou fractions."):"Choisissez la valeur exacte.")+'</p><div id="missionAnswers">'+(free?'<form id="missionForm"><div class="mission-fields '+(p.mode==="roots"?"roots-fields":"")+'">'+(advanced?advancedFields:trig?trigFields:p.type==="mod"||p.type==="arg"?'<label>'+ (p.type==="mod"?"Module":"Coefficient de π")+'<input autocomplete="off" spellcheck="false" aria-label="Réponse" required></label>':'<label>Partie réelle<input autocomplete="off" spellcheck="false" required></label><label>Partie imaginaire<input autocomplete="off" spellcheck="false" required></label>')+'</div><button class="primary-button compact" type="submit">Valider</button><p id="missionInvalid" role="status"></p></form>':'<div class="mission-options '+(advanced?(p.mode==="family"||p.mode==="classification"?"advanced-wide":"advanced-options"):trig?(notation==="compact"?"trig-options trig-compact":"trig-options"):"")+'">'+p.options.map((x,i)=>'<button data-choice="'+i+'"><small>'+(i+1)+'</small>'+math(M.display(p,x))+'</button>').join("")+'</div>')+'</div><button id="missionSkip" class="mission-secondary">Afficher la correction</button><div id="missionFeedback" aria-live="polite"></div></div></div>';
  $("#missionQuit").onclick=()=>{if(run.answered||run.index===0||confirm("Quitter cette mission ? Les réponses déjà enregistrées sont conservées.")) {run=null;renderHome();goHome();}};
  root.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>answer(p.options[Number(b.dataset.choice)],false));
  $("#missionSkip").onclick=()=>answer(null,true);
  const form=$("#missionForm");if(form)form.onsubmit=e=>{e.preventDefault();const v=M.parse(p,[...form.querySelectorAll("input")].map(x=>x.value));if(v===null){$("#missionInvalid").textContent="Format non reconnu : vérifiez la notation.";return}answer(v,false)};
 }
 function answer(v,skipped){
  if(!run||run.answered)return;run.answered=true;
  const p=run.questions[run.index],ok=!skipped&&same(v,p.answer);
  profile.seen[p.type]=(profile.seen[p.type]||0)+1;
  const result=run.results[p.type]||(run.results[p.type]={seen:0,correct:0});result.seen++;
  if(ok){run.score++;run.streak++;run.best=Math.max(run.best,run.streak);result.correct++;profile.correct[p.type]=(profile.correct[p.type]||0)+1;profile.errors=profile.errors.filter(x=>x.id!==p.id);const xp=10*p.level+Math.min(5,run.streak-1)*2;profile.xp+=xp;run.xp+=xp}
  else {run.streak=0;profile.errors=profile.errors.filter(x=>x.id!==p.id);profile.errors.push(p);profile.errors=profile.errors.slice(-60)}
  save();root.querySelectorAll("#missionAnswers button,#missionAnswers input").forEach(b=>b.disabled=true);
  root.querySelectorAll("[data-choice]").forEach(b=>{const val=p.options[Number(b.dataset.choice)];if(same(val,p.answer))b.classList.add("right");else if(same(val,v))b.classList.add("wrong")});
  $("#missionSkip").hidden=true;$(".mission-score strong").textContent=run.score;$(".mission-score small").textContent=" Score · "+run.streak+" d’affilée";$(".mission-track i").style.width=(run.index+1)/run.questions.length*100+"%";
  $("#missionFeedback").innerHTML='<div class="mission-feedback '+(ok?"success":"failure")+'"><strong>'+(ok?"✓ Exact !":skipped?"Méthode":"Réponse attendue")+' · '+math(M.display(p,p.answer))+'</strong><ol>'+p.steps.map(s=>'<li>'+math(s)+'</li>').join("")+'</ol><button id="missionNext" class="primary-button compact">'+(run.index+1===run.questions.length?"Voir le bilan":"Question suivante")+' →</button></div>';
  $("#missionNext").onclick=()=>{if(!run||!run.answered)return;run.index++;if(run.index===run.questions.length)finish();else render()};
  if(matchMedia("(max-width: 700px), (max-height: 500px)").matches)$("#missionFeedback").scrollIntoView({block:"nearest",behavior:"smooth"});
 }
 function finish(){
  const r=run,score=r.score/r.questions.length;
  if(r.type!=="review"&&r.type!=="mix"&&r.type!=="trigMix"&&r.type!=="advancedMix"&&score>=.75)profile.stars[r.type]=Math.max(profile.stars[r.type]||0,r.level);
  profile.rounds++;save();renderHome();
  root.innerHTML='<div class="mission-summary"><p class="eyebrow"><span></span> Mission terminée</p><h2>'+(score===1?"Orbite parfaite !":score>=.75?"Mission réussie":"Poursuivez l’entraînement")+'</h2><div class="mission-big">'+r.score+' / '+r.questions.length+'</div><p>+'+r.xp+' XP · Meilleure série : '+r.best+' · '+Math.round(score*100)+' %</p><div class="mission-summary-grid">'+Object.entries(r.results).map(([t,s])=>'<div><strong>'+escape(M.labels[t])+'</strong><span>'+s.correct+' / '+s.seen+'</span></div>').join("")+'</div><p>'+(r.type!=="mix"&&r.type!=="review"&&r.type!=="trigMix"&&r.type!=="advancedMix"&&score>=.75?"Étoiles : "+star(profile.stars[r.type]):"Les erreurs sont disponibles dans la révision ciblée.")+'</p><div class="mission-actions"><button id="missionAgain" class="primary-button compact">Rejouer ↻</button><button id="missionReview" class="mission-secondary" '+(!profile.errors.length?"disabled":"")+'>Réviser les erreurs</button><button id="missionBack" class="mission-secondary">Accueil</button></div></div>';
  $("#missionAgain").onclick=()=>start(r.type,r.level);$("#missionReview").onclick=()=>start("review",r.level);$("#missionBack").onclick=()=>{run=null;goHome()};
 }
 screens.mission=root;renderHome();
 document.addEventListener("keydown",e=>{if(!root.classList.contains("active")||!run||e.target.matches("input,select,textarea,button"))return;if(!run.answered&&(!run.manual||run.questions[run.index].mode==="classification")&&/^[1-4]$/.test(e.key)){root.querySelector('[data-choice="'+(Number(e.key)-1)+'"]')?.click()}});
})(AstraMath);
