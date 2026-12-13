const AstraTrig = (function trigEngine(){
 const rnd=(a,b)=>a+Math.floor(AstraProgress.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
 const f=(a,b=1)=>{if(!b)throw Error("zero denominator");if(b<0){a=-a;b=-b}const g=gcd(a,b);a/=g;b/=g;return b===1?String(a):a+"/"+b};
 const pair=s=>{const [n,d=1]=String(s).split("/").map(Number);return [n,d]};
 const mul=(a,b)=>{const [n,d]=pair(a),[m,e]=pair(b);return f(n*m,d*e)};
 const div=(a,b)=>{const [n,d]=pair(a),[m,e]=pair(b);return f(n*e,d*m)};
 const neg=s=>s==="0"?"0":s.startsWith("-")?s.slice(1):"-"+s;
 const pretty=s=>String(s).replace(/-/g,"−");
 // Signed squared magnitudes are rational, allowing exact arithmetic without floating point.
 const root=s=>{let [n,d]=pair(s);if(!n)return "0";const sign=n<0?"−":"";n=Math.abs(n)*d;let k=1;for(let i=2;i*i<=n;i++)if(n%(i*i)===0)k=i;const r=n/(k*k),g=gcd(k,d);k/=g;d/=g;const top=r===1?String(k):(k===1?"":k)+"√"+r;return sign+top+(d===1?"":"/"+d)};
 const normalize=k=>((k+11)%24+24)%24-11,angle=k=>f(normalize(k),12);
 const angleText=s=>{const [n,d]=pair(s);if(!n)return "0";return pretty((n===1?"":n===-1?"-":n)+"π"+(d===1?"":"/"+d))};
 const cosSq=k=>({0:"1",2:"3/4",3:"1/2",4:"1/4",6:"0",8:"-1/4",9:"-1/2",10:"-3/4",12:"-1"})[Math.abs(normalize(k))];
 const coordinates=(r,k)=>[mul(r,cosSq(k)),mul(r,cosSq(6-k))];
 function alg(v){
  const [a,b]=v;if(b==="0")return root(a);
  const abs=b.startsWith("-")?b.slice(1):b;const i=abs==="1"?"i":root(abs)+"i";
  return a==="0"?(b.startsWith("-")?"−":"")+i:root(a)+(b.startsWith("-")?" − ":" + ")+i;
 }
 const polar=(r,a)=>{const t=angleText(a);return (r==="1"?"":root(r))+"(cos("+t+") + i sin("+t+"))"};
 const fmt=s=>"§"+s+"§";
 const labels={toTrig:"Vers la forme trigonométrique",toAlg:"Vers la forme algébrique",trigMul:"Produit trigonométrique",trigDiv:"Quotient trigonométrique"};
 const descriptions={toTrig:"Module et argument",toAlg:"Cosinus et sinus exacts",trigMul:"Multiplier les modules, additionner les angles",trigDiv:"Diviser les modules, soustraire les angles"};
 const types=Object.keys(labels);
 function make(type,l){
  const angles=l===1?[0,3,-3,6,-6,9,-9,12]:[0,2,-2,3,-3,4,-4,6,-6,8,-8,9,-9,10,-10,12];
  const radii=l===1?["1","4","9","16"]:l===2?["1","2","3","4","8","9","12","16","25"]:["1","2","3","4","8","9","12","16","25","1/4","9/4","1/2","3/4"];
  const k=pick(l===3?angles.filter(x=>x!==0):angles),r=pick(l===3?radii.slice(-4):radii),a=angle(k),v=coordinates(r,k);
  let p={type,level:l,kind:"trig",answer:null,steps:[],options:[],question:"",prompt:"",data:{r,t:a,v}},wrong=[];
  if(type==="toTrig"){
   p.question=fmt("z = "+alg(v));p.prompt="Déterminez la forme trigonométrique de §z§, avec un argument dans §]−π ; π]§.";p.answer=[r,a];
   p.steps=["On calcule le module : "+fmt("|z| = √(("+root(v[0])+")² + ("+root(v[1])+")²) = "+root(r))+".","On divise les parties réelle et imaginaire par le module : "+fmt("cos(θ) = "+root(cosSq(k)))+" et "+fmt("sin(θ) = "+root(cosSq(6-k)))+".","Dans l’intervalle demandé, "+fmt("θ = "+angleText(a))+". Ainsi "+fmt("z = "+polar(r,a))+"."];
   wrong=[[r,angle(-k)],[r,angle(12-k)],[mul(r,"4"),a],[r,angle(k+6)]];
  } else if(type==="toAlg"){
   p.question=fmt("z = "+polar(r,a));p.prompt="Déterminez la forme algébrique exacte de §z§.";p.answer=v;
   p.steps=["Valeurs remarquables : "+fmt("cos("+angleText(a)+") = "+root(cosSq(k)))+" et "+fmt("sin("+angleText(a)+") = "+root(cosSq(6-k)))+".","On multiplie chaque coefficient par le module "+fmt(root(r))+" : "+fmt("Re(z) = "+root(v[0]))+" et "+fmt("Im(z) = "+root(v[1]))+".","Donc "+fmt("z = "+alg(v))+"."];
   wrong=[[v[0],neg(v[1])],[neg(v[0]),v[1]],[v[1],v[0]],coordinates("1",k)];
  }else{
   const isMul=type==="trigMul";
   const crossing=angles.filter(j=>normalize(isMul?k+j:k-j)!==(isMul?k+j:k-j));
   const k2=pick(l===3&&crossing.length?crossing:angles),r2=pick(radii),a2=angle(k2);
   const resultR=isMul?mul(r,r2):div(r,r2), raw=isMul?k+k2:k-k2, resultA=angle(raw), rawA=f(raw,12);
   p.question=fmt("z₁ = "+polar(r,a))+"\n"+fmt("z₂ = "+polar(r2,a2));
   p.prompt=isMul?"Déterminez la forme trigonométrique du produit §z₁z₂§, avec un argument dans §]−π ; π]§.":"Déterminez la forme trigonométrique du quotient §(z₁)/(z₂)§, avec un argument dans §]−π ; π]§.";
   p.data={r,t:a,r2,t2:a2};p.answer=[resultR,resultA];
   p.steps=[(isMul?"On multiplie les modules : ":"On divise les modules : ")+fmt("("+root(r)+")"+(isMul?" × ":" ÷ ")+"("+root(r2)+") = "+root(resultR))+".",(isMul?"On additionne les arguments : ":"On soustrait les arguments : ")+fmt(angleText(a)+(isMul?" + ":" − ")+"("+angleText(a2)+") = "+angleText(rawA))+".",(raw!==normalize(raw)?"On réduit l’angle modulo §2π§ : "+fmt(angleText(resultA))+". ":"")+"La forme demandée est "+fmt(polar(resultR,resultA))+"."];
   wrong=[[resultR,angle(isMul?k-k2:k+k2)],[isMul?div(r,r2):mul(r,r2),resultA],[resultR,angle(-raw)],[resultR,angle(raw+6)]];
  }
  const key=x=>JSON.stringify(x),used=new Set([key(p.answer)]),options=[p.answer];
  for(const w of wrong){if(!used.has(key(w))){used.add(key(w));options.push(w)}if(options.length===4)break}
  for(let j=1;options.length<4;j++){const w=type==="toAlg"?[f(j*j),p.answer[1]]:[mul(p.answer[0],f((j+1)**2)),p.answer[1]];if(!used.has(key(w))){used.add(key(w));options.push(w)}}
  p.options=shuffle(options);p.id=type+"|"+p.question;return p;
 }
 function parseRoot(input){
  let s=String(input).trim().replace(/\s/g,"").replace(/−/g,"-").replace(/sqrt/gi,"√").replace(/(\d)\*(?=√)/g,"$1");
  if(s.length>30)return null;
  let m=s.match(/^([+-]?)(\d+)(?:\/(\d+))?$/),n,d,sign;
  if(m){sign=m[1]==="-"?-1:1;n=Number(m[2])**2;d=Number(m[3]||1)**2;}
  else{m=s.match(/^([+-]?)(\d*)√(?:\((\d+)(?:\/(\d+))?\)|(\d+))(?:\/(\d+))?$/);if(!m)return null;sign=m[1]==="-"?-1:1;n=Number(m[2]||1)**2*Number(m[3]||m[5]);d=Number(m[4]||1)*Number(m[6]||1)**2;}
  if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d||n>1e12||d>1e12)return null;
  return f(sign*n,d);
 }
 function parseAngle(input){
  let s=String(input).trim().replace(/\s/g,"").replace(/−/g,"-");
  if(s.length>24||!/^[+-]?\d+(?:\/[+-]?\d+)?$/.test(s))return null;
  const [n,d=1]=s.split("/").map(Number);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d)return null;return f(n,d);
 }
 function parse(p,values){const x=parseRoot(values[0]),y=p.type==="toAlg"?parseRoot(values[1]):parseAngle(values[1]);return x===null||y===null||p.type!=="toAlg"&&(x==="0"||x.startsWith("-"))?null:[x,y]}
 function display(p,v){return fmt(p.type==="toAlg"?alg(v):polar(...v))}
 function formatNotation(input,notation="compact"){
 // Preserve the canonical problem strings, including those saved for revision.
 return String(input).replace(/((?:\d*√\d+|\d+)(?:\/\d+)?)?\(cos\(([^()]*)\) \+ i sin\(\2\)\)/g,(_,rho,theta)=>{
  if(notation==="expanded")return (rho||"")+"(cos("+theta+") + sin("+theta+")i)";
  return "["+(rho||"1")+" ; "+theta+"]";
 });
}
 return {labels,descriptions,types,make,display,parse,root,angleText,coordinates,parseRoot,polar,alg,formatNotation};
})();
