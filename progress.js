const AstraProgress = (function progressEngine(){
 const worlds=[
  {id:"aurora",name:"Aurore",subtitle:"Les premiers repères",color:"#79bfff",skills:["conj","mod","arg"]},
  {id:"nebula",name:"Nébula",subtitle:"Le calcul imaginaire",color:"#bca0ff",skills:["add","sub","mul","pow","quot"]},
  {id:"kepler",name:"Kepler",subtitle:"Les deux représentations",color:"#f8bf79",skills:["toTrig","toAlg"]},
  {id:"helios",name:"Hélios",subtitle:"Les orbites et leurs rapports",color:"#ff9778",skills:["trigMul","trigDiv"]},
  {id:"vega",name:"Véga",subtitle:"L’exponentielle complexe",color:"#83e3d1",skills:["exp","moivre"]},
  {id:"orion",name:"Orion",subtitle:"Les racines et les polygones",color:"#86a0ff",skills:["unity","nth"]},
  {id:"sirius",name:"Sirius",subtitle:"Les équations quadratiques",color:"#f5a8d7",skills:["quadratic"]},
  {id:"andromeda",name:"Andromède",subtitle:"La géométrie des affixes",color:"#a6db8c",skills:["affix","triangle"]}
 ];
 const tracks={first:"1re STI2D",terminal:"Terminale STI2D",expert:"Maths expertes"};
 const firstSkills=["conj","mod","arg","add","sub","mul","pow","quot","toTrig","toAlg","affix"];
 const terminalSkills=[...firstSkills,"trigMul","trigDiv","exp","linear","square"];
 const allows=(track,type)=>track==="expert"|| (track==="terminal"?terminalSkills:firstSkills).includes(type);
 // A fixed route per curriculum: preserve world IDs and their individual records.
 const route=track=>[
  {...worlds[0],skills:["conj","mod","arg","affix"]},worlds[1],worlds[2],
  worlds[3],{...worlds[4],skills:["exp"]},
  {...worlds[6],subtitle:"Les équations complexes",skills:["linear","square","quadratic"]},
  {...worlds[5],skills:["unity","nth","moivre"]},{...worlds[7],skills:["triangle"]}
 ].map(w=>({...w,skills:w.skills.filter(t=>allows(track,t))})).filter(w=>w.skills.length);
 const day=86400000,intervals=[1,3,7,14,30],keyDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
 function shiftDate(key,n){const d=new Date(key+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
 function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};}
 let source=null;
 const random=()=>source?source():Math.random();
 function seeded(seed,fn){const old=source;source=rng(seed);try{return fn();}finally{source=old;}}
 function init(p,now=Date.now()){
  p.campaign=p.campaign&&typeof p.campaign==="object"?p.campaign:{};
  p.daily=p.daily&&typeof p.daily==="object"?p.daily:{records:{},pending:null};p.daily.records=p.daily.records||{};
  p.reviews=p.reviews&&typeof p.reviews==="object"?p.reviews:{};
  for(const q of p.errors||[])if(q&&q.id&&!p.reviews[q.id])p.reviews[q.id]={question:q,stage:0,due:now,lapses:1,mastered:false};
  p.errors=[];return p;
 }
 const worldDone=(p,id)=>Number(p.campaign[id]?.cleared||0);
 const unlocked=(p,i,ws=worlds)=>i===0||ws.slice(0,i).every(w=>worldDone(p,w.id)>=3);
 function clear(p,i,level,score,total,ws=worlds){
  if(!ws[i]||!unlocked(p,i,ws)||level>worldDone(p,ws[i].id)+1||level<1||level>3||total<=0)return {passed:false,first:false,bonus:0};
  const w=ws[i],entry=p.campaign[w.id]||(p.campaign[w.id]={cleared:0,best:{}}),percent=Math.round(100*score/total);
  entry.best=entry.best||{};entry.best[level]=Math.max(entry.best[level]||0,percent);
  const passed=score*4>=total*3,first=passed&&level>entry.cleared;
  if(first)entry.cleared=level;
  return {passed,first,bonus:first?level===3?100:30:0,worldComplete:entry.cleared===3};
 }
 function review(p,q,ok,now=Date.now()){
  const old=p.reviews[q.id];
  if(!ok){p.reviews[q.id]={question:q,stage:0,due:now+10*60000,lapses:(old?.lapses||0)+1,mastered:false};return;}
  if(!old||old.mastered||old.due>now)return;
  if(old.stage>=intervals.length){old.mastered=true;old.due=null;return;}
  old.due=now+intervals[old.stage]*day;old.stage++;
 }
 function pendingReviews(p,now=Date.now(),all=false){return Object.values(p.reviews).filter(x=>!x.mastered&&(all||x.due<=now)).sort((a,b)=>a.due-b.due);}
 function streak(p,date=keyDate()){let current=p.daily.records[date]?date:shiftDate(date,-1),n=0;while(p.daily.records[current]){n++;current=shiftDate(current,-1);}return n;}
 function sequence(skills,count,shuffle){let types=[];while(types.length<count)types.push(...shuffle(skills));return types.slice(0,count);}
 return {worlds,tracks,allows,route,keyDate,shiftDate,rng,seeded,random,init,worldDone,unlocked,clear,review,pendingReviews,streak,sequence,intervals};
})();
const AstraPlayers = (function playersUI(){
 const registryKey="astra-player-registry-v1",prefix="astra-player:",memory=new Map();
 let storage=true;
 const get=k=>{try{return localStorage.getItem(k);}catch{storage=false;return memory.get(k)||null;}};
 const put=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{storage=false;memory.set(k,v);return false;}};
 let registry;try{registry=JSON.parse(get(registryKey)||"null");}catch{}
 if(!registry||!Array.isArray(registry.players)||!registry.players.length){
  registry={active:"pilot-1",players:[{id:"pilot-1",name:"Joueur 1"}]};
  try{const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));for(const k of keys){if(k&&/^astra-(?:missions-v3|trig-notation|lab-best|operation-stats|best-.+|last-mode|global-best|workshop-stats)$/.test(k)){const v=get(k);if(v!==null)put(prefix+"pilot-1:"+k,v);}}}catch{}
  put(registryKey,JSON.stringify(registry));
 }
 if(!registry.players.some(x=>x.id===registry.active))registry.active=registry.players[0].id;
 const current=()=>registry.players.find(p=>p.id===registry.active);
 const key=k=>prefix+registry.active+":"+k;
 const store={getItem:k=>get(key(k)),setItem:(k,v)=>put(key(k),String(v))};
 const $=s=>document.querySelector(s),dialog=$("#playerDialog"),select=$("#playerSelect"),name=$("#playerName"),notice=$("#playerNotice");
 function save(){return put(registryKey,JSON.stringify(registry));}
 function refresh(){select.replaceChildren(...registry.players.map(p=>{const o=document.createElement("option");o.value=p.id;o.textContent=p.name;o.selected=p.id===registry.active;return o;}));name.value=current().name;$("#playerTrack").value=current().track||"";$("#playerButton").title="Profil : "+current().name;$("#playerButton").setAttribute("aria-label","Gérer les profils : "+current().name);$("#playerDelete").disabled=registry.players.length<2;notice.textContent=storage?"Les sauvegardes restent sur cet appareil.":"Le stockage local est indisponible.";}
 function activate(id){if(id===registry.active){dialog.close();return;}if(!document.getElementById("homeScreen").classList.contains("active")&&!confirm("Changer de joueur ? La partie en cours sera interrompue (le défi quotidien reste sauvegardé)."))return;const old=registry.active;registry.active=id;if(!save()){registry.active=old;notice.textContent="Impossible de sauvegarder le changement de joueur.";return;}location.reload();}
 $("#playerButton").onclick=()=>{refresh();dialog.showModal();};$("#playerClose").onclick=()=>dialog.close();
 select.onchange=()=>{const p=registry.players.find(p=>p.id===select.value);name.value=p.name;$("#playerTrack").value=p.track||"";};
 $("#playerSwitch").onclick=()=>{
  const p=registry.players.find(p=>p.id===select.value),track=$("#playerTrack").value;
  if(!AstraProgress.tracks[track]){notice.textContent="Choisissez un parcours scolaire.";return;}
  if(p.track!==track){const old=p.track;p.track=track;if(!save()){p.track=old;notice.textContent="Sauvegarde impossible.";return;}
   if(p.id===registry.active){location.reload();return;}}
  activate(p.id);
 };
 $("#playerRename").onclick=()=>{const p=registry.players.find(p=>p.id===select.value),v=name.value.trim().slice(0,24);if(!v){notice.textContent="Saisissez un nom.";return;}const old=p.name;p.name=v;if(!save()){p.name=old;notice.textContent="Sauvegarde impossible.";return;}refresh();window.AstraCampaign?.refresh();notice.textContent="Profil renommé.";}
 $("#playerCreate").onclick=()=>{const v=$("#newPlayerName").value.trim().slice(0,24);if(!v){notice.textContent="Saisissez le nom du nouveau joueur.";return;}if(registry.players.length>=12){notice.textContent="Limite de 12 profils atteinte.";return;}const id="pilot-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));registry.players.push({id,name:v});if(!save()){registry.players.pop();notice.textContent="Création impossible : stockage indisponible.";return;}$("#newPlayerName").value="";refresh();select.value=id;name.value=v;$("#playerTrack").value="";notice.textContent="Profil créé. Choisissez « Jouer avec ce profil » pour l’activer.";}
 $("#playerDelete").onclick=()=>{if(registry.players.length<2)return;const id=select.value,p=registry.players.find(x=>x.id===id);if(!confirm("Supprimer définitivement le profil "+p.name+" et sa progression ?"))return;const old=registry,active=id===registry.active;registry={players:old.players.filter(x=>x.id!==id),active:active?old.players.find(x=>x.id!==id).id:old.active};if(!save()){registry=old;notice.textContent="Suppression impossible.";return;}try{for(const k of Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)))if(k&&k.startsWith(prefix+id+":"))localStorage.removeItem(k);}catch{}if(active)location.reload();else refresh();};
 refresh();if(!current().track){dialog.addEventListener("cancel",e=>e.preventDefault());$("#playerClose").disabled=true;dialog.showModal();}return {store,current,refresh,track:()=>current().track||"first"};
})();
const AstraSound = (function soundUI(){
 const button=document.getElementById("soundButton");let enabled=true,context=null;try{enabled=localStorage.getItem("astra-sound")!=="off";}catch{}
 function draw(){button.classList.toggle("sound-off",!enabled);button.setAttribute("aria-pressed",String(enabled));button.setAttribute("aria-label",enabled?"Couper le son":"Activer le son");button.title=button.getAttribute("aria-label");}
 function play(kind="good"){if(!enabled)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!context)context=new Audio();if(context.state==="suspended")context.resume().catch(()=>{});const notes=kind==="bad"?[196,165]:kind==="complete"?[392,494,587,784]:kind==="step"?[440]:[440,660],start=context.currentTime;notes.forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain(),t=start+i*.075;o.type="sine";o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.027,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+.15);});}catch{}}
 button.onclick=()=>{enabled=!enabled;try{localStorage.setItem("astra-sound",enabled?"on":"off");}catch{}draw();if(enabled)play("step");};draw();return {play};
})();
