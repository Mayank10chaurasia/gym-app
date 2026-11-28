import User from "../models/User.js";
import Profile from "../models/MemberProfile.js";
import Message from "../models/DirectMessage.js";
import wrap from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import __ihImport5 from "./portalUtilities.js";
import __ihImport6 from "../utils/accounts.js";
import __ihImport7 from "../services/emailService.js";
let __ihExport = {};





const {ok}=__ihImport5;
const {liveAccount,id}=__ihImport6;
const {assignedIds}=__ihImport5;
const {sendMail}=__ihImport7;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=x=>String(x);
async function contacts(user){
 const role=user.role,self=user._id, current=new Set(),previous=new Set();
 if(role==='ADMIN'){
  return (await User.find({role:{$in:['TRAINER','MEMBER']},...liveAccount}).select('name email role').sort({name:1}).lean()).map(p=>({...p,canSend:true,relationship:p.role}));
 }
 if(role==='TRAINER'){
  (await assignedIds(self,true)).forEach(x=>current.add(str(x)));
  const profiles=await Profile.find({'trainerHistory.trainer':self}).select('user').lean();
  profiles.forEach(p=>previous.add(str(p.user)));
 }else if(role==='MEMBER'){
  const p=await Profile.findOne({user:self}).select('trainer trainerHistory').lean();
  if(p?.trainer)current.add(str(p.trainer));
  (p?.trainerHistory||[]).forEach(h=>previous.add(str(h.trainer)));
 }
 const peerRole=role==='TRAINER'?'MEMBER':'TRAINER';
 const admins=(await User.find({role:'ADMIN',...liveAccount}).select('name email role').sort({name:1}).lean()).map(p=>({...p,canSend:true,relationship:'ADMIN'}));
 const people=await User.find({_id:{$in:[...new Set([...current,...previous])]},role:peerRole}).select('name email role active emailVerified approvalStatus deletedAt hold.active').sort({name:1}).lean();
 return [...admins,...people.map(p=>{
  const canSend=current.has(str(p._id))&&p.active!==false&&p.emailVerified===true&&p.approvalStatus==='APPROVED'&&!p.deletedAt&&!p.hold?.active;
  return {_id:p._id,name:p.name,email:p.email,role:p.role,canSend,relationship:canSend?'CURRENT_'+peerRole:'PREVIOUS_'+peerRole};
 })];
}
async function permitted(user,peer,write=false){
 if(!id(peer))throw new ApiError(400,'Invalid contact.');
 const person=(await contacts(user)).find(p=>str(p._id)===peer);
 if(!person||write&&!person.canSend)throw new ApiError(403,'This conversation is unavailable or read-only.');
 return person;
}
__ihExport.contacts=wrap(async(req,res)=>{
 const people=await contacts(req.user),ids=people.map(p=>p._id);
 const counts=await Message.aggregate([{$match:{recipient:req.user._id,sender:{$in:ids},readAt:null,inApp:{$ne:false}}},{$group:{_id:'$sender',count:{$sum:1}}}]);
 const map=new Map(counts.map(x=>[str(x._id),x.count]));
 ok(res,people.map(p=>({...p,unread:map.get(str(p._id))||0})));
});
__ihExport.unread=wrap(async(req,res)=>{const people=await contacts(req.user);ok(res,{count:await Message.countDocuments({recipient:req.user._id,sender:{$in:people.map(p=>p._id)},readAt:null,inApp:{$ne:false}})});});
__ihExport.list=wrap(async(req,res)=>{
 const peer=req.params.peer;await permitted(req.user,peer);
 const self=req.user._id,filter={$or:[{sender:self,recipient:peer},{sender:peer,recipient:self,inApp:{$ne:false}}]};
 if(req.query?.before){if(!id(req.query?.before))throw new ApiError(400,'Invalid history cursor.');filter._id={$lt:req.query?.before};}
 const rows=await Message.find(filter).sort({_id:-1}).limit(200).lean();
 ok(res,rows.reverse());
});
__ihExport.read=wrap(async(req,res)=>{
 await permitted(req.user,req.params.peer);
 await Message.updateMany({sender:req.params.peer,recipient:req.user._id,readAt:null,inApp:{$ne:false}},{$set:{readAt:new Date()}});
 ok(res,{updated:true});
});
__ihExport.send=wrap(async(req,res)=>{
 const peer=req.params.peer,person=await permitted(req.user,peer,true);
 const {body,kind='MESSAGE',videoUrl='',delivery='IN_APP',requestId}=req.body||{};
 if(typeof body!=='string'||!body.trim()||body.length>2000||!['MESSAGE','WORKOUT_REMINDER','HABIT_CHECK_IN','FORM_CHECK'].includes(kind))throw new ApiError(400,'Enter a valid message.');
 if(kind==='WORKOUT_REMINDER'&&req.user.role!=='TRAINER')throw new ApiError(403,'Only trainers can send workout reminders.');
 if(!['IN_APP','EMAIL','BOTH'].includes(delivery)||(req.user.role!=='ADMIN'&&delivery!=='IN_APP'))throw new ApiError(403,'Delivery method unavailable.');
 if(requestId!==undefined&&(typeof requestId!=='string'||!/^[-a-zA-Z0-9]{16,80}$/.test(requestId)))throw new ApiError(400,'Invalid request ID.');
 if(videoUrl){
  let url;
  try{url=new URL(videoUrl)}catch{}
  if(kind!=='FORM_CHECK'||typeof videoUrl!=='string'||videoUrl.length>1500||url?.protocol!=='https:'||url.username||url.password)throw new ApiError(400,'Enter a valid HTTPS video link.');
 }
 let row;
 try{row=await Message.create({sender:req.user._id,recipient:peer,body:body.trim(),kind,videoUrl,inApp:delivery!=='EMAIL',emailStatus:delivery==='IN_APP'?'NOT_REQUESTED':'PENDING',...(requestId?{requestId}:{})});}
 catch(e){if(e.code===11000&&requestId){const existing=await Message.findOne({sender:req.user._id,recipient:peer,requestId});if(existing)return ok(res,existing);}throw e;}
 if(delivery!=='IN_APP'){
  let accepted=false;
  try{const info=await sendMail(person.email,'IRON HOUSE - Message from administration',`<p>${esc(body.trim()).replace(/\n/g,'<br>')}</p>`);accepted=!!info.accepted?.length;}catch{}
  row.emailStatus=accepted?'SENT':'FAILED';await Message.updateOne({_id:row._id},{$set:{emailStatus:row.emailStatus}});
 }
 ok(res,row,201);
});

export default __ihExport;
export { __ihExport as "module.exports" };
