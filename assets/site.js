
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
   if(!emailSent&&!databaseSaved)throw new Error(databaseResult.message||emailResult.message||"Neither email delivery nor manager registration could be confirmed.");
   try{
    sessionStorage.setItem("wingsEntryReference",reference);
    sessionStorage.setItem("wingsEntryEmailStatus",emailSent?"sent":"failed");
    sessionStorage.setItem("wingsEntryDatabaseStatus",databaseSaved?"saved":"not-saved");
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
   if(!response.ok||result.success!==true)throw new Error(result.message||"The message could not be sent. Please try again.");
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
 var emailStatus=$("#entry-email-status"),mailState="";
 try{mailState=sessionStorage.getItem("wingsEntryEmailStatus")||"";}catch(e){}
 var databaseState="";try{databaseState=sessionStorage.getItem("wingsEntryDatabaseStatus")||"";}catch(e){}
  if(emailStatus){
   if(mailState==="sent"&&databaseState==="saved")emailStatus.textContent="Your entry is saved for manager review and the email notification was sent.";
   else if(mailState==="sent"&&databaseState!=="saved")emailStatus.textContent="Your entry email was sent to the tournament team. The online manager database is not connected yet, so the team may need to review this email manually. No slot is booked until the manager confirms it.";
   else if(mailState!=="sent"&&databaseState==="saved")emailStatus.textContent="Your entry is safely saved for manager review, but email delivery could not be confirmed. Please do not submit the same entry again.";
   else emailStatus.textContent="";
  }
}
var trigger=$("#manager-trigger"),gateway=$("#manager-gateway"),panel=$("#manager-panel");
if(!trigger||!gateway||!panel)return;
var clicks=0,lastClick=0,entries=[];
var selectStep=$('[data-gateway-step="select"]',gateway),codeStep=$('[data-gateway-step="code"]',gateway);
var loginForm=$("#manager-login-form"),codeInput=$("#manager-code"),loginButton=$("#manager-login-button"),gateError=$("#gate-error"),entryList=$("#entry-list"),managerMessage=$("#manager-message");
function openGateway(){gateway.hidden=false;selectStep.hidden=false;codeStep.hidden=true;gateError.textContent="";codeInput.value="";}
function closeGateway(){gateway.hidden=true;selectStep.hidden=false;codeStep.hidden=true;}
function countManagerClick(){
 var now=Date.now();
 if(now-lastClick>=1000)clicks=0;
 lastClick=now;
 clicks++;
 if(clicks===14){
  clicks=0;lastClick=0;openGateway();
  var firstOption=$("#select-ahmed");
  if(firstOption)firstOption.focus();
 }
}
trigger.addEventListener("click",countManagerClick);
trigger.addEventListener("keydown",function(event){
 if(event.key==="Enter"||event.key===" "){
  event.preventDefault();
  countManagerClick();
 }
});
$("#gateway-close").addEventListener("click",closeGateway);
gateway.addEventListener("click",function(e){if(e.target===gateway)closeGateway();});
$("#select-ahmed").addEventListener("click",function(){selectStep.hidden=true;codeStep.hidden=false;codeInput.focus();});
$("#gateway-back").addEventListener("click",function(){codeStep.hidden=true;selectStep.hidden=false;gateError.textContent="";codeInput.value="";});
loginForm.addEventListener("submit",async function(e){
 e.preventDefault();gateError.textContent="";loginButton.disabled=true;loginButton.textContent="Verifying…";
 try{
  var response=await fetch("/api/manager-login",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({managerName:"Ahmed Raza",accessCode:codeInput.value})});
  var result=await response.json().catch(function(){return {};});
  if(response.status===404)throw new Error("The secure manager backend is not connected to this GitHub Pages site yet. Vercel and Supabase setup is required before Ahmed Raza can log in.");
  if(!response.ok)throw new Error(result.error||"Access denied.");
  codeInput.value="";closeGateway();panel.hidden=false;document.body.style.overflow="hidden";await loadEntries();
 }catch(err){gateError.textContent=err.message||"Access denied.";codeInput.value="";codeInput.focus();}
 finally{loginButton.disabled=false;loginButton.textContent="Enter panel ↗";}
});
$("#manager-refresh").addEventListener("click",loadEntries);
$("#manager-logout").addEventListener("click",async function(){
 try{await fetch("/api/manager-logout",{method:"POST",credentials:"same-origin",cache:"no-store"});}catch(e){}
 panel.hidden=true;document.body.style.overflow="";entries=[];
});
$("#entry-search").addEventListener("input",renderEntries);
async function loadEntries(){
 managerMessage.textContent="Loading entries…";entryList.replaceChildren();
 try{
  var response=await fetch("/api/manager-entries",{method:"GET",credentials:"same-origin",cache:"no-store"});
  var result=await response.json().catch(function(){return {};});
  if(response.status===401){panel.hidden=true;document.body.style.overflow="";openGateway();throw new Error("Manager session expired. Please verify again.");}
  if(response.status===404)throw new Error("Manager API unavailable on GitHub Pages. The secure backend must be deployed to Vercel.");
  if(!response.ok)throw new Error(result.error||"Could not load entries.");
  entries=Array.isArray(result.entries)?result.entries:[];managerMessage.textContent="Entries updated.";updateStats();renderEntries();
 }catch(err){
  managerMessage.textContent=err.message||"Unable to load entries.";
  if(!entryList.children.length){var empty=document.createElement("div");empty.className="empty-entries";empty.textContent="Could not load applications. Check backend setup and refresh.";entryList.append(empty);}
 }
}
function updateStats(){
 $("#stat-total").textContent=String(entries.length);
 $("#stat-pending").textContent=String(entries.filter(function(x){return x.status==="pending";}).length);
 $("#stat-booked").textContent=String(entries.filter(function(x){return x.assigned_slot!==null&&x.assigned_slot!==undefined;}).length);
}
function addText(parent,tag,cls,value){
 var el=document.createElement(tag);if(cls)el.className=cls;el.textContent=value==null?"":String(value);parent.append(el);return el;
}
function renderEntries(){
 var q=String($("#entry-search").value||"").trim().toLowerCase();
 var filtered=entries.filter(function(x){return [x.reference,x.full_name,x.ign,x.uid,x.whatsapp,x.tournament,x.team].join(" ").toLowerCase().includes(q);});
 entryList.replaceChildren();
 if(!filtered.length){var blank=document.createElement("div");blank.className="empty-entries";blank.textContent=entries.length?"No entries match your search.":"No entries have been submitted yet.";entryList.append(blank);return;}
 filtered.forEach(function(entry){
  var card=document.createElement("article");card.className="entry-card";
  var person=document.createElement("div");addText(person,"div","entry-label",entry.reference||"ENTRY");addText(person,"strong","",entry.full_name);addText(person,"small","",entry.ign+" · UID "+entry.uid);addText(person,"small","",entry.team?"Team: "+entry.team:entry.tournament);
  var mode=document.createElement("div");addText(mode,"div","entry-label","Tournament");addText(mode,"strong","",entry.tournament);addText(mode,"small","",new Date(entry.created_at).toLocaleString());
  var contact=document.createElement("div");addText(contact,"div","entry-label","Contact");addText(contact,"strong","",entry.whatsapp);addText(contact,"small","",entry.email||"No email supplied");if(entry.teammates)addText(contact,"small","","Team: "+entry.teammates);
  var current=document.createElement("div");addText(current,"div","entry-label","Current status");addText(current,"strong","",String(entry.status||"pending").toUpperCase());addText(current,"small","",entry.assigned_slot?"Slot #"+entry.assigned_slot:"No slot assigned");
  var controls=document.createElement("div");controls.className="entry-controls";
  var status=document.createElement("select");status.setAttribute("aria-label","Entry status");
  [["pending","Pending"],["confirmed","Confirmed"],["waitlisted","Waitlisted"],["rejected","Rejected"]].forEach(function(pair){var o=document.createElement("option");o.value=pair[0];o.textContent=pair[1];status.append(o);});
  status.value=entry.status||"pending";
  var slot=document.createElement("input");slot.type="number";slot.min="1";slot.max="9999";slot.placeholder="Slot #";slot.setAttribute("aria-label","Slot number");slot.value=entry.assigned_slot==null?"":String(entry.assigned_slot);
  var save=document.createElement("button");save.type="button";save.textContent="Save / book slot";save.addEventListener("click",function(){saveEntry(entry.id,status.value,slot.value,save);});
  controls.append(status,slot,save);card.append(person,mode,contact,current,controls);entryList.append(card);
 });
}
async function saveEntry(id,status,slotValue,button){
 var slot=slotValue===""?null:Number(slotValue);
 if(status==="confirmed"&&(!Number.isInteger(slot)||slot<1||slot>9999)){managerMessage.textContent="Enter a valid slot number before confirming.";return;}
 if(slot!==null&&(!Number.isInteger(slot)||slot<1||slot>9999)){managerMessage.textContent="Slot number must be between 1 and 9999.";return;}
 button.disabled=true;button.textContent="Saving…";
 try{
  var response=await fetch("/api/manager-update-entry",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({id:id,status:status,slotNumber:slot})});
  var result=await response.json().catch(function(){return {};});if(!response.ok)throw new Error(result.error||"Could not update this entry.");
  managerMessage.textContent=slot===null?"Entry updated: "+status+".":"Slot #"+slot+" booked successfully.";await loadEntries();
 }catch(err){managerMessage.textContent=err.message||"Update failed.";button.disabled=false;button.textContent="Save / book slot";}
}
})();
