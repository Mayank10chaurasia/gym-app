import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import __ihImport2 from "../services/activityNotifications.js";
let __ihExport = {};


const {safe}=__ihImport2;
__ihExport.leave=async(req,res)=>{
 const actor=req.user;
 if(!['MEMBER','TRAINER'].includes(actor.role))return res.status(403).json({success:false,message:'Administrators cannot leave through this option.'});
 const {confirm,message=''}=req.body||{};
 if(confirm!==true||typeof message!=='string'||message.length>2000)return res.status(400).json({success:false,message:'Confirm that you want to leave. Message must be at most 2,000 characters.'});
 const now=new Date();
 const user=await User.findOneAndUpdate({_id:actor._id,role:actor.role,deletedAt:null,active:true,approvalStatus:'APPROVED',emailVerified:true},{$set:{deletedAt:now,archivedReason:message.trim()||'Voluntarily left the gym',archiveSource:'SELF',active:false,refreshTokens:[]},$unset:{verification:1,passwordReset:1,invitationTokenHash:1,invitationExpires:1}},{new:true}).select('_id name role deletedAt');
 if(!user)return res.status(409).json({success:false,message:'Account already inactive or unavailable.'});
 // Only administrators see the departure message; related accounts receive a neutral update.
 try{
  const recipients=[];
  if(actor.role==='TRAINER'){
   const members=await MemberProfile.find({trainer:actor._id}).distinct('user');
   for(const id of members)recipients.push({id,message:'Your previous trainer has left the gym. Contact administration for a new trainer.',link:'/member/trainer'});
  }else{
   const p=await MemberProfile.findOne({user:actor._id}).select('trainer').lean();
   if(p?.trainer)recipients.push({id:p.trainer,message:'A member assigned to you has left the gym.',link:'/trainer/members'});
  }
  await safe({actor,kind:'leave',eventId:String(user._id)+'|'+now.toISOString(),title:actor.role==='TRAINER'?'Trainer left the gym':'Member left the gym',adminMessage:actor.name+' has left the gym.'+(message.trim()?' Message: '+message.trim():''),adminLink:'/admin/'+(actor.role==='TRAINER'?'trainers':'members'),recipients});
 }catch(e){console.error('[leave-notification]',e.message)}
 res.json({success:true,message:'You have left the gym. Your existing records are retained by the gym.'});
};

export default __ihExport;
export { __ihExport as "module.exports" };
