const AstraTypography = (function typography(){
 const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const tag=(n,s)=>"<"+n+">"+s+"</"+n+">", row=s=>tag("mrow",s), num=s=>tag("mn",esc(s)),op=s=>tag("mo",esc(s)),id=s=>tag("mi",esc(s)),frac=(a,b)=>tag("mfrac",row(a)+row(b));
 function nodes(input){
  let s=String(input).trim(),out=[],m;
  const q=s.match(/^\(([^()]*)\)\s*\/\s*\(([^()]*)\)$/);
  if(q)return frac(nodes(q[1]),nodes(q[2]));
  while(s.length){
   if(/^\s/.test(s)){s=s.slice(1);continue;}
   if((m=s.match(/^(\d*√\d+|\d*π|\d+)\s*\/\s*(\d+)/))){out.push(frac(nodes(m[1]),num(m[2])));s=s.slice(m[0].length);continue;}
   if((m=s.match(/^\((\d+\/\d+)\)(?=i)/))){out.push(nodes(m[1]));s=s.slice(m[0].length);continue;}
   if(s[0]==="√"){
    let rad="";
    if(s[1]==="("){let depth=1,j=2;for(;j<s.length&&depth;j++){if(s[j]==="(")depth++;else if(s[j]===")")depth--;}if(!depth){rad=s.slice(2,j-1);s=s.slice(j);}else s=s.slice(1);}
    else if((m=s.slice(1).match(/^\d+/))){rad=m[0];s=s.slice(1+rad.length);}else s=s.slice(1);
    out.push(rad?tag("msqrt",row(nodes(rad))):op("√"));continue;
   }
   if((m=s.match(/^\^([−-]?\d+)|^[²³⁴]/))){
    const exp=m[1]||({"²":"2","³":"3","⁴":"4"}[m[0]]);let prev=out.pop()||row("");
    if(prev===op(")")||prev===op("]")){let group=[prev],depth=1;const close=prev,open=prev===op(")")?op("("):op("[");while(out.length&&depth){const t=out.pop();group.unshift(t);if(t===close)depth++;else if(t===open)depth--;}prev=row(group.join(""));}
    out.push(tag("msup",prev+row(nodes(exp))));s=s.slice(m[0].length);continue;
   }
   if((m=s.match(/^[a-zA-Z]̄/))){out.push('<mover accent="true">'+id(m[0][0])+op("¯")+"</mover>");s=s.slice(m[0].length);continue;}
   if((m=s.match(/^\d+(?:[.,]\d+)?/))){out.push(num(m[0]));s=s.slice(m[0].length);continue;}
   if((m=s.match(/^(?:arg|Re|Im|cos|sin|tan)(?=\()/))){out.push('<mi mathvariant="normal">'+m[0]+"</mi>");s=s.slice(m[0].length);continue;}
   if((m=s.match(/^[a-zA-Z]([₁₂₃₄])/))){out.push(tag("msub",id(m[0][0])+num({"₁":"1","₂":"2","₃":"3","₄":"4"}[m[1]])));s=s.slice(m[0].length);continue;}
   if(/^[a-zA-Zπθρ]$/.test(s[0]))out.push(id(s[0]));else if(s[0]==="°")out.push(tag("msup",(out.pop()||row(""))+op("°")));else out.push(op(s[0]==="-"?"−":s[0]));s=s.slice(1);
  }
  return out.join("");
 }
 const wrap=body=>'<math xmlns="http://www.w3.org/1998/Math/MathML" class="astra-math">'+row(body)+"</math>";
 const expression=s=>wrap(nodes(s));
 function mixed(input){
  const s=String(input);let m;
  if(s.includes("§"))return s.split("§").map((part,i)=>i%2?expression(part):esc(part).replace(/\n/g,"<br>")).join("");
  if((m=s.match(/^(Conjugué de |Argument dans ]−π ; π] de )(.+)$/)))return m[1].startsWith("Argument")?"Argument dans "+expression("]−π ; π]")+" de "+expression(m[2]):esc(m[1])+expression(m[2]);
  if((m=s.match(/^(On conserve la partie réelle : |On change le signe de la partie imaginaire : |Donc |On multiplie numérateur et dénominateur par |On simplifie : |L’argument demandé est |Le point a pour coordonnées |Ainsi )(.+?)(\.)$/)))return esc(m[1])+expression(m[2])+m[3];
  if((m=s.match(/^Le numérateur devient (.+) et le dénominateur vaut (.+)\.$/)))return "Le numérateur devient "+expression(m[1])+" et le dénominateur vaut "+expression(m[2])+".";
  if((m=s.match(/^(i⁴ = 1)( : le cycle est de période 4\.)$/)))return expression(m[1])+esc(m[2]);
  if(/^[0-9abizπ√|(\[+\-−]/u.test(s)&&!/[^0-9abizπ√|()[\]+\-−×÷=≈;:.,\s²³⁴^/̄°]/u.test(s.replace(/arg|Re|Im/g,"")))return s.endsWith(".")?expression(s.slice(0,-1))+".":expression(s);
  return esc(s);
 }
 return {expression,mixed,nodes,frac,wrap};
})();
