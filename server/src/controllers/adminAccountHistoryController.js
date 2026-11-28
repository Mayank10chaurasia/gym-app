import __ihImport0 from "../services/planHistory.js";
import wrap from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import Salary from "../models/TrainerSalary.js";
import Attendance from "../models/Attendance.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietAssignment from "../models/DietAssignment.js";
import Progress from "../models/Progress.js";
import Enquiry from "../models/Enquiry.js";
import ledger from "../services/paymentLedger.js";
import __ihImport14 from "./portalUtilities.js";
let __ihExport = {};
const {historyView}=__ihImport0;
// Admin-only historical account lookup. Never creates/reinstates a login account.













const {salaryView}=__ihImport14;
const fields='name email phone role active approvalStatus emailVerified invitationExpires hold createdAt deletedAt archivedReason archiveSource trainerApplication';
const obj=v=>String(v?._id||v||'');
const former=role=>role==='TRAINER'?'Former Trainer':role==='MEMBER'?'Former Member':'Historical Person';
const escapeRegex=s=>String(s).replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const status=u=>u?.historicalOnly||u?.deletedAt?former(u.role):u?.hold?.active?'On Hold':u?.active===false?'Inactive':u?.approvalStatus==='APPROVED'?(u.emailVerified?'Active':'Invitation Pending'):u?.approvalStatus||'Unknown';
async function orphanAccounts(role){
 // Use role evidence only. Attendance records may belong to either member or trainer.
 const [members, trainers, attendance]=await Promise.all([
  Promise.all([Payment.distinct('member'),Membership.distinct('member'),WorkoutAssignment.distinct('member'),DietAssignment.distinct('member'),Progress.distinct('member'),MemberProfile.distinct('user')]),
  Promise.all([Salary.distinct('trainer'),MemberProfile.distinct('trainer'),MemberProfile.distinct('trainerHistory.trainer')]),
  Attendance.aggregate([{$sort:{createdAt:1}},{$group:{_id:'$member',name:{$last:'$personName'},email:{$last:'$personEmail'},role:{$last:'$personRole'}}}]),
 ]);
 const memberSet=new Set(members.flat().filter(Boolean).map(String)),trainerSet=new Set(trainers.flat().filter(Boolean).map(String));
 const snapshots=new Map(attendance.filter(a=>a._id).map(a=>[obj(a._id),a]));
 const ids=[...new Set([...memberSet,...trainerSet,...snapshots.keys()])].filter(mongoose.isValidObjectId);
 if(!ids.length)return [];
 const found=new Set((await User.find({_id:{$in:ids}}).distinct('_id')).map(String));
 const missing=ids.filter(id=>!found.has(id));
 if(!missing.length)return [];
 const payments=await Payment.find({member:{$in:missing},$or:[{memberName:{$exists:true,$ne:''}},{memberEmail:{$exists:true,$ne:''}}]}).select('member memberName memberEmail').sort({paymentDate:-1}).lean();
 const names=new Map();
 for(const p of payments)if(!names.has(obj(p.member)))names.set(obj(p.member),p);
 return missing.map(id=>{
   const snapshot=snapshots.get(id), payment=names.get(id);
   const inferred=trainerSet.has(id)&&!memberSet.has(id)?'TRAINER':memberSet.has(id)&&!trainerSet.has(id)?'MEMBER':!memberSet.has(id)&&!trainerSet.has(id)&&['MEMBER','TRAINER'].includes(snapshot?.role)?snapshot.role:'UNKNOWN';
   return {_id:id,name:payment?.memberName||snapshot?.name||former(inferred)+' · '+id.slice(-6).toUpperCase(),email:payment?.memberEmail||snapshot?.email||'',role:inferred,historicalOnly:true,active:false,accountStatus:'FORMER',createdAt:null,deletedAt:null};
 }).filter(u=>!role||u.role===role||(role==='MEMBER'&&u.role==='UNKNOWN'));
}

