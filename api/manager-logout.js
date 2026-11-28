
"use strict";
const {json,clearSession}=require("../lib/server");
module.exports=async function(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed."},{Allow:"POST"});
 clearSession(res,req);return json(res,200,{ok:true});
};
