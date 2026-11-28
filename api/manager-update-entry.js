
"use strict";
const {json,body,sameOrigin,db,managerSession}=require("../lib/server");
module.exports=async function(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed."},{Allow:"POST"});
 if(!sameOrigin(req))return json(res,403,{error:"Request rejected."});
 if(!managerSession(req))return json(res,401,{error:"Manager session required."});
 const d=body(req)||{},id=String(d.id||""),status=String(d.status||"");
 const slot=status==="confirmed"?(d.slotNumber===null||d.slotNumber===""?null:Number(d.slotNumber)):null;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return json(res,400,{error:"Invalid entry reference."});
 if(!["pending","confirmed","waitlisted","rejected"].includes(status))return json(res,400,{error:"Invalid entry status."});
 if(slot!==null&&(!Number.isInteger(slot)||slot<1||slot>9999))return json(res,400,{error:"Slot number must be between 1 and 9999."});
 if(status==="confirmed"&&slot===null)return json(res,400,{error:"A slot number is required to confirm this entry."});
 try{
  if(slot!==null){await db("rpc/assign_entry_slot",{method:"POST",body:{p_entry_id:id,p_slot:slot}})}
  else{
   const result=await db("tournament_entries?id=eq."+encodeURIComponent(id),{method:"PATCH",prefer:"return=representation",body:{status,assigned_slot:null,updated_at:new Date().toISOString()}});
   if(!Array.isArray(result)||!result.length)return json(res,404,{error:"Entry not found."});
  }
  return json(res,200,{ok:true});
 }catch(err){
  if(err.code==="23505"||String(err.message||"").includes("SLOT_ALREADY_TAKEN"))return json(res,409,{error:"This slot is already booked for this tournament. Choose another slot."});
  if(err.status===404)return json(res,404,{error:"Entry not found."});
  return json(res,503,{error:"Could not update this entry. Refresh and try again."});
 }
};
