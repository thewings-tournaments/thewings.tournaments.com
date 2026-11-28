
"use strict";
const {json,db,managerSession}=require("../lib/server");
module.exports=async function(req,res){
 if(req.method!=="GET")return json(res,405,{error:"Method not allowed."},{Allow:"GET"});
 if(!managerSession(req))return json(res,401,{error:"Manager session required."});
 try{
  const entries=await db("tournament_entries?select=id,reference,created_at,tournament,format,full_name,team,ign,uid,whatsapp,email,teammates,notes,status,assigned_slot&order=created_at.desc&limit=500");
  return json(res,200,{entries:Array.isArray(entries)?entries:[]});
 }catch(_){return json(res,503,{error:"Could not load entries. Check the database setup."})}
};
