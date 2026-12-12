(()=>{const $=s=>document.querySelector(s);
 function panel(name){$("#gameMenu").hidden=name!=="menu";$("#trainingPanel").hidden=name!=="training";$("#specialPanel").hidden=name!=="special";$("#awardsPanel").hidden=name!=="awards";$("#campaignPanel").hidden=name!=="campaign"&&name!=="review";$("#campaignPanel").classList.toggle("review-only",name==="review");window.scrollTo(0,0);}
 window.AstraMenu={panel};
 $("#titlePlay").onclick=()=>{if(!AstraPlayers.current().track){$("#playerButton").click();return;}AstraSound.play("step");goHome();};
 $("#titlePlayers").onclick=()=>$("#playerButton").click();
 $("#menuTitleBack").onclick=()=>showScreen("title");
 document.querySelectorAll("[data-menu-back]").forEach(b=>b.onclick=()=>panel("menu"));
 $("#menuDaily").onclick=()=>window.AstraCampaign.openDaily();
 $("#menuReview").onclick=()=>window.AstraCampaign.openReview();
 $("#menuArcade").onclick=()=>window.AstraCampaign.openArcade();$("#menuAwards").onclick=()=>panel("awards");
 $("#menuSpecial").onclick=()=>panel("special");$("#specialFlight").onclick=()=>AstraFlight.open("flight");$("#specialDock").onclick=()=>AstraFlight.open("dock");$("#specialReason").onclick=()=>AstraFlight.open("reason");
 showScreen("title");
})();
// Safari may disregard viewport zoom restrictions. Cancel only zoom gestures;
// do not cancel single-finger taps, drags, scrolls or keyboard editing.
(function gameGestures(){
 const cancel=e=>{if(e.cancelable)e.preventDefault();};
 const multi=e=>{if(e.touches&&e.touches.length>1)cancel(e);};
 for(const name of ["gesturestart","gesturechange","gestureend"])document.addEventListener(name,cancel,{capture:true,passive:false});
 for(const name of ["touchstart","touchmove"])document.addEventListener(name,multi,{capture:true,passive:false});
 const editable=e=>!!e.target?.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]');
 document.addEventListener("dblclick",e=>{if(!editable(e))cancel(e);},{capture:true,passive:false});
 document.addEventListener("contextmenu",e=>{if(!editable(e))cancel(e);},{capture:true,passive:false});
 document.addEventListener("dragstart",e=>{if(!editable(e))cancel(e);},{capture:true,passive:false});
})();
