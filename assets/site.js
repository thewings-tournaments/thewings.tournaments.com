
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
 var submit=$("#submit-entry"),error=$("#form-error"),feeConfirm=$("#confirm-fee"),feeState=$("#fee-confirm-state");
 submit.disabled=true;
 function playConfirmationSound(){
  try{
   var AudioContextClass=window.AudioContext||window.webkitAudioContext;
   if(!AudioContextClass){if(navigator.vibrate)navigator.vibrate(28);return;}
   var context=new AudioContextClass(),osc=context.createOscillator(),gain=context.createGain();
   osc.type="sine";osc.frequency.setValueAtTime(740,context.currentTime);
   osc.frequency.setValueAtTime(988,context.currentTime+.09);
   gain.gain.setValueAtTime(.0001,context.currentTime);
   gain.gain.exponentialRampToValueAtTime(.07,context.currentTime+.018);
   gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.24);
   osc.connect(gain);gain.connect(context.destination);osc.start();osc.stop(context.currentTime+.25);
   osc.onended=function(){context.close();};
  }catch(soundError){if(navigator.vibrate)navigator.vibrate(28);}
 }
 if(feeConfirm){
  feeConfirm.addEventListener("click",function(){
   feeConfirm.setAttribute("aria-pressed","true");
   feeConfirm.classList.add("is-confirmed");
   feeState.textContent="CONFIRMED ✓";
   feeConfirm.querySelector("strong").textContent="PKR 500 fee acknowledged";
   submit.disabled=false;
   submit.textContent="Submit BR Solo entry ↗";
   playConfirmationSound();
  });
 }
 form.addEventListener("submit",async function(event){
  event.preventDefault();error.style.display="none";
  var d=Object.fromEntries(new FormData(form).entries());
  var digits=String(d.whatsapp||"").replace(/\D/g,"");
  function fail(message){
   error.textContent=message;error.style.display="block";
   error.scrollIntoView({behavior:"smooth",block:"center"});
  }
  if(d.website&&String(d.website).trim())return fail("We could not verify this submission. Please reload the form.");
  if(d.tournament!=="BR Solo")return fail("Only Battle Royale Solo registration is open right now.");
  if(String(d.fullName||"").trim().length<2)return fail("Please enter your full name.");
  if(!String(d.ign||"").trim())return fail("Please enter your exact Free Fire in-game name.");
  if(!/^[0-9]{6,15}$/.test(String(d.uid||"").trim()))return fail("Enter a valid Free Fire UID with 6 to 15 digits.");
  if(digits.length<8||digits.length>16)return fail("Enter a valid WhatsApp number with country code.");
  if(String(d.email||"").trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email).trim()))return fail("Please enter a valid email address or leave it blank.");
  if(!feeConfirm||feeConfirm.getAttribute("aria-pressed")!=="true")return fail("Please confirm that you acknowledge the fixed PKR 500 entry fee before submitting.");
  var sb=window.twGetSupabase?window.twGetSupabase():null;
  if(!sb)return fail("Registration is temporarily unavailable. Please try again later.");
  submit.disabled=true;submit.textContent="Submitting BR Solo entry…";
  try{
   var reference="TW-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0").toUpperCase();
   var playerName=String(d.fullName||"").trim();
   var playerIgn=String(d.ign||"").trim();
   var playerUid=String(d.uid||"").trim();
   var playerWhatsapp=String(d.whatsapp||"").trim();
   var playerEmail=String(d.email||"").trim().toLowerCase();
   var playerNotes=String(d.notes||"").trim();
   var acknowledgement="Player acknowledged the fixed PKR 500 BR Solo entry fee and was informed that the slot is not locked until Easypaisa payment and receipt are verified.";
   var managerNotes=[playerNotes,acknowledgement].filter(Boolean).join("\n\n");
   var payload={
    reference:reference,tournament:"BR Solo",format:"Solo",
    full_name:playerName,team:"",ign:playerIgn,uid:playerUid,
    whatsapp:playerWhatsapp,email:playerEmail,teammates:"",
    notes:managerNotes,status:"incomplete"
   };
   var result=await sb.from("tournament_entries").insert(payload);
   if(result.error)throw result.error;

   var mailData=new FormData();
   mailData.set("access_key","89494083-e938-47c9-8a3a-e56e018b6620");
   mailData.set("subject","New BR Solo entry — PKR 500 payment pending | "+reference);
   mailData.set("from_name","THE WINGS TOURNAMENTS");
   mailData.set("Registration reference",reference);
   mailData.set("Tournament format","Battle Royale — Solo");
   mailData.set("Player full name",playerName);
   mailData.set("In-game name",playerIgn);
   mailData.set("Free Fire UID",playerUid);
   mailData.set("Player WhatsApp number",playerWhatsapp);
   if(playerEmail)mailData.set("email",playerEmail);
   mailData.set("Email address",playerEmail);
   mailData.set("Entry fee","PKR 500 — fixed");
   mailData.set("Payment method","Easypaisa");
   mailData.set("Easypaisa account number","03304508593");
   mailData.set("Payment status","Not yet marked paid — awaiting manager review and payment instructions");
   mailData.set("Entry status","INCOMPLETE — awaiting manager review; manager decides when to convert to Pending Payment");
   mailData.set("Fee acknowledgement",acknowledgement);
   mailData.set("Additional message",playerNotes);
   mailData.set("Form source","THE WINGS TOURNAMENTS / BR Solo single-player registration");
   mailData.set("Submitted at",new Date().toISOString());
   var emailSent=false;
   try{
    var mailResponse=await fetch("https://api.web3forms.com/submit",{method:"POST",body:mailData});
    var mailResult=await mailResponse.json().catch(function(){return {};});
    emailSent=mailResponse.ok&&mailResult.success===true;
    if(!emailSent)console.warn("Registration saved in Supabase, but the notification email was not confirmed.");
   }catch(mailError){
    console.warn("Registration saved in Supabase, but the notification email could not be sent.",mailError);
   }
   try{
    sessionStorage.setItem("wingsEntryReference",reference);
    sessionStorage.setItem("wingsEntryPlayer",playerName);
    sessionStorage.setItem("wingsRegistrationEmailSent",emailSent?"yes":"no");
   }catch(storageError){}
   window.location.href="thank-you.html";
  }catch(err){
   console.error("THE WINGS BR Solo registration insert failed:",{
    code:err&&err.code||null,message:err&&err.message||String(err),
    details:err&&err.details||null,hint:err&&err.hint||null
   });
   var code=String(err&&err.code||"");
   var userMessage="We could not save your entry. Please check your connection and try again.";
   if(code==="42501")userMessage="The registration service denied this request. Please reload the page and try again. Your entry was not saved.";
   else if(code==="23505")userMessage="A registration reference conflict occurred. Please submit once more; a new reference will be generated.";
   else if(code==="23514")userMessage="The entry did not match the BR Solo registration rules. Please check the form details.";
   else if(err&&/failed to fetch|networkerror|load failed/i.test(String(err.message||"")))userMessage="Connection problem while saving your entry. Check your internet connection and try again.";
   fail(userMessage+(code?" (Error code: "+code+")":""));
   submit.disabled=false;submit.textContent="Submit BR Solo entry ↗";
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
 var savedReference="ENTRY RECEIVED",savedPlayer="Player";
 try{
  savedReference=sessionStorage.getItem("wingsEntryReference")||savedReference;
  savedPlayer=sessionStorage.getItem("wingsEntryPlayer")||savedPlayer;
 }catch(e){}
 reference.textContent=savedReference;
}
var easypaisaCopyButtons=["#copy-easypaisa","#copy-easypaisa-thanks"];
easypaisaCopyButtons.forEach(function(selector){
 var button=$(selector);
 if(!button)return;
 button.addEventListener("click",async function(){
  var original=button.textContent;
  try{
   if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText("03304508593");
   else{
    var temp=document.createElement("textarea");temp.value="03304508593";
    temp.style.position="fixed";temp.style.opacity="0";document.body.appendChild(temp);
    temp.select();var copied=document.execCommand("copy");temp.remove();
    if(!copied)throw new Error("Copy unavailable");
   }
   button.textContent="Copied ✓";button.classList.add("is-copied");
  }catch(copyError){button.textContent="Copy failed";button.classList.add("copy-failed");}
  window.setTimeout(function(){button.textContent=original;button.classList.remove("is-copied","copy-failed");},1800);
 });
});
var entryWhatsapp=$("#entry-whatsapp");
if(entryWhatsapp){
 var savedName="Player",savedRef="ENTRY RECEIVED",emailStatus="no";
 try{
  savedName=sessionStorage.getItem("wingsEntryPlayer")||savedName;
  savedRef=sessionStorage.getItem("wingsEntryReference")||savedRef;
  emailStatus=sessionStorage.getItem("wingsRegistrationEmailSent")||"no";
 }catch(e){}
 var message=[
  "Hey The Wings Tournaments Team,",
  "",
  "I have submitted my entry for Battle Royale — Solo and would like to get my entry slot booked.",
  "",
  "Player Name: "+savedName,
  "Registration Reference: "+savedRef,
  "Entry Fee: PKR 500",
  "Payment Method: Easypaisa",
  "Account Title: Muhammad Talib",
  "Easypaisa Account Number: 03304508593",
  "",
  "Please review my registration and guide me about the PKR 500 Easypaisa payment so I can book my entry. I will send the payment receipt screenshot here as soon as I make the payment.",
  "Please also let me know the match timing and, after my payment is verified and my slot is confirmed, the Room ID and Password.",
  "",
  "Thank you."
 ].join("\n");
 entryWhatsapp.href="https://wa.me/923137450054?text="+encodeURIComponent(message);
 var emailNotice=$("#registration-email-status");
 if(emailNotice){
  emailNotice.textContent=emailStatus==="yes"
   ?"Your registration is saved in the manager panel and the email notification was sent."
   :"Your registration is saved in the manager panel. The email notification was not confirmed, but you can continue with WhatsApp.";
 }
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
