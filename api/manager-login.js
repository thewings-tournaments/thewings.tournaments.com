
"use strict";
const {json,body,sameOrigin,rateLimit,compareSecret,setSession}=require("../lib/server");
module.exports=async function(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed."},{Allow:"POST"});
 if(!sameOrigin(req))return json(res,403,{error:"Request rejected."});
 const d=body(req)||{},name=String(d.managerName||"").trim(),code=String(d.accessCode||"");
 if(name!=="Ahmed Raza"||!code)return json(res,401,{error:"Access denied."});
 const expected=process.env.MANAGER_ACCESS_CODE;
 if(!expected||!/^[0-9]{6}$/.test(expected)||!process.env.SESSION_SECRET||process.env.SESSION_SECRET.length<32)return json(res,503,{error:"Manager security is not configured yet. Please contact the site owner."});
 try{
  if(!await rateLimit("consume_manager_login_attempt",req))return json(res,429,{error:"Too many attempts. Access is temporarily locked. Try again later."});
  if(!compareSecret(code,expected))return json(res,401,{error:"Incorrect access code."});
  setSession(res,req);return json(res,200,{ok:true,manager:"Ahmed Raza"});
 }catch(_){return json(res,503,{error:"Manager service is not ready. Please try again later."})}
};
