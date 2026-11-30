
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
  var sb=window.twGetSupabase?window.twGetSupabase():null;
  if(!sb)return fail("Registration is temporarily unavailable. Please try again later.");
  submit.disabled=true;submit.textContent="Submitting entry…";
  try{
   var reference="TW-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0").toUpperCase();
   var formats={"BR Solo":"Solo","BR Duo":"Duo","BR Squad":"Squad","Clash Squad":"Squad"};
   var payload={
    reference:reference,tournament:String(d.tournament).trim(),format:formats[d.tournament],
    full_name:String(d.fullName||"").trim(),team:String(d.team||"").trim(),
    ign:String(d.ign||"").trim(),uid:String(d.uid||"").trim(),
    whatsapp:String(d.whatsapp||"").trim(),email:String(d.email||"").trim().toLowerCase(),
    teammates:String(d.teammates||"").trim(),notes:String(d.notes||"").trim()
   };
   var result=await sb.from("tournament_entries").insert(payload);
   if(result.error)throw result.error;

   // Keep the shared database as the source of truth and also email every
   // tournament registration through the existing Web3Forms inbox.
   var mailData=new FormData();
   mailData.set("access_key","89494083-e938-47c9-8a3a-e56e018b6620");
   mailData.set("subject","New tournament registration | "+reference);
   mailData.set("from_name","THE WINGS TOURNAMENTS");
   mailData.set("Registration reference",reference);
   mailData.set("Tournament format",payload.tournament);
   mailData.set("Player / team leader name",payload.full_name);
   mailData.set("Team name",payload.team);
   mailData.set("In-game name (IGN)",payload.ign);
   mailData.set("Free Fire UID",payload.uid);
   mailData.set("WhatsApp number",payload.whatsapp);
   if(payload.email)mailData.set("email",payload.email); // Web3Forms uses this as Reply-To when supplied.
   mailData.set("Email address",payload.email);
   mailData.set("Teammate IGN and UID",payload.teammates);
   mailData.set("Additional message",payload.notes);
   mailData.set("Entry status","INCOMPLETE — awaiting manager review");
   mailData.set("Form source","THE WINGS TOURNAMENTS player registration");
   mailData.set("Submitted at",new Date().toISOString());
   async function sendRegistrationEmail(){
    var mailResponse=await fetch("https://api.web3forms.com/submit",{method:"POST",body:mailData});
    var mailResult=await mailResponse.json().catch(function(){return {};});
    if(!mailResponse.ok||mailResult.success!==true)throw new Error("Web3Forms did not confirm the email notification.");
    return true;
   }
   var emailSent=false;
   try{
    await sendRegistrationEmail();
    emailSent=true;
   }catch(mailError){
    console.warn("Registration was saved to Supabase, but the Web3Forms email notification was not confirmed.",mailError);
   }
   try{sessionStorage.setItem("wingsEntryReference",reference);}catch(e){}
   if(!emailSent){
    submit.disabled=true;submit.textContent="Entry saved";
    function showRetryMessage(message){
     error.textContent=message;
     error.style.display="block";
     error.appendChild(document.createTextNode(" "));
     error.appendChild(retryEmail);
     error.scrollIntoView({behavior:"smooth",block:"center"});
    }
    var retryEmail=document.createElement("button");
    retryEmail.type="button";
    retryEmail.className="button";
    retryEmail.style.marginTop="10px";
    retryEmail.textContent="Retry email notification ↻";
    retryEmail.addEventListener("click",async function(){
     retryEmail.disabled=true;retryEmail.textContent="Retrying email…";
     try{
      await sendRegistrationEmail();
      try{sessionStorage.setItem("wingsRegistrationEmailSent","yes");}catch(e){}
      window.location.href="thank-you.html";
     }catch(retryError){
      retryEmail.disabled=false;retryEmail.textContent="Retry email notification ↻";
      showRetryMessage("Your entry is safely saved in the manager panel (Reference: "+reference+"), but the email is still unconfirmed. Do not submit the form again; retry the email notification.");
     }
    });
    showRetryMessage("Your entry is saved in the manager panel (Reference: "+reference+"), but the email notification was not confirmed. Do not submit again; retry the email notification.");
    return;
   }
   try{sessionStorage.setItem("wingsRegistrationEmailSent","yes");}catch(e){}
   window.location.href="thank-you.html";
  }catch(err){
   console.error("THE WINGS registration database insert failed:",{
    code:err&&err.code||null,
    message:err&&err.message||String(err),
    details:err&&err.details||null,
    hint:err&&err.hint||null
   });
   var code=String(err&&err.code||"");
   var userMessage="We could not save your entry. Please reload the registration page and try again.";
   if(code==="42501"){
    userMessage="The registration service denied this request. Please reload the page and try again. Your entry was not saved.";
   }else if(code==="23505"){
    userMessage="A registration reference conflict occurred. Please submit once more; a new reference will be generated.";
   }else if(code==="23514"){
    userMessage="Some submitted details do not match the tournament requirements. Please review the selected format and player details.";
   }else if(err&&/failed to fetch|networkerror|load failed/i.test(String(err.message||""))){
    userMessage="Connection problem while saving your entry. Check your internet connection and submit again.";
   }
   fail(userMessage+(code?" (Error code: "+code+")":""));
   submit.disabled=false;submit.textContent="Submit tournament entry ↗";
  }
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
