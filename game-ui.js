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