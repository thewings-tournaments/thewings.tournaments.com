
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
   var response=await fetch("/api/submit-entry",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify(payload)});
   var result=await response.json().catch(function(){return {};});
   if(!response.ok)throw new Error(result.error||"We could not submit your entry. Please try again.");
   try{sessionStorage.setItem("wingsEntryReference",result.reference||"ENTRY RECEIVED");}catch(e){}
   window.location.href="thank-you.html";
  }catch(err){fail(err.message||"Connection issue. Please try again.");submit.disabled=false;submit.textContent="Submit tournament entry ↗";}
 });
}
var reference=$("#entry-reference");
if(reference){try{reference.textContent=sessionStorage.getItem("wingsEntryReference")||"ENTRY RECEIVED";}catch(e){}}
var trigger=$("#manager-trigger"),gateway=$("#manager-gateway"),panel=$("#manager-panel");
if(!trigger||!gateway||!panel)return;
var clicks=0,lastClick=0,entries=[];
var selectStep=$('[data-gateway-step="select"]',gateway),codeStep=$('[data-gateway-step="code"]',gateway);
var loginForm=$("#manager-login-form"),codeInput=$("#manager-code"),loginButton=$("#manager-login-button"),gateError=$("#gate-error"),entryList=$("#entry-list"),managerMessage=$("#manager-message");
function openGateway(){gateway.hidden=false;selectStep.hidden=false;codeStep.hidden=true;gateError.textContent="";codeInput.value="";}
function closeGateway(){gateway.hidden=true;selectStep.hidden=false;codeStep.hidden=true;}
trigger.addEventListener("click",function(){
 var now=Date.now();if(now-lastClick>=1000)clicks=0;lastClick=now;clicks++;
 if(clicks===14){clicks=0;lastClick=0;openGateway();}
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
