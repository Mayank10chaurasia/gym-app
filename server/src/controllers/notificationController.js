import Payment from "../models/Payment.js";
import Membership from "../models/Membership.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import __ihImport4 from "../services/emailService.js";
import __ihImport5 from "../services/activityNotifications.js";
let __ihExport = {};
const {sendMail}=__ihImport4;
const eligible={approvalStatus:'APPROVED',emailVerified:true,role:{$in:['MEMBER','TRAINER']},deletedAt:null,active:{$ne:false},'hold.active':{$ne:true}};const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
__ihExport.notifications=async(req,res)=>res.json({success:true,data:await Notification.find({origin:{$ne:'SYSTEM'}}).populate('recipient','name email role').sort({createdAt:-1}).limit(200).lean()});
__ihExport.recipients=async(req,res)=>res.json({success:true,data:await User.find(eligible).select('name email role').sort({name:1}).lean()});
__ihExport.notify=async(req,res)=>{const {scope='CUSTOM',recipients,recipient,category='GENERAL',title,message,channels=['IN_APP'],requestId}=req.body||{};if(!['ALL','MEMBER','TRAINER','CUSTOM'].includes(scope)||!['GENERAL','MEMBERSHIP','PAYMENT','WORKOUT','DIET','OTHER'].includes(category)||typeof title!=='string'||!title.trim()||title.length>120||typeof message!=='string'||!message.trim()||message.length>2000||!Array.isArray(channels)||!channels.length||channels.some(c=>!['IN_APP','EMAIL'].includes(c))||typeof requestId!=='string'||!/^[-a-zA-Z0-9]{16,80}$/.test(requestId))return res.status(400).json({success:false,message:'Invalid notification details.'});const filter={...eligible};if(scope==='CUSTOM'){const ids=recipients||[recipient];if(!Array.isArray(ids)||!ids.length||ids.some(id=>typeof id!=='string'||!/^[a-f0-9]{24}$/i.test(id)))return res.status(400).json({success:false,message:'Select recipients.'});filter._id={$in:[...new Set(ids)]};}else if(scope!=='ALL')filter.role=scope;const people=await User.find(filter).select('name email role').lean();if(!people.length)return res.status(400).json({success:false,message:'No eligible recipients.'});let sent=0,failed=0,skipped=0,created=0;for(const person of people){let row;try{row=await Notification.create({recipient:person._id,createdBy:req.user._id,title:title.trim(),message:message.trim(),category,channels:[...new Set(channels)],requestId,emailStatus:channels.includes('EMAIL')?'PENDING':'NOT_REQUESTED',inApp:channels.includes('IN_APP')});created++;}catch(e){if(e.code===11000){skipped++;continue}throw e}if(channels.includes('EMAIL')){let ok=false;try{const info=await sendMail(person.email,'IRON HOUSE - '+title.trim(),`<p>Hello ${esc(person.name)},</p><p>${esc(message).replace(/\n/g,'<br>')}</p>`);ok=!!info.accepted?.length}catch{}await Notification.updateOne({_id:row._id},{$set:{emailStatus:ok?'SENT':'FAILED'}});ok?sent++:failed++;}}res.json({success:true,data:{recipients:people.length,created,sent,failed,skipped}});};
__ihExport.reminders=async(req,res)=>{const now=new Date(),end=new Date(+now+7*86400000);const memberships=await Membership.find({status:'ACTIVE',$or:[{expiryDate:{$gte:now,$lte:end}},{nextDueDate:{$lte:end,$ne:null}}]}).populate('member','name email').lean();const totals=await Payment.aggregate([{$match:{status:'COMPLETED',membership:{$in:memberships.map(m=>m._id)}}},{$group:{_id:'$membership',paid:{$sum:'$amount'}}}]);const paid=new Map(totals.map(x=>[String(x._id),x.paid]));res.json({success:true,data:memberships.filter(m=>m.member).map(m=>({member:m.member,expiryDate:m.expiryDate,nextDueDate:m.nextDueDate,outstanding:Math.max(0,Math.round((Number(m.totalFee??m.amount??0)-(paid.get(String(m._id))||0))*100)/100)}))});};
const {reminders:generateReminders}=__ihImport5;
const mineFilter=req=>({recipient:req.user._id,inApp:{$ne:false}});
const lastReminderCheck=new Map();
async function refreshReminders(req){
 const id=String(req.user._id),now=Date.now();
 if((lastReminderCheck.get(id)||0)>now-120000)return;
 lastReminderCheck.set(id,now);if(lastReminderCheck.size>2000)for(const [key,t] of lastReminderCheck)if(t<now-120000)lastReminderCheck.delete(key);
 try{await generateReminders(req.user)}catch(e){lastReminderCheck.delete(id);console.error('[notification-reminders]',e.message)}
}
__ihExport.mine=async(req,res)=>{const announcements=req.query.announcements==='true';if(!announcements)await refreshReminders(req);res.json({success:true,data:await Notification.find({...mineFilter(req),...(announcements?{origin:'MANUAL'}:{})}).select('title message category read createdAt link origin').sort({createdAt:-1}).limit(announcements?4:200).lean()})};
__ihExport.unread=async(req,res)=>{await refreshReminders(req);res.json({success:true,data:{count:await Notification.countDocuments({...mineFilter(req),read:{$ne:true}})}})};
__ihExport.markRead=async(req,res)=>{if(!/^[a-f0-9]{24}$/i.test(req.params.id))return res.status(400).json({success:false,message:'Invalid notification ID'});const r=await Notification.updateOne({...mineFilter(req),_id:req.params.id},{$set:{read:true}});if(!r.matchedCount)return res.status(404).json({success:false,message:'Notification not found'});res.json({success:true});};
__ihExport.markAllRead=async(req,res)=>{await Notification.updateMany({...mineFilter(req),read:{$ne:true}},{$set:{read:true}});res.json({success:true});};


export default __ihExport;
export { __ihExport as "module.exports" };
