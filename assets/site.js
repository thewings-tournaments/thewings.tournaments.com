
(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s);}
var menu=$("[data-menu-toggle]"),nav=$("[data-nav]");
if(menu&&nav){
 menu.addEventListener("click",function(){var open=nav.classList.toggle("is-open");menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"Close ×":"Menu +";});
 nav.addEventListener("click",function(e){if(e.target.closest("a")){nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false");menu.textContent="Menu +";}});
}
document.querySelectorAll("[data-year]").forEach(function(el){el.textContent=String(new Date().getFullYear());});
var form=$("#registration");
if(form){
 var submit=$("#submit-entry"),error=$("#form-error");
 form.addEventListener("submit",async function(event){
  event.preventDefault();error.style.display="none";
  var d=Object.fromEntries(new FormData(form).entries());
  var digits=String(d.whatsapp||"").replace(/\D/g,"");
  function fail(message){error.textContent=message;error.style.display="block";error.scrollIntoView({behavior:"smooth",block:"center"});}
  if(!d.tournament)return fail("Please select a tournament format.");
  if(String(d.fullName||"").trim().length<2)return fail("Please enter the player or team leader name.");
  if(!String(d.ign||"").trim())return fail("Please enter your in-game name.");
  if(!/^[0-9]{6,15}$/.test(String(d.uid||"").trim()))return fail("Enter a valid Free Fire UID with 6 to 15 digits.");
  if(digits.length<8||digits.length>16)return fail("Enter a valid WhatsApp number with country code.");
  if((d.tournament==="BR Duo"||d.tournament==="BR Squad"||d.tournament==="Clash Squad")&&!String(d.teammates||"").trim())return fail("Please add teammate IGN and UID details for this team format.");
  var payload={tournament:String(d.tournament||"").trim(),fullName:String(d.fullName||"").trim(),team:String(d.team||"").trim(),ign:String(d.ign||"").trim(),uid:String(d.uid||"").trim(),whatsapp:String(d.whatsapp||"").trim(),email:String(d.email||"").trim(),teammates:String(d.teammates||"").trim(),notes:String(d.notes||"").trim(),website:String(d.website||"").trim()};
  submit.disabled=true;submit.textContent="Submitting entry…";
  try{
   var reference="TW-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0").toUpperCase();
   payload.reference=reference;
   var emailData=new FormData(form);
   emailData.set("access_key","89494083-e938-47c9-8a3a-e56e018b6620");
   emailData.set("subject","New tournament entry | "+reference);
   emailData.set("from_name","THE WINGS TOURNAMENTS");
   emailData.set("reference",reference);
   emailData.delete("website");
   var emailTask=fetch("https://api.web3forms.com/submit",{method:"POST",body:emailData}).then(async function(response){
    var result=await response.json().catch(function(){return {};});
    return {ok:response.ok&&result.success===true,message:result.message||""};
   });
   var databaseTask=fetch("/api/submit-entry",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify(payload)}).then(async function(response){
    var result=await response.json().catch(function(){return {};});
    return {ok:response.ok,reference:result.reference||reference,message:result.error||""};
   });
   var outcomes=await Promise.allSettled([emailTask,databaseTask]);
   var emailResult=outcomes[0].status==="fulfilled"?outcomes[0].value:{ok:false};
   var databaseResult=outcomes[1].status==="fulfilled"?outcomes[1].value:{ok:false};
   var emailSent=!!emailResult.ok,databaseSaved=!!databaseResult.ok;
   if(databaseSaved)reference=databaseResult.reference||reference;
   if(!emailSent&&!databaseSaved)throw new Error("We could not process your entry just now. Please check your connection and try again.");
   try{
    sessionStorage.setItem("wingsEntryReference",reference);
   }catch(e){}
   window.location.href="thank-you.html";
  }catch(err){fail(err.message||"Connection issue. Please try again.");submit.disabled=false;submit.textContent="Submit tournament entry ↗";}
 });
}

var contactForm=$("#contact-form");
if(contactForm){
 var contactSubmit=$("#contact-submit"),contactError=$("#contact-form-error"),contactSuccess=$("#contact-success");
 contactForm.addEventListener("submit",async function(event){
  event.preventDefault();contactError.style.display="none";
  var d=new FormData(contactForm);
  if(String(d.get("name")||"").trim().length<2){contactError.textContent="Please enter your name.";contactError.style.display="block";return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.get("email")||"").trim())){contactError.textContent="Please enter a valid email address.";contactError.style.display="block";return;}
  if(String(d.get("subject_line")||"").trim().length<3){contactError.textContent="Please enter a subject.";contactError.style.display="block";return;}
  if(String(d.get("message")||"").trim().length<8){contactError.textContent="Please write a little more in your message.";contactError.style.display="block";return;}
  d.set("access_key","89494083-e938-47c9-8a3a-e56e018b6620");
  d.set("subject","Website enquiry | "+String(d.get("subject_line")||""));
  d.set("from_name","THE WINGS TOURNAMENTS");
  d.delete("subject_line");
  contactSubmit.disabled=true;contactSubmit.textContent="Sending message…";
  try{
   var response=await fetch("https://api.web3forms.com/submit",{method:"POST",body:d});
   var result=await response.json().catch(function(){return {};});
   if(!response.ok||result.success!==true)throw new Error("We could not process your message just now. Please try again.");
   contactForm.hidden=true;contactSuccess.hidden=false;contactSuccess.classList.add("is-visible");
   contactSuccess.scrollIntoView({behavior:"smooth",block:"center"});
  }catch(err){
   contactError.textContent=err.message||"Connection problem. Please try again.";
   contactError.style.display="block";
   contactSubmit.disabled=false;contactSubmit.textContent="Send message ↗";
  }
 });
}

var reference=$("#entry-reference");
if(reference){
 try{reference.textContent=sessionStorage.getItem("wingsEntryReference")||"ENTRY RECEIVED";}catch(e){}
}
var trigger=$("#manager-trigger");
if(trigger){
 var clicks=0,lastClick=0;
 function countManagerClick(){
  var now=Date.now();
  if(now-lastClick>=4000)clicks=0;
  lastClick=now;
  clicks++;
  if(clicks===14){
   clicks=0;lastClick=0;
   window.location.href=String.fromCharCode.apply(null,[116,119,45,113,56,109,52,118,46,104,116,109,108]);
  }
 }
 trigger.addEventListener("click",countManagerClick);
 trigger.addEventListener("keydown",function(event){
  if(event.key==="Enter"||event.key===" "){
   event.preventDefault();
   countManagerClick();
  }
 });
}
})();
