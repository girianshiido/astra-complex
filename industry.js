// The same complex response drives the three views. Positive pulsations only.
const AstraIndustry=(()=>{
 const models=[
  {name:"Premier ordre",formula:"(2) / (1 + iω)",target:-45,hint:"À la coupure, le module vaut le gain statique divisé par §√2§. La phase vaut §−45°§."},
  {name:"Deux pôles réels",formula:"(1) / ((1 + iω)(1 + 0,1iω))",target:-90,hint:"Les déphasages s’ajoutent. À §−90°§, la partie réelle du dénominateur s’annule, donc §1 − 0,1ω² = 0§."},
  {name:"Intégrateur et premier ordre",formula:"(1) / (iω(1 + iω))",target:-135,hint:"L’intégrateur apporte §−90°§. Le premier ordre apporte encore §−45°§ lorsque §ω = 1§."}
 ];
 function response(index,w){
  const [g,a,b]=index===0?[2,1,w]:index===1?[1,1-.1*w*w,1.1*w]:[1,-w*w,w];
  const den=a*a+b*b,mod=g/Math.sqrt(den);
  return {x:g*a/den,y:-g*b/den,mod,db:20*Math.log10(mod),phase:-Math.atan2(b,a)*180/Math.PI};
 }
 const fmt=(n,d=2)=>Number(n.toFixed(d)).toLocaleString("fr-FR",{maximumFractionDigits:d});
 const text=(x,y,v,anchor="middle")=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+v+'</text>';
 const path=(d,cls="")=>'<path class="'+cls+'" d="'+d+'"/>';
 const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4.3"/>';
 const graph=(name,h,body)=>'<svg viewBox="0 0 320 '+h+'" role="img" aria-label="'+name+'">'+body+'</svg>';
 function bode(rows,phase){
  const low=phase?-180:-100,high=phase?0:60,X=t=>39+265*t,Y=v=>14+100*(high-v)/(high-low);
  let frame="";
  for(let i=0;i<=4;i++){
   const x=X(i/4),v=low+(high-low)*i/4;
   frame+=path('M'+x+' 14V114 M39 '+Y(v)+'H304')+text(x,130,["0,01","0,1","1","10","100"][i])+text(33,Y(v)+4,fmt(v),"end");
  }
  const key=phase?"phase":"db";
  return frame+path(rows.map((p,i)=>(i?'L':'M')+X(i/400)+' '+Y(p[key])).join(''),'curve')+
   '<g class="cursor">'+path('M0 14V114','hair')+dot(0,0)+'</g>';
 }
 function nyquist(rows,index){
  // Equal units along both axes. Widen the window when following the integrator.
  const extent=index===0?2.25:1.25,scale=126/extent,ox=index===0?43:154,oy=index===0?92:46;
  const X=x=>ox+scale*x,Y=y=>oy-scale*y;
  const grid=path('M10 '+oy+'H309 M'+ox+' 15V277','axes')+text(303,oy-7,'Re')+text(ox+5,14,'Im','start')+text(ox-9,oy-6,'0');
  let ticks="";
  for(const n of [-2,-1,1,2]){
   if(X(n)>10&&X(n)<308)ticks+=path('M'+X(n)+' '+(oy-4)+'v8','axes')+text(X(n),oy+16,n);
   if(Y(n)>20&&Y(n)<270)ticks+=path('M'+(ox-4)+' '+Y(n)+'h8','axes')+text(ox+8,Y(n)+4,n,'start');
  }
  return {X,Y,ox,oy,grid:grid+ticks,scale};
 }
 function init(){
  if(AstraPlayers.track()!=="cira")return;
  const open=document.createElement("button");
  open.className="game-menu-tile";open.id="industryOpen";
  open.innerHTML='<span aria-hidden="true">∿</span><span><strong>Applications industrielles</strong><small>Bode et Nyquist</small></span>';
  document.querySelector(".special-menu").append(open);
  const el=document.createElement("section");el.className="screen industry";el.id="industryScreen";
  document.querySelector("#missionScreen").after(el);screens.industry=el;
  const get=sel=>el.querySelector(sel);
  open.onclick=()=>{
   el.innerHTML='<div class="industry-top"><button class="back-button">← Épreuves</button><h2>Applications industrielles</h2></div>'+
    '<div class="industry-tools"><label>Fonction de transfert<select>'+models.map(m=>'<option>'+m.name+'</option>').join("")+'</select></label><div class="transfer"></div></div>'+
    '<div class="industry-control"><label for="omega">Pulsation <strong id="omegaValue"></strong></label><input id="omega" type="range" min="0" max="400" value="140">'+
    '<div class="measures"></div></div><div class="industrial-plots"><article><h3>Nyquist · pulsations positives</h3><div id="nyquist"></div><div id="complexValue"></div></article>'+
    '<article><h3>Bode · gain (dB)</h3><div id="gain"></div><h3>Bode · phase (°)</h3><div id="phase"></div><small>Pulsation en rad/s · échelle logarithmique</small></article></div>'+
    '<div class="industry-task"><span></span><button class="mission-secondary">Vérifier</button><div role="status"></div></div>';
   get('.back-button').onclick=()=>{goHome();AstraMenu.panel('special');};
   const input=get('#omega'),status=get('[role=status]'),math=AstraTypography.expression;
   function choose(){
    const index=get("select").selectedIndex,m=models[index];
    const rows=Array.from({length:401},(_,i)=>response(index,10**((i-200)/100)));
    get(".transfer").innerHTML=math("H(iω) = "+m.formula);
    get("#gain").innerHTML=graph("Gain en décibels",138,bode(rows,false));
    get("#phase").innerHTML=graph("Phase en degrés",138,bode(rows,true));
    get(".industry-task span").textContent="Réglez la pulsation pour obtenir une phase de "+m.target+"° à 1° près.";
    input.value=140;
    const {X,Y,ox,oy,grid,scale}=nyquist(rows,index);
    function update(){
     const i=Number(input.value),w=10**((i-200)/100),p=rows[i];
     const omega=fmt(w,w<.1?4:3)+" rad/s";
     get("#omegaValue").textContent=omega;input.setAttribute("aria-valuetext",omega);
     get(".measures").innerHTML=[["Module",fmt(p.mod,5)],["Gain",fmt(p.db)+" dB"],["Phase",fmt(p.phase)+"°"]].map(([label,v])=>'<span>'+label+'<strong>'+v+'</strong></span>').join("");
     get("#complexValue").innerHTML=math("H ≈ "+fmt(p.x,7)+" − "+fmt(-p.y,7)+"i");
     for(const [id,y] of [["gain",14+100*(60-p.db)/160],["phase",14-100*p.phase/180]]){
      const g=get("#"+id+" .cursor");
      g.setAttribute("transform","translate("+(39+265*i/400)+" 0)");g.querySelector("circle").setAttribute("cy",y);
     }
     // Keep a fixed scale unless the point leaves the integrator's detail view.
     const zoom=index===2?Math.max(1,Math.ceil(-p.y*scale/220)):1;
     const x=v=>X(v/zoom),y=v=>Y(v/zoom);
     const line=rows.map((r,j)=>(j?'L':'M')+x(r.x).toFixed(2)+' '+y(r.y).toFixed(2)).join("");
     get("#nyquist").innerHTML=graph("Lieu de Nyquist",284,(zoom===1?grid:grid.split('<path class="axes"')[0]+path('M10 '+oy+'H309 M'+ox+' 15V277','axes')+text(303,oy-7,'Re')+text(ox+5,14,'Im','start')+text(ox+8,y(-zoom)+4,'−'+zoom,'start'))+
      path(line,'curve')+path('M'+ox+' '+oy+'L'+x(p.x)+' '+y(p.y),'hair')+dot(x(p.x),y(p.y)));
     status.textContent="";
    }
    input.oninput=update;update();
    get(".industry-task button").onclick=()=>{
     const diff=rows[Number(input.value)].phase-m.target;
     status.innerHTML=Math.abs(diff)<=1?"✓ Exact ! "+AstraTypography.mixed(m.hint):diff>0?"Augmentez la pulsation pour abaisser la phase.":"Diminuez la pulsation pour relever la phase.";
    };
   }
   get("select").onchange=choose;choose();showScreen("industry");
  };
 }
 return {response,init};
})();
AstraIndustry.init();
