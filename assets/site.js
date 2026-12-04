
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
 function fail(message){error.textContent=message;error.style.display="block";error.scrollIntoView({behavior:"smooth",block:"center"});}
 form.addEventListener("submit",async function(event){
  event.preventDefault();error.style.display="none";
  var d=Object.fromEntries(new FormData(form).entries());
  var digits=String(d.whatsapp||"").replace(/\D/g,"");
  if(d.website&&String(d.website).trim())return fail("We could not verify this submission. Please reload the form.");
  if(d.tournament!=="BR Solo - 150")return fail("The selected tournament is not currently open for registration.");
  if(String(d.fullName||"").trim().length<2)return fail("Please enter your full name.");
  if(!String(d.ign||"").trim())return fail("Please enter your exact Free Fire in-game name.");
  if(!/^[0-9]{6,15}$/.test(String(d.uid||"").trim()))return fail("Enter a valid Free Fire UID with 6 to 15 digits.");
  if(digits.length<8||digits.length>16)return fail("Enter a valid WhatsApp number with country code.");
  if(String(d.email||"").trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email).trim()))return fail("Please enter a valid email address or leave it blank.");
  // Public tournament entries must always use the anon role.
  // The shared site client persists the manager's login session; reusing it here
  // can turn a public registration into an authenticated insert and trigger RLS 42501.
  var sb=null;
  try{
   if(window.supabase&&typeof window.supabase.createClient==="function"&&window.TW_SUPABASE_URL&&window.TW_SUPABASE_ANON_KEY){
    sb=window.supabase.createClient(String(window.TW_SUPABASE_URL),String(window.TW_SUPABASE_ANON_KEY),{
     auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
    });
   }
  }catch(clientError){
   console.error("Public registration client could not start:",clientError);
  }
  if(!sb)return fail("Registration is temporarily unavailable. Please try again later.");
  submit.disabled=true;submit.textContent="Submitting your entry…";
  try{
   var reference="TW-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0").toUpperCase();
   var playerName=String(d.fullName||"").trim(),playerIgn=String(d.ign||"").trim(),playerUid=String(d.uid||"").trim();
   var playerWhatsapp=String(d.whatsapp||"").trim(),playerEmail=String(d.email||"").trim().toLowerCase(),playerNotes=String(d.notes||"").trim();
   var managerNotes=["PACKAGE: BR SOLO / ENTRY PKR 150 / WINNING PRIZE PKR 2,000",playerNotes].filter(Boolean).join("\n\n").slice(0,900);
   var payload={reference:reference,tournament:"BR Solo - 150",format:"Solo",full_name:playerName,team:"",ign:playerIgn,uid:playerUid,whatsapp:playerWhatsapp,email:playerEmail,teammates:"",notes:managerNotes};
   var result=await sb.from("tournament_entries").insert(payload);
   if(result.error)throw result.error;
   var mailData=new FormData();
   mailData.set("access_key","89494083-e938-47c9-8a3a-e56e018b6620");
   mailData.set("subject","New BR Solo entry — PKR 150 / prize PKR 2,000 | "+reference);
   mailData.set("from_name","THE WINGS TOURNAMENTS");
   mailData.set("Registration reference",reference);mailData.set("Tournament format","Battle Royale — Solo / PKR 150 tier");
   mailData.set("Player full name",playerName);mailData.set("In-game name",playerIgn);mailData.set("Free Fire UID",playerUid);mailData.set("Player WhatsApp number",playerWhatsapp);
   if(playerEmail)mailData.set("email",playerEmail);
   mailData.set("Email address",playerEmail);mailData.set("Entry fee","PKR 150");mailData.set("Winning prize","PKR 2,000");
   mailData.set("Entry status","INCOMPLETE — registration received; awaiting Easypaisa receipt and manager verification");
   mailData.set("Payment instructions","Shown only after successful form submission on the confirmation page.");
   mailData.set("Additional message",playerNotes);mailData.set("Form source","THE WINGS TOURNAMENTS / BR Solo PKR 150 registration");mailData.set("Submitted at",new Date().toISOString());
   var emailSent=false;
   try{var mailResponse=await fetch("https://api.web3forms.com/submit",{method:"POST",body:mailData});var mailResult=await mailResponse.json().catch(function(){return {};});emailSent=mailResponse.ok&&mailResult.success===true;}catch(mailError){console.warn("Registration saved, but notification email could not be sent.",mailError);}
   try{sessionStorage.setItem("wingsEntryReference",reference);sessionStorage.setItem("wingsEntryPlayer",playerName);sessionStorage.setItem("wingsEntryFee","150");sessionStorage.setItem("wingsEntryPrize","2000");sessionStorage.setItem("wingsRegistrationEmailSent",emailSent?"yes":"no");}catch(storageError){}
   window.location.href="thank-you.html";
  }catch(err){
   console.error("BR Solo registration failed:",{code:err&&err.code||null,message:err&&err.message||String(err),details:err&&err.details||null,hint:err&&err.hint||null});
   var code=String(err&&err.code||""),message="We could not save your entry. Please check your connection and try again.";
   if(code==="42501")message="The registration service denied this request. Please reload the page and try again. Your entry was not saved.";
   else if(code==="23505")message="A registration reference conflict occurred. Please submit once more.";
   else if(code==="23514")message="The entry did not match the BR Solo registration rules. Please check your details.";
   else if(err&&/failed to fetch|networkerror|load failed/i.test(String(err.message||"")))message="Connection problem while saving your entry. Check your internet connection and try again.";
   fail(message);submit.disabled=false;submit.textContent="Submit registration ↗";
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
 var savedReference="ENTRY RECEIVED",savedFee="150",savedPrize="2000";
 try{savedReference=sessionStorage.getItem("wingsEntryReference")||savedReference;savedFee=sessionStorage.getItem("wingsEntryFee")||savedFee;savedPrize=sessionStorage.getItem("wingsEntryPrize")||savedPrize;}catch(e){}
 reference.textContent=savedReference;
 var feeLabel=$("#thank-entry-fee"),prizeLabel=$("#thank-prize");
 if(feeLabel)feeLabel.textContent="PKR "+Number(savedFee).toLocaleString("en-PK");
 if(prizeLabel)prizeLabel.textContent="PKR "+Number(savedPrize).toLocaleString("en-PK");
}
var copyButton=$("#copy-easypaisa-thanks");
if(copyButton){copyButton.addEventListener("click",async function(){
 var original=copyButton.textContent;
 try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText("03304508593");else{var temp=document.createElement("textarea");temp.value="03304508593";temp.style.position="fixed";temp.style.opacity="0";document.body.appendChild(temp);temp.select();var ok=document.execCommand("copy");temp.remove();if(!ok)throw new Error("Copy unavailable");}
 copyButton.textContent="Copied ✓";copyButton.classList.add("is-copied");
 }catch(e){copyButton.textContent="Copy failed";copyButton.classList.add("copy-failed");}
 window.setTimeout(function(){copyButton.textContent=original;copyButton.classList.remove("is-copied","copy-failed");},1800);
});}
var entryWhatsapp=$("#entry-whatsapp");
if(entryWhatsapp){
 var savedName="Player",savedRef="ENTRY RECEIVED",emailStatus="no";
 try{savedName=sessionStorage.getItem("wingsEntryPlayer")||savedName;savedRef=sessionStorage.getItem("wingsEntryReference")||savedRef;emailStatus=sessionStorage.getItem("wingsRegistrationEmailSent")||"no";}catch(e){}
 var message=["Hello The Wings Tournaments Team,","","I have submitted my BR Solo registration.","Player Name: "+savedName,"Registration Reference: "+savedRef,"Tournament: BR Solo","Entry Fee: PKR 150","Winning Prize: PKR 2,000","Payment Method: Easypaisa","Account Title: Muhammad Talib","Easypaisa Account Number: 03304508593","","I have made the payment. I am attaching my transaction receipt screenshot here. Please verify my payment and confirm my tournament slot.","","Thank you."].join("\n");
 entryWhatsapp.href="https://wa.me/923137450054?text="+encodeURIComponent(message);
 var emailNotice=$("#registration-email-status");
 if(emailNotice)emailNotice.textContent=emailStatus==="yes"?"Your registration is saved in the manager panel and the email notification was sent.":"Your registration is saved in the manager panel. The email notification was not confirmed, but your entry is still recorded.";
}
var paymentOkay=$("#payment-ok");
if(paymentOkay){paymentOkay.addEventListener("click",function(){paymentOkay.textContent="UNDERSTOOD ✓";paymentOkay.disabled=true;var status=$("#payment-ok-status");if(status)status.textContent="Thank you. Please complete the transfer and send your receipt screenshot on WhatsApp.";});}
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
