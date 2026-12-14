const AstraVisual = (function visualEngine(){
 const rat=s=>{const [n,d=1]=String(s).split("/").map(Number);return n/d;},root=s=>{const n=rat(s);return Math.sign(n)*Math.sqrt(Math.abs(n));},polar=(r,t)=>[root(r)*Math.cos(Math.PI*rat(t)),root(r)*Math.sin(Math.PI*rat(t))];
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,k)=>a.map(v=>v*k);
 function model(p){
  const d=p.data||{},t=p.type,point=(name,v,color)=>({name,v,color});
  if(p.mode==="build"||p.mode==="pair")return {kind:"mod",title:"L’abscisse et l’ordonnée donnent les deux coefficients",points:[point("z",[d.a,d.b],"a")]};
  if(["real","imag"].includes(t)&&Number.isFinite(d.a)&&Number.isFinite(d.b))return {kind:t,title:t==="real"?"La partie réelle est l’abscisse du point":"La partie imaginaire est l’ordonnée du point",points:[point("z",[d.a,d.b],"a"),point(t==="real"?d.A:d.B,t==="real"?[d.a,0]:[0,d.b],"r")]};
  if(["mul","quot"].includes(t)&&Number.isFinite(d.c)){
   const a=[d.a,d.b],b=[d.c,d.d],r=(d.result||p.answer).map(rat);
   return {kind:"rotate",title:t==="mul"?"Le produit combine rotation et changement d’échelle":"Le quotient combine rotation inverse et changement d’échelle",delta:Math.atan2(b[1],b[0])*(t==="mul"?1:-1),points:[point("z₁",a,"a"),point("z₂",b,"b"),point("w",r,"r")]};
  }
  if(t==="moivre"&&d.r!==undefined&&d.n){const a=polar(d.r,d.t),r=polar(...p.answer);return {kind:"power",title:"La puissance multiplie l’argument par l’exposant",delta:Math.atan2(Math.sin((d.n-1)*Math.PI*rat(d.t)),Math.cos((d.n-1)*Math.PI*rat(d.t))),points:[point("z",a,"a"),point("w",r,"r")]};}
  if(["conj","mod","arg"].includes(t)&&Number.isFinite(d.a)&&Number.isFinite(d.b)){
   const a=[d.a,d.b];return {kind:t,title:t==="conj"?"Symétrie par rapport à l’axe réel":t==="mod"?"Le module est la distance à l’origine":"L’argument est un angle orienté",points:[point(t==="conj"&&p.level===3&&p.prompt?"z̄":"z",a,"a"),...(t==="conj"?[point(p.level===3&&p.prompt?"z":"z̄",[d.a,-d.b],"r")]:[])]};
  }
  if(["add","sub"].includes(t)&&Number.isFinite(d.c)){let a=[d.a,d.b],b=[d.c,d.d],r=t==="add"?add(a,b):sub(a,b);return {kind:t,title:t==="add"?"Parallélogramme de la somme":"Addition de l’opposé",points:[point("z₁",a,"a"),point("z₂",b,"b"),point("w",r,"r")]};}
  if(["toTrig","toAlg","exp"].includes(t)&&d.r!==undefined){return {kind:"arg",title:"Module, argument et projections",points:[point("z",polar(d.r,d.t),"a")]};}
  if(["trigMul","trigDiv"].includes(t)&&d.r2!==undefined){return {kind:"rotate",title:t==="trigMul"?"Addition des arguments et produit des modules":"Soustraction des arguments et quotient des modules",delta:Math.PI*rat(d.t2)*(t==="trigMul"?1:-1),points:[point("z₁",polar(d.r,d.t),"a"),point("z₂",polar(d.r2,d.t2),"b"),point("w",polar(...p.answer),"r")]};}
  if(t==="pow"&&Number.isFinite(d.n)){return {kind:"roots",title:"Les quatre puissances de "+AstraTypography.unit+" se répètent sur le cercle unité",radius:1,points:Array.from({length:4},(_,j)=>point(["1",AstraTypography.unit,"−1","−"+AstraTypography.unit][j],[Math.cos(j*Math.PI/2),Math.sin(j*Math.PI/2)],((d.n%4+4)%4===j)?"r":"a"))};}
  if(t==="unity"&&d.n){return {kind:"roots",title:"Les racines de l’unité forment un polygone régulier",radius:1,points:Array.from({length:d.n},(_,j)=>point("z"+j,[Math.cos(2*Math.PI*j/d.n),Math.sin(2*Math.PI*j/d.n)],j===d.j?"r":"a"))};}
  if(t==="nth"&&d.n){const radius=root(p.answer[0]),initial=rat(p.answer[1]);return {kind:"roots",title:"Les solutions sont réparties régulièrement sur un cercle",radius,points:Array.from({length:d.n},(_,j)=>point("z"+j,polar(p.answer[0],initial+2*j/d.n),"r"))};}
  if(t==="square"||t==="quadratic"){if(p.answer?.length!==4)return null;return {kind:"rootPair",title:"Les solutions représentées dans le plan complexe",points:[point("z₁",p.answer.slice(0,2).map(root),"a"),...(p.answer.slice(0,2).join()===p.answer.slice(2).join()?[]:[point("z₂",p.answer.slice(2).map(root),"r")])]};}
  if(t==="triangle"&&d.A&&d.B&&d.C)return {kind:"triangle",title:"Les deux vecteurs issus de A déterminent la nature du triangle en A",points:[point("A",d.A,"a"),point("B",d.B,"b"),point("C",d.C,"r")]};
  if(t==="affix"&&d.kind==="point")return {kind:"mod",title:"Le point A et ses projections sur les axes",points:[point("A",d.A,"a")]};
  if(t==="linear"&&d.a!==undefined)return {kind:"rootPair",title:"Le point d’affixe solution",points:[point("z",p.answer.map(root),"r")]};
  if(t==="affix"&&d.A&&d.B)return {kind:d.kind==="mid"?"mid":d.kind==="vector"?"vector":"segment",title:d.kind==="mid"?"Le milieu du segment AB":d.kind==="distance"?"La longueur du segment AB":"Le vecteur allant de A à B",points:[point("A",d.A,"a"),point("B",d.B,"b"),...(d.kind==="mid"?[point("M",scale(add(d.A,d.B),.5),"r")]:[])]};
  return null;
 }
 function draw(m,animated=true){
  if(!m||m.points.some(p=>p.v.some(v=>!Number.isFinite(v))))return "";
  const W=320,H=240,range=Math.max(.5,...m.points.flatMap(p=>p.v.map(Math.abs)),m.radius||0)*1.24,unit=96/range,O=[160,120],P=v=>[+(O[0]+unit*v[0]).toFixed(3),+(O[1]-unit*v[1]).toFixed(3)];
  const pt=(a)=>P(a).join(","),line=(a,b,cls="guide")=>{const A=P(a),B=P(b);return '<line x1="'+A[0]+'" y1="'+A[1]+'" x2="'+B[0]+'" y2="'+B[1]+'" class="av-'+cls+' av-draw" pathLength="1"/>';};
  const arrow=(a,b,cls)=>{const A=P(a),B=P(b),dx=B[0]-A[0],dy=B[1]-A[1],length=Math.hypot(dx,dy);if(length<1)return "";const ux=dx/length,uy=dy/length,tip=[B[0]-ux*5,B[1]-uy*5],size=Math.min(9,length*.4),back=[tip[0]-ux*size,tip[1]-uy*size];return line(a,b,cls)+'<path class="av-arrow av-text-'+cls+'" d="M'+tip.join(" ")+' L'+[back[0]-uy*size*.48,back[1]+ux*size*.48].join(" ")+' L'+[back[0]+uy*size*.48,back[1]-ux*size*.48].join(" ")+' Z"/>';};
  const poly=(a,cls)=>'<polyline points="'+a.map(pt).join(" ")+'" class="av-'+cls+' av-draw" pathLength="1"/>';
  const C=(v,r,cls)=>{const [x,y]=P(v);return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="av-'+cls+'"/>';};
  const arc=(start,delta,r)=>{if(Math.abs(delta)<1e-10)return "";const a=[O[0]+r*Math.cos(start),O[1]-r*Math.sin(start)],b=[O[0]+r*Math.cos(start+delta),O[1]-r*Math.sin(start+delta)];return '<path d="M'+a.join(" ")+' A'+r+' '+r+' 0 '+(Math.abs(delta)>Math.PI?1:0)+' '+(delta<0?1:0)+' '+b.join(" ")+'" class="av-arc av-draw" pathLength="1"/>';};
  const gridStep=range>8?Math.ceil(range/4):range>3?1:range>1.5?.5:.25;
  let svg='<svg viewBox="0 0 '+W+' '+H+'" class="av-svg'+(animated?" av-animate":"")+'" role="img" aria-label="'+m.title+'"><rect x="1" y="1" width="318" height="238" rx="12" class="av-bg"/>';
  for(let j=gridStep;j<range;j+=gridStep){for(const k of [-j,j]){const [x,y]=P([k,k]);svg+='<path d="M'+x+' 15 V225 M25 '+y+' H295" class="av-grid"/>';}}
  svg+='<path d="M15 120H305 M160 230V10" class="av-axis"/><text x="293" y="112" class="av-axis-label">Re</text><text x="168" y="17" class="av-axis-label">Im</text><text x="147" y="133" class="av-axis-label">O</text>';
  const a=m.points[0]?.v,b=m.points[1]?.v,r=m.points[2]?.v;
  if(m.kind==="real"||m.kind==="imag"){svg+=poly([[0,0],[a[0],0],a,[0,a[1]]],"guide")+arrow([0,0],a,"a")+line([0,0],b,"r");}
  if(m.kind==="power"){svg+=C([0,0],Math.hypot(...a)*unit,"circle")+C([0,0],Math.hypot(...b)*unit,"circle")+arrow([0,0],a,"a")+arrow([0,0],b,"r")+arc(Math.atan2(a[1],a[0]),m.delta,30);}
  if(m.kind==="conj"){svg+=line(a,b,"guide")+line([0,0],a,"a")+line([0,0],b,"r");}
  if(m.kind==="mod"||m.kind==="arg"){svg+=poly([[0,0],[a[0],0],a,[0,a[1]]],"guide")+line([0,0],a,"a");if(m.kind==="arg")svg+=arc(0,Math.atan2(a[1],a[0]),27);}
  if(m.kind==="add"||m.kind==="sub"){const bb=m.kind==="sub"?scale(b,-1):b;svg+=poly([a,r,bb],"guide")+line([0,0],a,"a")+line([0,0],b,"b")+line([0,0],r,"r");if(m.kind==="sub")svg+=line([0,0],bb,"guide");}
  if(m.kind==="rotate"){svg+=C([0,0],Math.hypot(...a)*unit,"circle")+C([0,0],Math.hypot(...r)*unit,"circle")+line([0,0],a,"a")+line([0,0],b,"b")+line([0,0],r,"r")+arc(Math.atan2(a[1],a[0]),m.delta,30);}
  if(m.kind==="roots"){svg+=C([0,0],m.radius*unit,"circle")+poly([...m.points.map(p=>p.v),a],"guide");for(const p of m.points)svg+=line([0,0],p.v,p.color);}
  if(m.kind==="triangle")svg+=poly([a,b,r,a],"guide")+arrow(a,b,"a")+arrow(a,r,"r");
  if(m.kind==="vector")svg+=arrow(a,b,"a");
  if(m.kind==="mid"||m.kind==="segment")svg+=line(a,b,"guide");
  if(m.kind==="rootPair")for(const p of m.points)svg+=line([0,0],p.v,p.color);
  svg+='<text x="12" y="229" class="av-axis-label">Pas : '+String(gridStep).replace(".",",")+'</text>';
  const placed=[[147,133],[168,17],[293,112]];
  for(const p of m.points){const [x,y]=P(p.v);let dx=x>268?-13:8,dy=y<22?13:-8;while(placed.some(q=>Math.abs(q[0]-x-dx)<22&&Math.abs(q[1]-y-dy)<12))dy+=13;placed.push([x+dx,y+dy]);svg+=C(p.v,4.4,"point-"+p.color)+'<text x="'+(x+dx)+'" y="'+(y+dy)+'" class="av-label av-text-'+p.color+'">'+String(p.name).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/-/g,"−")+'</text>';}
  return svg+"</svg>";
 }
 function attach(container,p){
  const m=model(p);if(!m||!draw(m,false))return;
  const details=document.createElement("details");details.className="av-details";
  const summary=document.createElement("summary");summary.textContent="Voir la correction graphique";details.append(summary);
  const body=document.createElement("div");body.className="av-body";const title=document.createElement("p");title.textContent=m.title;
  const image=document.createElement("div"),replay=document.createElement("button");replay.type="button";replay.className="ws-secondary";replay.textContent="↻ Rejouer l’animation";
  const show=()=>{image.innerHTML=draw(m,!matchMedia("(prefers-reduced-motion: reduce)").matches);};
  details.addEventListener("toggle",()=>{if(details.open)show();});replay.onclick=show;body.append(title,image,replay);details.append(body);container.append(details);
 }
 return {model,draw,attach};
})();
