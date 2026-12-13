const AstraAdvanced = (function advancedEngine(){
 const rnd=(a,b)=>a+Math.floor(AstraProgress.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
 const f=(n,d=1)=>{if(!d)throw Error("zero denominator");if(d<0){n=-n;d=-d}const g=gcd(n,d);return d/g===1?String(n/g):n/g+"/"+d/g};
 const pair=s=>String(s).split("/").map(Number),value=s=>{let [n,d=1]=pair(s);return n/d};
 const mul=(a,b)=>{let [n,d=1]=pair(a),[m,e=1]=pair(b);return f(n*m,d*e)};
 const neg=s=>s==="0"?"0":s.startsWith("-")?s.slice(1):"-"+s;
 const sq=s=>{let [n,d=1]=pair(s);return f(Math.sign(n)*n*n,d*d)};
 const radical=s=>{let [n,d=1]=pair(s);if(!n)return "0";let sign=n<0?"−":"",v=Math.abs(n)*d,k=1;for(let i=2;i*i<=v;i++)if(v%(i*i)===0)k=i;let r=v/(k*k),g=gcd(k,d);k/=g;d/=g;return sign+(r===1?String(k):(k===1?"":k)+"√"+r)+(d===1?"":"/"+d)};
 const normalized=s=>{let [n,d=1]=pair(s);return f(((n+d-1)%(2*d)+2*d)%(2*d)-d+1,d)};
 const angle=s=>{let [n,d=1]=pair(s);if(!n)return "0";return (n<0?"−":"")+(Math.abs(n)===1?"":Math.abs(n))+"π"+(d===1?"":"/"+d)};
 const trig=(r,t)=>(r==="1"?"":radical(r))+"(cos("+angle(t)+") + i sin("+angle(t)+"))";
 const exp=(r,t)=>(r==="1"?"":radical(r))+"e^(i("+angle(t)+"))";
 const fmt=s=>"§"+s+"§";
 const z=v=>{let [a,b]=v;if(b==="0")return radical(a);let im=(b==="1"||b==="-1"?"":radical(b.startsWith("-")?b.slice(1):b))+"i";return a==="0"?(b.startsWith("-")?"−":"")+im:radical(a)+(b.startsWith("-")?" − ":" + ")+im};
 const rv=s=>Math.sign(value(s))*Math.sqrt(Math.abs(value(s)));
 const cosSq=k=>({0:"1",2:"3/4",3:"1/2",4:"1/4",6:"0",8:"-1/4",9:"-1/2",10:"-3/4",12:"-1"})[Math.abs(((k+11)%24+24)%24-11)];
 const coords=(r,k)=>[mul(r,cosSq(k)),mul(r,cosSq(6-k))];
 const order=(a,b)=>rv(a[0])-rv(b[0])||rv(a[1])-rv(b[1]);
 const canonical=v=>[v.slice(0,2),v.slice(2,4)].sort(order).flat();
 const labels={linear:"Équations du premier degré",square:"Équations z² = a réel",exp:"Forme exponentielle",moivre:"Puissances et Moivre",unity:"Racines de l’unité",nth:"Équations zⁿ = a",quadratic:"Équations du second degré",affix:"Affixes et distances",triangle:"Configurations géométriques"};
 const descriptions={linear:"Isoler l’inconnue complexe",square:"Racines carrées des réels",exp:"Conversions exactes",moivre:"Puissances entières et arguments",unity:"Racines et angles du polygone régulier",nth:"Ensemble complet des solutions",quadratic:"Discriminant et racines complexes",affix:"Vecteurs, milieux et longueurs",triangle:"Triangles, orthogonalité et égalité de longueurs"};
 const types=Object.keys(labels),classNames=["Ni rectangle en A ni isocèle en A","Isocèle en A mais non rectangle en A","Rectangle en A mais non isocèle en A","Rectangle et isocèle en A"];
 const rootFields=["Module exact","Coefficient de π"],complexFields=["Partie réelle","Partie imaginaire"];
 const power=(r,t,n)=>{let [a,d=1]=pair(r);return [n<0?f(d**(-n),a**(-n)):f(a**n,d**n),normalized(mul(t,String(n)))]};
 const angles=l=>l===1?[0,3,-3,6,-6,9,-9,12]:[0,2,-2,3,-3,4,-4,6,-6,8,-8,9,-9,10,-10,12];
 const radii=l=>l===1?["1","4","9"]:l===2?["1","2","3","4","8","9"]:["1","2","3","4","8","9","1/4","1/2","3/4"];
 const poly=(a,b,c)=>(a===1?"":a)+"z²"+(b?(b<0?" − ":" + ")+(Math.abs(b)===1?"":Math.abs(b))+"z":"")+(c?(c<0?" − ":" + ")+Math.abs(c):"");
 function family(r,t,n){let first=angle(t),step=angle(f(2,n));return "{"+(r==="1"?"":radical(r))+"e^(i("+(t==="0"?"":first+" + ")+step+"k)) ; k = 0, …, "+(n-1)+"}"}
 function setText(v){let a=z(v.slice(0,2)),b=z(v.slice(2));return "{"+a+(a===b?"":" ; "+b)+"}"}
 const integerComplex=(a,b)=>z([sq(String(a)),sq(String(b))]);
 const factor=n=>n<0?"(−"+Math.abs(n)+")":String(n);
 // A real multiplier is a single term. Group sums, including those with a negative real part.
 function linearText({a,b,c,d},answer){
  const coefficient=integerComplex(a,b),rhs=integerComplex(c,d);
  const lhs=b?"("+coefficient+")z":a===1?"z":a===-1?"−z":coefficient+"z";
  const question=fmt(lhs+" = "+rhs);
  const solution=fmt("z = "+z(answer))+".";
  if(!b&&a===1)return {question,steps:["L’inconnue est déjà isolée. On lit directement "+solution]};
  if(!b&&a===-1)return {question,steps:["On prend l’opposé des deux membres. On obtient "+solution]};
  const steps=["On divise les deux membres par "+fmt(coefficient)+" pour isoler "+fmt("z")+".",
   fmt("z = ("+rhs+") / ("+coefficient+")")+"."];
  if(b)steps.push("On multiplie le numérateur et le dénominateur par "+fmt(integerComplex(a,-b))+", le conjugué du coefficient de "+fmt("z")+".");
  steps.push("Donc "+solution);
  return {question,steps};
 }
 const discriminantStep=({a,b,c,delta})=>"Le discriminant vaut "+fmt("Δ = "+factor(b)+"² − 4 × "+(a===1?"":a+" × ")+factor(c)+" = "+delta)+".";
 // Saved challenges and reviews carry their original text. Preserve their keys and answers.
 function refreshEquation(p){
  if(!p.data)return;
  if(p.type==="linear")Object.assign(p,linearText(p.data,p.answer));
  if(p.type==="quadratic")p.steps[0]=discriminantStep(p.data);
 }
 function make(type,l){
  const k=pick(angles(l)),r=pick(radii(l)),t=f(k,12),v=coords(r,k);
  let p={type,level:l,kind:"advanced",question:"",prompt:"",steps:[],answer:null,mode:"polar",fields:rootFields},wrong=[],data={};
  if(type==="exp"){
   if(l===1||rnd(0,1)){
    p.question=fmt("z = "+(l===3&&rnd(0,1)?trig(r,t):z(v)));p.prompt="Écrivez §z§ sous forme exponentielle, avec un argument dans §]−π ; π]§.";p.answer=[r,t];
    p.steps=["On détermine le module : "+fmt("|z| = "+radical(r))+".","Les valeurs de "+fmt("cos(θ) = "+radical(cosSq(k)))+" et "+fmt("sin(θ) = "+radical(cosSq(6-k)))+" donnent "+fmt("θ = "+angle(t))+".","Donc "+fmt("z = "+exp(r,t))+"."];
    wrong=[[r,normalized(neg(t))],[mul(r,"4"),t],[r,normalized(f(k+6,12))],[r,normalized(f(k+12,12))]];data={r,t,v};
   }else{
    p.mode="complex";p.fields=complexFields;p.question=fmt("z = "+exp(r,t));p.prompt="Déterminez la forme algébrique exacte.";p.answer=v;
    p.steps=["Par la formule d’Euler, "+fmt("z = "+trig(r,t))+".","On utilise "+fmt("cos("+angle(t)+") = "+radical(cosSq(k)))+" et "+fmt("sin("+angle(t)+") = "+radical(cosSq(6-k)))+".","Donc "+fmt("z = "+z(v))+"."];
    wrong=[[v[0],neg(v[1])],[neg(v[0]),v[1]],[v[1],v[0]],coords("1",k)];data={r,t,v};
   }
  }else if(type==="moivre"){
   const n=l===1?rnd(2,4):l===2?rnd(3,6):pick([-1,1])*rnd(2,6),out=power(r,t,n);
   p.question=fmt("z = "+trig(r,t))+"\n"+fmt("z^"+n+" = ?");p.prompt="Donnez la puissance sous forme exponentielle, avec un argument dans §]−π ; π]§.";p.answer=out;
   p.steps=["La formule de Moivre donne "+fmt("z^"+n+" = ("+radical(r)+")^"+n+" e^(i("+angle(mul(t,String(n)))+"))")+".","Le module est "+fmt(radical(out[0]))+".","On réduit l’argument modulo §2π§ : "+fmt(angle(out[1]))+". Donc "+fmt("z^"+n+" = "+exp(...out))+"."];
   wrong=[[r,out[1]],[out[0],t],[out[0],normalized(neg(out[1]))],[out[0],normalized(f(k*n+6,12))]];data={r,t,n};
  }else if(type==="unity"){
   const n=pick(l===1?[3,4,6]:l===2?[5,6,8,10,12]:[7,9,12,15,16,20]),j=rnd(0,n-1),a=normalized(f(2*j,n));
   p.mode="unity";p.fields=["Coefficient de π"];p.question=fmt("z^"+n+" = 1")+"\n"+fmt("k = "+j);p.prompt="Les racines sont numérotées par "+fmt("e^(i(2π/nk))")+", avec "+fmt("k = 0, …, n − 1")+". Donnez celle d’indice §k§ sous forme exponentielle, avec un argument dans §]−π ; π]§.";p.answer=[a];
   p.steps=["Les "+n+" racines ont pour forme "+fmt("e^(i(2π/"+n+"k))")+" avec "+fmt("k = 0, …, "+(n-1))+".","Pour l’indice demandé, l’angle est "+fmt(angle(f(2*j,n)))+".","Après réduction modulo §2π§, on obtient "+fmt(exp("1",a))+"."];
   wrong=[[normalized(f(2*(j+1),n))],[normalized(f(2*(j-1),n))],[normalized(neg(a))],[normalized(f(2*(j+2),n))]];data={n,j};
  }else if(type==="nth"){
   const n=pick(l===1?[2,3]:l===2?[3,4,5]:[4,5,6]),rho=pick(l===1?["1","4","9"]:l===2?["1","2","4","9"]:["1","2","3","1/4","1/2","4"]),[rn,rd=1]=pair(rho),w=f(rn**n,rd**n),initial=mul(t,f(1,n));
   p.mode="family";p.n=n;p.fields=["Module des solutions","Coefficient de π de l’angle initial"];p.question=fmt("z^"+n+" = "+exp(w,t));p.prompt="Déterminez toutes les solutions. L’angle initial doit appartenir à §]−π/"+n+" ; π/"+n+"]§.";p.answer=[rho,initial];
   p.steps=["L’équation des modules est "+fmt("ρ^"+n+" = "+radical(w))+", donc "+fmt("ρ = "+radical(rho))+".","Les arguments vérifient "+fmt(n+"θ = "+angle(t)+" + 2πk")+" ; on divise par "+n+".","Les "+n+" solutions distinctes sont "+fmt(family(rho,initial,n))+"."];
   wrong=[[mul(rho,"4"),initial],[rho,mul(initial,"-1")],[rho,f(1,3*n)],[mul(rho,"9"),initial]];data={n,w,t,rho};
  }else if(type==="linear"){
   const a=pick([-3,-2,-1,1,2,3]),b=l===1?0:l===2?pick([-1,1])*Math.abs(a):pick([-3,-2,-1,1,2,3]),c=rnd(-6,6),d=rnd(-6,6),den=a*a+b*b;
   p.mode="complex";p.fields=complexFields;p.prompt="Résolvez dans §ℂ§.";
   p.answer=[sq(f(a*c+b*d,den)),sq(f(a*d-b*c,den))];
   wrong=[[neg(p.answer[0]),p.answer[1]],[p.answer[0],neg(p.answer[1])],[p.answer[1],p.answer[0]]];data={a,b,c,d};
  }else if(type==="square"){
   const a=pick(l===1?[-25,-16,-9,-4,-1,0,1,4,9,16,25]:l===2?[-7,-5,-3,-2,2,3,5,7]:[-28,-18,-12,-8,8,12,18,28]);
   p.mode="roots";p.fields=["Re(z₁)","Im(z₁)","Re(z₂)","Im(z₂)"];p.question=fmt("z² = "+a);p.prompt="Résolvez dans §ℂ§.";
   p.answer=a<0?canonical(["0",String(a),"0",String(-a)]):canonical([String(-a),"0",String(a),"0"]);
   p.steps=[a<0?"Le second membre est négatif : "+fmt("z² = (i√"+(-a)+")²")+".":a===0?"Un carré est nul si et seulement si sa base est nulle.":"Le second membre est positif : "+fmt("z² = (√"+a+")²")+".","On factorise par différence de deux carrés.","L’ensemble des solutions est "+fmt(setText(p.answer))+"."];
   wrong=[canonical([p.answer[1],p.answer[0],p.answer[3],p.answer[2]]),canonical([...p.answer.slice(0,2),...p.answer.slice(0,2)]),canonical([sq(String(a)),"0",sq(String(-a)),"0"])];data={a};
  }else if(type==="quadratic"){
   let a,b,c,delta,roots;
   if(l===1||rnd(0,2)>0){
    a=l===1?1:rnd(1,l+1);b=2*rnd(-4,4);c=Math.floor(b*b/(4*a))+rnd(1,l===1?5:12);
    delta=b*b-4*a*c;roots=[sq(f(-b,2*a)),f(-delta,4*a*a),sq(f(-b,2*a)),f(delta,4*a*a)];
   }else{
    const u=rnd(1,l),w=rnd(1,l),v=rnd(-5,5),x=rnd(-5,5);a=u*w;b=u*x+w*v;c=v*x;delta=b*b-4*a*c;
    roots=[sq(f(-v,u)),"0",sq(f(-x,w)),"0"];
   }
   p.mode="roots";p.fields=["Re(z₁)","Im(z₁)","Re(z₂)","Im(z₂)"];p.question=fmt(poly(a,b,c)+" = 0");p.prompt="Résolvez dans §ℂ§.";p.answer=canonical(roots);
   const v1=p.answer.slice(0,2),v2=p.answer.slice(2,4);
   p.steps=[discriminantStep({a,b,c,delta}),delta<0?"Comme §Δ§ est négatif, les racines sont conjuguées : "+fmt("z = ("+(-b)+" ± i√"+(-delta)+") / ("+(2*a)+")")+".":delta===0?"Le discriminant est nul : la racine est double.":"Le discriminant est positif : les deux racines sont réelles.", "L’ensemble des solutions est "+fmt(setText(p.answer))+"."];
   wrong=[canonical([neg(v1[0]),v1[1],neg(v2[0]),v2[1]]),canonical([...v1,...v1]),canonical([v1[0],neg(v1[1]),v2[0],v2[1]]),canonical([v1[0],mul(v1[1],"4"),v2[0],mul(v2[1],"4")])];data={a,b,c};
  }else if(type==="affix"){
   const A=[rnd(-4,4),rnd(-4,4)],B=[rnd(-4,4),rnd(-4,4)];
   if(A[0]===B[0]&&A[1]===B[1])B[0]++;
   const dx=B[0]-A[0],dy=B[1]-A[1],kind=l===1?"point":l===2?pick(["vector","mid"]):"distance";
   const xy=v=>"("+v.join(" ; ")+")",pairOf=v=>v.map(x=>sq(String(x)));
   p.question=fmt("A"+xy(A))+(l===1?"":"\n"+fmt("B"+xy(B)));
   data={A,B,kind};
   if(kind==="point"){
    p.mode="complex";p.fields=complexFields;p.prompt="Quelle est l’affixe du point §A§ ?";
    p.answer=pairOf(A);
    p.steps=["On lit l’abscisse §"+A[0]+"§ puis l’ordonnée §"+A[1]+"§.","Ainsi §z_(A) = "+z(p.answer)+"§."];
    wrong=[pairOf([A[1],A[0]]),pairOf([A[0],-A[1]]),pairOf([-A[0],A[1]]),pairOf([-A[1],A[0]])];
   }else if(kind==="distance"){
    p.mode="distance";p.fields=["Distance exacte"];p.prompt="Calculez la distance §AB§.";p.answer=[String(dx*dx+dy*dy)];
    p.question=fmt("z_(A) = "+z(pairOf(A)))+"\n"+fmt("z_(B) = "+z(pairOf(B)));
    p.steps=["On lit §A"+xy(A)+"§ et §B"+xy(B)+"§.","Les coordonnées du vecteur AB sont §"+xy([dx,dy])+"§.","Par le théorème de Pythagore, §AB = √(("+dx+")² + ("+dy+")²) = "+radical(p.answer[0])+"§."];
    wrong=[[String((Math.abs(dx)+Math.abs(dy))**2)],[String(Math.abs(dx*dx-dy*dy))],[String(dx*dx+dy*dy+1)]];
   }else{
    const vector=kind==="vector",coords=vector?[dx,dy]:A.map((v,i)=>f(v+B[i],2));
    p.mode="complex";p.fields=complexFields;p.prompt=vector?"Déterminez l’affixe du vecteur AB.":"Déterminez l’affixe du milieu du segment §[AB]§.";
    p.answer=pairOf(coords);
    p.steps=[vector?"On soustrait les coordonnées de §A§ à celles de §B§.":"On calcule la moyenne de chaque paire de coordonnées.","Les coordonnées obtenues sont §"+xy(coords)+"§. L’affixe cherchée est §"+z(p.answer)+"§."];
    wrong=[[neg(p.answer[0]),neg(p.answer[1])],[p.answer[1],p.answer[0]],pairOf([A[0]+B[0],A[1]+B[1]]),pairOf([dx,dy])];
   }
  }else{
   const kind=rnd(0,3),A=[rnd(-3,3),rnd(-3,3)],uv=pick(l===1?[[1,0],[0,2],[1,1],[2,1]]:l===2?[[1,2],[2,3],[3,1],[-2,1],[2,2]]:[[3,-2],[-4,-3],[2,-5],[-3,5]]),[x,y]=uv;let w;
   if(kind===3)w=[-y,x];
   else if(kind===2)w=[-2*y,2*x];
   else if(kind===1){const choices=[[x,-y],[-x,y],[y,x],[-y,-x]].filter(([u,v])=>x*v-y*u!==0&&x*u+y*v!==0);if(choices.length)w=pick(choices);else{uv[0]=3;uv[1]=4;w=[3,-4];}}
   else w=[2*uv[0]-uv[1],2*uv[1]+uv[0]];
   const B=A.map((a,i)=>a+uv[i]),C=A.map((a,i)=>a+w[i]),u=uv[0],v=uv[1],dot=u*w[0]+v*w[1],n1=u*u+v*v,n2=w[0]**2+w[1]**2,ans=(dot===0?2:0)+(n1===n2?1:0);
   p.mode="classification";p.fields=["Type de triangle (1, 2, 3 ou 4)"];p.prompt="Comment caractériser le triangle §ABC§ en §A§ ?";p.question=fmt("z_(A) = "+z(A.map(x=>sq(String(x)))))+"\n"+fmt("z_(B) = "+z(B.map(x=>sq(String(x)))))+"\n"+fmt("z_(C) = "+z(C.map(x=>sq(String(x)))));
   p.answer=[String(ans)];p.steps=["Les affixes des vecteurs AB et AC sont "+fmt(z([sq(String(u)),sq(String(v))]))+" et "+fmt(z(w.map(x=>sq(String(x)))))+".","Les carrés des longueurs sont "+fmt("AB² = "+n1)+" et "+fmt("AC² = "+n2)+".","Le produit scalaire des deux vecteurs vaut "+fmt("("+u+") × ("+w[0]+") + ("+v+") × ("+w[1]+") = "+dot)+". "+(dot===0?"Les vecteurs sont orthogonaux.":"Les vecteurs ne sont pas orthogonaux."),"Conclusion : "+classNames[ans]+"."];wrong=[["0"],["1"],["2"],["3"]];data={A,B,C,ans};
  }
  p.data=data;
  if(type==="linear")Object.assign(p,linearText(data,p.answer));
  const key=x=>JSON.stringify(x),used=new Set([key(p.answer)]),options=[p.answer];
  const equivFamily=(a,b)=>a[0]===b[0]&&Math.abs((value(a[1])-value(b[1]))*p.n/2-Math.round((value(a[1])-value(b[1]))*p.n/2))<1e-10;
  for(let w of wrong){if(p.mode==="roots")w=canonical(w);if(!used.has(key(w))&&!(p.mode==="family"&&options.some(a=>equivFamily(a,w)))){used.add(key(w));options.push(w)}if(options.length===4)break;}
  let j=1;while(options.length<4){
   let w;
   if(p.mode==="roots")w=canonical([sq(String(j)),p.answer[1],...p.answer.slice(2)]);
   else if(p.mode==="unity")w=[normalized(f(j,2*p.data.n))];
   else if(p.mode==="distance")w=[String(Number(p.answer[0])+j)];
   else if(p.mode==="complex")w=[sq(String(j)),p.answer[1]];
   else w=[mul(p.answer[0],String((j+1)**2)),p.answer[1]];
   j++;if(!used.has(key(w))&&!(p.mode==="family"&&options.some(a=>equivFamily(a,w)))){used.add(key(w));options.push(w)}
  }
  p.options=shuffle(options);
  // Match review records created before 5.2.4, when all coefficients were grouped.
  const keyQuestion=type==="linear"&&!data.b?fmt("("+integerComplex(data.a,0)+")z = "+integerComplex(data.c,data.d)):p.question;
  p.id=type+"|"+p.prompt+"|"+keyQuestion;return p;
 }
 function display(p,v){
  if(p.mode==="classification")return classNames[Number(v[0])];
  return fmt(p.mode==="roots"?setText(v):p.mode==="complex"?z(v):p.mode==="distance"?radical(v[0]):p.mode==="unity"?exp("1",v[0]):p.mode==="family"?family(...v,p.n):exp(...v));
 }
 function parseRoot(input){
  let s=String(input??"").trim().replace(/\s/g,"").replace(/−/g,"-").replace(/sqrt/gi,"√").replace(/(\d)\*(?=√)/g,"$1");
  if(s.length>30)return null;
  let m=s.match(/^([+-]?)(\d+)(?:\/(\d+))?$/),n,d,sign;
  if(m){sign=m[1]==="-"?-1:1;n=Number(m[2])**2;d=Number(m[3]||1)**2;}
  else{m=s.match(/^([+-]?)(\d*)√(?:\((\d+)(?:\/(\d+))?\)|(\d+))(?:\/(\d+))?$/);if(!m)return null;sign=m[1]==="-"?-1:1;n=Number(m[2]||1)**2*Number(m[3]||m[5]);d=Number(m[4]||1)*Number(m[6]||1)**2;}
  if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d||n>1e12||d>1e12)return null;return f(sign*n,d);
 }
 function parseAngle(input){let s=String(input??"").trim().replace(/\s/g,"").replace(/−/g,"-");if(s.length>24||!/^[+-]?\d+(?:\/[+-]?\d+)?$/.test(s))return null;const [n,d=1]=pair(s);return d&&Number.isSafeInteger(n)&&Number.isSafeInteger(d)?f(n,d):null;}
 function parse(p,vs){
  if(p.mode==="classification"){const s=String(vs[0]).trim();return /^[1-4]$/.test(s)?[String(Number(s)-1)]:null;}
  const vals=vs.map((v,i)=>p.mode==="unity"||(p.mode==="polar"||p.mode==="family")&&i===1?parseAngle(v):parseRoot(v));
  if(vals.length!==p.fields.length||vals.some(v=>v===null))return null;
  if((p.mode==="polar"||p.mode==="family")&&value(vals[0])<=0||p.mode==="distance"&&value(vals[0])<0)return null;
  return p.mode==="roots"?canonical(vals):vals;
 }
 function manualValues(p,v){if(p.mode==="classification")return [String(Number(v[0])+1)];return v.map((s,i)=>p.mode==="unity"||(p.mode==="polar"||p.mode==="family")&&i===1?s:radical(s))}
 return {labels,descriptions,types,make,refreshEquation,display,parse,manualValues,radical,value,rv,normalized};
})();
