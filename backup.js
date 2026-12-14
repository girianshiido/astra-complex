const AstraBackup = (function backupEngine(){
 const keys=/^astra-(?:missions-v3|unit|trig-notation|lab-best|operation-stats|best-(?:add|sub|mul|div|mix)|last-mode|global-best|workshop-stats|manual|difficulty|flight-v1)$/;
 const tracks=["first","terminal","expert","cira"],skills=["real","imag","add","sub","mul","conj","mod","arg","pow","quot","toTrig","toAlg","trigMul","trigDiv","exp","moivre","unity","nth","quadratic","affix","triangle","linear","square","lineRe","lineIm","circle","ray","strategy"];
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x),int=(x,min=0,max=1e9)=>Number.isInteger(x)&&x>=min&&x<=max,str=x=>typeof x==="string";
 function fail(){throw Error("Sauvegarde Astra Complex non compatible ou endommagée.");}
 function safe(x,depth=0){
  if(depth>20)fail();if(x===null||typeof x==="boolean")return;
  if(typeof x==="number"){if(!Number.isFinite(x)||Math.abs(x)>1e14)fail();return;}
  if(str(x)){if(x.length>8000||/[<>\u0000-\u0008\u000b-\u001f]/.test(x))fail();return;}
  if(typeof x!=="object")fail();const entries=Object.entries(x);if(entries.length>20000)fail();
  for(const [k,v] of entries){if(["__proto__","prototype","constructor"].includes(k)||k.length>8000||/[<>]/.test(k))fail();safe(v,depth+1);}
 }
 const answer=x=>str(x)||Array.isArray(x)&&x.length>=1&&x.length<=4&&x.every(str);
 function question(q){if(!obj(q)||!skills.includes(q.type)||!int(q.level,1,3)||!str(q.id)||!str(q.question)||!answer(q.answer)||!Array.isArray(q.options)||q.options.length!==4||!q.options.every(x=>answer(x)&&typeof x===typeof q.answer&&x.length===q.answer.length || str(x)&&str(q.answer))||!q.options.some(x=>JSON.stringify(x)===JSON.stringify(q.answer))||!Array.isArray(q.steps)||!q.steps.every(str))fail();if(q.fields!==undefined&&(!Array.isArray(q.fields)||!q.fields.every(str)))fail();if(!["real","imag","add","sub","mul","conj","mod","arg","pow","quot","toTrig","toAlg","trigMul","trigDiv"].includes(q.type)&&!Array.isArray(q.fields))fail();}
 function run(x){if(!obj(x)||!["daily","campaign"].includes(x.type)||!int(x.level,1,3)||!Array.isArray(x.questions)||!x.questions.length||x.questions.length>30||!int(x.index,0,x.questions.length-1)||!int(x.score,0,x.questions.length)||!int(x.streak,0,30)||!int(x.best,0,30)||!int(x.xp)||typeof x.answered!=="boolean"||typeof x.manual!=="boolean"||!obj(x.results))fail();if(x.type==="campaign"&&!int(x.world,0,7))fail();if(x.type==="daily"&&(!str(x.day)||!/^\d{4}-\d{2}-\d{2}$/.test(x.day)))fail();x.questions.forEach(question);for(const v of Object.values(x.results))if(!obj(v)||!int(v.seen,0,30)||!int(v.correct,0,v.seen))fail();}
 function campaign(x){if(!obj(x))fail();for(const v of Object.values(x)){if(!obj(v)||!int(v.cleared,0,3)||!obj(v.best)||!Object.values(v.best).every(n=>int(n,0,100)))fail();}}
 function daily(x){if(!obj(x)||!obj(x.records))fail();for(const v of Object.values(x.records))if(!obj(v)||!int(v.total,1,30)||!int(v.score,0,v.total))fail();if(x.pending!=null){if(!obj(x.pending)||!str(x.pending.day))fail();run(x.pending.run);}}
 function perTrack(x,fn){if(!obj(x)||Object.keys(x).some(k=>!tracks.includes(k)))fail();Object.values(x).forEach(fn);}
 function missions(x){
  if(!obj(x))fail();for(const k of ["stars","seen","correct"])if(x[k]!==undefined&&(!obj(x[k])||!Object.values(x[k]).every(v=>int(v,0,k==="stars"?3:1e9))))fail();
  for(const k of ["xp","rounds","bestStreak"])if(x[k]!==undefined&&!int(x[k]))fail();
  if(x.errors!==undefined){if(!Array.isArray(x.errors))fail();x.errors.forEach(question);}
  if(x.reviews!==undefined){if(!obj(x.reviews))fail();for(const v of Object.values(x.reviews)){if(!obj(v)||!int(v.stage,0,5)||!int(v.lapses)||typeof v.mastered!=="boolean"||(!v.mastered&&!int(v.due,0,1e14)))fail();question(v.question);}}
  if(x.campaign!==undefined)campaign(x.campaign);if(x.daily!==undefined)daily(x.daily);if(x.campaignByTrack!==undefined)perTrack(x.campaignByTrack,campaign);if(x.dailyByTrack!==undefined)perTrack(x.dailyByTrack,daily);if(x.pendingCampaign!==undefined)perTrack(x.pendingCampaign,v=>{if(!obj(v))fail();Object.values(v).forEach(run);});
  if(x.arcade!==undefined)perTrack(x.arcade,v=>{if(!obj(v)||!int(v.best,0,30)||!int(v.rounds))fail();});if(x.distinctions!==undefined)perTrack(x.distinctions,v=>{if(!obj(v))fail();});
 }
 function validate(x){
  if(!obj(x)||x.format!=="astra-complex-player"||x.version!==1||!obj(x.player)||!obj(x.data))fail();
  const {name,track,avatar}=x.player;if(!str(name)||!name.trim()||name.length>24||!tracks.includes(track)||!int(avatar,1,16))fail();
  const data={};let length=0;for(const [k,v] of Object.entries(x.data)){if(!keys.test(k)||!str(v))fail();length+=v.length;if(length>4e6)fail();
   if(["astra-missions-v3","astra-workshop-stats","astra-operation-stats","astra-flight-v1"].includes(k)){
    let o;try{o=JSON.parse(v);}catch{fail();}safe(o);
    if(k==="astra-missions-v3")missions(o);
    else if(k==="astra-flight-v1")perTrack(o,v=>{if(!obj(v)||!["flight","dock","reason"].every(t=>int(v[t],0,5))||!obj(v.worlds)||!Object.values(v.worlds).every(b=>typeof b==="boolean"))fail();});
    else if(k==="astra-workshop-stats"){if(!obj(o)||!int(o.completed)||!int(o.clean,0,o.completed))fail();}
    else if(!obj(o))fail();
   }else if(k==="astra-unit"){if(!["i","j"].includes(v))fail();}
   else if(k==="astra-trig-notation"){if(!["compact","expanded"].includes(v))fail();}
   else if(k==="astra-manual"){if(!["true","false"].includes(v))fail();}
   else if(k==="astra-last-mode"){if(!["add","sub","mul","div","mix"].includes(v))fail();}
   else if(k==="astra-difficulty"){if(!/^[123]$/.test(v))fail();}
   else if(!/^\d{1,9}$/.test(v))fail();
   data[k]=v;
  }
  return {player:{name:name.trim(),track,avatar},data};
 }
 return {keys,validate};
})();
