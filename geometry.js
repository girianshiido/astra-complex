const AstraGeometry = (function geometryEngine(){
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
 const Q=(n,d=1)=>{if(!d)throw Error("zero denominator");if(n===0)return [0,1];if(d<0){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
 const plus=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>Q(-a[0],a[1]),minus=(a,b)=>plus(a,neg(b)),times=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),over=(a,b)=>Q(a[0]*b[1],a[1]*b[0]);
 const real=q=>q[0]/q[1],isZero=z=>z[0][0]===0&&z[1][0]===0;
 const fromTicks=t=>[Q(t[0],2),Q(t[1],2)];
 const norm=z=>plus(times(z[0],z[0]),times(z[1],z[1]));
 function operation(a,b,op){
  const [x,y]=a,[u,v]=b;
  if(op==="add")return [plus(x,u),plus(y,v)];
  if(op==="sub")return [minus(x,u),minus(y,v)];
  if(op==="mul")return [minus(times(x,u),times(y,v)),plus(times(x,v),times(y,u))];
  if(isZero(b))return null;
  const n=norm(b);return [over(plus(times(x,u),times(y,v)),n),over(minus(times(y,u),times(x,v)),n)];
 }
 const number=q=>String(q[0]).replace("-","−")+(q[1]===1?"":"/"+q[1]);
 function radical(q){
  if(!q[0])return "0";
  const n=q[0]*q[1];let k=1;for(let i=2;i*i<=n;i++)if(n%(i*i)===0)k=i;
  const rad=n/(k*k),g=gcd(k,q[1]),a=k/g,b=q[1]/g;
  return (rad===1?String(a):(a===1?"":a)+"√"+rad)+(b===1?"":"/"+b);
 }
 function algebra(z){
  const [a,b]=z;if(!b[0])return number(a);
  const c=Q(Math.abs(b[0]),b[1]),part=(c[0]===c[1]?"":number(c))+"i";
  return a[0]?number(a)+(b[0]<0?" − ":" + ")+part:(b[0]<0?"−":"")+part;
 }
 const arg=z=>isZero(z)?null:Math.atan2(real(z[1]),real(z[0]));
 function exactArg(z){
  if(isZero(z))return null;
  const x=real(z[0]),y=real(z[1]);
  if(!y)return x>0?"0":"π";
  if(!x)return y>0?"π/2":"−π/2";
  if(Math.abs(z[0][0]*z[1][1])===Math.abs(z[1][0]*z[0][1]))return x>0?(y>0?"π/4":"−π/4"):(y>0?"3π/4":"−3π/4");
  return null;
 }
 const vec=z=>z.map(real);
 const normAngle=a=>{let v=((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return Math.abs(v+Math.PI)<1e-10?Math.PI:v};
 const angleDisplay=(z,unit)=>{if(isZero(z))return null;const a=arg(z),e=exactArg(z);if(unit==="deg"){const d=a*180/Math.PI;return {sign:e?"=":"≈",value:(e?String(Math.round(d)):d.toFixed(1)).replace("-", "−").replace(".",",")+"°"};}return e?{sign:"=",value:e}:{sign:"≈",value:a.toFixed(3).replace("-","−").replace(".",",")}};
 return {Q,real,fromTicks,norm,operation,number,radical,algebra,arg,exactArg,angleDisplay,vec,isZero,normAngle};
})();
(function advancedLab(G){
 const $=s=>document.querySelector(s),root=$("#advancedLabScreen"),svg=$("#advancedPlane");
 const math=s=>AstraTypography.expression(s);
 const EDIT_RANGE=5, GRID_RADIUS=250;
 const state={a:[4,2],b:[2,4],op:"mul",selected:"a",unit:"rad",step:2,construction:true,angles:true,circle:false,range:EDIT_RANGE,drag:null};
 const meta={add:{symbol:"+",name:"Somme",rule:"Règle du parallélogramme"},sub:{symbol:"−",name:"Différence",rule:"Translation par le vecteur opposé"},mul:{symbol:"×",name:"Produit",rule:"Rotation et changement d’échelle"},div:{symbol:"÷",name:"Quotient",rule:"Rotation inverse et changement d’échelle"}};
 const clamp=v=>Math.min(2*EDIT_RANGE,Math.max(-2*EDIT_RANGE,v));
 const coord=v=>Math.round(v*1000)/1000;
 const P=(x,y)=>[coord(300+x*GRID_RADIUS/state.range),coord(300-y*GRID_RADIUS/state.range)];
 const fits=(point,range)=>point.every(value=>Math.abs(value)<=range);
 const resultRange=point=>{
  const needed=Math.max(...point.map(Math.abs))*1.12;
  return [8,10,15,20,30,50,80,100].find(range=>range>=needed)||Math.ceil(needed);
 };
 const line=(a,b,cls,extra="")=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${cls}" ${extra}/>`;
 const circle=(p,r,cls,extra="")=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" class="${cls}" ${extra}/>`;
 const label=(p,t,cls,dx=0,dy=0)=>`<text x="${p[0]+dx}" y="${p[1]+dy}" class="${cls}">${t}</text>`;
 const origin=[300,300];
 const preset={
  sum:{a:[4,2],b:[-2,4],op:"add"},
  difference:{a:[4,4],b:[-2,2],op:"sub"},
  quarter:{a:[4,2],b:[0,2],op:"mul"},
  scale:{a:[2,2],b:[4,0],op:"mul"},
  rotation:{a:[4,2],b:[2,2],op:"mul"},
  inverse:{a:[4,2],b:[0,2],op:"div"},
  cancel:{a:[4,2],b:[-4,-2],op:"add"},
  zero:{a:[4,2],b:[0,0],op:"div"}
 };
 function arc(start,delta,r,cls,txt){
  if(Math.abs(delta)<.002)return "";
  const p=t=>[coord(300+r*Math.cos(t)),coord(300-r*Math.sin(t))],a=p(start),b=p(start+delta),mid=p(start+delta/2);
  return `<path d="M ${a.join(" ")} A ${r} ${r} 0 ${Math.abs(delta)>Math.PI?1:0} ${delta>0?0:1} ${b.join(" ")}" class="${cls}"/>`+(txt?label(mid,txt,"geo-arc-label",mid[0]>=300?6:-19,mid[1]>=300?14:-6):"");
 }
 function setValues(){
  for(const key of ["a","b"])for(let i=0;i<2;i++)$("#geo"+key.toUpperCase()+i).value=String(state[key][i]/2);
 }
 function angleInfo(z,name){
  const a=G.angleDisplay(z,state.unit);return a?math("arg("+name+") "+a.sign+" "+a.value):"Argument non défini";
 }
 function valueCard(z,name,kind){
  if(!z)return '<div class="geo-value '+kind+'"><strong>'+name+'</strong><p>Non défini : z₂ = 0.</p></div>';
  return '<div class="geo-value '+kind+'"><strong>'+math(name+" = "+G.algebra(z))+'</strong><div>'+math("|"+name+"| = "+G.radical(G.norm(z)))+'</div><small>'+angleInfo(z,name)+'</small></div>';
 }
 function render(){
  const A=G.fromTicks(state.a),B=G.fromTicks(state.b),R=G.operation(A,B,state.op),a=G.vec(A),b=G.vec(B),r=R?G.vec(R):null,m=meta[state.op];
  const opposite=state.op==="sub"?b.map(x=>-x):b;
  const outside=Boolean(r&&!fits(r,state.range));
  const overview=state.range!==EDIT_RANGE;
  const frame=$("#geoFrame");
  frame.hidden=!overview&&!outside;
  frame.textContent=overview?"Revenir au déplacement":"Voir le résultat";
  $("#geoViewHint").textContent=overview
   ? "Vue d’ensemble. Revenez au repère ±5 pour déplacer les points sur la grille."
   : outside ? "Le résultat w est hors cadre. La flèche indique sa direction." : "Coordonnées de −5 à 5. Le repère reste fixe.";
  svg.classList.toggle("geo-overview",overview);
  const step=state.range<=5?1:state.range<=10?2:state.range<=20?5:10;
  let drawing='<defs>'+["a","b","r"].map(k=>`<marker id="geoArrow${k}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0 L7 3.5 L0 7Z" class="geo-fill-${k}"/></marker>`).join("")+'<clipPath id="geoClip"><rect x="36" y="36" width="528" height="528" rx="8"/></clipPath></defs>';
  drawing+='<rect x="40" y="40" width="520" height="520" rx="12" class="geo-grid-bg"/><g clip-path="url(#geoClip)">';
  for(let t=-Math.floor(state.range/step)*step;t<=state.range;t+=step){const px=P(t,0)[0],py=P(0,t)[1];drawing+=line([px,40],[px,560],"geo-grid")+line([40,py],[560,py],"geo-grid");}
  drawing+=line([40,300],[560,300],"geo-axis")+line([300,560],[300,40],"geo-axis");
  if(state.circle)drawing+=circle(origin,250/state.range,"geo-unit");
  if(state.construction&&r){
   if(state.op==="add"||state.op==="sub"){
    drawing+=line(P(...a),P(...r),"geo-guide")+line(P(...opposite),P(...r),"geo-guide");
    if(state.op==="sub"){drawing+=line(origin,P(...opposite),"geo-guide")+circle(P(...opposite),5,"geo-opposite")+label(P(...opposite),"−z₂","geo-label geo-label-b",8,-8);}
   }else if(!G.isZero(A)&&!G.isZero(B)){
    const ra=Math.sqrt(G.real(G.norm(A)))*250/state.range,rr=Math.sqrt(G.real(G.norm(R)))*250/state.range;
    drawing+=circle(origin,ra,"geo-scale-a")+circle(origin,rr,"geo-scale-r");
    const delta=G.arg(B)*(state.op==="mul"?1:-1);
    drawing+=arc(G.arg(A),delta,Math.min(115,Math.max(28,Math.min(ra,rr)*.72)),"geo-rotation");
   }
  }
  if(state.angles){
   if(!G.isZero(A))drawing+=arc(0,G.arg(A),37,"geo-angle-a","θ₁");
   if(!G.isZero(B))drawing+=arc(0,G.arg(B),58,"geo-angle-b","θ₂");
   if(R&&!G.isZero(R))drawing+=arc(0,G.arg(R),79,"geo-angle-r","θ");
  }
  const pts=[{key:"a",p:P(...a),name:"z₁"},{key:"b",p:P(...b),name:"z₂"}];if(r){
   const ratio=outside?state.range/Math.max(...r.map(Math.abs)):1;
   pts.push({key:"r",p:P(...r.map(value=>value*ratio)),name:"w"});
  }
  for(const p of [...pts].reverse()){if(Math.hypot(p.p[0]-300,p.p[1]-300)>1)drawing+=line(origin,p.p,"geo-vector geo-vector-"+p.key,`marker-end="url(#geoArrow${p.key})"`);}
  for(const p of [...pts].reverse()){
   if(p.key!=="r"||!outside)drawing+=circle(p.p,p.key===state.selected?11:7,"geo-point geo-point-"+p.key);
  }
  // Separate labels of nearby points instead of hiding one of them.
  const placed=[];
  for(const p of pts){let dx=p.p[0]>510?-29:11,dy=p.p[1]<62?23:-12;while(placed.some(q=>Math.abs(q[0]-(p.p[0]+dx))<29&&Math.abs(q[1]-(p.p[1]+dy))<22))dy+=23;placed.push([p.p[0]+dx,p.p[1]+dy]);drawing+=label(p.p,p.name,"geo-label geo-label-"+p.key,dx,dy);}
  drawing+='</g>';
  for(let t=-Math.floor(state.range/step)*step;t<=state.range;t+=step){if(!t)continue;const px=P(t,0)[0],py=P(0,t)[1];drawing+=label([px,300],String(t).replace("-","−"),"geo-tick geo-tick-x",0,16)+label([300,py],String(t).replace("-","−"),"geo-tick geo-tick-y",-7,4);}
  drawing+=label([300,300],"O","geo-tick",-13,16)+label([550,300],"Re","geo-axis-label",10,-9)+label([300,48],"Im","geo-axis-label",10,-9);
  svg.innerHTML=drawing;
  $("#geoScale").textContent="Repère : ±"+state.range+" · graduation "+step;
  $("#geoValues").innerHTML=valueCard(A,"z₁","geo-a")+valueCard(B,"z₂","geo-b")+valueCard(R,"w","geo-r");
  $("#geoFormula").innerHTML=math("w = "+(state.op==="div"?"(z₁)/(z₂)":"z₁ "+m.symbol+" z₂"))+(R?" = "+math(G.algebra(R)):" : non défini");
  let rule="";
  if(state.op==="add")rule="Les côtés issus de l’origine représentent les deux complexes. Le sommet opposé du parallélogramme donne leur somme.";
  if(state.op==="sub")rule="On additionne z₁ et l’opposé de z₂. Le vecteur de z₂ vers z₁ possède la même affixe que la différence.";
  if(state.op==="mul")rule="Les modules se multiplient. Pour deux facteurs non nuls, les arguments s’additionnent modulo "+math("2π")+". "+math("|w| = |z₁| × |z₂|")+".";
  if(state.op==="div")rule="Les modules se divisent. Pour deux complexes non nuls, les arguments se soustraient modulo "+math("2π")+". "+math("|w| = (|z₁|)/(|z₂|)")+".";
  if((state.op==="mul"||state.op==="div")&&R&&!G.isZero(A)&&!G.isZero(B)){
   const d=state.op==="mul"?G.arg(B):-G.arg(B),normalized=G.normAngle(G.arg(A)+d);
   const rotation=G.angleDisplay(state.op==="mul"?B:[B[0],G.Q(-B[1][0],B[1][1])],state.unit);
   const [num,den]=G.norm(B);
   rule+="<br>Rotation autour de "+math("O")+" d’angle "+math("θ "+rotation.sign+" "+rotation.value)+". Facteur d’échelle "+math(G.radical(state.op==="mul"?[num,den]:[den,num]))+".";
   if(Math.abs(G.arg(A)+d-normalized)>1e-9)rule+=" L’argument principal est réduit modulo "+math(state.unit==="deg"?"360°":"2π")+".";
  }else if(state.op==="div"&&!R)rule="Le quotient par zéro n’est pas défini. Déplacez z₂ hors de l’origine.";
  else if((state.op==="mul"||state.op==="div")&&R&&G.isZero(R))rule+=" Le résultat est nul : son argument n’est pas défini.";
  $("#geoRuleTitle").textContent=m.rule;$("#geoRule").innerHTML=rule;
  root.querySelectorAll("[data-geo-op]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.geoOp===state.op)));
  root.querySelectorAll("[data-geo-point]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.geoPoint===state.selected)));
  const spoken=z=>G.algebra(z).replaceAll("i",AstraTypography.unit);
  svg.setAttribute("aria-label","Plan complexe. z₁ = "+spoken(A)+", z₂ = "+spoken(B)+(R?", résultat = "+spoken(R):", quotient non défini")+(overview?". Vue d’ensemble.":". Utilisez les flèches pour déplacer le point sélectionné."));
 }
 function reset(){Object.assign(state,{a:[4,2],b:[2,4],op:AstraPlayers.track()==="first"?"add":"mul",selected:"a",range:EDIT_RANGE,drag:null});setValues();render();}
 function open(){if(AstraPlayers.track()==="first"){state.op="add";root.querySelectorAll('[data-geo-op="mul"],[data-geo-op="div"]').forEach(b=>b.hidden=true);$("#geoPreset").querySelectorAll('option[value="quarter"],option[value="scale"],option[value="rotation"],option[value="inverse"],option[value="zero"]').forEach(o=>o.disabled=true);}showScreen("advancedLab");setValues();render();}
 screens.advancedLab=root;
 $("#openAdvancedLab").onclick=open;
 $("#advancedBack").onclick=()=>openLab();
 $("#advancedReset").onclick=reset;
 root.querySelectorAll("[data-geo-op]").forEach(b=>b.onclick=()=>{state.op=b.dataset.geoOp;state.range=EDIT_RANGE;render();});
 root.querySelectorAll("[data-geo-point]").forEach(b=>b.onclick=()=>{state.selected=b.dataset.geoPoint;render();});
 $("#geoUnit").onchange=e=>{state.unit=e.target.value;render()};
 $("#geoStep").onchange=e=>{state.step=Number(e.target.value);render()};
 for(const [id,key] of [["geoConstruct","construction"],["geoAngles","angles"],["geoCircle","circle"]])$("#"+id).onchange=e=>{state[key]=e.target.checked;render()};
 $("#geoPreset").onchange=e=>{const p=preset[e.target.value];if(!p)return;Object.assign(state,{a:[...p.a],b:[...p.b],op:p.op,range:EDIT_RANGE,drag:null});setValues();render();e.target.value="";};
 for(const key of ["a","b"])for(let i=0;i<2;i++){const input=$("#geo"+key.toUpperCase()+i);input.onchange=()=>{const v=Number(input.value.replace(",","."));if(Number.isFinite(v)&&input.value.trim()!==""){state[key][i]=clamp(Math.round(v*2));state.selected=key;state.range=EDIT_RANGE;}setValues();render()};}
 $("#geoFrame").onclick=()=>{
  if(state.range!==EDIT_RANGE)state.range=EDIT_RANGE;
  else {
   const result=G.operation(G.fromTicks(state.a),G.fromTicks(state.b),state.op);
   if(result&&!fits(G.vec(result),EDIT_RANGE))state.range=resultRange(G.vec(result));
  }
  render();
  if($("#geoFrame").hidden)svg.focus({preventScroll:true});
 };
 function pointerPosition(event){
  const matrix=svg.getScreenCTM();
  if(!matrix)return null;
  const point=svg.createSVGPoint();
  point.x=event.clientX;
  point.y=event.clientY;
  const local=point.matrixTransform(matrix.inverse());
  return [local.x,local.y];
 }
 function move(point){
  const {key,offset}=state.drag;
  const x=(point[0]-offset[0]-300)*EDIT_RANGE/GRID_RADIUS;
  const y=(300-point[1]+offset[1])*EDIT_RANGE/GRID_RADIUS;
  state[key]=[x,y].map(value=>clamp(Math.round(2*value/state.step)*state.step));
  setValues();
  render();
 }
 svg.addEventListener("pointerdown",event=>{
  if(state.range!==EDIT_RANGE||state.drag||event.button!==0)return;
  const point=pointerPosition(event);
  if(!point||point.some(value=>value<40||value>560))return;
  const positions=["a","b"].map(key=>({key,point:P(...state[key].map(value=>value/2))}));
  const candidates=positions.map(item=>({...item,distance:Math.hypot(point[0]-item.point[0],point[1]-item.point[1])}))
   .filter(item=>item.distance<=23)
   .sort((a,b)=>a.distance-b.distance||Number(b.key===state.selected)-Number(a.key===state.selected));
  const hit=candidates[0];
  if(hit)state.selected=hit.key;
  state.drag={id:event.pointerId,key:state.selected,offset:hit?point.map((value,i)=>value-hit.point[i]):[0,0]};
  svg.setPointerCapture(event.pointerId);
  svg.focus({preventScroll:true});
  if(hit)render();
  else move(point);
 });
 svg.addEventListener("pointermove",event=>{
  if(state.drag?.id!==event.pointerId)return;
  const point=pointerPosition(event);
  if(point)move(point);
 });
 function end(event){if(state.drag?.id===event.pointerId)state.drag=null;}
 svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);svg.addEventListener("lostpointercapture",end);
 svg.addEventListener("keydown",e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!delta||state.range!==EDIT_RANGE)return;e.preventDefault();state[state.selected]=state[state.selected].map((x,i)=>clamp(x+delta[i]*state.step));setValues();render();});
})(AstraGeometry);
