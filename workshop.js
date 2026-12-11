const AstraWorkshop = (function workshopEngine(){
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
 const Q=(n,d=1)=>{if(!d)throw Error("zero denominator");if(d<0){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
 const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>Q(-a[0],a[1]),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0]);
 const N=(n,d=1)=>({t:"n",q:Q(n,d)}),I=()=>({t:"i"}),S=(...a)=>({t:"sum",a}),P=(...a)=>({t:"prod",a}),F=(a,b)=>({t:"div",a:[a,b]}),W=(a,n)=>({t:"pow",a:[a],n}),V=q=>N(...q);
 const z=(a,b)=>S(N(a),P(N(b),I())),zero=N(0),one=N(1);
 const isNum=x=>x.t==="n",is0=x=>isNum(x)&&!x.q[0];
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const ca=(a,b)=>[add(a[0],b[0]),add(a[1],b[1])],cm=(a,b)=>[add(mul(a[0],b[0]),neg(mul(a[1],b[1]))),add(mul(a[0],b[1]),mul(a[1],b[0]))];
 function evaluate(x){
  if(x.t==="n")return [x.q,Q(0)];
  if(x.t==="i")return [Q(0),Q(1)];
  if(x.t==="sum")return x.a.map(evaluate).reduce(ca,[Q(0),Q(0)]);
  if(x.t==="prod")return x.a.map(evaluate).reduce(cm,[Q(1),Q(0)]);
  if(x.t==="pow"){let v=[Q(1),Q(0)],a=evaluate(x.a[0]),k=x.n;if(k<0){let d=add(mul(a[0],a[0]),mul(a[1],a[1]));a=[div(a[0],d),div(neg(a[1]),d)];k=-k;}for(let j=0;j<k;j++)v=cm(v,a);return v;}
  if(x.t==="div"){let a=evaluate(x.a[0]),b=evaluate(x.a[1]),d=add(mul(b[0],b[0]),mul(b[1],b[1]));return [div(add(mul(a[0],b[0]),mul(a[1],b[1])),d),div(add(mul(a[1],b[0]),neg(mul(a[0],b[1]))),d)];}
  throw Error("unknown node");
 }
 const mono=x=>x.t==="n"?{q:x.q,i:0}:x.t==="i"?{q:Q(1),i:1}:x.t==="prod"&&x.a.every(a=>a.t==="n"||a.t==="i")&&x.a.filter(a=>a.t==="i").length===1?{q:x.a.filter(a=>a.t==="n").reduce((v,a)=>mul(v,a.q),Q(1)),i:1}:null;
 const imag=q=>!q[0]?zero:q[0]===q[1]?I():P(V(q),I());
 const form=(a,b)=>!b[0]?V(a):!a[0]?imag(b):S(V(a),imag(b));
 const algebra=x=>{if(x.t==="sum"&&x.a.length===2&&x.a[0].t==="n"){const m=mono(x.a[1]);return !!m&&m.i===1&&same(x,form(x.a[0].q,m.q));}let m=mono(x);return !!m&&same(x,m.i?imag(m.q):V(m.q));};
 const flat=(x,t)=>x.a.flatMap(a=>a.t===t?a.a:[a]);
 const rules=[
  {id:"distribute",label:"Développer",hint:"Distribuez un produit sur une somme.",apply(x){if(x.t!=="prod")return null;const j=x.a.findIndex(a=>a.t==="sum");return j<0?null:S(...x.a[j].a.map(a=>P(...x.a.slice(0,j),a,...x.a.slice(j+1))));}},
  {id:"flatten",label:"Enlever les parenthèses",hint:"Aplatissez les sommes ou produits imbriqués.",apply(x){if(!["sum","prod"].includes(x.t)||!x.a.some(a=>a.t===x.t))return null;return {t:x.t,a:flat(x,x.t)};}},
  {id:"powers",label:"Calculer une puissance",hint:"Utilisez la périodicité des puissances de i ou développez une petite puissance.",apply(x){if(x.t!=="pow")return null;const a=x.a[0];if(a.t==="i")return [one,I(),N(-1),P(N(-1),I())][((x.n%4)+4)%4];if(isNum(a)){let n=x.n;return n>=0?N(a.q[0]**n,a.q[1]**n):N(a.q[1]**(-n),a.q[0]**(-n));}if(x.n===0)return one;if(x.n===1)return a;if(x.n>=2&&x.n<=4)return P(...Array(x.n).fill(a));return null;}},
  {id:"i2",label:"Utiliser i² = −1",hint:"Remplacez deux facteurs i par −1.",apply(x){if(x.t!=="prod")return null;let j=x.a.findIndex(a=>a.t==="i");if(j<0)return null;let k=x.a.findIndex((a,i)=>i>j&&a.t==="i");if(k<0)return null;const a=x.a.filter((_,i)=>i!==j&&i!==k);return a.length?P(N(-1),...a):N(-1);}},
  {id:"multiply",label:"Calculer les coefficients",hint:"Multipliez les facteurs numériques et retirez les facteurs 1.",apply(x){if(x.t!=="prod")return null;if(x.a.some(is0))return zero;const ns=x.a.filter(isNum),others=x.a.filter(a=>!isNum(a));if(!ns.length)return null;let q=ns.reduce((v,a)=>mul(v,a.q),Q(1)),a=q[0]===q[1]?others:[V(q),...others];return a.length===0?one:a.length===1?a[0]:P(...a);}},
  {id:"collect",label:"Regrouper réel et imaginaire",hint:"Additionnez les termes réels et les coefficients de i.",apply(x){if(x.t!=="sum")return null;const a=x.a.map(mono);if(a.some(v=>!v))return null;let re=Q(0),im=Q(0);for(let v of a){if(v.i)im=add(im,v.q);else re=add(re,v.q);}return form(re,im);}},
  {id:"conjugate",label:"Multiplier par le conjugué",hint:"Rendez le dénominateur réel en multipliant en haut et en bas.",apply(x){if(x.t!=="div")return null;const [a,b]=x.a;if(!algebra(b))return null;const [re,im]=evaluate(b);if(!im[0])return null;const c=form(re,neg(im));return F(P(a,c),P(b,c));}},
  {id:"split",label:"Séparer la fraction",hint:"Divisez chaque terme du numérateur par le dénominateur réel.",apply(x){if(x.t!=="div")return null;const [a,b]=x.a;if(a.t!=="sum"||!isNum(b)||is0(b))return null;return S(...a.a.map(t=>F(t,b)));}},
  {id:"divide",label:"Simplifier le quotient",hint:"Calculez un quotient dont le dénominateur est un réel non nul.",apply(x){if(x.t!=="div")return null;const [a,b]=x.a;if(!isNum(b)||is0(b))return null;const m=mono(a);if(!m)return null;const q=div(m.q,b.q);return m.i?imag(q):V(q);}}
 ];
 function applicable(x,rule){const y=rules.find(r=>r.id===rule)?.apply(x);return y&&!same(x,y)?y:null;}
 function get(x,path){for(const i of path)x=x.a[i];return x;}
 function replace(x,path,y){if(!path.length)return y;const [i,...rest]=path;return {...x,a:x.a.map((a,j)=>j===i?replace(a,rest,y):a)};}
 function list(x,path=[]){return [{x,path},...(x.a||[]).flatMap((a,i)=>list(a,[...path,i]))];}
 function next(x,path,rule){const y=applicable(get(x,path),rule);return y?replace(x,path,y):null;}
 function suggest(x){const paths=list(x).reverse(),order=["powers","flatten","multiply","i2","collect","divide","conjugate","split","distribute"];for(const {x:a,path} of paths)for(const id of order){if(applicable(a,id))return {path,rule:id};}return null;}
 const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),nz=(a,b)=>{let v;do{v=rnd(a,b)}while(!v);return v;};
 const types={add:"Addition",sub:"Soustraction",mul:"Multiplication",div:"Division",power:"Puissances"};
 function make(type,l){
  if(type==="mix")type=Object.keys(types)[rnd(0,4)];
  let a=nz(-l-1,l+1),b=nz(-l-1,l+1),c=nz(-l-1,l+1),d=nz(-l-1,l+1),A=form(Q(a),Q(b)),B=form(Q(c),Q(d)),x;
  if(type==="add")x=S(A,B);
  if(type==="sub")x=S(A,P(N(-1),B));
  if(type==="mul")x=P(A,B);
  if(type==="div")x=F(A,B);
  if(type==="power")x=l===1?W(I(),rnd(4,39)):l===2?W(A,2):rnd(0,1)?W(A,3):W(I(),-rnd(10,100));
  return {type,level:l,x,goal:form(...evaluate(x))};
 }
 return {N,I,S,P,F,W,make,types,rules,evaluate,algebra,same,list,get,next,suggest,mono};
})();
(function workshopUI(E){
 const $=s=>document.querySelector(s),root=$("#workshopScreen");
 const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const tag=(n,s)=>`<${n}>${s}</${n}>`,mo=s=>tag("mo",esc(s)),mn=s=>tag("mn",esc(s)),mi=s=>tag("mi",esc(s));
 const par=s=>mo("(")+s+mo(")");
 const pathKey=p=>p.join(".");
 let problem=null,x=null,history=[],selected=[],errors=0,hints=0,done=false,completed=0,clean=0,hintStage=0;
 try{const p=JSON.parse(AstraPlayers.store.getItem("astra-workshop-stats")||"{}");completed=p.completed||0;clean=p.clean||0;}catch{}
 function persist(){try{AstraPlayers.store.setItem("astra-workshop-stats",JSON.stringify({completed,clean}));}catch{}}
 function renderMath(expr,path=[],interactive=false,absolute=false){
  const child=(n,abs=false)=>renderMath(expr.a[n],[...path,n],interactive,abs),node=(body)=>interactive?`<mrow data-step-path="${pathKey(path)}"${pathKey(path)===pathKey(selected)?' class="ws-selected" mathbackground="#427cb44a"':''}>${body}</mrow>`:tag("mrow",body);
  const number=(q,abs)=>{const [n,d]=q,sign=n<0&&!abs?mo("−"):"",v=mn(Math.abs(n));return sign+(d===1?v:tag("mfrac",v+mn(d)));};
  if(expr.t==="n")return node(number(expr.q,absolute));
  if(expr.t==="i")return node(mi("i"));
  if(expr.t==="sum"){
   let out="";
   expr.a.forEach((v,i)=>{
    const neg=v.t==="n"&&v.q[0]<0||v.t==="prod"&&v.a[0]?.t==="n"&&v.a[0].q[0]<0;
    out+=(i?(neg?mo("−"):mo("+")):"")+child(i,i&&neg);
   });return node(out);
  }
  if(expr.t==="prod"){
   let out="";
   expr.a.forEach((v,i)=>{
    // Omit numerical 1 only when it is the coefficient of i, but retain an
    // actionable wrapper for the entire product.
    let bit=child(i,absolute&&i===0),n=v.t==="n"?v.q[0]/v.q[1]:null;
    if(i===0&&expr.a.length===2&&expr.a[1].t==="i"&&(n===1||n===-1)){if(n===-1&&!absolute)out+=mo("−");return;}
    if(i===0&&n===-1&&expr.a.length===2&&expr.a[1].t==="sum"){if(!absolute)out+=mo("−");return;}
    const grouped=v.t==="sum"||v.t==="prod"||i>0&&v.t==="n"&&v.q[0]<0;
    if(grouped)bit=par(bit);
    if(i&&out&&!(i===1&&v.t==="i"&&expr.a[0].t==="n")&&!(v.t==="sum"&&(expr.a[i-1].t==="sum"||expr.a[i-1].t==="n"))&&!(i===1&&expr.a[0].t==="n"&&expr.a[0].q[0]===-expr.a[0].q[1]&&v.t==="sum"))out+=mo("×");
    out+=bit;
   });return node(out);
  }
  if(expr.t==="div")return node(tag("mfrac",child(0)+child(1)));
  if(expr.t==="pow"){const v=expr.a[0],b=child(0);return node(tag("msup",(v.t==="sum"||v.t==="prod"||v.t==="n"&&v.q[0]<0?tag("mrow",par(b)):b)+tag("mrow",(expr.n<0?mo("−"):"")+mn(Math.abs(expr.n)))));}
  return node("");
 }
 const math=(v,interactive=false)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" class="astra-math">${renderMath(v,[],interactive)}</math>`;
 function updateStats(){$("#wsStats").textContent=completed+" résolus · "+clean+" sans erreur ni indice";}
 function message(text,kind=""){if(kind==="success")AstraSound.play(done?"complete":"step");else if(kind==="error")AstraSound.play("bad");$("#wsFeedback").textContent=text;$("#wsFeedback").className="ws-feedback "+kind;}
 function fresh(){problem=E.make($("#wsType").value,Number($("#wsLevel").value));x=problem.x;history=[];selected=[];errors=0;hints=0;done=false;hintStage=0;message("Sélectionnez une sous-expression, puis une transformation.");render();}
 function render(){
  $("#wsInitial").innerHTML=math(problem.x);$("#wsExpression").innerHTML=math(x,true);
  $("#wsSelection").innerHTML=math(E.get(x,selected));
  $("#wsStepCount").textContent=history.length+" étape"+(history.length===1?"":"s")+" · "+errors+" erreur"+(errors===1?"":"s");
  $("#wsUndo").disabled=!history.length||done;$("#wsParent").disabled=!selected.length||done;$("#wsRoot").disabled=done;$("#wsHint").disabled=done;
  $("#wsNext").hidden=!done;
  $("#wsRules").querySelectorAll("button").forEach(b=>b.disabled=done);
  $("#wsTree").innerHTML=E.list(x).filter(v=>v.x.a).map(({x:a,path})=>`<button type="button" class="ws-subexpr" data-tree-path="${pathKey(path)}" aria-pressed="${pathKey(path)===pathKey(selected)}">${math(a)}</button>`).join("");
  $("#wsHistory").innerHTML=history.length?history.map((h,i)=>`<li><small>${i+1}. ${esc(h.label)}</small>${math(h.after)}</li>`).join(""):"<li>Aucune transformation pour le moment.</li>";
  $("#wsExpression").querySelectorAll("[data-step-path]").forEach(el=>{el.addEventListener("click",e=>{e.stopPropagation();if(done)return;select(el.getAttribute("data-step-path"));});});
  $("#wsTree").querySelectorAll("[data-tree-path]").forEach(b=>b.onclick=()=>select(b.dataset.treePath));
  updateStats();
 }
 function select(key){selected=key===""?[]:key.split(".").map(Number);hintStage=0;message("Choisissez une transformation pour la sélection.");render();}
 function apply(id){
  if(done)return;const rule=E.rules.find(r=>r.id===id),y=E.next(x,selected,id);
  if(!y){errors++;hintStage=0;message("Cette règle ne s’applique pas à la sélection. "+rule.hint,"error");render();return;}
  if(!E.same(E.evaluate(x),E.evaluate(y))){message("Transformation rejetée : l’expression ne serait plus équivalente.","error");return;}
  history.push({before:x,after:y,label:rule.label,path:[...selected]});x=y;hintStage=0;
  if(E.same(x,problem.goal)){done=true;completed++;if(!errors&&!hints)clean++;persist();message("Expression réduite ! Vous avez obtenu la forme algébrique exacte.","success");}
  else message("Transformation correcte. Poursuivez la réduction.","success");
  render();
 }
 function hint(){if(done)return;const next=E.suggest(x);if(!next){message("Aucune transformation suggérée. Annulez la dernière étape.","error");return;}hints++;if(hintStage===0){selected=next.path;hintStage=1;message("Indice : travaillez sur la sous-expression surlignée.");}else{message("Règle suggérée : "+E.rules.find(r=>r.id===next.rule).label+".");hintStage=2;}render();}
 function open(){showScreen("workshop");if(!problem)fresh();else render();}
 screens.workshop=root;
 $("#openWorkshop").onclick=open;$("#wsBack").onclick=()=>goHome();
 $("#wsType").onchange=fresh;$("#wsLevel").onchange=fresh;$("#wsNew").onclick=()=>{if(!history.length||done||confirm("Abandonner cette expression et en générer une autre ?"))fresh();};
 $("#wsNext").onclick=fresh;$("#wsHint").onclick=hint;$("#wsRoot").onclick=()=>select("");$("#wsParent").onclick=()=>select(pathKey(selected.slice(0,-1)));
 $("#wsUndo").onclick=()=>{if(done||!history.length)return;const last=history.pop();x=last.before;selected=last.path;hintStage=0;message("Dernière transformation annulée.");render();};
 $("#wsRules").innerHTML=E.rules.map((r,i)=>`<button type="button" data-rule="${r.id}" title="${esc(r.hint)}"><span>${i+1}</span>${esc(r.label)}</button>`).join("");
 $("#wsRules").querySelectorAll("[data-rule]").forEach(b=>b.onclick=()=>apply(b.dataset.rule));
 updateStats();
})(AstraWorkshop);
