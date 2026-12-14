const AstraProgress = (function progressEngine(){
 const worlds=[
  {id:"aurora",name:"Aurore",subtitle:"Les premiers repères",color:"#79bfff",skills:["real","imag","conj","mod","arg"]},
  {id:"nebula",name:"Nébula",subtitle:"Le calcul imaginaire",color:"#bca0ff",skills:["add","sub","mul","pow","quot"]},
  {id:"kepler",name:"Kepler",subtitle:"Les deux représentations",color:"#f8bf79",skills:["toTrig","toAlg"]},
  {id:"helios",name:"Hélios",subtitle:"Les orbites et leurs rapports",color:"#ff9778",skills:["trigMul","trigDiv"]},
  {id:"vega",name:"Véga",subtitle:"L’exponentielle complexe",color:"#83e3d1",skills:["exp","moivre"]},
  {id:"orion",name:"Orion",subtitle:"Les racines et les polygones",color:"#86a0ff",skills:["unity","nth"]},
  {id:"sirius",name:"Sirius",subtitle:"Les équations quadratiques",color:"#f5a8d7",skills:["quadratic"]},
  {id:"andromeda",name:"Andromède",subtitle:"La géométrie des affixes",color:"#a6db8c",skills:["affix","triangle"]}
 ];
 const tracks={first:"1re STI2D",terminal:"Terminale STI2D",expert:"Maths expertes",cira:"BTS CIRA"};
 const firstSkills=["real","imag","conj","mod","arg","add","sub","mul","pow","quot","toTrig","toAlg","affix"];
 const terminalSkills=[...firstSkills,"trigMul","trigDiv","exp","linear","square"];
 const ciraOnly=["lineRe","lineIm","circle","ray","strategy"];
 const ciraSkills=[...terminalSkills,"quadratic",...ciraOnly];
 const allows=(track,type)=>track==="cira"?ciraSkills.includes(type):track==="expert"?!ciraOnly.includes(type):(track==="terminal"?terminalSkills:firstSkills).includes(type);
 // A fixed route per curriculum: preserve world IDs and their individual records.
 const route=track=>[
  {...worlds[0],skills:["real","imag","conj","mod","arg","affix"]},worlds[1],worlds[2],
  worlds[3],{...worlds[4],skills:["exp"]},
  {...worlds[6],subtitle:"Les équations complexes",skills:["linear","square","quadratic"]},
  ...(track==="cira"?[
   {...worlds[7],subtitle:"Les lieux géométriques",skills:ciraOnly.slice(0,4)},
   {...worlds[5],subtitle:"Stratégies de calcul",skills:["strategy"]}
  ]:[{...worlds[5],skills:["moivre","unity","nth"]},{...worlds[7],skills:["triangle"]}])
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
 function sequence(skills,count,shuffle){if(!skills.length)return [];let types=[];while(types.length<count)types.push(...shuffle(skills));return types.slice(0,count);}
 const ranks=[{xp:0,name:"Cadet"},{xp:300,name:"Pilote"},{xp:1000,name:"Navigateur"},{xp:2500,name:"Capitaine"},{xp:5000,name:"Commandant"},{xp:10000,name:"Amiral"},{xp:20000,name:"Maître orbital"}];
 function rank(xp){let i=0;while(i+1<ranks.length&&xp>=ranks[i+1].xp)i++;const current=ranks[i],next=ranks[i+1]||null;return {current,next,progress:next?Math.max(0,Math.min(1,(xp-current.xp)/(next.xp-current.xp))):1};}
 function nextMission(profile,ws){for(let i=0;i<ws.length;i++){const cleared=worldDone(profile,ws[i].id);if(cleared<3&&unlocked(profile,i,ws))return {world:i,level:cleared+1};}return null;}
 function trainingLevel(profile,t){return Math.min(3,Math.max(1,(Number(profile.stars?.[t])||0)+1));}
 function missing(profile,ws,allowed,world,level){const skills=world===ws.length-1&&level===3?allowed:ws[world]?.skills||[];return skills.filter(t=>(profile.stars?.[t]||0)<level);}
 function ready(profile,ws,allowed,world,level){return !!ws[world]&&unlocked(profile,world,ws)&&level>=1&&level<=Math.min(3,worldDone(profile,ws[world].id)+1)&&(level<=worldDone(profile,ws[world].id)||!missing(profile,ws,allowed,world,level).length);}
 function medals(profile,ws){return ws.reduce((n,w)=>n+[1,2,3].filter(l=>profile.campaign[w.id]?.best?.[l]===100).length,0);}
 const survivalLevel=index=>Math.min(3,1+Math.floor(index/5));
 return {trainingLevel,missing,ready,rank,nextMission,medals,survivalLevel,worlds,tracks,allows,route,keyDate,shiftDate,rng,seeded,random,init,worldDone,unlocked,clear,review,pendingReviews,streak,sequence,intervals};
})();
const AstraPlayers = (function playersUI(){
 const registryKey="astra-player-registry-v1",prefix="astra-player:",memory=new Map();
 let storage=true;
 const get=k=>{if(memory.has(k))return memory.get(k);try{return localStorage.getItem(k);}catch{storage=false;return null;}};
 const put=(k,v)=>{try{localStorage.setItem(k,v);memory.delete(k);return true;}catch{storage=false;memory.set(k,v);return false;}};
 const resetKey="astra-reset-4.4";
 if(get(resetKey)!=="done"){
  try{const names=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));for(const k of names)if(k&&(k===registryKey||k.startsWith(prefix)||/^astra-(?:missions-v3|unit|trig-notation|lab-best|operation-stats|best-.+|last-mode|global-best|workshop-stats|manual|difficulty|flight-v1)$/.test(k)))localStorage.removeItem(k);
   put(resetKey,"done");
  }catch{storage=false;}
 }
 let registry;try{registry=JSON.parse(get(registryKey)||"null");}catch{}
 if(!registry||!Array.isArray(registry.players)||!registry.players.length){
  registry={active:"pilot-1",players:[{id:"pilot-1",name:"Joueur 1",avatar:1}]};
  try{for(const k of Array.from({length:localStorage.length},(_,i)=>localStorage.key(i))){if(k&&/^astra-(?:missions-v3|unit|trig-notation|lab-best|operation-stats|best-.+|last-mode|global-best|workshop-stats)$/.test(k)){const v=get(k);if(v!==null)put(prefix+"pilot-1:"+k,v);}}}catch{}
  put(registryKey,JSON.stringify(registry));
 }
 const validAvatar=a=>Number.isInteger(a)&&a>=1&&a<=16?a:1;
 registry.players.forEach(p=>p.avatar=validAvatar(p.avatar));
 if(!registry.players.some(x=>x.id===registry.active))registry.active=registry.players[0].id;
 const current=()=>registry.players.find(p=>p.id===registry.active);
 const key=k=>prefix+registry.active+":"+k,store={getItem:k=>get(key(k)),setItem:(k,v)=>put(key(k),String(v))};
 const $=s=>document.querySelector(s),dialog=$("#playerDialog"),select=$("#playerSelect"),name=$("#playerName"),track=$("#playerTrack"),notice=$("#playerNotice"),grid=$("#avatarGrid");
 const avatarUrl=a=>"avatars/pilot-"+validAvatar(a)+".webp";
 let avatar=1,creating=false;
 function save(){return put(registryKey,JSON.stringify(registry));}
 function header(){const p=current();$("#playerAvatar").src=avatarUrl(p.avatar);for(const id of ["titleAvatar","menuAvatar"])$("#"+id).src=avatarUrl(p.avatar);$("#titlePlayerName").textContent=p.name;$("#heroTitle").textContent=p.name;$("#titleTrack").textContent=AstraProgress.tracks[p.track]||"Choisir le niveau";$("#menuPlayerLevel").textContent=AstraProgress.tracks[p.track]||"";$("#playerButton").title=p.name+" · "+(AstraProgress.tracks[p.track]||"Choisir le niveau");$("#playerButton").setAttribute("aria-label","Modifier "+p.name);}
 function choose(a){avatar=validAvatar(a);$("#playerPreview").src=avatarUrl(avatar);grid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.avatar)===avatar)));}
 const names=["Atlas","Lyra","Sirius","Astra","Nova","Soren","Orion","Véga","Kaï","Luna","Mira","Altair","Néo","Céleste","Io","Éris"];
 grid.innerHTML=names.map((n,i)=>'<button type="button" class="avatar-choice" data-avatar="'+(i+1)+'" aria-label="'+n+'" aria-pressed="false"><img src="'+avatarUrl(i+1)+'" alt="" width="200" height="200"><span class="avatar-check" aria-hidden="true">✓</span></button>').join("");
 grid.querySelectorAll("button").forEach(b=>b.onclick=()=>choose(Number(b.dataset.avatar)));
 function loadForm(p){creating=false;name.value=p.name;track.value=p.track||"";choose(p.avatar);$("#playerDelete").hidden=false;$("#playerDelete").textContent=registry.players.length===1?"Effacer le joueur":"Supprimer ce joueur";$("#playerCancelNew").hidden=true;$("#playerSwitch").textContent=p.id===registry.active&&p.track?"Enregistrer":"Jouer";notice.textContent=storage?"":"Stockage local indisponible.";}
 function refresh(){select.replaceChildren(...registry.players.map(p=>{const o=document.createElement("option");o.value=p.id;o.textContent=p.name;o.selected=p.id===registry.active;return o;}));select.hidden=registry.players.length===1;loadForm(current());header();$("#playerClose").disabled=!current().track;$("#playerCancel").disabled=!current().track;}
 $("#playerButton").onclick=()=>{refresh();dialog.showModal();const selected=grid.querySelector?.('[aria-pressed="true"]');if(selected){grid.scrollTop=Math.max(0,selected.offsetTop-grid.offsetTop-grid.clientHeight/2+selected.offsetHeight/2);}};
 $("#playerClose").onclick=()=>{if(current().track)dialog.close();};$("#playerCancel").onclick=$("#playerClose").onclick;
 dialog.addEventListener("cancel",e=>{if(!current().track)e.preventDefault();});
 select.onchange=()=>{const p=registry.players.find(p=>p.id===select.value);if(p)loadForm(p);};
 $("#playerCreate").onclick=()=>{if(registry.players.length>=12){notice.textContent="Limite de 12 joueurs atteinte.";return;}creating=true;name.value="";track.value="";choose(1);$("#playerDelete").hidden=true;$("#playerCancelNew").hidden=false;$("#playerSwitch").textContent="Créer et jouer";notice.textContent="";name.focus();};
 $("#playerCancelNew").onclick=refresh;
 $("#playerForm").onsubmit=e=>{
  e.preventDefault();
  const v=name.value.trim().slice(0,24),t=track.value;
  if(!v){notice.textContent="Saisissez un pseudo.";return;}
  if(!AstraProgress.tracks[t]){notice.textContent="Choisissez un niveau.";return;}
  const existing=creating?null:registry.players.find(p=>p.id===select.value);
  const requiresReload=!existing||existing.id!==registry.active||current().track!==t;
  if(requiresReload&&!document.getElementById("homeScreen").classList.contains("active")&&!document.getElementById("titleScreen").classList.contains("active")&&!confirm("Changer de joueur ou de niveau ? La partie en cours sera interrompue (le défi quotidien reste sauvegardé)."))return;
  const snapshot=JSON.stringify(registry);
  if(creating){if(registry.players.length>=12)return;const id="pilot-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));registry.players.push({id,name:v,track:t,avatar});registry.active=id;}
  else if(existing){Object.assign(existing,{name:v,track:t,avatar});registry.active=existing.id;}else return;
  if(!save()){registry=JSON.parse(snapshot);notice.textContent="Sauvegarde impossible.";return;}
  if(requiresReload){location.reload();return;}
  refresh();dialog.close();window.AstraCampaign?.refresh();
 };
 $("#playerDelete").onclick=()=>{
  if(creating)return;
  const id=select.value,player=registry.players.find(x=>x.id===id);if(!player)return;
  const last=registry.players.length===1;
  if(!confirm((last?"Effacer définitivement ":"Supprimer définitivement ")+player.name+" et toutes ses sauvegardes ?"+(last?" Un nouveau joueur vierge sera créé.":"")))return;
  const previous=registry,active=id===registry.active,remaining=registry.players.filter(x=>x.id!==id);
  if(last)remaining.push({id:"pilot-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)),name:"Joueur 1",avatar:1});
  registry={players:remaining,active:active?remaining[0].id:previous.active};
  if(!save()){registry=previous;notice.textContent="Suppression impossible : sauvegarde indisponible.";return;}
  for(const k of [...memory.keys()])if(k.startsWith(prefix+id+":"))memory.delete(k);
  try{for(const k of Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)))if(k&&k.startsWith(prefix+id+":"))localStorage.removeItem(k);}catch{}
  if(active)location.reload();else refresh();
 };
 $("#playerExport").onclick=()=>{
  const player=registry.players.find(x=>x.id===select.value);if(creating||!player?.track){notice.textContent="Enregistrez d’abord le joueur.";return;}
  try{const data={},stem=prefix+player.id+":",names=new Set([...Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)),...memory.keys()]);for(const k of names)if(k&&k.startsWith(stem)&&AstraBackup.keys.test(k.slice(stem.length))){const value=get(k);if(value!==null)data[k.slice(stem.length)]=value;}
   const payload={format:"astra-complex-player",version:1,player:{name:player.name,track:player.track,avatar:player.avatar},data};
   const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="astra-complex-"+player.name.replace(/[^\p{L}\p{N}-]+/gu,"-")+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);notice.textContent="Sauvegarde préparée.";
  }catch{notice.textContent="Impossible de préparer la sauvegarde.";}
 };
 $("#playerImport").onclick=()=>$("#playerImportFile").click();
 $("#playerImportFile").onchange=async e=>{
  const file=e.target.files?.[0];e.target.value="";if(!file)return;
  try{
   if(file.size>5e6)throw Error("Fichier trop volumineux.");
   const restored=AstraBackup.validate(JSON.parse(await file.text()));
   if(registry.players.length>=12)throw Error("Limite de 12 joueurs atteinte.");
   if(!confirm("Importer "+restored.player.name+" comme nouveau joueur ? Les joueurs existants seront conservés."))return;
   const id="pilot-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)),stem=prefix+id+":",before=JSON.stringify(registry),written=[];
   try{for(const [k,v] of Object.entries(restored.data)){written.push(stem+k);if(!put(stem+k,v))throw Error("Stockage insuffisant.");}registry.players.push({id,...restored.player});if(!save())throw Error("Stockage insuffisant.");}
   catch(err){registry=JSON.parse(before);memory.delete(registryKey);for(const k of written){memory.delete(k);try{localStorage.removeItem(k);}catch{}}throw err;}
   refresh();select.value=id;loadForm(registry.players.find(x=>x.id===id));notice.textContent="Joueur importé. Sélectionnez Jouer pour l’activer.";
  }catch(err){notice.textContent=err.message||"Sauvegarde non valide.";}
 };
 refresh();return {store,current,refresh,avatarUrl,track:()=>current().track||"first"};
})();
const AstraSound = (function soundUI(){
 const button=document.getElementById("soundButton");let enabled=true,context=null;try{enabled=localStorage.getItem("astra-sound")!=="off";}catch{}
 function draw(){button.classList.toggle("sound-off",!enabled);button.setAttribute("aria-pressed",String(enabled));button.setAttribute("aria-label",enabled?"Couper le son":"Activer le son");button.title=button.getAttribute("aria-label");}
 function play(kind="good"){if(!enabled)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!context)context=new Audio();if(context.state==="suspended")context.resume().catch(()=>{});const notes=kind==="bad"?[196,165]:kind==="complete"?[392,494,587,784]:kind==="step"?[440]:[440,660],start=context.currentTime;notes.forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain(),t=start+i*.075;o.type="sine";o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.027,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+.15);});}catch{}}
 button.onclick=()=>{enabled=!enabled;try{localStorage.setItem("astra-sound",enabled?"on":"off");}catch{}draw();if(enabled)play("step");};draw();return {play};
})();