// Preserve the original reference ID when a legacy account was physically removed.
async function attachPeople(rows,key,role){
 const ids=[...new Set(rows.map(r=>obj(r[key])).filter(mongoose.isValidObjectId))];
 const live=await User.find({_id:{$in:ids}}).select('name email role deletedAt').lean();
 const people=new Map(live.map(u=>[obj(u._id),u]));
 if(ids.some(id=>!people.has(id)))for(const u of await orphanAccounts(role))people.set(obj(u._id),u);
 return rows.map(r=>({...r,[key+'Id']:r[key],[key]:people.get(obj(r[key]))||{_id:r[key],name:r.memberName||former(role),email:r.memberEmail||'',role,historicalOnly:true}}));
}
async function lookupPerson(id){
 const u=await User.findById(id).select(fields).lean();
 if(u&&['MEMBER','TRAINER'].includes(u.role))return {...u,accountStatus:u.deletedAt?'FORMER':u.active===false?'INACTIVE':'ACTIVE'};
 if(u)return null;
 return (await orphanAccounts()).find(p=>obj(p._id)===String(id))||null;
}
async function detail(id){
 const u=await lookupPerson(id);if(!u)return null;
 const [profile,memberships,payments,salaries,attendance,workouts,diets,progress,assignedProfiles,enquiries]=await Promise.all([
  MemberProfile.findOne({user:id}).populate('trainer','name email role deletedAt').populate('trainerHistory.trainer','name email role deletedAt').lean(),
  Membership.find({member:id}).populate('plan','name benefits description').sort({startDate:-1}).lean(),
  Payment.find({member:id}).select('amount paymentDate method transactionReference status planName membership memberName memberEmail balanceAfter').sort({paymentDate:-1}).lean(),
  Salary.find({trainer:id}).sort({month:-1}).lean(),
  Attendance.find({member:id}).populate('markedBy','name role deletedAt').sort({date:-1}).lean(),
  WorkoutAssignment.find({member:id}).populate('workout','name goal difficulty').populate('assignedBy','name role deletedAt').sort({assignmentDate:-1}).lean(),
  DietAssignment.find({member:id}).populate('dietPlan','name goal').populate('assignedBy','name role deletedAt').sort({assignmentDate:-1}).lean(),
  Progress.find({member:id}).populate('recordedBy','name role deletedAt').sort({createdAt:-1}).lean(),
  MemberProfile.find({$or:[{trainer:id},{'trainerHistory.trainer':id}]}).select('user trainer trainerAssignedAt trainerHistory').lean(),
  Enquiry.find({user:id}).select('subject category status createdAt').sort({createdAt:-1}).lean()
 ]);
 const history=memberships.map(m=>({...m,...ledger.balance(m,payments.filter(p=>obj(p.membership)===obj(m._id)&&p.status==='COMPLETED').reduce((sum,p)=>sum+ledger.cents(p.amount),0))}));
 const assigned=await attachPeople(assignedProfiles,"user","MEMBER");
 const salaryHistory=salaries.map(s=>{const v=salaryView(s);return {...v,payments:(v.payments||[]).map(({amount,method,kind,reference,date,_id})=>({amount,method,kind,reference,date,_id}))}});
 return {...u,displayStatus:status(u),profile,trainer:profile?.trainer||null,membership:history.find(m=>m.status!=='INACTIVE'&&new Date(m.startDate)<=new Date()&&new Date(m.expiryDate)>new Date())||history[0]||null,membershipHistory:history,payments,salaryHistory,attendance,workouts:workouts.map(r=>historyView(r,"workout")),diets:diets.map(r=>historyView(r,"dietPlan")),progress,assignedMembers:assigned.map(p=>({user:p.user,current:obj(p.trainer)===String(id),assignedAt:p.trainerAssignedAt,history:(p.trainerHistory||[]).filter(h=>obj(h.trainer)===String(id))})),enquiries};
}
__ihExport.get=wrap(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({success:false,message:'Invalid account ID'});
 const data=await detail(req.params.id);
 if(!data)return res.status(404).json({success:false,message:'Account or historical records not found'});
 res.json({success:true,data});
});
__ihExport.approvalAlerts=wrap(async(req,res)=>{
 const filter={role:{$in:['MEMBER','TRAINER']},approvalStatus:'PENDING',emailVerified:true,deletedAt:null};
 const [memberCount,trainerCount,items]=await Promise.all([User.countDocuments({...filter,role:'MEMBER'}),User.countDocuments({...filter,role:'TRAINER'}),User.find(filter).select('name email role createdAt').sort({createdAt:-1}).limit(20).lean()]);
 res.json({success:true,data:{count:memberCount+trainerCount,memberCount,trainerCount,items}});
});
__ihExport.attachPeople=attachPeople;__ihExport.fields=fields;__ihExport.orphanAccounts=orphanAccounts;__ihExport.lookupPerson=lookupPerson;__ihExport.detail=detail;__ihExport.escapeRegex=escapeRegex;

export default __ihExport;
export { __ihExport as "module.exports" };
