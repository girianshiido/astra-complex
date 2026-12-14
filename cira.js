// BTS CIRA. Keep the saved questions independent of the chosen imaginary unit.
const AstraCira=(()=>{
 const labels={lineRe:"Partie réelle imposée",lineIm:"Partie imaginaire imposée",circle:"Module imposé",ray:"Argument imposé",strategy:"Choisir la bonne forme"};
 const types=Object.keys(labels);
 const lines=["","Reconnaître la droite","Construire après décalage","Raisonner avec un produit"];
 const levels={lineRe:lines,lineIm:lines,circle:["","Reconnaître le cercle","Placer le centre et régler le rayon","Réduire avant de tracer"],
  ray:["","Reconnaître la direction","Placer l’origine et orienter","Retrouver la direction initiale"],
  strategy:["","Choisir une méthode","Trouver l’étape intermédiaire","Calculer en autonomie"]};
 const guides={
  lineRe:["Si §z = x + iy§, fixer §Re(z)§ revient à fixer l’abscisse. On obtient une droite verticale.","§Re(z − 2) = 1§ donne §x − 2 = 1§, donc §x = 3§. Pour un produit, pensez à §iz = −y + ix§."],
  lineIm:["Si §z = x + iy§, fixer §Im(z)§ revient à fixer l’ordonnée. On obtient une droite horizontale.","§Im(z + i) = 3§ donne §y + 1 = 3§, donc §y = 2§. Pour un produit, pensez à §iz = −y + ix§."],
  circle:["Le module §|z − a|§ est la distance au point d’affixe §a§. À distance fixée strictement positive, on obtient un cercle.","§|2z − 2 + 4i| = 6§ équivaut à §|z − 1 + 2i| = 3§. Le centre a pour affixe §1 − 2i§ et le rayon vaut §3§."],
  ray:["Fixer §arg(z − a)§ modulo §2π§ donne une demi-droite d’origine §a§, origine exclue. Mesurez l’angle depuis l’axe réel positif.","§arg(z − 2) = π/4§ modulo §2π§ donne la direction nord-est depuis §2§. Multiplier par §i§ ajoute §π/2§ à l’argument."],
  strategy:["Pour additionner, réunissez les parties réelles et imaginaires. Pour multiplier ou diviser, utilisez les modules et les arguments. Pour une puissance entière, élevez le module à cette puissance et multipliez l’argument par l’exposant.","§1 + i = √2 e^(i(π/4))§. À la puissance §12§, le module vaut §64§ et l’argument vaut §3π§. Ainsi §(1 + i)^12 = −64§."]
 };
 const pick=a=>a[Math.floor(AstraProgress.random()*a.length)];
 const nz=n=>pick(Array.from({length:2*n},(_,k)=>k<n?k-n:k-n+1));
 const angle=k=>AstraMath.ang(AstraMath.f(k>4?k-8:k,4));
 const sign=(n,s="")=>n===0?"":(n<0?" − ":" + ")+(Math.abs(n)===1&&s?"":Math.abs(n))+s;
 const shift=(x,y)=>sign(-x)+sign(-y,"i");
 const norm=k=>(k%8+8)%8;
 // Each answer describes an entire locus, not just one point belonging to it.
 const line=(axis,k)=>[axis,String(k)];
 const shape=(x,y,k)=>[x,y,k].map(String);
 function display(p,v){
  if(p.type==="strategy")return p.level===3?"§"+AstraMath.z(...v)+"§":v;
  if(v.length===2)return "§"+v[0]+" = "+v[1]+"§";
  const [x,y,k]=v.map(Number),a=AstraMath.z(x,y);
  return p.type==="circle"?"Centre d’affixe §"+a+"§, rayon §"+k+"§":"Origine exclue §"+a+"§, angle §"+angle(k)+"§";
 }
 function locus(type,level){
  let question,answer,wrong,steps;
  if(type==="lineRe"||type==="lineIm"){
   const re=type==="lineRe",op=re?"Re":"Im",turn=level===3&&pick([true,false]);
   const axis=re!==turn?"x":"y",k=nz(4),c=level===1?0:nz(3);
   const factor=level<3?1:turn?(re?-1:1):pick([2,-2]);
   const coeff=turn?"i":factor===1?"":String(factor);
   const rhs=factor*k+c;
   question=op+"("+coeff+"z"+sign(c,re?"":"i")+") = "+rhs;
   answer=line(axis,k);
   const other=axis==="x"?"y":"x";
   wrong=[line(axis,-k),line(other,k),line(other,-k)];
   steps=["Écrivons §z = x + iy§."+(turn?" Alors §iz = −y + ix§.":""),
    "L’égalité devient §"+(factor===1?"":factor===-1?"−":factor)+axis+sign(c)+" = "+rhs+"§.",
    "On obtient §"+axis+" = "+k+"§. La droite est "+(axis==="x"?"verticale.":"horizontale.")];
  }else{
   const circle=type==="circle",x=nz(2),y=level===1?0:nz(2),k=circle?pick([1,2,3]):pick([0,1,2,3,4,5,6,7]);
   const a=AstraMath.z(x,y);
   if(circle){
    const f=level===3?pick([2,3]):1;
    question="|"+(f===1?"":f)+"z"+shift(f*x,f*y)+"| = "+f*k;
    steps=[...(f>1?["En factorisant puis en divisant par §"+f+"§, on obtient §|z"+shift(x,y)+"| = "+k+"§."]:[]),
     "La distance au point d’affixe §"+a+"§ vaut §"+k+"§.","Tracez le cercle de ce centre et de ce rayon."];
   }else{
    const turn=level===3;
    question="arg("+(turn?"iz"+shift(-y,x):"z"+shift(x,y))+") = "+angle(norm(k+(turn?2:0)));
    steps=[...(turn?["On factorise par §i§ pour obtenir §i(z"+shift(x,y)+")§. On retranche §π/2§ à l’angle donné."]:[]),
     "Le vecteur d’affixe §z"+shift(x,y)+"§ a pour angle §"+angle(k)+"§ modulo §2π§.",
     "La demi-droite part du point d’affixe §"+a+"§. Ce point est exclu car zéro n’a pas d’argument."];
   }
   answer=shape(x,y,k);
   const alt=circle?k%3+1:norm(k+4);
   wrong=[shape(-x,y,k),shape(x,y,alt),shape(-x,y,alt)];
  }
  const action=level===1?"Quel tracé correspond à cette condition ?":"Construisez le lieu des points d’affixe §z§.";
  return {type,level,question:"§"+question+"§",prompt:action+(type==="ray"?" Les angles sont pris modulo §2π§.":""),answer,options:AstraMath.shuffle([answer,...wrong]),steps,fields:[],mode:"locus",id:type+"|"+question};
 }
 function strategy(level,slot){
  const n=pick([3,4,5,6,7,8,9,10,11,12]),a=nz(4),b=nz(4),r=pick([2,3,4,5]),s=pick([2,3,4]);
  const family=(slot??Math.floor(AstraProgress.random()*4))%4;
  const z=AstraMath.z,exp=(m,t)=>m+"e^(i("+t+"))",mark=v=>"§"+v+"§";
  const methods=["Additionner les coordonnées","Multiplier les modules et additionner les arguments","Diviser les modules et soustraire les arguments","Élever le module à la puissance et multiplier l’argument"];
  let q,mid,result,alts,why;
  if(family===0){
   const c=nz(3),d=nz(3);
   q="("+z(a,b)+") + ("+z(c,d)+")";
   const parts=(x,y)=>"("+a+sign(x)+") + ("+b+sign(y)+")i";
   mid=parts(c,d);alts=[parts(-c,d),parts(c,-d),parts(-c,-d)];
   result=[a+c,b+d];why="Dans la forme algébrique, on additionne séparément les deux coordonnées.";
  }else if(family===3){
   const e=pick([1,-1]);
   q="("+z(1,e)+")^"+n;
   const polar=(power,k)=>"(√2)^"+power+"e^(i("+AstraMath.ang(AstraMath.f(k*e,4))+"))";
   mid=polar(n,n);alts=[polar(n,0),polar(n-1,n),polar(n-1,n+1)];
   if(n===8)alts[0]=polar(n,1);
   result=[1,0];for(let i=0;i<n;i++){const [x,y]=result;result=[x-e*y,y+e*x];}
   why="Le module est §√2§ et un argument est §"+angle(norm(e))+"§. On élève le module à la puissance §"+n+"§ et on multiplie cet angle par §"+n+"§.";
  }else{
   const div=family===2,u=pick([1,-1]),v=pick([1,-1]),m=div?r*s:r;
   const theta=k=>AstraMath.ang(AstraMath.f(k,4));
   const left=exp(m,theta(u)),right=exp(s,theta(v));
   q=div?"("+left+") / ("+right+")":left+" × "+right;
   const k=div?u-v:u+v,mag=div?r:r*s,other=div?m*s:r;
   const form=(x,h)=>exp(x,theta(h));
   mid=form(mag,k);alts=[form(mag,k+2),form(other,k),form(other,k+2)];
   result=k===0?[mag,0]:[0,mag*k/2];
   why=div?"Divisez les modules et soustrayez l’argument du dénominateur de celui du numérateur.":"Multipliez les modules et additionnez les arguments.";
  }
  const answer=level===1?methods[family]:level===2?mark(mid):result.map(String);
  const options=level===1?methods:level===2?[answer,...alts.map(mark)]:[answer,...[[1,0],[0,1],[-1,-1]].map(([x,y])=>[String(result[0]+x),String(result[1]+y)])];
  return {type:"strategy",level,mode:level===3?"calculate":"classification",question:mark(q),answer,options:AstraMath.shuffle(options),
   prompt:["","Quelle règle s’applique directement à cette écriture ?","Quelle étape conserve la valeur du nombre ?","Calculez le résultat sous forme algébrique."][level],
   steps:[why,"On obtient "+mark(mid)+".","Le résultat est "+mark(z(...result))+"."],fields:[],id:"strategy|"+level+"|"+q};
 }
 const make=(t,l,slot)=>t==="strategy"?strategy(l,slot):locus(t,l);
 return {types,labels,guides,levels,make,display,parse:(p,v)=>AstraMath.parse(p,v)};
})();

