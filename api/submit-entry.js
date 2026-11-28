
"use strict";
const crypto=require("node:crypto");
const {json,body,sameOrigin,db,rateLimit,clean}=require("../lib/server");
module.exports=async function(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed."},{Allow:"POST"});
 if(!sameOrigin(req))return json(res,403,{error:"Request rejected."});
 try{
  const d=body(req);if(!d)return json(res,400,{error:"Invalid form submission."});
  if(clean(d.website,120))return json(res,400,{error:"Invalid submission."});
  if(!await rateLimit("consume_public_entry_attempt",req))return json(res,429,{error:"Too many submissions. Please try again later."});
  const tournament=clean(d.tournament,30),formats={"BR Solo":"Solo","BR Duo":"Duo","BR Squad":"Squad","Clash Squad":"Squad"};
  if(!Object.prototype.hasOwnProperty.call(formats,tournament))return json(res,400,{error:"Select a valid tournament format."});
  const full_name=clean(d.fullName,70),team=clean(d.team,40),ign=clean(d.ign,30),uid=clean(d.uid,15);
  const whatsapp=clean(d.whatsapp,24),email=clean(d.email,100).toLowerCase(),teammates=clean(d.teammates,900),notes=clean(d.notes,500);
  if(full_name.length<2)return json(res,400,{error:"Enter the player or team leader name."});
  if(!ign)return json(res,400,{error:"Enter your in-game name."});
  if(!/^[0-9]{6,15}$/.test(uid))return json(res,400,{error:"Enter a valid 6 to 15 digit Free Fire UID."});
  const phone=whatsapp.replace(/\D/g,"");if(phone.length<8||phone.length>16)return json(res,400,{error:"Enter a valid WhatsApp number with country code."});
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(res,400,{error:"Enter a valid email address."});
  if((tournament==="BR Duo"||tournament==="BR Squad"||tournament==="Clash Squad")&&!teammates)return json(res,400,{error:"Add teammate IGN and UID details for this team format."});
  const reference="TW-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+crypto.randomBytes(3).toString("hex").toUpperCase();
  const inserted=await db("tournament_entries?select=id,reference,created_at",{method:"POST",prefer:"return=representation",body:[{reference,tournament,format:formats[tournament],full_name,team,ign,uid,whatsapp,email,teammates,notes,status:"pending"}]});
  if(!Array.isArray(inserted)||!inserted[0])throw new Error("ENTRY_SAVE_FAILED");
  let notificationSent=false;
  if(process.env.RESEND_API_KEY&&process.env.RESEND_FROM_EMAIL){
   try{
    const text=["New THE WINGS TOURNAMENTS entry","Reference: "+reference,"Player: "+full_name,"IGN: "+ign,"UID: "+uid,"Tournament: "+tournament,"Team: "+(team||"Not supplied"),"WhatsApp: "+whatsapp,"Email: "+(email||"Not supplied"),"Teammates: "+(teammates||"Not supplied"),"Notes: "+(notes||"Not supplied")].join("\n");
    const mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.RESEND_FROM_EMAIL,to:["thewings.tournaments@gmail.com"],subject:"New tournament entry · "+reference,text,reply_to:email||undefined})});
    notificationSent=mail.ok;
   }catch(_){notificationSent=false}
  }
  return json(res,201,{ok:true,reference,notificationSent});
 }catch(err){
  if(err.message==="DATABASE_NOT_CONFIGURED"||err.message==="SESSION_SECRET_NOT_CONFIGURED")return json(res,503,{error:"Tournament entries are not connected yet. Please contact the tournament team."});
  return json(res,500,{error:"We could not save your entry right now. Please try again later."});
 }
};
