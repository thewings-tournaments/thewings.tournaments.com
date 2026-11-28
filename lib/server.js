
"use strict";
const crypto=require("node:crypto");
function json(res,status,data,headers){
 res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");
 res.setHeader("Cache-Control","no-store, private");res.setHeader("X-Content-Type-Options","nosniff");
 if(headers)Object.entries(headers).forEach(([k,v])=>res.setHeader(k,v));res.end(JSON.stringify(data));
}
function body(req){
 if(req.body&&typeof req.body==="object")return req.body;
 if(typeof req.body==="string"){try{return JSON.parse(req.body)}catch(_){return null}}
 return null;
}
function sameOrigin(req){
 if(!req.headers.origin)return false;
 try{const host=String(req.headers["x-forwarded-host"]||req.headers.host||"").split(",")[0].trim().toLowerCase();return new URL(req.headers.origin).host.toLowerCase()===host}catch(_){return false}
}
function config(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)throw new Error("DATABASE_NOT_CONFIGURED");
 return {url:url.replace(/\/+$/,""),key};
}
async function db(path,opts){
 const cfg=config(),o=opts||{},headers={"apikey":cfg.key,"Content-Type":"application/json","Accept":"application/json"};
 if(o.prefer)headers.Prefer=o.prefer;
 const response=await fetch(cfg.url+"/rest/v1/"+path,{method:o.method||"GET",headers,body:o.body===undefined?undefined:JSON.stringify(o.body)});
 const raw=await response.text();let data=null;try{data=raw?JSON.parse(raw):null}catch(_){data=raw}
 if(!response.ok){const e=new Error(typeof data==="object"&&data?(data.message||data.details||"Database request failed"):"Database request failed");e.status=response.status;e.code=typeof data==="object"&&data?data.code:null;throw e}
 return data;
}
function ipHash(req){
 const secret=process.env.IP_HASH_SECRET||process.env.SESSION_SECRET;if(!secret)throw new Error("SESSION_SECRET_NOT_CONFIGURED");
 const ip=String(req.headers["x-vercel-forwarded-for"]||req.headers["x-real-ip"]||req.headers["x-forwarded-for"]||"unknown").split(",")[0].trim();
 return crypto.createHmac("sha256",secret).update(ip).digest("hex");
}
function secure(req){return String(req.headers["x-forwarded-proto"]||"").split(",")[0].trim()==="https"||process.env.VERCEL==="1"}
function setSession(res,req){
 const secret=process.env.SESSION_SECRET;if(!secret||secret.length<32)throw new Error("SESSION_SECRET_NOT_CONFIGURED");
 const p=Buffer.from(JSON.stringify({sub:"Ahmed Raza",role:"manager",exp:Date.now()+21600000})).toString("base64url");
 const sig=crypto.createHmac("sha256",secret).update(p).digest("base64url");
 res.setHeader("Set-Cookie","tw_manager_session="+p+"."+sig+"; HttpOnly; SameSite=Strict; Path=/; Max-Age=21600"+(secure(req)?"; Secure":""));
}
function clearSession(res,req){res.setHeader("Set-Cookie","tw_manager_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"+(secure(req)?"; Secure":""))}
function managerSession(req){
 const secret=process.env.SESSION_SECRET;if(!secret||secret.length<32)return false;
 const c=String(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("tw_manager_session="));if(!c)return false;
 const parts=c.slice("tw_manager_session=".length).split(".");if(parts.length!==2)return false;
 const expected=crypto.createHmac("sha256",secret).update(parts[0]).digest();let supplied;
 try{supplied=Buffer.from(parts[1],"base64url")}catch(_){return false}
 if(supplied.length!==expected.length||!crypto.timingSafeEqual(supplied,expected))return false;
 try{const v=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8"));return v.sub==="Ahmed Raza"&&v.role==="manager"&&Number(v.exp)>Date.now()}catch(_){return false}
}
async function rateLimit(name,req){return await db("rpc/"+name,{method:"POST",body:{p_ip_hash:ipHash(req)}})===true}
function compareSecret(input,expected){
 const a=crypto.createHash("sha256").update(String(input||""),"utf8").digest(),b=crypto.createHash("sha256").update(String(expected||""),"utf8").digest();
 return crypto.timingSafeEqual(a,b)&&String(input||"").length>0;
}
function clean(v,max){return String(v==null?"":v).replace(/\u0000/g,"").trim().slice(0,max)}
module.exports={json,body,sameOrigin,db,setSession,clearSession,managerSession,rateLimit,compareSecret,clean};
