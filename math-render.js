const AstraTypography = (function typography(){
 // Store one canonical algebra. Only the imaginary identifier changes on screen.
 let unit=typeof AstraPlayers!=="undefined"&&AstraPlayers.store.getItem("astra-unit")==="j"?"j":"i";
 function syncUnit(){
  if(typeof document==="undefined")return;
  document.querySelectorAll?.("[data-unit-symbol]").forEach(el=>el.textContent=unit);
  document.querySelectorAll?.('#geoPreset option[value="inverse"]').forEach(el=>el.textContent="Division par "+unit);
 }
 function setUnit(value){
  unit=value==="j"?"j":"i";
  AstraPlayers.store.setItem("astra-unit",unit);
  syncUnit();
 }
 syncUnit();
 const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const tag=(n,s)=>"<"+n+">"+s+"</"+n+">", row=s=>tag("mrow",s), num=s=>tag("mn",esc(s)),op=s=>tag("mo",esc(s)),id=s=>tag("mi",esc(s==="i"?unit:s)),frac=(a,b)=>tag("mfrac",row(a)+row(b));
 // Keep the bar and italic z in one coordinate system, independent of WebKit's MathML accent placement.
 const conjugate='<svg class="astra-conjugate" viewBox="0 0 24 28" role="img" aria-label="Conjugué de z" focusable="false" fill="currentColor">'+
  '<rect x="2.5" y="3" width="19" height="1.7"/>'+
  '<path d="M6 9H21L20.7 10.4 6.7 23.3H13.6Q17 23.3 18.6 19H20L18.3 25H3L3.3 23.6 17.3 10.7H11Q7.8 10.7 6.1 14.5H4.6Z"/></svg>';
 // Operands are formatted algebraic numbers, including reversed forms such as 2i + 1.
 function operation(left,sign,right){
  if(sign==="÷"||sign==="/")return "("+left+") / ("+right+")";
  const group=(term,second)=>/ [−+-] /.test(term)||(second&&/^[−-]/.test(term))?"("+term+")":term;
  return group(left,false)+" "+sign+" "+group(right,true);
 }
 function nodes(input){
  let s=String(input).trim(),out=[],m;
  function balanced(str,start){let depth=0;for(let j=start;j<str.length;j++){if(str[j]==="(")depth++;else if(str[j]===")"&&--depth===0)return j;}return -1;}
  if(s[0]==="("){const end=balanced(s,0),rest=end>=0?s.slice(end+1).trim():"";if(rest.startsWith("/")){const den=rest.slice(1).trim();if(den[0]==="("&&balanced(den,0)===den.length-1)return frac(nodes(s.slice(1,end)),nodes(den.slice(1,-1)));}}
  // A quotient may occur after an equality in a correction.
  const eq=s.indexOf("=");if(eq>=0){const tail=s.slice(eq+1).trim();if(tail[0]==="("){const end=balanced(tail,0),rest=end>=0?tail.slice(end+1).trim():"";if(rest.startsWith("/")){const den=rest.slice(1).trim();if(den[0]==="("&&balanced(den,0)===den.length-1)return nodes(s.slice(0,eq))+op("=")+frac(nodes(tail.slice(1,end)),nodes(den.slice(1,-1)));}}}
  while(s.length){
   if(/^\s/.test(s)){s=s.slice(1);continue;}
   if(s[0]==="|"){const end=s.indexOf("|",1);if(end>0){const body=nodes(s.slice(1,end)),fence='<mo fence="true" stretchy="false" lspace="0" rspace="0">|</mo>';out.push(row(fence+body+fence));s=s.slice(end+1);continue;}}
   // Keep the unary sign attached to the numerator inside trigonometric
   // arguments. In particular, do not give it the spacing of a subtraction.
   if((m=s.match(/^[−-](\d*π)\/(\d+)/))&&out.at(-1)===op("(")){
    out.push(frac('<mo form="prefix" lspace="0" rspace="0">−</mo>'+nodes(m[1]),num(m[2])));
    s=s.slice(m[0].length);continue;
   }
   if((m=s.match(/^(\d*kπ)\s*\/\s*(n|\d+)/))){out.push(frac(nodes(m[1]),nodes(m[2])));s=s.slice(m[0].length);continue;}
   if((m=s.match(/^(\d*√\d+|\d*π|\d+)\s*\/\s*(\d+)/))){out.push(frac(nodes(m[1]),num(m[2])));s=s.slice(m[0].length);continue;}
   if((m=s.match(/^\((\d+\/\d+)\)(?=i)/))){out.push(nodes(m[1]));s=s.slice(m[0].length);continue;}
   if(s[0]==="√"){
    let rad="";
    if(s[1]==="("){let depth=1,j=2;for(;j<s.length&&depth;j++){if(s[j]==="(")depth++;else if(s[j]===")")depth--;}if(!depth){rad=s.slice(2,j-1);s=s.slice(j);}else s=s.slice(1);}
    else if((m=s.slice(1).match(/^\d+/))){rad=m[0];s=s.slice(1+rad.length);}else s=s.slice(1);
    out.push(rad?tag("msqrt",row(nodes(rad))):op("√"));continue;
   }
   // Canonical stored exponentials e^(i(angle)) have a typographical form
   // independent of their internal parentheses, including old saved questions.
   if(s.startsWith("e^(i(")){
    const innerEnd=balanced(s,4),outerEnd=balanced(s,2);
    if(innerEnd>=0&&outerEnd===innerEnd+1){
     const theta=s.slice(5,innerEnd).replace(/−/g,"-");
     const terms=theta.match(/[+-]?\s*[^+-]+/g)||[];
     let exponent="",valid=terms.length>0;
     for(let j=0;j<terms.length;j++){
      const term=terms[j].replace(/\s/g,"");
      const a=term.match(/^([+-]?)(\d*)π(?:\/(\d+|n))?(k)?$/);
      if(!a){if(term==="0"){if(!j)exponent+=num("0")+id("i");continue;}valid=false;break;}
      const [,sign,coefficient,den,k]=a;
      if(sign==="-")exponent+=op("−");else if(j)exponent+=op("+");
      const c=coefficient&&coefficient!=="1"?num(coefficient):"";
      const i=id("i"),pi=id("π"),variable=k?id("k"):"";
      if(den){
       const denominator=den==="n"?id("n"):num(den);
       exponent+=frac(c+i+variable+pi,denominator);
      }else exponent+=c+i+variable+pi;
     }
     if(valid){out.push(tag("msup",id("e")+row(exponent||num("0"))));s=s.slice(outerEnd+1);continue;}
    }
   }
   if(s.startsWith("^(")||s.startsWith("_(")){const end=balanced(s,1);if(end>0){const base=out.pop()||row("");out.push(tag(s[0]==="^"?"msup":"msub",base+row(nodes(s.slice(2,end)))));s=s.slice(end+1);continue;}}
   if((m=s.match(/^\^([−-]?\d+|[a-zA-Z])|^[²³⁴]/))){
    const exp=m[1]||({"²":"2","³":"3","⁴":"4"}[m[0]]);let prev=out.pop()||row("");
    if(prev===op(")")||prev===op("]")){let group=[prev],depth=1;const close=prev,open=prev===op(")")?op("("):op("[");while(out.length&&depth){const t=out.pop();group.unshift(t);if(t===close)depth++;else if(t===open)depth--;}prev=row(group.join(""));}
    // Give short and tall letters the same minimum ascent in a² + b².
    if(exp==="2"&&/^<mi>[a-zA-Z]<\/mi>$/.test(prev))prev=row(prev+'<mspace width="0" height="0.74em"></mspace>');
    out.push(tag("msup",prev+row(nodes(exp))));s=s.slice(m[0].length);continue;
   }
   // mtext is an HTML integration point, so the SVG keeps its own coordinate system.
   if(s==="?"){out.push(tag("mtext","?"));break;}
   if(s.startsWith("z̄")){out.push(tag("mtext",conjugate));s=s.slice(2);continue;}
   if((m=s.match(/^[a-zA-Z]̄/))){out.push('<mover accent="true">'+id(m[0][0])+'<mo stretchy="true" accent="true">&#x0305;</mo>'+"</mover>");s=s.slice(m[0].length);continue;}
   if((m=s.match(/^\d+(?:[.,]\d+)?/))){out.push(num(m[0]));s=s.slice(m[0].length);continue;}
   if((m=s.match(/^(?:arg|Re|Im|cos|sin|tan)(?=\(|$)/))){out.push('<mi mathvariant="normal">'+m[0]+"</mi>");s=s.slice(m[0].length);continue;}
   if((m=s.match(/^[a-zA-Z]([₁₂₃₄])/))){out.push(tag("msub",id(m[0][0])+num({"₁":"1","₂":"2","₃":"3","₄":"4"}[m[1]])));s=s.slice(m[0].length);continue;}
   if(/^[a-zA-ZπθρΔℂωτ]$/.test(s[0]))out.push(id(s[0]));else if(s[0]==="°")out.push(tag("msup",(out.pop()||row(""))+op("°")));else out.push(op(s[0]==="-"?"−":s[0]));s=s.slice(1);
  }
  return out.join("");
 }
 const wrap=body=>'<math xmlns="http://www.w3.org/1998/Math/MathML" class="astra-math">'+row(body)+"</math>";
 const expression=s=>wrap(nodes(s));
 const vector=s=>wrap('<mover accent="true">'+row([...s].map(id).join(""))+'<mo stretchy="true">→</mo></mover>').replace('class="astra-math"','class="astra-math astra-vector"');
 function prose(s){return esc(s).replace(/(\bvecteurs? )([A-Z]{2})(?: (et) ([A-Z]{2}))?\b/g,(_,prefix,a,conj,b)=>prefix+vector(a)+(b?" "+conj+" "+vector(b):""));}
 function mixed(input){
  const s=String(input);let m;
  if(s.includes("§"))return s.split("§").map((part,i)=>i%2?expression(part):prose(part).replace(/\n/g,"<br>")).join("");
  if((m=s.match(/^(Conjugué de |Argument dans ]−π ; π] de )(.+)$/)))return m[1].startsWith("Argument")?"Argument dans "+expression("]−π ; π]")+" de "+expression(m[2]):esc(m[1])+expression(m[2]);
  if((m=s.match(/^(On conserve la partie réelle : |On change le signe de la partie imaginaire : |Donc |On multiplie numérateur et dénominateur par |On simplifie : |L’argument demandé est |Le point a pour coordonnées |Ainsi )(.+?)(\.)$/)))return esc(m[1])+expression(m[2])+m[3];
  if((m=s.match(/^Le numérateur devient (.+) et le dénominateur vaut (.+)\.$/)))return "Le numérateur devient "+expression(m[1])+" et le dénominateur vaut "+expression(m[2])+".";
  if((m=s.match(/^(i⁴ = 1)( : le cycle est de période 4\.)$/)))return expression(m[1])+esc(m[2]);
  if(/^[0-9abizπ√|(\[+\-−]/u.test(s)&&!/[^0-9abizπ√|()[\]+\-−×÷=≈;:.,\s²³⁴^/̄°]/u.test(s.replace(/arg|Re|Im/g,"")))return s.endsWith(".")?expression(s.slice(0,-1))+".":expression(s);
  return prose(s);
 }
 return {expression,mixed,nodes,frac,wrap,conjugate,operation,setUnit,get unit(){return unit;}};
})();
