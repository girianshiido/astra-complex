const AstraFlightEngine = (function flightEngine(){
 const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],key=a=>a.join(","),inside=a=>a.every(x=>Number.isInteger(x)&&Math.abs(x)<=5);
 const actions=[
 {id:"east",label:"z + 1",fn:([x,y])=>[x+1,y]},{id:"west",label:"z − 1",fn:([x,y])=>[x-1,y]},
 {id:"north",label:"z + i",fn:([x,y])=>[x,y+1]},{id:"south",label:"z − i",fn:([x,y])=>[x,y-1]},
 {id:"conj",label:"Conjugué de z",fn:([x,y])=>[x,-y]},
 {id:"left",label:"iz",fn:([x,y])=>[-y,x]},{id:"right",label:"−iz",fn:([x,y])=>[y,-x]},
 {id:"double",label:"2z",fn:([x,y])=>[2*x,2*y]},{id:"half",label:"(z)/(2)",fn:([x,y])=>[x/2,y/2]}];
 const available=(track,l)=>actions.slice(0,track==="first"?5:l===1?7:9);
 function shortest(start,target,ops){
  let queue=[{v:start,path:[]}],seen=new Set([key(start)]);
  for(let i=0;i<queue.length;i++){const {v,path}=queue[i];if(eq(v,target))return path;for(const op of ops){const w=op.fn(v);if(inside(w)&&!seen.has(key(w))){seen.add(key(w));queue.push({v:w,path:[...path,op.id]});}}}return null;
 }
 // A breadth-first search visits each legal cell once, at its minimum cost.
 // Cache the small set of endpoints by command set, never a guessed walk length.
 const routes=new Map();
 function catalog(ops){
  const signature=ops.map(op=>op.id).join(",");
  if(routes.has(signature))return routes.get(signature);
  const buckets=[];
  for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
   const start=[x,y],queue=[start],seen=new Set([key(start)]);
   let depth=0;
   for(let first=0;first<queue.length;depth++){
    const end=queue.length;
    for(;first<end;first++){
     const v=queue[first];
     (buckets[depth]??=[]).push([start,v]);
     for(const op of ops){
      const w=op.fn(v);
      if(!inside(w)||seen.has(key(w)))continue;
      queue.push(w);seen.add(key(w));
     }
    }
   }
  }
  routes.set(signature,buckets);
  return buckets;
 }
 const minimum=wins=>[2,3,5,6,7][Math.min(4,wins)];
 function make(track,level,random=Math.random,goal=level+1,previous=null){
  const ops=available(track,level),pool=catalog(ops)[goal];
  if(!pool?.length)throw RangeError("Distance inaccessible");
  let index=Math.floor(random()*pool.length);
  if(previous&&eq(pool[index][0],previous.start)&&eq(pool[index][1],previous.target))index=(index+1)%pool.length;
  const [a,b]=pool[index],start=a.slice(),target=b.slice(),path=shortest(start,target,ops);
  return {start,target,level,ops:ops.map(o=>o.id),optimal:path.length,fuel:path.length+1,path};
 }
 const fmt=([x,y])=>!y?String(x):(!x?"":String(x)+(y>0?" + ":" − "))+(x? "":y<0?"−":"")+(Math.abs(y)===1?"":Math.abs(y))+"i";
 const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
 const add=([a,b],[c,d])=>[a+c,b+d];
 function reasoning(level,random=Math.random){
  const rand=(a,b)=>a+Math.floor(random()*(b-a+1)),nz=()=>{let x=rand(-level-2,level+2);return x||1;};
  const a=nz(),b=nz(),c=nz(),d=nz(),bad=rand(0,2);
  // Three independent equalities: exactly one is false. No erroneous step is carried forward.
  const prod=mul([a,b],[c,d]),sum=add([a,b],[c,d]),conj=[a,-b],z=fmt([a,b]),w=fmt([c,d]);
  const rows=[
   {left:"("+z+") + ("+w+")",right:fmt(bad===0?[sum[0]+1,sum[1]]:sum),why:"Additionnez séparément les parties réelles et imaginaires. Le résultat est §"+fmt(sum)+"§."},
   {left:"("+z+") × ("+w+")",right:fmt(bad===1?[prod[0]+1,prod[1]]:prod),why:"Développez et utilisez §i² = −1§. Le résultat est §"+fmt(prod)+"§."},
   {left:z.replace(/^-/,"−"),conjugated:true,right:fmt(bad===2?[conj[0],b]:conj),why:"Le conjugué change le signe de la partie imaginaire. Le résultat est §"+fmt(conj)+"§."}];
  // Fisher-Yates with the index of the false equality retained.
  const tagged=rows.map((r,i)=>({...r,false:i===bad}));for(let i=2;i>0;i--){const j=rand(0,i);[tagged[i],tagged[j]]=[tagged[j],tagged[i]];}
  return {rows:tagged,answer:tagged.findIndex(x=>x.false),data:{a,b,c,d}};
 }
 function dock(track,level,random=Math.random){
  const rand=(a,b)=>a+Math.floor(random()*(b-a+1)),ops=available(track,level);
  for(let j=0;j<100;j++){const start=[rand(-4,4),rand(-4,4)],op=ops[rand(0,ops.length-1)],target=op.fn(start);if(inside(target)&&!eq(start,target))return {start,target,op:op.id};}
  return {start:[1,1],target:[2,1],op:"east"};
 }
 // SVG has its y-axis pointing down. The nose of the artwork points north.
 function course(from,to,heading=0){
  const dx=to[0]-from[0],dy=to[1]-from[1];
  if(!dx&&!dy)return heading;
  const bearing=Math.atan2(dx,dy)*180/Math.PI;
  const turn=((bearing-heading+180)%360+360)%360-180;
  return heading+(turn===-180?180:turn);
 }
 return {eq,inside,available,actions,shortest,minimum,make,reasoning,dock,fmt,course};
})();
const AstraFlight = (function flightUI(E){
 const $=s=>document.querySelector(s),root=$("#flightScreen");screens.flight=root;
 const track=AstraPlayers.track(),store=AstraPlayers.store,k="astra-flight-v1";
 let stats={};try{stats=JSON.parse(store.getItem(k)||"{}")||{}}catch{}
 const record=()=>stats[track]||(stats[track]={flight:0,dock:0,reason:0,worlds:{}});
 let mode="flight",world=null,level=1,round=0,score=0,puzzle=null,pos=null,fuel=0,history=[],done=false,chosen=null,feedback="",finished=false,transition=null,heading=0;
 const math=s=>AstraTypography.expression(s);
 // Keep the bar and italic z in one coordinate system, independent of WebKit's MathML accent placement.
 const conjugate='<svg class="flight-conjugate" viewBox="0 0 24 28" role="img" aria-label="Conjugué de z" focusable="false" fill="currentColor">'+
  '<rect x="2.5" y="3" width="19" height="1.7"/>'+
  '<path d="M6 9H21L20.7 10.4 6.7 23.3H13.6Q17 23.3 18.6 19H20L18.3 25H3L3.3 23.6 17.3 10.7H11Q7.8 10.7 6.1 14.5H4.6Z"/></svg>';
 const command=op=>op.id==="conj"?conjugate:math(op.label);
 function equalityLeft(row){
  const value=math(row.left);
  if(!row.conjugated)return value;
  // The operand comes from fmt([a,b]). Keep the overline outside the MathML box.
  return '<span class="flight-overline" role="img" aria-label="Conjugué de ('+row.left+')">'+value+'</span>';
 }
 function feedbackMarkup(){
  const message=AstraTypography.mixed(feedback);
  if(mode!=="flight"||!done||E.eq(pos,puzzle.target))return message;
  const route=puzzle.path.map(id=>command(E.actions.find(op=>op.id===id)));
  return '<span>'+message+' Trajet possible : '+route.join(" → ")+'</span>';
 }
 const total=5, ops=()=>puzzle.ops.map(id=>E.actions.find(o=>o.id===id));
 function open(which="flight",w=null,l=1){mode=which;world=w;level=l;round=0;score=0;puzzle=null;finished=false;showScreen("flight");fresh();}
 function fresh(){round++;heading=0;const difficulty=Math.min(3,level+Math.floor((round-1)/2));puzzle=mode==="flight"?E.make(track,Math.min(3,level+Math.floor(score/2)),Math.random,E.minimum(score),puzzle):mode==="dock"?E.dock(track,difficulty):E.reasoning(difficulty);pos=puzzle.start?.slice();fuel=puzzle.fuel;history=pos?[pos]:[];done=false;chosen=null;feedback="";transition=null;render();}
 const X=x=>160+x*25,Y=y=>145-y*25;
 function diagram(){
  let svg='<svg class="flight-grid" viewBox="-5 -14 330 310" role="group" aria-label="Plan complexe"><defs><radialGradient id="flightGlow"><stop stop-color="#75d9ff" stop-opacity=".5"/><stop offset="1" stop-color="#75d9ff" stop-opacity="0"/></radialGradient></defs>';
  // Keep the legends outside the playable square, including the 5i landing cell.
  for(let i=-5;i<=5;i++){
   svg+='<path d="M'+X(i)+' 20V270 M35 '+Y(i)+'H285" class="'+(i===0?"flight-axis":"flight-line")+'"/>';
   if(!i)continue;
   const tick=String(i).replace("-","−");
   svg+='<text x="'+X(i)+'" y="158" class="flight-tick flight-x">'+tick+'</text>';
   svg+='<text x="146" y="'+(Y(i)+5)+'" class="flight-tick flight-y">'+tick+'</text>';
  }
  svg+='<path class="flight-axis" fill="none" d="M160 20V-5 M156 -1L160 -5L164 -1 M285 145H311 M307 141L311 145L307 149"/>';
  svg+='<text x="306" y="136" class="flight-legend">Re</text><text x="185" y="1" class="flight-legend">Im</text>';
  if(mode==="flight"||done){const [x,y]=puzzle.target;svg+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="15" fill="url(#flightGlow)"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="9" class="flight-target"/><path d="M'+(X(x)-12)+' '+Y(y)+'h24 M'+X(x)+' '+(Y(y)-12)+'v24" class="flight-target"/>';}
  if(history.length>1)svg+='<polyline class="flight-trail" points="'+history.map(([x,y])=>X(x)+","+Y(y)).join(" ")+'"/>';
  // The given affix stays fixed when the student tries different destinations.
  if(mode==="dock"&&chosen){
   if(!E.eq(pos,chosen)){
    svg+='<line class="flight-trail" x1="'+X(pos[0])+'" y1="'+Y(pos[1])+'" x2="'+X(chosen[0])+'" y2="'+Y(chosen[1])+'"/>';
    svg+='<circle class="flight-start" cx="'+X(pos[0])+'" cy="'+Y(pos[1])+'" r="4"/>';
   }
   if(!done||!E.eq(chosen,puzzle.target))svg+='<circle cx="'+X(chosen[0])+'" cy="'+Y(chosen[1])+'" r="13" class="flight-chosen"/>';
  }
  if(pos){
   const [x,y]=mode==="dock"&&chosen?chosen:pos;
   const dest=X(x)+" "+Y(y);
   const anim=transition&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
   const turn=anim?Math.abs(heading-transition.heading):0;
   const delay=turn>0.1?Math.round(65+turn*.75):0;
   const slide=anim?Math.round(145+Math.min(mode==="dock"?330:150,Math.hypot(X(x)-transition.x,Y(y)-transition.y))):0;
   // Separate translation and rotation to keep the pivot on the ship, not the origin.
   svg+='<g class="flight-ship" transform="translate('+dest+')">';
   if(anim){
    const from=transition.x+" "+transition.y;
    const values=delay?from+";"+from+";"+dest:from+";"+dest;
    const times=delay?"0;"+delay/(delay+slide)+";1":"0;1";
    svg+='<animateTransform attributeName="transform" type="translate" values="'+values+'" keyTimes="'+times+'" dur="'+(slide+delay)+'ms" fill="freeze"/>';
   }
   svg+='<g class="flight-heading" transform="rotate('+heading+')">';
   if(delay)svg+='<animateTransform attributeName="transform" type="rotate" from="'+transition.heading+'" to="'+heading+'" dur="'+delay+'ms" fill="freeze"/>';
   svg+='<image href="assets/ship.svg" x="-14" y="-14" width="28" height="28"/></g></g>';
  }
  if(mode==="dock"&&!done){for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++)svg+='<circle data-cell="'+x+','+y+'" cx="'+X(x)+'" cy="'+Y(y)+'" r="11.5" class="flight-hit" tabindex="-1"/>';}
  transition=null;return svg+"</svg>";
 }
 function result(ok,txt){done=true;feedback=txt;if(ok)score++;AstraSound.play(ok?"good":"bad");render();}
 function aimAt(next){
  // On a fast second input, continue from the visible pose.
  const pose=cls=>root.querySelector(cls)?.transform?.animVal?.getItem(0)?.matrix;
  const movePose=pose(".flight-ship"),rotation=pose(".flight-heading");
  transition={x:movePose?.e??X(pos[0]),y:movePose?.f??Y(pos[1]),heading:rotation?Math.atan2(rotation.b,rotation.a)*180/Math.PI:heading};
  if(Math.hypot(transition.x-X(next[0]),transition.y-Y(next[1]))<.01){transition=null;return;}
  heading=E.course([transition.x,-transition.y],[X(next[0]),-Y(next[1])],transition.heading);
 }
 function previewDock(next){
  if(done||chosen&&E.eq(chosen,next))return;
  aimAt(next);
  chosen=next;
  $("#dockX").value=String(next[0]);
  $("#dockY").value=String(next[1]);
  root.querySelector(".flight-board").innerHTML=diagram();
 }
 function move(id){if(done||finished||!fuel)return;const op=ops().find(x=>x.id===id);if(!op)return;const next=op.fn(pos);if(!E.inside(next)){feedback="Cette commande sort du plan ou ne donne pas un point du réseau.";render();return;}if(E.eq(next,pos)){feedback="Cette commande ne déplace pas le vaisseau.";render();return;}
  aimAt(next);
  pos=next;history.push(pos);fuel--;if(E.eq(pos,puzzle.target))result(true,"Balise atteinte ! "+(history.length-1===puzzle.optimal?"Trajet optimal en "+puzzle.optimal+" coups.":"Trajet en "+(history.length-1)+" coups pour un minimum de "+puzzle.optimal+"."));else if(!fuel)result(false,"Carburant épuisé.");else{feedback="";AstraSound.play("step");render();}}
 function finish(){if(finished)return;finished=true;const rec=record();rec[mode]=Math.max(rec[mode]||0,score);rec.worlds=rec.worlds||{};let bonus=0;if(world&&score>=4&&!rec.worlds[world]){rec.worlds[world]=true;bonus=60;}store.setItem(k,JSON.stringify(stats));if(bonus)window.AstraCampaign?.awardFlight(bonus);AstraSound.play("complete");render();}
 function render(){
  const title=mode==="flight"?"Pilotage orbital":mode==="dock"?"Amarrage":"Égalité intruse";
  if(finished){root.innerHTML='<div class="flight-shell flight-result"><button class="back-button" id="flightBack">← Menu</button><h1>'+title+'</h1><div class="flight-result-score">'+score+' / '+total+'</div><p>'+(world?(score>=4?"Épreuve spéciale validée.":"Il faut quatre réussites pour valider l’épreuve."):"Record : "+record()[mode]+" / "+total)+'</p><button class="primary-button compact" id="flightAgain">Rejouer</button></div>';$("#flightBack").onclick=()=>{goHome();if(world)window.AstraMenu.panel("campaign");};$("#flightAgain").onclick=()=>open(mode,world,level);return;}
  const op=mode==="dock"?E.actions.find(o=>o.id===puzzle.op):null;
  root.innerHTML='<div class="flight-shell"><div class="flight-top"><button class="back-button" id="flightBack">← Menu</button><strong>'+title+'</strong><span>'+round+'/'+total+' · '+score+' ✓</span></div><div class="flight-layout">'+(mode==="reason"?'<div class="flight-reason"><h2>Quelle égalité est fausse ?</h2>'+puzzle.rows.map((r,i)=>'<button type="button" class="flight-equality '+(done?(r.false?"wrong-equality":chosen===i?"picked-equality":""):"")+'" data-equality="'+i+'" '+(done?"disabled":"")+'><span>'+String(i+1)+'</span>'+equalityLeft(r)+' = '+math(r.right)+'</button>').join("")+'</div>':'<div class="flight-board">'+diagram()+'</div><div class="flight-control"><div class="flight-readout"><span>'+(mode==="dock"?"Départ ":"Position ")+math("z = "+E.fmt(pos))+'</span>'+(mode==="flight"?'<span>Balise '+math(E.fmt(puzzle.target))+'</span><span class="flight-minimum">Minimum au départ · '+puzzle.optimal+' coups</span><span class="flight-fuel">Carburant : '+fuel+' / '+puzzle.fuel+'<span class="fuel-gauge" aria-hidden="true">'+Array.from({length:puzzle.fuel},(_,i)=>'<i class="'+(i<fuel?"charged":"")+'"></i>').join("")+'</span></span>':'<span>Commande : '+command(op)+'</span>')+'</div><p>'+(mode==="flight"?"Atteignez la balise en économisant le carburant.":"Touchez le point d’arrivée, puis validez.")+'</p>'+(mode==="flight"?'<div class="flight-commands">'+ops().map(o=>'<button type="button" data-command="'+o.id+'" '+(done?"disabled":"")+'>'+command(o)+'</button>').join("")+'</div>':'<div class="dock-inputs"><label>Re <select id="dockX" '+(done?"disabled":"")+'>'+Array.from({length:11},(_,i)=>'<option '+((chosen?.[0]??0)===i-5?"selected":"")+'>'+ (i-5)+'</option>').join("")+'</select></label><label>Im <select id="dockY" '+(done?"disabled":"")+'>'+Array.from({length:11},(_,i)=>'<option '+((chosen?.[1]??0)===i-5?"selected":"")+'>'+ (i-5)+'</option>').join("")+'</select></label><button id="dockValidate" class="primary-button compact" '+(done?"disabled":"")+'>Valider</button></div>')+'</div>')+'</div><div class="flight-feedback" role="status">'+feedbackMarkup()+(done?'<button id="flightNext" class="primary-button compact">'+(round===total?"Bilan":"Suivant")+" →</button>":"")+'</div></div>';
  $("#flightBack").onclick=()=>{if(!done&&round>1&&!confirm("Quitter cette épreuve ?"))return;goHome();if(world)window.AstraMenu.panel("campaign");};
  root.querySelectorAll("[data-command]").forEach(b=>b.onclick=()=>move(b.dataset.command));
  root.querySelectorAll("[data-equality]").forEach(b=>b.onclick=()=>{if(done)return;chosen=Number(b.dataset.equality);result(chosen===puzzle.answer,(chosen===puzzle.answer?"Bien vu ! ":"L’égalité "+(puzzle.answer+1)+" est fausse. ")+puzzle.rows[puzzle.answer].why);});
  if(mode==="dock"&&!done){
   root.querySelector(".flight-board").onclick=event=>{
    const cell=event.target.closest("[data-cell]");
    if(cell)previewDock(cell.dataset.cell.split(",").map(Number));
   };
   const coordinates=()=>[Number($("#dockX").value),Number($("#dockY").value)];
   for(const id of ["dockX","dockY"])$("#"+id).onchange=()=>previewDock(coordinates());
   $("#dockValidate").onclick=()=>{
    chosen=chosen||coordinates();
    aimAt(chosen);
    result(E.eq(chosen,puzzle.target),"Point attendu : §"+E.fmt(puzzle.target)+"§.");
   };
  }
  if(done)$("#flightNext").onclick=()=>round===total?finish():fresh();
 }
 return {open,worldDone:id=>!!record().worlds?.[id],record};
})(AstraFlightEngine);

window.AstraFlight=AstraFlight;
