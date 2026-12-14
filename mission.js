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
 const labels={real:"Partie réelle",imag:"Partie imaginaire",add:"Addition",sub:"Soustraction",mul:"Multiplication",conj:"Conjugué",mod:"Module",arg:"Argument",pow:"Puissances de i",quot:"Quotients exacts"};
 const descriptions={real:"Lire Re(z)",imag:"Lire Im(z)",add:"Somme de complexes",sub:"Différence et signes",mul:"Développement et i²",conj:"Symétrie et signes",mod:"Distances et radicaux",arg:"Directions et quadrants",pow:"Cycle de période 4",quot:"Fractions et conjugué"};
 const types=Object.keys(labels);

 function arithmetic(type,l,a,b,c,d){
  const u=type==="add"?a+c:type==="sub"?a-c:type==="mul"?a*c-b*d:a*c+b*d;
  const v=type==="add"?b+d:type==="sub"?b-d:type==="mul"?a*d+b*c:b*c-a*d;
  const den=type==="quot"?c*c+d*d:1,answer=[f(u,den),f(v,den)],s={add:"+",sub:"−",mul:"×",quot:"/"}[type];
  const reverse=(x,y)=>x&&y?z(0,y)+(x<0?" − ":" + ")+Math.abs(x):z(x,y);
  const format=l===3&&type!=="quot"?reverse:z;
  const left=format(a,b),right=format(c,d),marked=t=>"§"+t+"§";
  const q=AstraTypography.operation(left,s,right);
  // Keep the historical grouping in the review key only.
  const id=type+"|("+left+") "+s+" ("+right+")";
  const factor=x=>x<0?"("+x+")":String(x);
  const product=(x,y)=>factor(x)+" × "+factor(y);
  const steps=type==="add"||type==="sub"?[
   "Partie réelle : "+marked(a+" "+s+" "+factor(c)+" = "+u)+".",
   "Partie imaginaire : "+marked(b+" "+s+" "+factor(d)+" = "+v)+".",
   "On obtient "+marked(z(...answer))+"."
  ]:type==="mul"?[
   "On développe en utilisant "+marked("i² = −1")+".",
   "Partie réelle : "+marked(product(a,c)+" − "+product(b,d)+" = "+u)+".",
   "Coefficient de "+marked("i")+" : "+marked(product(a,d)+" + "+product(b,c)+" = "+v)+".",
   "Le produit vaut "+marked(z(...answer))+"."
  ]:[
   "On multiplie en haut et en bas par le conjugué "+marked(z(c,-d))+".",
   "On obtient "+marked("("+z(u,v)+") / ("+den+")")+", soit "+marked(z(...answer))+"."
  ];
  const wrong=[[f(u,den),f(-v,den)],[f(v,den),f(u,den)],[f(a-c,den),f(b-d,den)],[f(a*c+b*d,den),f(a*d-b*c,den)]],options=[answer],used=new Set([JSON.stringify(answer)]);
  for(const w of wrong){if(!used.has(JSON.stringify(w))){used.add(JSON.stringify(w));options.push(w);}if(options.length===4)break;}
  let j=1;while(options.length<4){const w=[String(j++),answer[1]],k=JSON.stringify(w);if(!used.has(k)){used.add(k);options.push(w);}}
  return {type,level:l,question:q,answer,options:shuffle(options),steps,id,data:{a,b,c,d}};
 }

 // A shuffled cycle, so even short sessions cover each obstacle once.
 function component(type,l,slot=rnd(0,7)){
  const real=type==="real",name=real?"réelle":"imaginaire",op=real?"Re":"Im";
  const signed=()=>pick([-1,1])*rnd(2,8);
  let A=String(signed()),B=String(signed());
  if(Math.abs(+A)===Math.abs(+B))B=String(-Math.sign(+B)*(Math.abs(+B)%7+2));
  let mode="read",expression,prompt="Déterminez la partie "+name+" de §z§.",steps=[];
  const reverse=()=>z(0,B)+(A.startsWith("-")?" − ":" + ")+A.replace("-","");
  // Both coefficients are visible at level one.
  if(l===2){
   if(slot<4)expression=reverse();
   else if(slot===4)A="0";
   else if(slot===5)B="0";
   else {A=f(2*Number(A)+1,2);B=f(3*Number(B)+1,3);if(slot===7)expression=reverse();}
  }else if(l===3){
   if(slot===0){B="1";expression=reverse();}
   if(slot===1)B="-1";
   if(slot===2){A="0";B=pick(["-1","1"]);}
   if(slot===3)A=B="0";
   if(slot===4){
    B=pick(["√2","√3","-√3","-√5"]);
    expression=reverse().replace(/(√\d)i/,"i$1");
   }
   if(slot===5){
    mode="unknown";prompt="Déterminez le réel §x§.";
    expression=real?"Re("+z(0,B)+" + x) = "+pretty(A):"Im("+pretty(A)+" + xi) = "+pretty(B);
    steps.push("Dans le membre de gauche, la partie "+name+" vaut §x§.");
   }
   if(slot===6){
    mode="pair";A="0";prompt="Déterminez les réels §a§ et §b§.";
    expression="a + bi = "+z(A,B);
   }
   if(slot===7){
    mode="build";B=pick(["1","-1"]);prompt="Écrivez §z§ sous forme algébrique.";
    expression="Re(z) = "+pretty(A)+" ; Im(z) = "+pretty(B);
   }
  }
  const both=mode==="pair"||mode==="build",answer=both?[A,B]:real?A:B;
  const question="§"+(mode==="read"?"z = ":"")+(expression||z(A,B))+"§";
  if(mode==="read"&&expression)steps.push("En plaçant le terme réel en premier, on obtient §z = "+z(A,B)+"§.");
  if(mode!=="unknown"){
   if(A==="0")steps.push("Le terme réel est absent ou nul. La partie réelle vaut §0§.");
   if(B==="0")steps.push("Le coefficient de §i§ est nul.");
   if(B==="1"||B==="-1")steps.push("On lit §"+z(0,B)+" = "+pretty(B)+" × i§.");
  }
  if(mode==="pair")steps.push("L’identification donne §a = "+pretty(A)+"§ et §b = "+pretty(B)+"§.");
  else if(mode==="build")steps.push("On reporte les deux réels dans §z = a + bi§. Ainsi §z = "+z(A,B)+"§.");
  else steps.push(mode==="unknown"?"On a donc §x = "+pretty(answer)+"§.":"Dans §a + bi§, la partie "+name+" est §"+(real?"a":"b§, le coefficient réel de §i")+"§. Ici, §"+op+"(z) = "+pretty(answer)+"§.");
  const scalar=s=>{const [n,d=1]=s.split("/");return n.includes("√")?(n.startsWith("-")?-1:1)*Math.sqrt(Number(n.split("√")[1])):Number(n)/Number(d);};
  const wrong=both?[[B,A],[neg(A),neg(B)],[A,neg(B)],["1",B],["-1",B]]:
   [...(!real&&B!=="0"?[z("0",B)]:[]),real?B:A,neg(answer),neg(real?B:A),"0","1","-1","2"];
  const options=[answer];
  for(const w of wrong)if(!options.some(x=>JSON.stringify(w)===JSON.stringify(x))&&options.length<4)options.push(w);
  return {type,level:l,mode,question,prompt,answer,options:shuffle(options),steps,id:type+"|"+question,data:{A,B,a:scalar(A),b:scalar(B),slot}};
 }
 function parseBuild(s){
  const input=String(s).trim().replace(/−/g,"-").replace(/\s/g,"").replace(/^z=/,"").replace(/(\d)\*(?=i)/g,"$1");
  const parts=input.match(/^[+-]?\d+(?=[+-])|[+-]?\d*i/g);
  if(!parts||parts.length!==2||parts.join("")!==input)return null;
  const [a,b]=parts.map((x,i)=>frac(i?x.replace(/^([+-]?)i$/,(_,sign)=>sign+"1").replace(/i$/,""):x));
  return a===null||b===null?null:[a,b];
 }
 function make(type,l,slot){
  if(type==="real"||type==="imag")return component(type,l,slot);
  let a=rnd(-2*l-1,2*l+1), b=rnd(-2*l-1,2*l+1);
  if(!a&&!b)a=1;
  if(["add","sub","mul"].includes(type)){let c=rnd(-2*l-1,2*l+1),d=rnd(-2*l-1,2*l+1);
   if(l===1&&type==="mul"){a=0;b=pick([1,-1]);}
   if(l===2&&type==="mul"){a=a||1;b=b||1;c=c||1;d=d||1;}
   if(l===2&&type==="sub")d=-Math.abs(d||1);
   if(!c&&!d)c=1;return arithmetic(type,l,a,b,c,d);}
  let p={type,level:l,answer:null,wrong:[],question:"",steps:[]};
  if(type==="conj"){
   if(!b&&l===1)b=pick([-1,1]);
   p.question="Conjugué de "+z(a,b);p.answer=[String(a),String(-b)];p.wrong=[[String(-a),String(b)],[String(-a),String(-b)],[String(a),String(b)],[String(b),String(a)]];
   p.steps=["On conserve la partie réelle : "+pretty(a)+".","On change le signe de la partie imaginaire : "+pretty(-b)+".","Donc z̄ = "+z(a,-b)+"."];
   if(l===2&&a&&b)p.question="Conjugué de ("+z(0,b)+(a<0?" − ":" + ")+Math.abs(a)+")";
   if(l===3){
    p.prompt="Retrouvez §z§ à partir de son conjugué.";
    p.question="§z̄ = "+z(a,b)+"§";
    p.steps=["La conjugaison appliquée deux fois redonne le nombre initial.","On conserve §"+a+"§ et on remplace §"+b+"§ par §"+(-b)+"§.","On retrouve §z = "+z(a,-b)+"§."];
   }
  }else if(type==="mod"){
   if(l===1)[a,b]=pick([[3,4],[-3,4],[4,-3],[0,-4],[-5,0],[0,2],[0,0],[3,-4],[-4,-3],[4,3],[0,-1]]);
   if(l===2&&(!a||!b))[a,b]=[a||1,b||-1];
   if(l===3){a=a||1;b=b||-1;}
   const n=a*a+b*b;p.question="|"+z(a,b)+"|";p.answer=String(n);p.wrong=[String(n*n),String((Math.abs(a)+Math.abs(b))**2),String(Math.abs(a*a-b*b)),String(n+1)];
   p.steps=["|a + bi| = √(a² + b²).","|z| = √(("+pretty(a)+")² + ("+pretty(b)+")²) = √"+n+".","|z| = "+rad(n)+"."];
   if(l===3){
    const value=Math.abs(b);
    p.mode="missingCoordinate";p.question="§|"+a+" + xi| = "+rad(n)+"§";p.prompt="Déterminez le réel §x ≥ 0§.";
    p.answer=String(value*value);p.wrong=[String(n),String(n+a*a),String(a*a),String(n+1)];
    p.steps=["Élevons les deux membres au carré. On obtient §("+a+")² + x² = "+n+"§.","Ainsi §x² = "+n+" − "+a*a+" = "+value*value+"§.","Comme §x ≥ 0§, il vient §x = "+value+"§."];
    b=value;
   }
  }else if(type==="arg"){
   const angles=l===1?[0,6,12,-6]:l===2?[-9,-3,3,9]:[-10,-8,-4,-2,2,4,8,10];
   const k=pick(angles),d=rnd(1,l===1?4:5),v=AstraTrig.coordinates(String([0,1,2,4][l]*d*d),k);
   // The diagonals use integer coordinates. Level 3 uses π/6 and π/3 as reference angles.
   const coord=v.map(AstraTrig.root);
   [a,b]=v.map(x=>{const [n,e=1]=x.split("/").map(Number);return Math.sign(n)*Math.sqrt(Math.abs(n/e));});
   p.prompt="Donnez l’argument principal dans §]−π ; π]§.";
   p.question="§z = "+AstraTrig.alg(v)+"§";p.answer=f(k,12);p.wrong=shuffle(angles.filter(v=>v!==k)).map(v=>f(v,12));
   p.steps=["Le point a pour coordonnées §("+coord.join(" ; ")+")§.",a===0||b===0?"Il appartient à l’axe "+(a===0?"imaginaire.":"réel."):"Il appartient au "+(a>0?(b>0?"premier":"quatrième"):(b>0?"deuxième":"troisième"))+" quadrant."];
   if(l===2)p.steps.push("Les coordonnées ont même valeur absolue. L’angle de référence vaut §π/4§.");
   if(l===3)p.steps.push("Le module vaut §"+2*d+"§. En divisant les coordonnées par le module, on obtient §cos(θ) = "+AstraTrig.root(AstraTrig.coordinates("1",k)[0])+"§ et §sin(θ) = "+AstraTrig.root(AstraTrig.coordinates("1",k)[1])+"§.");
   p.steps.push("L’argument demandé est §"+ang(p.answer)+"§.");
  }else if(type==="pow"){
   const n=l===1?rnd(2,15):l===2?rnd(16,100):-rnd(2,2026);
   const k=((n%4)+4)%4,values=[["1","0"],["0","1"],["-1","0"],["0","-1"]];
   p.data={n};p.question="i^"+pretty(n);p.answer=values[k];p.wrong=values.filter((_,i)=>i!==k);
   p.steps=["i⁴ = 1 : le cycle est de période 4.",n+" = 4 × ("+Math.floor(n/4)+") + "+k+".","Ainsi i^"+pretty(n)+" = i^"+k+" = "+z(...p.answer)+"."];
  }else if(type==="quot"){
   let c,d,den,u,v;
   do{a=rnd(-3*l,3*l);b=rnd(-3*l,3*l);c=rnd(-l-1,l+1);d=rnd(-l-1,l+1);den=c*c+d*d;u=a*c+b*d;v=b*c-a*d;}while(!den||!c||!d||(!a&&!b)|| (l===1?(Math.abs(c)!==1||Math.abs(d)!==1||u%den||v%den):(u%den===0&&v%den===0)));
   p.data={a,b,c,d};p.question="("+z(a,b)+") / ("+z(c,d)+")";p.answer=[f(u,den),f(v,den)];
   p.wrong=[[f(u,den),f(-v,den)],[f(a*c-b*d,den),f(b*c+a*d,den)],[String(u),String(v)],[f(v,den),f(u,den)]];
   p.steps=["On multiplie le numérateur et le dénominateur par le conjugué §"+z(c,-d)+"§.","Au numérateur, on obtient §"+z(u,v)+"§.","Au dénominateur, §"+(c<0?"("+c+")":c)+"² + "+(d<0?"("+d+")":d)+"² = "+den+"§.","On simplifie §("+z(u,v)+")/("+den+")§ et on obtient §"+z(...p.answer)+"§."];
  }
  if(["conj","mod","arg"].includes(type))p.data={a,b};
  const key=x=>JSON.stringify(x);const used=new Set([key(p.answer)]);const opts=[p.answer];
  for(const x of p.wrong){if(!used.has(key(x))){used.add(key(x));opts.push(x)}if(opts.length===4)break}
  let j=1;while(opts.length<4){const x=type==="mod"?String(Number(p.answer)+j):type==="arg"?f(j-4,4):type==="real"||type==="imag"?String(j):[String(j),"0"];j++;if(!used.has(key(x))){used.add(key(x));opts.push(x)}}
  p.options=shuffle(opts);delete p.wrong;p.id=type+"|"+p.question;return p;
 }
 const display=(p,value)=>p.mode==="projection"?pretty(value):p.mode==="pair"?"§a = "+pretty(value[0])+" ; b = "+pretty(value[1])+"§":p.mode==="build"?z(...value):p.type==="mod"?rad(Number(value)):p.type==="arg"?ang(value):p.type==="real"||p.type==="imag"?pretty(value):z(...value);
 function parse(p,values){
  if(p.mode==="build")return parseBuild(values[0]);
  if(p.mode==="pair"){const v=values.map(frac);return v.length===2&&!v.includes(null)?v:null;}
  if(["real","imag"].includes(p.type)&&typeof p.answer==="string"&&p.answer.includes("√")){
   const x=AstraTrig.parseRoot(values[0]);
   return x===null?null:AstraTrig.root(x).replace("−","-");
  }
  if(p.type==="mod"){
   let s=String(values[0]).trim().replace(/\s/g,"").replace(/−/g,"-").replace(/sqrt/gi,"√").replace(/(\d)\*(?=√)/g,"$1").replace(/√\((\d+)\)/g,"√$1");
   if(s.length>20)return null;
   if(/^\d+$/.test(s)){const x=Number(s);return Number.isSafeInteger(x*x)?String(x*x):null}
   const m=s.match(/^(\d*)√(\d+)$/);if(!m)return null;let x=Number(m[1]||1)**2*Number(m[2]);return Number.isSafeInteger(x)?String(x):null;
  }
  if(p.mode==="projection"||["arg","real","imag"].includes(p.type))return frac(values[0]);
  const a=frac(values[0]),b=frac(values[1]);return a===null||b===null?null:[a,b];
 }
 // Nébula synthesis only. Keep the full complex result for the diagram.
 function project(q,index){
  const answer=q.answer[index],op=index?"Im":"Re";
  const values=[answer,neg(answer),q.answer[1-index],...q.options.map(v=>v[index]),"0","1","-1","2"];
  return {...q,mode:"projection",answer,options:shuffle([...new Set(values)].slice(0,4)),
   data:{...q.data,result:q.answer,index},id:q.id+"|"+op,
   question:"§w = "+q.question+"§",prompt:"Calculez la partie "+(index?"imaginaire":"réelle")+" de §w§.",
   steps:[...q.steps,"Le coefficient cherché vaut §"+pretty(answer)+"§."]};
 }
 return {types,labels,descriptions,make,display,parse,shuffle,z,rad,f,ang,arithmetic,project};
})();
(function campaign(M){
 const basicTypes = [...M.types], trigTypes = [...AstraTrig.types], advancedTypes = [...AstraAdvanced.types], original = M;
 const engine=t=>AstraCira.types.includes(t)?AstraCira:advancedTypes.includes(t)?AstraAdvanced:trigTypes.includes(t)?AstraTrig:original;
 M = {...original, types:[...basicTypes,...trigTypes,...advancedTypes,...AstraCira.types], labels:{...original.labels,...AstraTrig.labels,...AstraAdvanced.labels,...AstraCira.labels}, descriptions:{...original.descriptions,...AstraTrig.descriptions,...AstraAdvanced.descriptions},
 make:(type,level,slot)=>engine(type).make(type,level,slot),
 display:(p,v)=>engine(p.type).display(p,v),
 parse:(p,v)=>engine(p.type).parse(p,v)};
 const $=s=>document.querySelector(s), root=$("#missionScreen"), home=$("#missionHome"), storeKey="astra-missions-v3";
 const load=()=>{try{return JSON.parse(AstraPlayers.store.getItem(storeKey)||"{}")||{}}catch{return {}}};
 const save=()=>{try{AstraPlayers.store.setItem(storeKey,JSON.stringify(profile))}catch{}};
 const P=AstraProgress,track=AstraPlayers.track(),worlds=P.route(track),allowed=M.types.filter(t=>P.allows(track,t));
 const has=t=>allowed.includes(t),reviews=(all=false)=>P.pendingReviews(profile,Date.now(),all).filter(x=>has(x.question.type));
 const profile=P.init(Object.assign({stars:{},seen:{},correct:{},errors:[],xp:0,rounds:0},load()));
 profile.campaignByTrack=profile.campaignByTrack||{};profile.dailyByTrack=profile.dailyByTrack||{};
 profile.campaign=profile.campaignByTrack[track]||(profile.campaignByTrack[track]={});
 profile.daily=profile.dailyByTrack[track]||(profile.dailyByTrack[track]={records:{},pending:null});
 profile.pendingCampaign=profile.pendingCampaign||{};
 const pendingCampaign=profile.pendingCampaign[track]||(profile.pendingCampaign[track]={});
 profile.arcade=profile.arcade||{};
 const arcade=profile.arcade[track]||(profile.arcade[track]={best:0,rounds:0});
 profile.distinctions=profile.distinctions||{};
 const distinctions=profile.distinctions[track]||(profile.distinctions[track]={});
 const missionKey=(world,level)=>worlds[world].id+":"+level;
 save();
 let run=null;let manual=AstraPlayers.store.getItem("astra-manual")==="true";let selectedLevel=Math.max(1,Math.min(3,Number(AstraPlayers.store.getItem("astra-difficulty"))||1));
 let notation="compact";try{if(AstraPlayers.store.getItem("astra-trig-notation")==="expanded")notation="expanded"}catch{}
 const setNotation=value=>{notation=value==="expanded"?"expanded":"compact";try{AstraPlayers.store.setItem("astra-trig-notation",notation)}catch{};home.querySelectorAll("[data-notation]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.notation===notation)));};
 const escape=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const math=s=>AstraTypography.mixed(AstraTrig.formatNotation(s,notation));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const star=n=>"★".repeat(n)+"☆".repeat(3-n);
 const levelLabel=(n,lower=false)=>(lower?"niveau":"Niveau")+"\u00a0"+n;
 const skillName=t=>t==="pow"?"Puissances de "+AstraTypography.unit:M.labels[t];
 const title=t=>t==="survival"?"Survie":t==="daily"?"Défi quotidien":t==="campaign"?(worlds[run?.world]?.name||"Campagne")+" · "+["","Exploration","Navigation","Épreuve orbitale"][run?.level||1]:t==="review"||t==="reviewAll"?"Révision espacée":t==="mix"?"Grande mission":t==="trigMix"?"Mission trigonométrique":t==="advancedMix"?"Mission avancée":skillName(t);

 let selectedWorld=null,trainingSkill=null;
 const missing=(w,l)=>P.missing(profile,worlds,allowed,w,l),ready=(w,l)=>P.ready(profile,worlds,allowed,w,l);
 const prepare=(w,l)=>{selectedWorld=w;trainingSkill=missing(w,l)[0]||null;goHome();renderHome();window.AstraMenu?.panel("training");};
 const launch=(w,l)=>{if(ready(w,l)||pendingCampaign[missionKey(w,l)])start("campaign",l,w);else prepare(w,l);};
 const guide={
  ...AstraCira.guides,
  "real": [
    "Si §z = a + bi§, alors §Re(z) = a§.",
    "Pour §z = 2i − 3§, on lit §Re(z) = −3§. Pour §z = i§, on a §Re(z) = 0§."
  ],
  "imag": [
    "Si §z = a + bi§, alors §Im(z) = b§. La partie imaginaire est un nombre réel.",
    "§Im(3 + 2i) = 2§. Dans §5 − i§, le coefficient de §i§ vaut §−1§."
  ],
  "conj": [
    "Si §z = a + bi§, alors §z̄ = a − bi§.",
    "Si §z = 3 + 2i§, alors §z̄ = 3 − 2i§."
  ],
  "mod": [
    "Le module de §z = a + bi§ est la distance à l’origine du point d’affixe §z§.",
    "§|3 + 4i| = √(3² + 4²) = 5§",
    "|z| = √(a² + b²)"
  ],
  "arg": [
    "Un argument d’un complexe non nul §z§ est un angle orienté entre l’axe réel positif et le vecteur d’affixe §z§.",
    "Dans §]−π ; π]§, l’argument de §i§ est §π/2§ et celui de §−1§ est §π§."
  ],
  "affix": [
    "Le point §M(a ; b)§ a pour affixe §a + bi§. Pour un vecteur, on lit ses deux coordonnées de la même façon.",
    "Si §A(1 ; 2)§ et §B(3 ; 5)§, le vecteur AB a pour coordonnées §(2 ; 3)§ et pour affixe §2 + 3i§."
  ],
  "add": [
    "On additionne séparément les parties réelles et imaginaires.",
    "§(2 + i) + (3 − 2i) = 5 − i§."
  ],
  "sub": [
    "On soustrait séparément les parties réelles et imaginaires.",
    "§(2 + i) − (3 − 2i) = −1 + 3i§."
  ],
  "mul": [
    "On développe le produit en utilisant §i² = −1§.",
    "§(2 + i)(3 − i) = 7 + i§."
  ],
  "pow": [
    "Le cycle §1§, §i§, §−1§, §−i§ se répète tous les quatre exposants, même pour les exposants négatifs.",
    "§i^5 = i§ et §i^(−1) = i³ = −i§."
  ],
  "quot": [
    "Pour diviser par un complexe non nul, on multiplie le numérateur et le dénominateur par son conjugué.",
    "§(1 + i)/(1 − i)§ vaut §i§ car §(1 + i)² = 2i§ et §(1 − i)(1 + i) = 2§."
  ],
  "toTrig": [
    "Pour écrire un complexe non nul sous forme trigonométrique, on calcule son module §ρ§ et un argument §θ§. On note §[ρ ; θ]§ la forme §ρ(cos(θ) + i sin(θ))§.",
    "§1 + i = √2(cos(π/4) + i sin(π/4))§."
  ],
  "toAlg": [
    "On développe la forme trigonométrique en utilisant les valeurs du cosinus et du sinus.",
    "§2(cos(π/2) + i sin(π/2)) = 2i§."
  ],
  "trigMul": [
    "On multiplie les modules et on additionne les arguments modulo §2π§.",
    "§[2 ; π/3] × [3 ; π/6] = [6 ; π/2]§."
  ],
  "trigDiv": [
    "Si le diviseur est non nul, on divise les modules et on soustrait les arguments modulo §2π§.",
    "§[6 ; π/2] ÷ [3 ; π/6] = [2 ; π/3]§."
  ],
  "exp": [
    "Pour tout réel §θ§, on a §e^(iθ) = cos(θ) + i sin(θ)§.",
    "§2e^(i(π/2)) = 2i§."
  ],
  "linear": [
    "On isole l’inconnue §z§ en divisant par son coefficient non nul.",
    "§(1 + i)z = 2§ donne §z = 1 − i§."
  ],
  "square": [
    "Les deux racines carrées d’un complexe non nul sont opposées.",
    "§z² = −4§ donne §z = 2i§ ou §z = −2i§."
  ],
  "quadratic": [
    "Pour une équation du second degré à coefficients réels, on calcule le discriminant.",
    "§z² + 2z + 2 = 0§ donne §z = −1 + i§ ou §z = −1 − i§."
  ],
  "moivre": [
    "Pour une puissance entière, on élève le module à cette puissance et on multiplie l’argument par l’exposant.",
    "§(2e^(i(π/3)))³ = −8§."
  ],
  "unity": [
    "Les §n§ racines de l’unité sont §e^(i(2π/nk))§ pour §k = 0, …, n − 1§.",
    "Les racines quatrièmes de l’unité sont §1§, §i§, §−1§ et §−i§."
  ],
  "nth": [
    "Pour §z^n = a§ avec §a ≠ 0§, on prend la racine §n§-ième de §|a|§. Si §θ§ est un argument de §a§, les angles sont §(θ + 2kπ)/(n)§ pour §k = 0, …, n − 1§.",
    "Les racines cubiques de 8 sont §2§, §−1 + i√3§ et §−1 − i√3§."
  ],
  "triangle": [
    "On compare §AB²§ et §AC²§. Le triangle est rectangle en §A§ si le produit scalaire des vecteurs AB et AC est nul.",
    "Pour §(2 ; 1)§ et §(−1 ; 2)§, on a §2 × (−1) + 1 × 2 = 0§. Les longueurs valent toutes deux §√5§. Le triangle est donc rectangle et isocèle en §A§."
  ]
};
 function renderCampaign(){
  const day=P.keyDate(),record=profile.daily.records[day],pending=profile.daily.pending?.day===day,cleared=worlds.reduce((n,w)=>n+P.worldDone(profile,w.id),0),doneWorlds=worlds.filter(w=>P.worldDone(profile,w.id)===3).length,total=worlds.length*3;
  const due=reviews(),all=reviews(true),mastered=Object.values(profile.reviews).filter(x=>x.mastered&&has(x.question.type)).length;
  const next=all.find(x=>x.due>Date.now()),nextText=next?new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(new Date(next.due)):"";
  const nextMission=P.nextMission(profile,worlds),rank=P.rank(profile.xp),gold=P.medals(profile,worlds);
  if(selectedWorld===null||!worlds[selectedWorld])selectedWorld=nextMission?.world??worlds.length-1;
  const cols=Math.min(4,worlds.length),rows=Math.ceil(worlds.length/cols);
  const position=i=>{const row=Math.floor(i/cols),col=row%2===0?i%cols:cols-1-i%cols;const dx=[-4,5,-4,4,3,-4,5,-3][i]||0,dy=[6,-6,5,-5,-4,5,-5,4][i]||0;return {row,col,dx,dy,x:50+100*col+dx,y:50+100*row+dy};};
  const points=worlds.map((w,i)=>position(i));
  const curve=ps=>ps.map((p,i)=>{if(!i)return "M"+p.x+" "+p.y;const a=ps[i-1],dx=p.x-a.x,dy=p.y-a.y,bend=(i%2?1:-1)*15;return "Q"+((a.x+p.x)/2+(dy?bend:0))+" "+((a.y+p.y)/2+(dx?bend:0))+" "+p.x+" "+p.y;}).join(" ");const route=curve(points);
  const reached=nextMission?nextMission.world:worlds.length-1,visited=curve(points.slice(0,reached+1));
  const map='<div class="star-map" style="--map-cols:'+cols+';--map-rows:'+rows+'"><svg class="star-route" viewBox="0 0 '+(100*cols)+' '+(100*rows)+'" preserveAspectRatio="none" aria-hidden="true"><path class="star-route-all" d="'+route+'"/><path class="star-route-done" d="'+visited+'"/></svg>'+worlds.map((w,i)=>{
   const n=P.worldDone(profile,w.id),open=P.unlocked(profile,i,worlds),p=position(i);
   return '<button type="button" class="star-node '+(open?"unlocked":"locked")+(n===3?" conquered":"")+(i===reached?" destination":"")+'" data-planet="'+i+'" aria-pressed="'+(selectedWorld===i)+'" aria-label="'+escape(w.name)+" · "+(open?n+" missions sur 3":"verrouillé")+'" style="--planet:'+w.color+';grid-column:'+(p.col+1)+';grid-row:'+(p.row+1)+';--node-x:'+p.dx+'%;--node-y:'+p.dy+'%"><span class="star-node-visual"><span class="world-orbit"></span><img class="planet-art" src="assets/planets/'+w.id+'.svg" alt="" width="100" height="100" decoding="async">'+(i===reached?'<img class="map-ship" src="assets/ship.svg" alt="" width="28" height="28">':"")+'<span class="star-node-state">'+(n===3?"✓":open?String(i+1):"·")+'</span></span><strong>'+escape(w.name)+'</strong><span class="star-node-progress" aria-hidden="true">'+[1,2,3].map(l=>'<i class="'+(l<=n?"done":"")+'"></i>').join("")+'</span></button>';
  }).join("")+'</div>';
  const w=worlds[selectedWorld],n=P.worldDone(profile,w.id),open=P.unlocked(profile,selectedWorld,worlds);
  const panel='<article class="star-missions planet-panel" data-world-art="'+w.id+'" style="--planet:'+w.color+'"><div class="star-missions-title"><div class="star-world-heading"><img src="assets/planets/'+w.id+'.svg" alt="" width="64" height="64"><div><h3>'+escape(w.name)+'</h3><span>'+escape(w.subtitle)+'</span></div></div><strong>'+(n===3?"Conquis":open?n+" / 3":"Verrouillé")+'</strong></div><p>'+w.skills.map(t=>escape(skillName(t))).join(" · ")+'</p><div class="star-legs">'+[1,2,3].map(l=>{
   const best=profile.campaign[w.id]?.best?.[l],pending=pendingCampaign[missionKey(selectedWorld,l)],need=missing(selectedWorld,l),can=ready(selectedWorld,l)||!!pending;
   return '<button type="button" data-world="'+selectedWorld+'" data-leg="'+l+'" '+(!open||l>n+1?"disabled":"")+' class="'+(l<=n?"cleared":"")+'"><span class="star-leg-num">'+(best===100?"★":l<=n?"✓":l)+'</span><span><strong>'+["","Exploration","Navigation","Épreuve orbitale"][l]+'</strong><small>'+(pending?"En cours · reprendre":best!==undefined?"Record : "+best+" %":!can?"Préparation : "+need.length+" compétence(s)":l===3?"Synthèse":"Mission "+l)+'</small></span><b aria-hidden="true">›</b></button>';
  }).join("")+'</div>'+(open&&n<3&&missing(selectedWorld,n+1).length?'<div class="prereq"><h4>Préparer la mission · '+levelLabel(n+1,true)+'</h4>'+missing(selectedWorld,n+1).map(t=>'<button type="button" data-prepare="'+t+'">'+escape(skillName(t))+' <span>'+star(profile.stars[t]||0)+' →</span></button>').join("")+'</div>':"")+'<button type="button" id="worldSpecial" class="mission-secondary world-special" '+(!open?"disabled":"")+'>✦ Épreuve spéciale · '+(window.AstraFlight?.worldDone(w.id)?"Validée ✓":"60 XP")+'</button></article>';

  $("#campaignHome").innerHTML='<div class="campaign-head"><div><p class="eyebrow"><span></span> Carte des mondes</p><h2>Campagne</h2><p class="campaign-pilot"><img src="'+AstraPlayers.avatarUrl(AstraPlayers.current().avatar)+'" alt="" width="44" height="44"><span>'+escape(AstraPlayers.current().name)+' · '+P.tracks[track]+' · '+doneWorlds+'/'+worlds.length+' mondes conquis · '+cleared+'/'+total+' missions</span></p></div><div class="campaign-meter"><strong>'+Math.round(cleared/total*100)+' %</strong><div><i style="width:'+(cleared/total*100)+'%"></i></div></div></div><div class="campaign-dash"><article class="campaign-side"><div><span class="campaign-kicker">'+escape(new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"long"}).format(new Date()))+'</span><h3>Défi quotidien</h3><p>'+(record?record.score+'/'+record.total+' · terminé':pending?"En cours":"10 questions identiques pour ce parcours")+' · '+P.streak(profile,day)+' j de série</p></div><button type="button" class="primary-button compact" id="dailyLaunch" '+(record?"disabled":"")+'>'+(record?"Terminé ✓":pending?"Reprendre":"Relever le défi →")+'</button></article><article class="campaign-side"><div><span class="campaign-kicker">Révisions</span><h3>Révision espacée</h3><p>'+due.length+' à réviser · '+all.length+' en cours · '+mastered+' consolidées'+(nextText?' · prochain rappel '+escape(nextText):'')+'</p></div><div class="campaign-review-actions"><button id="reviewLaunch" type="button" class="primary-button compact" '+(!due.length?"disabled":"")+'>Réviser ('+due.length+')</button><button id="reviewAny" type="button" class="mission-secondary" '+(!all.length?"disabled":"")+'>Sans attendre</button></div></article></div><div class="campaign-resume">'+(nextMission?'<button type="button" class="primary-button compact" id="continueCampaign">'+(pendingCampaign[missionKey(nextMission.world,nextMission.level)]?"Reprendre":ready(nextMission.world,nextMission.level)?"Partir en mission":"Préparer la mission")+' · '+escape(worlds[nextMission.world].name)+' →</button>':'<strong>Campagne accomplie ✓</strong>')+'<span>'+gold+' / '+total+' missions parfaites ★</span></div>'+map+panel+'<p class="campaign-foot">Obtenez au moins 75 % pour accéder à la mission suivante. La dernière épreuve réunit les compétences de votre parcours. Chaque mission exige les étoiles du niveau correspondant.</p>';
  if(nextMission)$("#continueCampaign").onclick=()=>launch(nextMission.world,nextMission.level);
  $("#worldSpecial").onclick=()=>{if(open)AstraFlight.open(["flight","reason","dock"][selectedWorld%3],w.id,Math.min(3,1+Math.floor(selectedWorld/3)));};
  $("#campaignHome").querySelectorAll("[data-planet]").forEach(b=>b.onclick=()=>{selectedWorld=Number(b.dataset.planet);renderCampaign();$("#campaignHome").querySelector('[data-planet="'+selectedWorld+'"]')?.focus();});
  $("#campaignHome").querySelectorAll("[data-world]").forEach(b=>b.onclick=()=>launch(Number(b.dataset.world),Number(b.dataset.leg)));$("#campaignHome").querySelectorAll("[data-prepare]").forEach(b=>b.onclick=()=>{trainingSkill=b.dataset.prepare;renderHome();window.AstraMenu?.panel("training");});
  const main=$("#startCampaign");main.querySelector("strong").textContent=nextMission?(pendingCampaign[missionKey(nextMission.world,nextMission.level)]?"Reprendre la mission":ready(nextMission.world,nextMission.level)?"Partir en mission":cleared?"Préparer la mission":"Commencer l’entraînement"):"Perfectionner mes compétences";main.querySelector("small").textContent=nextMission?worlds[nextMission.world].name+" · "+levelLabel(nextMission.level,true):"Campagne accomplie";main.onclick=()=>{if(nextMission)launch(nextMission.world,nextMission.level);else{trainingSkill=null;renderHome();window.AstraMenu?.panel("training");}};
  $("#dailyLaunch").onclick=()=>start("daily",2);$("#reviewLaunch").onclick=()=>start("review",selectedLevel);$("#reviewAny").onclick=()=>start("reviewAll",selectedLevel);
  $("#menuDaily").querySelector("small").textContent=record?record.score+"/"+record.total+" · terminé":pending?"Reprendre":"10 questions";
  $("#menuReview").querySelector("small").textContent=due.length+" à réviser · "+all.length+" en cours";
  $("#menuProgress").textContent=rank.current.name+" · "+cleared+"/"+total+" missions · "+profile.xp+" XP";
  $("#menuRank").innerHTML='<img class="rank-insignia" alt="" src="assets/ranks/rank-'+(["Cadet","Pilote","Navigateur","Capitaine","Commandant","Amiral","Maître orbital"].indexOf(rank.current.name))+'.svg" width="44" height="44"><span>'+escape(rank.current.name)+'</span><div class="rank-bar"><i style="width:'+Math.round(rank.progress*100)+'%"></i></div><small>'+(rank.next?rank.next.xp-profile.xp+' XP avant '+escape(rank.next.name):'Grade maximal')+'</small>';
  $("#menuArcade").querySelector("small").textContent="Record : "+arcade.best+" / 30";
  $("#menuAwards").querySelector("small").textContent=gold+" missions parfaites";
  const awards=[
   ["Première orbite","Valider une mission",cleared>=1,"✦"],["Explorateur","Conquérir un monde",doneWorlds>=1,"◎"],["Cartographe","Terminer la campagne",cleared===total,"✧"],["Sans faute","Obtenir 100 % à une mission de campagne",gold>=1,"★"],["Constellation","Obtenir 100 % à toutes les missions",gold===total,"✵"],["Endurance","Atteindre 10 bonnes réponses en survie",arcade.best>=10,"◇"],["As des étoiles","Terminer les 30 questions de survie sans erreur",arcade.best>=30,"✷"],["Régularité","Sept défis quotidiens consécutifs",P.streak(profile,day)>=7||distinctions.daily7,"◷"],["Mémoire","Consolider cinq erreurs",mastered>=5,"✓"]
  ];
  if(P.streak(profile,day)>=7&&!distinctions.daily7){distinctions.daily7=true;save();}
  $("#awardsContent").innerHTML='<div class="award-header"><img class="palmares-insignia" alt="" src="assets/ranks/rank-'+(["Cadet","Pilote","Navigateur","Capitaine","Commandant","Amiral","Maître orbital"].indexOf(rank.current.name))+'.svg" width="90" height="90"><h2>Palmarès</h2><strong>'+escape(rank.current.name)+'</strong><p>'+profile.xp+' XP · '+awards.filter(x=>x[2]).length+'/'+awards.length+' distinctions</p><p class="perfect-mission-count"><span aria-hidden="true">★</span> <strong>'+gold+' / '+total+'</strong> missions parfaites (100 %)</p></div><div class="award-grid">'+awards.map(([name,desc,won,icon])=>'<article class="award-card '+(won?"won":"")+'"><span class="award-medal" aria-hidden="true">'+icon+'</span><div><strong>'+escape(name)+'</strong><small>'+escape(desc)+'</small></div><small class="award-state">'+(won?"Acquis":"À débloquer")+'</small></article>').join("")+'</div>';
 
 
 }

 // Native MathML is atomic on Chromium and WebKit. Give a whole row to long
 // choices before adjusting the type size. Do not shrink ordinary prose.
 function fitMath(container){
  if(!container?.querySelectorAll||!container.clientWidth)return;
  for(const frame of container.querySelectorAll(".math-fit")){
   const original=frame.querySelector("math");
   frame.replaceWith(original);
  }
  const grid=container.querySelector(".mission-options");
  const maths=[...container.querySelectorAll("math.astra-math")];
  for(const el of maths){
   el.style.removeProperty("font-size");
   el.style.removeProperty("math-style");
  }
  if(grid){
   grid.classList.remove("roomy","paired");
   const crowded=()=>[...grid.children].some(b=>b.scrollWidth>b.clientWidth+1||
    (b.querySelector("math")?.getBoundingClientRect().width||0)>b.clientWidth-38);
   if(grid.children.length===4&&getComputedStyle(grid).gridTemplateColumns.split(" ").length===4&&crowded())grid.classList.add("paired");
   if(crowded()){grid.classList.remove("paired");grid.classList.add("roomy");}
  }
  for(const el of maths){
   const parent=el.parentElement.classList.contains("trig-operand")?el.parentElement.parentElement:el.parentElement;
   const width=el.getBoundingClientRect().width;
   if(!width||!parent.clientWidth)continue;
   const css=getComputedStyle(parent);
   const available=parent.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-4;
   if(width<=available||available<=0)continue;
   // WebKit can round fractions independently of the size of the surrounding row.
   const size=parseFloat(getComputedStyle(el).fontSize);
   el.style.fontSize=Math.max(14,Math.floor(size*available/width))+"px";
   if(el.getBoundingClientRect().width>available)el.style.setProperty("math-style","compact");
   const measured=el.getBoundingClientRect().width;
   if(measured>available){
    // CSS zoom is unreliable on the MathML root in WebKit. Reserve the actual
    // fitted box in HTML, keeping the native formula and its accessibility tree.
    const box=document.createElement("span"),inner=document.createElement("span");
    box.className="math-fit";
    box.style.width=available+"px";
    el.replaceWith(box);
    box.append(inner);inner.append(el);
    const rect=el.getBoundingClientRect();
    const scale=Math.min(1,(available-8)/rect.width);
    box.style.height=Math.ceil(rect.height*scale+8)+"px";
    inner.style.transform="scale("+scale+")";
   }
  }
 }
 if(typeof window.addEventListener==="function"){
  const refit=()=>{fitMath(root.querySelector(".mission-question"));fitMath(home.querySelector(".skill-guide"));};
  window.addEventListener("resize",refit);
  // MathML can first appear after the title screen has already loaded.
  document.fonts?.addEventListener("loadingdone",refit);
  document.fonts?.ready.then(refit);
 }
 function renderHome(){
  renderCampaign();
  const total=allowed.reduce((s,t)=>s+(profile.stars[t]||0),0),mastered=allowed.filter(t=>(profile.stars[t]||0)===3).length;
  const glyphs={lineRe:"x",lineIm:"y",circle:"○",ray:"θ",strategy:"⇄","real":"Re","imag":"Im","conj":"z̄","mod":"|z|","arg":"θ","affix":"M","add":"+","sub":"−","mul":"×","pow":"i^n","quot":"÷","toTrig":"[ρ ; θ]","toAlg":"a + bi","trigMul":"×","trigDiv":"÷","exp":"e^(iθ)","linear":"z","square":"z²","quadratic":"Δ","moivre":"z^n","unity":"1","nth":"√","triangle":"△"};const vectorGlyphs={"conj":"<path d=\"M12 14H23L12 26H23M10 9H25\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","mod":"<path d=\"M9 8V28M27 8V28M13 14H23L13 24H23\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","pow":"<path d=\"M12 16V28M11 16H13M10 28H14M19 14V7M19 10C19 6 25 6 25 10V14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/>","moivre":"<path d=\"M6 17H17L6 28H17M21 14V7M21 10C21 6 27 6 27 10V14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","square":"<path d=\"M6 17H17L6 28H17M21 8Q21 5 25 5Q29 5 28 9L21 15H29\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","exp":"<path d=\"M7 22H17Q17 16 12 16Q6 16 6 23Q6 29 12 29Q15 29 17 26M21 9V15M19.5 15H22.5M27 5Q31 5 31 10Q31 15 27 15Q24 15 24 10Q24 5 27 5ZM24 10H31\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"21\" cy=\"5.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>"};const glyph=t=>vectorGlyphs[t]&&!(AstraTypography.unit==="j"&&["pow","exp"].includes(t))?'<svg class="skill-math-icon" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65">'+vectorGlyphs[t]+'</svg>':t==="real"||t==="imag"?'<span class="glyph-operator">'+glyphs[t]+'</span>':AstraTypography.expression(glyphs[t]||"z");const skillStars=n=>'<span class="skill-stars" aria-label="'+n+' étoiles sur 3">'+[1,2,3].map(i=>'<span class="'+(i<=n?"earned":"unearned")+'" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5 15 8.7 22 9.7 17 14.6 18.2 21.5 12 18.2 5.8 21.5 7 14.6 2 9.7 9 8.7Z"/></svg></span>').join("")+'</span>';
  const tile=t=>'<button data-mission="'+t+'" class="mission-tile skill-tile '+((profile.stars[t]||0)===3?"skill-mastered":"")+'"><span class="skill-glyph" aria-hidden="true">'+glyph(t)+'</span><strong>'+escape(skillName(t))+'</strong>'+skillStars(profile.stars[t]||0)+'<span class="mission-mastery">'+((profile.stars[t]||0)===3?"Maîtrisé":levelLabel(P.trainingLevel(profile,t)))+' <b aria-hidden="true">›</b></span></button>';
  const unit=AstraTypography.unit;
  const unitSwitch='<div class="notation-setting"><span>Unité imaginaire</span><div class="notation-switch" role="group" aria-label="Unité imaginaire">'+["i","j"].map(u=>'<button type="button" data-unit="'+u+'" aria-pressed="'+(unit===u)+'">'+u+'</button>').join("")+'</div></div>';
  const settings='<div class="mission-settings"><label class="mission-toggle"><input type="checkbox" id="missionManual" '+(manual?"checked":"")+'> Réponse libre</label></div>';
  if(trainingSkill&&has(trainingSkill)){
   const t=trainingSkill,n=profile.stars[t]||0,l=P.trainingLevel(profile,t),g=guide[t]||[M.descriptions[t],""],w=worlds.find(w=>w.skills.includes(t));
   const formula=g[2]?'<div class="skill-formula">'+AstraTypography.expression(g[2])+'</div>':"";
   home.innerHTML='<button id="allTraining" class="mission-secondary">← Tous les entraînements</button><div class="skill-hero" data-world-art="'+w.id+'" style="--planet:'+w.color+'"><div class="skill-hero-copy"><small>'+escape(w.name)+' · Entraînement</small><h2>'+escape(skillName(t))+'</h2>'+skillStars(n)+'</div><img src="assets/planets/'+w.id+'.svg" alt="" width="90" height="90"></div><div class="skill-guide"><h3>Découvrir</h3><p class="skill-rule">'+AstraTypography.mixed(g[0])+'</p>'+formula+'<div class="skill-example"><span>Exemple</span><p>'+AstraTypography.mixed(g[1])+'</p></div></div>'+settings+'<div class="skill-levels">'+[1,2,3].map(i=>'<button class="mission-secondary skill-level '+(i<=n?"acquired":i===l?"current":"locked")+'" data-train-level="'+i+'" '+(i>l?"disabled":"")+'><span class="level-number" aria-hidden="true">'+(i<=n?"✓":i)+'</span><span class="level-copy"><strong>'+levelLabel(i)+' · '+(["real","imag"].includes(t)?["","Lecture directe","Ordre et termes absents","Réponse libre obligatoire"]:({...AstraCira.levels,conj:["","Conjuguer","Repérer les signes","Retrouver le nombre"],mod:["","Distance à l’origine","Radicaux","Coordonnée manquante"],affix:["","Du point à l’affixe","Vecteurs et milieux","Distance entre deux points"],arg:["","Axes","Diagonales","Angles remarquables"]}[t]||["","Fondations","Consolidation","Expertise"]))[i]+'</strong><small>'+(i<=n?"Acquis · Rejouer":i===l?"À valider":"Verrouillé")+'</small></span><span class="level-action" aria-hidden="true">'+(i>l?"—":i<=n?"↻":"›")+'</span></button>').join("")+'</div><button id="skillCampaign" class="mission-secondary">Carte de campagne →</button>';
   $("#allTraining").onclick=()=>{trainingSkill=null;renderHome();};$("#skillCampaign").onclick=()=>window.AstraMenu?.panel("campaign");home.querySelectorAll("[data-train-level]").forEach(b=>b.onclick=()=>start(t,Number(b.dataset.trainLevel)));
  }else{
   home.innerHTML='<div class="mission-heading"><div><h2>Entraînement</h2><p>'+mastered+' / '+allowed.length+' compétences maîtrisées</p></div><div class="mission-rank"><strong>'+total+' / '+(3*allowed.length)+' étoiles</strong></div></div>'+settings+unitSwitch+'<div class="notation-setting"><span>Notation trigonométrique</span><div class="notation-switch"><button data-notation="compact" aria-pressed="'+(notation==="compact")+'">'+AstraTypography.expression("[ρ ; θ]")+'</button><button data-notation="expanded" aria-pressed="'+(notation==="expanded")+'">'+AstraTypography.expression("ρ(cos(θ) + sin(θ)i)")+'</button></div></div>'+worlds.map(w=>'<section class="training-world" data-world-art="'+w.id+'" style="--planet:'+w.color+'"><div class="training-world-head"><img src="assets/planets/'+w.id+'.svg" alt="" width="62" height="62"><div><h3>'+escape(w.name)+'</h3><small>'+escape(w.subtitle)+'</small></div><span class="world-training-count">'+w.skills.reduce((a,t)=>a+(profile.stars[t]||0),0)+' / '+(3*w.skills.length)+' ★</span></div><div class="mission-grid">'+w.skills.map(tile).join("")+'</div></section>').join("")+'<button id="trainingCampaign" class="mission-secondary">Carte de campagne →</button>';
   home.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>{
    AstraTypography.setUnit(b.dataset.unit);
    renderHome();
    home.querySelector('[data-unit="'+AstraTypography.unit+'"]').focus({preventScroll:true});
   });
   $("#trainingCampaign").onclick=()=>window.AstraMenu?.panel("campaign");home.querySelectorAll("[data-mission]").forEach(b=>b.onclick=()=>{trainingSkill=b.dataset.mission;renderHome();window.scrollTo(0,0);});home.querySelectorAll("[data-notation]").forEach(b=>b.onclick=()=>setNotation(b.dataset.notation));
  }
  fitMath(home.querySelector(".skill-guide"));
  $("#missionManual").addEventListener("change",e=>{manual=e.target.checked;AstraPlayers.store.setItem("astra-manual",manual);});
 }
 function start(type,level,world){
  const day=P.keyDate(),count=8;
  if(type==="daily"){
   if(profile.daily.records[day])return;
   const pending=profile.daily.pending;
   if(pending?.day===day&&pending.run){
    run=JSON.parse(JSON.stringify(pending.run));showScreen("mission");
    if(run.answered){run.index++;run.answered=false;if(run.index>=run.questions.length){finish();return;}}
    saveDaily();render();return;
   }
  }
  if(type==="campaign"&&worlds[world]&&P.unlocked(profile,world,worlds)&&level<=Math.min(3,P.worldDone(profile,worlds[world].id)+1)&&pendingCampaign[missionKey(world,level)]){const pending=pendingCampaign[missionKey(world,level)];if(pending.type==="campaign"&&pending.level===level&&pending.world===world&&pending.questions?.length){run=JSON.parse(JSON.stringify(pending));showScreen("mission");if(run.answered){run.index++;run.answered=false;if(run.index>=run.questions.length){finish();return;}}saveDaily();render();return;}}
  if(has(type)&&level>P.trainingLevel(profile,type))return;
  if(type==="campaign"&&!ready(world,level)){prepare(world,level);return;}
  let questions=[];
  const generate=types=>{const used=new Set(),cycles={};for(const t of types){
   let slot;
   if(["real","imag","strategy"].includes(t)){
    if(!cycles[t]?.length)cycles[t]=M.shuffle([0,1,2,3,4,5,6,7]);
    slot=cycles[t].pop();
   }
   let p,i=0;do{p=M.make(t,level,slot);i++;}while(used.has(p.id)&&i<50);used.add(p.id);questions.push(p);}};
  if(type==="review"||type==="reviewAll")questions=reviews(type==="reviewAll").slice(0,10).map(x=>x.question);
  else if(type==="campaign"){
   if(!worlds[world]||!P.unlocked(profile,world,worlds)||level<1||level>Math.min(3,P.worldDone(profile,worlds[world].id)+1))return;
   const skills=world===worlds.length-1&&level===3?allowed:worlds[world].skills;
   if(world===0&&level===1)generate(["real","imag","real","imag","conj","mod","arg","affix"]);else generate(P.sequence(skills,world===worlds.length-1&&level===3?Math.max(12,allowed.length):level===3?12:8,M.shuffle));
   if(worlds[world].id==="nebula"&&level===3){
    for(const [index,skill] of ["mul","quot"].entries()){
     const j=questions.findIndex(q=>q.type===skill);
     if(j>=0)questions[j]=M.project(questions[j],index);
    }
   }
  }else if(type==="survival"){
   const types=P.sequence(allowed,30,M.shuffle);for(let i=0;i<30;i++)questions.push(M.make(types[i],P.survivalLevel(i)));
  }else if(type==="daily"){
   P.seeded("astra-daily-v1:"+track+":"+day,()=>generate(P.sequence(allowed,10,M.shuffle)));
  }else{
   const group=type==="mix"?allowed:type==="trigMix"?trigTypes.filter(has):type==="advancedMix"?advancedTypes.filter(has):has(type)?[type]:[];
   if(!group.length)return;
   generate(P.sequence(group,type==="mix"?Math.max(10,allowed.length):count,M.shuffle));
  }
  if(!questions.length){renderHome();return;}
  run={type,level,world,day:type==="daily"?day:null,questions,index:0,score:0,streak:0,best:0,answered:false,manual:type==="daily"||type==="survival"?false:manual,results:{},xp:0,rankBefore:P.rank(profile.xp).current.name,lives:type==="survival"?3:null};
  saveDaily();showScreen("mission");render();
 }
 function saveDaily(){if(run?.type==="daily")profile.daily.pending={day:run.day,run:JSON.parse(JSON.stringify(run))};else if(run?.type==="campaign")pendingCampaign[missionKey(run.world,run.level)]=JSON.parse(JSON.stringify(run));else return;save();}
 function installKeypad(form,p){
  const fields=Array.from(form.querySelectorAll("input"));
  if(!fields.length)return;
  const pad=document.createElement("div");
  pad.className="math-keyboard";
  pad.setAttribute("role","group");
  pad.setAttribute("aria-label","Clavier mathématique");
  const build=p.mode==="build",moduleOnly=p.type==="mod";
  const labels={"⌫":"Effacer à gauche","C":"Effacer le champ","←":"Curseur à gauche","→":"Curseur à droite","⇥":"Champ suivant","↵":"Valider","√":"Racine carrée","/":"Fraction","−":"Moins","+":"Plus","×":"Multiplier",[AstraTypography.unit]:"Unité imaginaire"};
  let active=0;
  function select(index){
   active=index;
   fields.forEach((input,i)=>input.classList.toggle("pad-active",i===index));
   const angle=p.type==="arg"||p.mode==="unity"||index===1&&(p.mode==="polar"||p.mode==="family"||trigTypes.includes(p.type)&&p.type!=="toAlg");
   const radical=!angle&&(moduleOnly||advancedTypes.includes(p.type)||trigTypes.includes(p.type)||(["real","imag"].includes(p.type)&&p.level===3&&p.mode==="read"));
   for(const button of pad.children){
    const token=button.dataset.token;
    button.disabled=(token==="√"&&!radical)||(token==="×"&&!radical&&!build)||
     (token==="/"&&(moduleOnly||build))||((token==="−"||token==="+")&&moduleOnly);
   }
  }
  function focus(index){
   fields[index].focus({preventScroll:true});
   const box=fields[index].getBoundingClientRect();
   if(box.top<0||box.bottom>window.innerHeight)fields[index].scrollIntoView({block:"center"});
  }
  function press(key){
   const input=fields[active];
   if(input.disabled)return;
   if(key==="⇥"){focus((active+1)%fields.length);return;}
   if(key==="↵"){form.requestSubmit();return;}
   const a=input.selectionStart,b=input.selectionEnd;
   focus(active);
   if(key==="←"||key==="→"){
    const pos=key==="←"?Math.max(0,a-(a===b?1:0)):Math.min(input.value.length,b+(a===b?1:0));
    input.setSelectionRange(pos,pos);
    return;
   }
   if(key==="C")input.setRangeText("",0,input.value.length,"end");
   else if(key==="⌫")input.setRangeText("",a===b?Math.max(0,a-1):a,b,"end");
   else input.setRangeText(key,a,b,"end");
   input.dispatchEvent(new Event("input",{bubbles:true}));
  }
  for(const key of ["7","8","9","⌫","C","4","5","6","−",build?AstraTypography.unit:"√","1","2","3",build?"+":"/","×","←","0","→",build?"/":"+",fields.length>1?"⇥":"↵"]){
   const button=document.createElement("button");
   button.type="button";button.textContent=key;button.dataset.token=key;
   if(labels[key])button.setAttribute("aria-label",labels[key]);
   button.addEventListener("pointerdown",e=>e.preventDefault());
   button.onclick=()=>press(key);pad.append(button);
  }
  fields.forEach((input,i)=>{
   // inputmode alone is only a hint to mobile browsers. Keep the field focusable
   // for selection and let the game keypad be the sole editor.
   input.readOnly=true;
   input.required=false;
   input.inputMode="none";
   input.addEventListener("focus",()=>select(i));
   input.addEventListener("input",()=>{$("#missionInvalid").textContent="";});
   input.addEventListener("keydown",e=>{
    if(e.key==="Enter")e.preventDefault();
   });
  });
  form.insertBefore(pad,form.querySelector('button[type="submit"]'));
  select(0);
 }
 function freeResponse(q){return q.mode!=="classification"&&q.mode!=="locus"&&(run.manual||q.level===3&&["real","imag","strategy"].includes(q.type));}
 function render(){
  const p=run.questions[run.index];run.answered=false;
  // Old saved questions already encode the order of terms. Retain it when resuming.
  if(["add","sub","mul"].includes(p.type)){
   p.question=p.question.replace(/\(([^()]+)\) ([+−×]) \(([^()]+)\)/,(_,x,op,y)=>AstraTypography.operation(x,op,y));
  }
  if(p.type==="linear"||p.type==="quadratic")AstraAdvanced.refreshEquation(p);
  const trig=trigTypes.includes(p.type),advanced=advancedTypes.includes(p.type),polar=trig&&p.type!=="toAlg";
  const free=freeResponse(p),locus=p.mode==="locus";
  const pair=p.mode==="pair",build=p.mode==="build",unknown=p.mode==="unknown"||p.mode==="missingCoordinate";
  const customFields=p.mode==="projection"?[p.data.index?"Im(w)":"Re(w)"]:pair?["a","b"]:build?["z"]:unknown?["x"]:null;
  const customInput=customFields?.map(x=>'<label>'+math("§"+x+"§")+'<input autocomplete="off" spellcheck="false" autocapitalize="off" required></label>').join("");
  const customHint=free&&p.mode==="projection"?"Saisissez un entier ou une fraction.":free&&p.mode==="roots"?"Saisissez les deux solutions dans l’ordre de votre choix. Si elle est unique, répétez-la.":pair?"Saisissez les deux coefficients.":build?"Saisissez une expression de la forme a + b"+AstraTypography.unit+".":unknown?"Saisissez la valeur de x.":free&&p.data?.slot===4&&p.level===3&&p.type==="imag"?"Écrivez la racine avec √ ou sqrt(…).":"";
  const advancedFields=advanced?p.fields.map(label=>'<label>'+(/^(Re|Im)\(/.test(label)?AstraTypography.expression(label):escape(label))+'<input autocomplete="off" spellcheck="false" placeholder="'+(label.includes("π")?"ex. −3/4":"ex. √3/2")+'" required></label>').join(""):"";
  const instructions=locus?"":p.type==="strategy"?(free?"Indiquez les deux coefficients entiers.":"Choisissez une réponse."):advanced?(free?(p.mode==="unity"||p.mode==="polar"||p.mode==="family"?"Saisissez les valeurs exactes. Pour l’argument, entrez le coefficient de π.":"Saisissez les valeurs exactes, avec des fractions ou des radicaux si nécessaire."):"Choisissez la réponse exacte."):trig?(run.manual?(polar?"Saisissez le module exact et le coefficient de π (ex. −3/4).":"Saisissez les coefficients exacts (ex. −√3/2)."):"Choisissez la forme exacte."):"";
  const trigFields=polar?'<label>Module<input autocomplete="off" spellcheck="false" placeholder="ex. √3/2" required></label><label>Coefficient de π<input autocomplete="off" spellcheck="false" placeholder="ex. −3/4" required></label>':'<label>Partie réelle<input autocomplete="off" spellcheck="false" placeholder="ex. sqrt(3)" required></label><label>Partie imaginaire<input autocomplete="off" spellcheck="false" placeholder="ex. −1/2" required></label>';
  root.innerHTML='<div class="mission-shell" '+(run.type==="campaign"&&worlds[run.world]?'data-mission-world="'+worlds[run.world].id+'" style="--world-accent:'+worlds[run.world].color+'"':"")+'><div class="mission-top"><button class="back-button" id="missionQuit">← Accueil</button><div><small>'+escape(title(run.type))+'</small><strong>Question '+(run.index+1)+' / '+run.questions.length+'</strong></div><div class="mission-score"><strong>'+run.score+'</strong><small> Score · '+run.streak+' d’affilée</small></div></div>'+(run.type==="survival"?'<div class="survival-status"><span>Bouclier : '+("◆ ".repeat(run.lives))+("◇ ".repeat(3-run.lives))+'</span><span>Vague '+(Math.floor(run.index/5)+1)+' / 6</span></div>':'')+'<div class="mission-track" style="--segments:'+run.questions.length+'"><i style="width:'+(run.index/run.questions.length*100)+'%"></i></div><div class="mission-question"><small class="mission-tag">'+escape(skillName(p.type))+' · '+levelLabel(p.level)+'</small>'+(p.prompt?'<p class="trig-prompt">'+math(p.prompt)+'</p>':'')+'<h2 class="'+(trig||advanced?'trig-question':'')+'">'+(trig||advanced?p.question.split('\n').map(line=>'<span class="trig-operand">'+math(line)+'</span>').join('<span class="trig-separator" aria-hidden="true">;</span>'):math(p.question))+'</h2><p class="mission-instruction">'+(customHint||(trig||advanced||locus||p.type==="strategy"?instructions:free?(p.type==="mod"?"Saisissez la valeur exacte (ex. 2√5).":p.type==="arg"?"Saisissez le coefficient de π sous forme de fraction (ex. −3/4).":["real","imag"].includes(p.type)?"Saisissez un nombre réel exact, entier ou fraction.":"Saisissez les deux coefficients exacts, entiers ou fractions."):"Choisissez la valeur exacte."))+'</p><div id="missionAnswers">'+(locus?"":free?'<form id="missionForm"><div class="mission-fields '+(p.mode==="roots"?"roots-fields":"")+'">'+(customInput?customInput:advanced?advancedFields:trig?trigFields:["mod","arg","real","imag"].includes(p.type)?'<label>'+ (p.type==="mod"?"Module":p.type==="real"?"Partie réelle":p.type==="imag"?"Partie imaginaire":"Coefficient de π")+'<input autocomplete="off" spellcheck="false" aria-label="Réponse" required></label>':'<label>Partie réelle<input autocomplete="off" spellcheck="false" required></label><label>Partie imaginaire<input autocomplete="off" spellcheck="false" required></label>')+'</div><button class="primary-button compact" type="submit">Valider</button><p id="missionInvalid" role="status"></p></form>':'<div class="mission-options '+(p.type==="strategy"?"strategy":advanced?(p.mode==="family"||p.mode==="classification"?"advanced-wide":"advanced-options"):trig?(notation==="compact"?"trig-options trig-compact":"trig-options"):"")+'">'+p.options.map((x,i)=>'<button data-choice="'+i+'"><small>'+(i+1)+'</small>'+math(M.display(p,x))+'</button>').join("")+'</div>')+'</div><button id="missionSkip" class="mission-secondary">Afficher la correction</button><div id="missionFeedback" aria-live="polite"></div></div></div>';
  if(locus)AstraLocus.mount($("#missionAnswers"),p,answer,run.manual);
  fitMath(root.querySelector(".mission-question"));
  $("#missionQuit").onclick=()=>{if(run.answered||run.index===0||confirm("Quitter cette mission ? Les réponses déjà enregistrées sont conservées.")) {const type=run.type;run=null;goHome();if(has(type)){trainingSkill=type;renderHome();window.AstraMenu?.panel("training");}else if(type==="campaign")window.AstraMenu?.panel("campaign");}};
  root.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>answer(p.options[Number(b.dataset.choice)],false));
  $("#missionSkip").onclick=()=>answer(null,true);
  const form=free?$("#missionForm"):null;
  if(form)installKeypad(form,p);
  if(form)form.onsubmit=e=>{
   e.preventDefault();
   const fields=Array.from(form.querySelectorAll("input"));
   const empty=fields.find(input=>!input.value.trim());
   if(empty){
    $("#missionInvalid").textContent=fields.length===1?"Saisissez une réponse.":"Complétez chaque champ.";
    empty.focus();
    return;
   }
   const v=M.parse(p,fields.map(x=>x.value.replace(/×/g,"*").replace(/j/g,"i")));
   if(v===null){$("#missionInvalid").textContent=build?"Écrivez le terme réel puis le terme en "+AstraTypography.unit+".":p.type==="imag"&&/[ij]/i.test(form.querySelector("input").value)?"La partie imaginaire est un réel. Saisissez seulement le coefficient de "+AstraTypography.unit+".":"Format non reconnu. Vérifiez la notation.";return}answer(v,false)};
 }
 function answer(v,skipped){
  if(!run||run.answered)return;run.answered=true;
  const p=run.questions[run.index],ok=!skipped&&same(v,p.answer);
  const imaginaryTerm=p.type==="imag"&&!skipped&&!ok&&typeof v==="string"&&v.endsWith("i");
  profile.seen[p.type]=(profile.seen[p.type]||0)+1;
  const result=run.results[p.type]||(run.results[p.type]={seen:0,correct:0});result.seen++;
  if(ok){run.score++;run.streak++;run.best=Math.max(run.best,run.streak);result.correct++;profile.correct[p.type]=(profile.correct[p.type]||0)+1;const xp=10*p.level+Math.min(5,run.streak-1)*2;profile.xp+=xp;run.xp+=xp}
  else {run.streak=0;if(run.type==="survival")run.lives--;}
  if(run.type==="survival"){arcade.best=Math.max(arcade.best,run.score);const status=root.querySelector(".survival-status span");if(status)status.textContent="Bouclier : "+"◆ ".repeat(run.lives)+"◇ ".repeat(3-run.lives);}
  const last=run.index+1===run.questions.length||run.type==="survival"&&run.lives===0;
  P.review(profile,p,ok);AstraSound.play(ok?"good":"bad");saveDaily();
  root.querySelectorAll(".math-keyboard").forEach(pad=>pad.remove());
  save();root.querySelectorAll("#missionAnswers button,#missionAnswers input,#missionAnswers select").forEach(b=>b.disabled=true);
  root.querySelectorAll("[data-choice]").forEach(b=>{const val=p.options[Number(b.dataset.choice)];if(same(val,p.answer))b.classList.add("right");else if(same(val,v))b.classList.add("wrong")});
  $("#missionSkip").hidden=true;$(".mission-score strong").textContent=run.score;$(".mission-score small").textContent=" Score · "+run.streak+" d’affilée";$(".mission-track i").style.width=(run.index+1)/run.questions.length*100+"%";
  $("#missionFeedback").innerHTML='<div class="mission-feedback '+(ok?"success":"failure")+'"><div class="feedback-heading"><strong>'+(ok?"✓ Exact !":skipped?"Méthode":"Réponse attendue")+' · '+math(M.display(p,p.answer))+'</strong><button id="missionNext" class="primary-button compact" '+(ok?"hidden":"")+'>'+(last?"Voir le bilan":"Suivant")+' →</button>'+(ok?'<span class="auto-next" role="status">'+(last?"Bilan…":"Question suivante…")+'<i></i></span>':"")+'</div><details class="feedback-method" '+(!ok?"open":"")+'><summary>Correction détaillée</summary><ol>'+ (imaginaryTerm?'<li>'+math('Attention : §'+M.display(p,v)+'§ est le terme imaginaire, pas la partie imaginaire. La partie imaginaire est le coefficient réel de §i§.')+'</li>':'')+p.steps.map(s=>'<li>'+math(s)+'</li>').join("")+'</ol></details></div>';
  if(p.mode==="locus")AstraLocus.correct($("#missionFeedback .feedback-method"),p);
  else AstraVisual.attach($("#missionFeedback .feedback-method"),p);
  fitMath($("#missionFeedback"));
  $("#missionFeedback .feedback-method").addEventListener("toggle",()=>fitMath($("#missionFeedback")));
  const answeredRun=run,answeredIndex=run.index;
  const advance=()=>{if(run!==answeredRun||run.index!==answeredIndex||!run.answered||run.finished||!root.classList.contains("active"))return;if(last){finish();return;}run.index++;run.answered=false;saveDaily();render();window.scrollTo({top:0,behavior:"instant"});};
  $("#missionNext").onclick=advance;
  if(ok){
   const method=$("#missionFeedback .feedback-method");
   let reading=false;
   method.addEventListener("toggle",()=>{
    if(!method.open||reading||run!==answeredRun||run.index!==answeredIndex)return;
    reading=true;$("#missionNext").hidden=false;$(".auto-next").hidden=true;
   });
   setTimeout(()=>{if(!reading&&!method.open)advance();},1000);
  }
  if(matchMedia("(max-width: 700px), (max-height: 500px)").matches)$("#missionFeedback").scrollIntoView({block:"nearest",behavior:"smooth"});
 }
 function finish(){
  if(!run||run.finished)return;const r=run;r.finished=true;const attempted=r.type==="survival"?r.index+1:r.questions.length,score=r.score/attempted;
  let extra="";
  const training=has(r.type),oldStars=profile.stars[r.type]||0;if(training&&score>=.75&&r.level<=oldStars+1)profile.stars[r.type]=Math.max(oldStars,r.level);const advancedTraining=training&&score>=.75&&r.level<3;const upcoming=training?P.nextMission(profile,worlds):null;
  if(training)extra=score>=.75?(oldStars<r.level?(r.level===3?"Compétence maîtrisée !":levelLabel(r.level+1)+" débloqué !"):"Niveau validé."):"Il faut 75 % pour valider ce niveau.";
  let next=null,conquest=null;
  if(r.type==="campaign"){
   delete pendingCampaign[missionKey(r.world,r.level)];
   const outcome=P.clear(profile,r.world,r.level,r.score,r.questions.length,worlds);profile.xp+=outcome.bonus;r.xp+=outcome.bonus;
   extra=outcome.passed?(outcome.worldComplete?"Monde conquis ! "+(r.world===worlds.length-1?"Campagne accomplie.":"Le monde suivant peut être préparé."):"Étape validée. Préparez la prochaine mission."):"Il faut 75 % pour valider cette mission.";
   if(outcome.first){extra+=" Bonus : "+outcome.bonus+" XP.";if(outcome.worldComplete)conquest=worlds[r.world];}if(outcome.passed){next=P.nextMission(profile,worlds);selectedWorld=next?.world??r.world;}
  }
  if(r.type==="daily"&&!profile.daily.records[r.day]){profile.daily.records[r.day]={score:r.score,total:r.questions.length};profile.daily.pending=null;profile.xp+=50;r.xp+=50;extra="Défi quotidien enregistré · +50 XP · "+P.streak(profile,r.day)+" jour(s) de série.";}
  if(r.type==="survival"){arcade.rounds++;extra="Record : "+arcade.best+" / 30 · "+(r.lives===0?"Vaisseau à court d’énergie.":"Six vagues terminées !");}
  profile.rounds++;save();renderHome();AstraSound.play("complete");
  const rankNow=P.rank(profile.xp).current.name,promotion=r.rankBefore&&r.rankBefore!==rankNow;
  const reward=(conquest||promotion)?'<div class="mission-reward" role="status">'+(conquest?'<div class="reward-world"><img src="assets/planets/'+conquest.id+'.svg" alt="" width="90" height="90"><span>Monde conquis</span><strong>'+escape(conquest.name)+'</strong></div>':"")+(promotion?'<div class="reward-promotion"><img class="promotion-insignia" src="assets/ranks/rank-'+["Cadet","Pilote","Navigateur","Capitaine","Commandant","Amiral","Maître orbital"].indexOf(rankNow)+'.svg" alt="" width="90" height="90"><small>Promotion</small><strong>'+escape(rankNow)+'</strong></div>':"")+'</div>':"";
  root.innerHTML='<div class="mission-summary '+(score===1?"perfect":score>=.75?"victory":"")+'">'+(score>=.75?'<div class="victory-stars" aria-hidden="true">'+[0,1,2].map((n)=>'<span style="--delay:'+(n*.13)+'s">'+(n<(training?(profile.stars[r.type]||0):Math.ceil(score*3))?"★":"☆")+'</span>').join("")+'</div>':"")+reward+'<p class="eyebrow"><span></span> Mission terminée</p><h2>'+(score===1?"Score parfait":score>=.75?"Mission réussie":"Mission terminée")+'</h2><div class="mission-result-ring" style="--result-angle:'+Math.round(score*360)+'deg"><div class="mission-big">'+r.score+'<small> / '+attempted+'</small></div><span class="result-percent">'+Math.round(score*100)+' %</span></div><div class="result-metrics"><span><small>Expérience</small><strong>+'+r.xp+' XP</strong></span><span><small>Meilleure série</small><strong>'+r.best+'</strong></span></div><div class="mission-summary-grid">'+Object.entries(r.results).map(([t,s])=>'<div><strong>'+escape(skillName(t))+'</strong><span>'+s.correct+' / '+s.seen+'</span></div>').join("")+'</div><p class="result-message">'+(extra?escape(extra):has(r.type)&&score>=.75?"Étoiles : "+star(profile.stars[r.type]):"Les erreurs alimentent la révision espacée.")+'</p><div class="mission-actions">'+(next?'<button id="missionContinue" class="primary-button compact">'+(ready(next.world,next.level)?"Mission suivante →":"Préparer la prochaine mission →")+'</button>':"")+(advancedTraining?'<button id="trainNext" class="primary-button compact">Passer au '+levelLabel(r.level+1,true)+' →</button>':"")+(training?'<button id="trainList" class="mission-secondary">Choisir un autre entraînement</button>':"")+(upcoming&&score>=.75?'<button id="trainRoute" class="mission-secondary">'+(ready(upcoming.world,upcoming.level)?"Partir en mission →":"Poursuivre la préparation →")+'</button>':"")+'<button id="missionAgain" class="primary-button compact" '+(r.type==="daily"?"hidden":"")+'>'+(score<.75?"Réessayer":"Rejouer")+' ↻</button><button id="missionReview" class="mission-secondary" '+(!reviews(true).length?"disabled":"")+'>Réviser les erreurs</button><button id="missionBack" class="mission-secondary">Accueil</button></div></div>';
  if(next)$("#missionContinue").onclick=()=>launch(next.world,next.level);if(advancedTraining)$("#trainNext").onclick=()=>start(r.type,r.level+1);if(upcoming&&score>=.75)$("#trainRoute").onclick=()=>launch(upcoming.world,upcoming.level);if(training)$("#trainList").onclick=()=>{trainingSkill=null;goHome();renderHome();window.AstraMenu?.panel("training");};$("#missionAgain").onclick=()=>start(r.type,r.level,r.world);$("#missionReview").onclick=()=>start("reviewAll",r.level);$("#missionBack").onclick=()=>{run=null;goHome();if(r.type==="campaign")window.AstraMenu?.panel("campaign");};
 }
 screens.mission=root;window.AstraCampaign={refresh:renderHome,awardFlight:xp=>{profile.xp+=xp;save();},openArcade:()=>start("survival",1),openDaily:()=>{if(profile.daily.records[P.keyDate()])window.AstraMenu?.panel("campaign");else start("daily",2);},openReview:()=>window.AstraMenu?.panel("review"),recordArithmetic:(problem,level,ok)=>{const t={"+":"add","−":"sub","×":"mul","÷":"quot"}[problem.op];if(!t)return;const q=P.seeded("review:"+t+":"+JSON.stringify(problem.a)+":"+JSON.stringify(problem.b),()=>original.arithmetic(t,level,problem.a.re,problem.a.im,problem.b.re,problem.b.im));P.review(profile,q,ok);save();}};renderHome();
 $("#mapAccess").onclick=()=>window.AstraMenu?.panel("campaign");$("#discoverButton").onclick=()=>{trainingSkill=null;renderHome();window.AstraMenu?.panel("training");};
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&$("#homeScreen").classList.contains("active"))renderCampaign();});
 setInterval(()=>{if($("#homeScreen").classList.contains("active"))renderCampaign();},60000);
 document.addEventListener("keydown",e=>{if(document.querySelector("dialog[open]")||!root.classList.contains("active")||!run||run.finished||e.target.matches("input,select,textarea,button"))return;if(run.answered&&e.key==="Enter"){e.preventDefault();const next=$("#missionNext");if(next&&!next.hidden)next.click();return;}if(!run.answered&&!freeResponse(run.questions[run.index])&&/^[1-4]$/.test(e.key)){root.querySelector('[data-choice="'+(Number(e.key)-1)+'"]')?.click()}});
})(AstraMath);
