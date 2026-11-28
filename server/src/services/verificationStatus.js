import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import __ihImport3 from "./verificationExpiry.js";
let __ihExport;



const {deadline} = __ihImport3;
const audience = 'ironhouse-registration-status';
const roles = ['MEMBER','TRAINER'];
function key() {
 const secret = process.env.ACCESS_TOKEN_SECRET;
 if (!secret) throw new Error('ACCESS_TOKEN_SECRET is required');
 return crypto.createHmac('sha256', secret).update(audience).digest();
}
function ticket(user) {
 return jwt.sign({purpose: audience}, key(), {subject:String(user._id),audience,algorithm:'HS256',expiresIn:'7d'});
}
function state(user) {
 if (!user || !roles.includes(user.role) || user.deletedAt || user.approvalStatus==='REJECTED') return 'UNAVAILABLE';
 if (!user.emailVerified) return user.approvalStatus==='PENDING' && deadline(user)>new Date() ? 'UNVERIFIED' : 'UNAVAILABLE';
 if (user.hold?.active || user.active===false) return 'ON_HOLD';
 return user.approvalStatus==='APPROVED' ? 'APPROVED' : 'PENDING_APPROVAL';
}
function completion(user) {
 return {email:user.email, status:state({...((typeof user.toObject==="function")?user.toObject():user),emailVerified:true}),statusToken:ticket(user)};
}
async function check(req,res) {
 res.set('Cache-Control','no-store');
 const token=req.body?.statusToken;
 let payload;
 try {
  if(typeof token!=='string'||token.length>2048)throw new Error();
  payload=jwt.verify(token,key(),{audience,algorithms:['HS256']});
  if(payload.purpose!==audience||! /^[a-f0-9]{24}$/i.test(payload.sub||''))throw new Error();
 } catch {return res.status(400).json({success:false,message:'Registration status session expired. Please sign in again.'});}
 const user=await User.findById(payload.sub).select('emailVerified role approvalStatus active hold deletedAt createdAt').lean();
 return res.json({success:true,data:{status:state(user)}});
}
__ihExport={ticket,state,completion,check};

export default __ihExport;
export { __ihExport as "module.exports" };