const AstraLocus=(()=>{
 const dirs=["Est","Nord-est","Nord","Nord-ouest","Ouest","Sud-ouest","Sud","Sud-est"];
 const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>i+lo);
 const px=x=>110+18*x,py=y=>110-18*y;
 const grid=seq(-5,5).map(k=>'<path d="M'+px(k)+' 11V209 M11 '+py(k)+'H209" class="'+(k?'grid':'axis')+'"/>'+
  (k&&k%2===0?'<text x="'+px(k)+'" y="122">'+k+'</text><text x="100" y="'+(py(k)+3)+'">'+k+'</text>':"")).join("");
 function graph(type,v){
  const [a,b,k]=v.map(Number),x=px(a),y=py(b);
  let desc,drawing;
  if(v.length===2){
   const vertical=v[0]==="x";
   desc=(vertical?"Verticale d’abscisse ":"Horizontale d’ordonnée ")+b;
   drawing='<path d="'+(vertical?'M'+px(b)+' 11V209':'M11 '+py(b)+'H209')+'"/>';
  }else if(type==="circle"){
   desc="Cercle centré en ("+a+", "+b+") de rayon "+k;
   drawing='<circle cx="'+x+'" cy="'+y+'" r="'+18*k+'"/><path d="M'+(x-3)+' '+y+'h6 M'+x+' '+(y-3)+'v6"/>';
  }else{
   desc="Demi-droite issue de ("+a+", "+b+"), origine exclue, direction "+dirs[k];
   const u=Math.round(Math.cos(k*Math.PI/4)),w=-Math.round(Math.sin(k*Math.PI/4));
   const d=Math.min(u>0?207-x:u<0?x-13:Infinity,w>0?207-y:w<0?y-13:Infinity)*Math.hypot(u,w);
   drawing='<g transform="translate('+x+' '+y+') rotate('+(-45*k)+')"><path d="M5 0H'+d+'m-6 -4 6 4 -6 4"/><circle r="4" fill="var(--surface-solid)"/></g>';
  }
  return '<svg class="locus-plot" viewBox="0 0 220 220" role="img" aria-label="'+desc+'">'+grid+
   '<text x="208" y="102">Re</text><text x="122" y="13">Im</text><g class="trace">'+drawing+'</g></svg>';
 }
 function mount(box,p,submit,manual){
  box.className="locus";
  if(p.level===1&&!manual){
   box.innerHTML='<div class="locus-choices">'+p.options.map((v,i)=>'<button data-choice="'+i+'"><small>'+(i+1)+'</small>'+graph(p.type,v)+'</button>').join("")+'</div>';
   return;
  }
  const line=p.answer.length===2,circle=p.type==="circle";
  box.closest(".mission-question").querySelector(".mission-instruction").textContent=line?
   "Choisissez la coordonnée fixe, puis sa valeur sur le repère ou dans la liste.":
   "Touchez le repère ou utilisez les listes pour placer "+(circle?"le centre et choisir le rayon.":"l’origine et choisir la direction.");
  const values=line?["x","0"]:["0","0",circle?"1":"0"];
  const coords=seq(-4,4);
  const fields=line?[["Coordonnée",["x","y"],["Abscisse","Ordonnée"]],["Valeur",coords]]:
   [[circle?"Centre · x":"Origine · x",seq(-2,2)],[circle?"Centre · y":"Origine · y",seq(-2,2)],circle?["Rayon",[1,2,3]]:["Direction",seq(0,7),["0","π/4","π/2","3π/4","π","−3π/4","−π/2","−π/4"]]];
  box.innerHTML='<div class="locus-editor"><div class="locus-canvas"></div><div class="locus-fields">'+
   fields.map(([name,options,names],i)=>'<label>'+name+'<select>'+options.map((v,k)=>'<option value="'+v+'">'+(names?names[k]:v)+'</option>').join("")+'</select></label>').join("")+
   '<button class="primary-button compact">Valider le tracé</button></div></div>';
  const canvas=box.querySelector(".locus-canvas"),selects=[...box.querySelectorAll("select")],button=box.querySelector("button");
  const paint=()=>{canvas.innerHTML=graph(p.type,values);selects.forEach((s,i)=>s.value=values[i]);};
  selects.forEach((s,i)=>s.onchange=()=>{values[i]=s.value;paint();});
  canvas.onclick=e=>{
   if(button.disabled)return;
   const rect=canvas.querySelector("svg").getBoundingClientRect();
   const coord=(d,max)=>String(Math.max(-max,Math.min(max,Math.round(d/18))));
   const x=(e.clientX-rect.left)*220/rect.width-110,y=110-(e.clientY-rect.top)*220/rect.height;
   if(line)values[1]=coord(values[0]==="x"?x:y,4);
   else{values[0]=coord(x,2);values[1]=coord(y,2);}
   paint();
  };
  button.onclick=()=>submit(values.slice(),false);paint();
 }
 function correct(box,p){
  const figure=document.createElement("div");figure.className="locus-solution";
  figure.innerHTML=graph(p.type,p.answer);box.append(figure);
 }
 return {mount,correct};
})();
