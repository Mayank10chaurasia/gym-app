import crypto from "node:crypto";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import Membership from "../models/Membership.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import WorkoutCompletion from "../models/WorkoutCompletion.js";
import DietAssignment from "../models/DietAssignment.js";
import Salary from "../models/TrainerSalary.js";
import ledger from "./paymentLedger.js";
let __ihExport;










const key=v=>String(v?._id||v||'');
const valid=v=>/^[a-f0-9]{24}$/i.test(key(v));
const live={deletedAt:null,active:{$ne:false},emailVerified:true,approvalStatus:'APPROVED','hold.active':{$ne:true}};
const category={approval:'ACCOUNT',account:'ACCOUNT',leave:'ACCOUNT',trainer:'TRAINING',membership:'MEMBERSHIP',payment:'PAYMENT',salary:'SALARY',workout:'WORKOUT',diet:'DIET',attendance:'ATTENDANCE',progress:'PROGRESS',enquiry:'ENQUIRY',security:'ACCOUNT',settings:'GENERAL',expense:'PAYMENT',plan:'MEMBERSHIP'};
const digest=(...parts)=>'sys-'+crypto.createHash('sha256').update(parts.join('|')).digest('hex').slice(0,48);
async function emit({actor,kind,eventId,title,adminMessage,adminLink,recipients=[],includeAdmins=true}){
 const actorId=key(actor);
 if(!valid(actorId))return;
 const choices=new Map();
 // Only explicitly named recipients receive personal data; other users never see it.
 for(const r of recipients)if(valid(r.id))choices.set(key(r.id),r);
 if(includeAdmins){
  const admins=await User.find({...live,role:'ADMIN'}).select('_id').lean();
  for(const a of admins)if(key(a._id)!==actorId&&!choices.has(key(a._id)))choices.set(key(a._id),{id:a._id,message:adminMessage,link:adminLink});
  // Admin performing an action still has a readable audit notification.
  if(actor?.role==='ADMIN'&&!choices.has(actorId))choices.set(actorId,{id:actorId,message:adminMessage,link:adminLink});
 }
 if(!choices.size)return;
 const requestId=digest(kind,eventId||crypto.randomUUID());
 const rows=[...choices].map(([id,r])=>({updateOne:{filter:{createdBy:actorId,recipient:id,requestId},update:{$setOnInsert:{createdBy:actorId,recipient:id,requestId,title:r.title||title,message:r.message||adminMessage||title,category:category[kind]||'GENERAL',link:r.link||'',origin:'SYSTEM',channels:['IN_APP'],inApp:true,read:false,emailStatus:'NOT_REQUESTED',createdAt:new Date()}},upsert:true}}));
 await Notification.bulkWrite(rows,{ordered:false});
}
async function safe(event){try{await emit(event)}catch(e){console.error('[activity-notification]',e.message)}}
async function relatedTrainer(member){
 const p=await MemberProfile.findOne({user:member}).select('trainer').lean();
 if(!p?.trainer)return null;
 return await User.findOne({_id:p.trainer,role:'TRAINER',...live}).select('_id').lean();
}
const memberLink=path=>'/member/'+path,trainerLink=path=>'/trainer/'+path;
async function eventFor(req,event,response){
 const d=response.data||{},b=req.body||{},actor=req.user, id=key(d._id||d.trainerId||req.params.id), name=actor?.name||actor?.role||'Staff';
 const personal=(id,message,link,title)=>({id,message,link,title});
 let kind,title,adminLink,adminMessage,recipients=[],eventId;
 const admin=(k,t,l,m)=>{kind=k;title=t;adminLink='/admin/'+l;adminMessage=m||name+' — '+t;};
 const member=async(mid,msg,link,informTrainer=false)=>{if(!valid(mid))return;recipients.push(personal(mid,msg,memberLink(link)));if(informTrainer){const t=await relatedTrainer(mid);if(t)recipients.push(personal(t._id,'An assigned member received a '+kind+' update.',trainerLink('members')));}};
 switch(event){
 case 'APPROVE':admin('approval','Registration approved','approvals');recipients.push(personal(req.params.id,'Your registration has been approved. Welcome to IRON HOUSE.',d.role==='TRAINER'?trainerLink('dashboard'):memberLink('dashboard')));eventId=id;break;
 case 'REJECT':admin('approval','Registration rejected','approvals');eventId=id;break;
 case 'MEMBER_EDIT':case 'TRAINER_EDIT':case 'PROFILE':{
  admin('account','Profile updated',event==='TRAINER_EDIT'||actor.role==='TRAINER'?'trainers':'members');const target=event==='PROFILE'?actor._id:req.params.id,role=event==='TRAINER_EDIT'||actor.role==='TRAINER'?'trainer':'member';
  recipients.push(personal(target,'Your account profile was updated.','/'+role+'/profile'));break;}
 case 'STATUS_MEMBER':case 'STATUS_TRAINER':case 'ARCHIVE_MEMBER':case 'ARCHIVE_TRAINER':{
  const tr=event.endsWith('TRAINER'), arch=event.startsWith('ARCHIVE');admin('account',arch?'Account archived':b.status==='ON_HOLD'?'Account placed on hold':'Account activated',tr?'trainers':'members');
  if(!arch)recipients.push(personal(req.params.id,'Your account status was updated by the gym.','/'+(tr?'trainer':'member')+'/settings'));
  if(arch&&tr){const ids=await MemberProfile.find({trainer:req.params.id}).distinct('user');for(const mid of ids)if(await User.exists({_id:mid,role:'MEMBER',...live}))recipients.push(personal(mid,'Your previous trainer is no longer active. Contact the gym for a new assignment.',memberLink('trainer')));}
  if(arch&&!tr){const t=await relatedTrainer(req.params.id);if(t)recipients.push(personal(t._id,'A member assigned to you has left the active gym roster.',trainerLink('members')));}
  break;}
 case 'INVITE':admin('account','Trainer invitation created','trainers');eventId=id;break;
 case 'INVITE_RESEND':admin('account','Trainer invitation delivery attempted','trainers');break;
 case 'ASSIGN_TRAINER':case 'UNASSIGN_TRAINER':if(d.unchanged)return;admin('trainer',event==='ASSIGN_TRAINER'?'Trainer assigned':'Trainer unassigned','trainers');recipients.push(personal(b.trainerId,event==='ASSIGN_TRAINER'?'A member has been assigned to you.':'A member has been unassigned from you.',trainerLink('members')));await member(b.memberId,event==='ASSIGN_TRAINER'?'You have a newly assigned trainer.':'Your trainer assignment has changed.','trainer');break;
 case 'MEMBERSHIP':admin('membership',b.renewal?'Membership renewed':'Membership assigned','memberships');await member(d.member||b.memberId,'Your membership has been '+(b.renewal?'renewed.':'assigned.')+' Review its validity and balance.','memberships');eventId=id;break;
 case 'MEMBERSHIP_CANCEL':admin('membership','Membership cancelled','memberships');await member(d.member,'Your membership was cancelled. Review your history or contact the gym.','memberships');eventId=id;break;
 case 'PAYMENT':admin('payment','Membership payment recorded','payments');await member(d.member||b.memberId,'Your offline payment has been recorded. Your receipt is available.','payments');eventId=id;break;
 case 'SALARY_CREATE':case 'SALARY_PAY':if(response.emailStatus==='NOT_RETRIED')return;admin('salary',event==='SALARY_CREATE'?'Salary statement created':'Salary payment recorded','salaries');recipients.push(personal(d.trainer||b.trainer,event==='SALARY_CREATE'?'A salary statement is available.':'A salary payment was recorded.',trainerLink('salary')));eventId=event==='SALARY_PAY'?b.requestId:id;break;
 case 'ATTENDANCE':admin('attendance','Attendance recorded','attendance');if(req.baseUrl?.includes('/trainer')||await User.exists({_id:b.memberId,role:'MEMBER'}))await member(b.memberId,'Your attendance for '+b.date+' was marked '+String(b.status).toLowerCase()+'.','attendance',actor.role==='ADMIN');else recipients.push(personal(b.memberId,'Your attendance for '+b.date+' was marked '+String(b.status).toLowerCase()+'.',trainerLink('my-attendance')));eventId=id;break;
 case 'PROGRESS':admin('progress','Progress record added','trainers');await member(b.memberId,'Your trainer recorded a progress update.','progress');eventId=id;break;
 case 'WORKOUT_COMPLETE':if(!d.changed||!d.completed)return;admin('workout','Exercise completed','workouts','A member completed a scheduled exercise.');{const t=await relatedTrainer(actor._id);if(t)recipients.push(personal(t._id,'An assigned member completed a scheduled exercise.',trainerLink('members')));}eventId=[actor._id,b.assignmentId,b.exerciseId,b.date].join('|');break;
 case 'WORKOUT_ASSIGN':case 'DIET_ASSIGN':case 'DIET_UNASSIGN':{
  const isWorkout=event==='WORKOUT_ASSIGN',kindName=isWorkout?'workout':'diet';admin(kindName,isWorkout?'Workout assignments updated':event==='DIET_ASSIGN'?'Diet plan assigned':'Diet plan unassigned',isWorkout?'workouts':'diet-plans');
  const changes=response.activityChanges||d.activityChanges;
  if(changes){for(const m of changes.added||[])await member(m,'A new '+kindName+' plan has been assigned to you.',isWorkout?'workouts':'diet-plans',actor.role==='ADMIN');for(const m of changes.removed||[])await member(m,'Your '+kindName+' plan assignment was removed.',isWorkout?'workouts':'diet-plans',actor.role==='ADMIN');if(!recipients.length)return;}
  else if(!isWorkout)await member(b.memberId,event==='DIET_ASSIGN'?'A diet plan has been assigned to you.':'Your diet plan assignment was removed.','diet-plans',actor.role==='ADMIN');
  break;}
 case 'WORKOUT_CREATE':case 'WORKOUT_EDIT':case 'WORKOUT_DELETE':case 'DIET_CREATE':case 'DIET_EDIT':case 'DIET_DELETE':{
  const workout=event.startsWith('WORKOUT'),k=workout?'workout':'diet',op=event.split('_')[1];admin(k,(workout?'Workout':'Diet')+' plan '+({CREATE:'created',EDIT:'updated',DELETE:'removed'}[op]),workout?'workouts':'diet-plans');
  if(op==='EDIT'){const Model=workout?WorkoutAssignment:DietAssignment,ref=workout?'workout':'dietPlan';for(const mid of await Model.find({[ref]:id,status:'ACTIVE'}).distinct('member'))await member(mid,'Your assigned '+k+' plan was updated.',workout?'workouts':'diet-plans',actor.role==='ADMIN');}
  for(const mid of response.activityChanges?.removed||[])await member(mid,'Your assigned '+k+' plan was removed.',workout?'workouts':'diet-plans',actor.role==='ADMIN');break;}
 case 'ENQUIRY_REPLY':admin('enquiry','Enquiry reply received','enquiries');break;
 case 'ENQUIRY_UPDATE':admin('enquiry',b.reply?'Enquiry reply sent':'Enquiry updated','enquiries');if(d.user){const u=await User.findById(d.user).select('role').lean();if(u)recipients.push(personal(d.user,b.reply?'The gym replied to your enquiry.':'Your enquiry status was updated.','/'+u.role.toLowerCase()+'/enquiries'));}break;
 case 'PLAN_CREATE':case 'PLAN_EDIT':case 'PLAN_DELETE':admin('plan','Membership plan '+({PLAN_CREATE:'created',PLAN_EDIT:'updated',PLAN_DELETE:'removed'}[event]),'membership-plans');break;
 case 'EXPENSE':admin('expense','Expense recorded','reports');eventId=id;break;
 case 'SETTINGS':admin('settings','Gym settings updated','settings');break;
 case 'PASSWORD':admin('security','Password changed','settings','An account password was changed.');recipients.push(personal(actor._id,'Your password was changed. If you did not request this, contact the gym.','/'+actor.role.toLowerCase()+'/settings'));break;
 default:return;
 }
 await safe({actor,kind,title,adminLink,adminMessage,recipients,eventId,includeAdmins:event!=='PASSWORD'});
 if(event==='MEMBERSHIP'&&typeof response.paymentEmailSent==='boolean'){await safe({actor,kind:'payment',eventId:id+'-initial',title:'Initial payment recorded',adminMessage:'An initial membership payment was recorded.',adminLink:'/admin/payments',recipients:[personal(d.member||b.memberId,'Your initial membership payment was recorded. The receipt is available in My Payments.','/member/payments')]});}
}
// Explicit opt-in on successful business mutation routes; never intercept read calls or failures.
function activity(event){return (req,res,next)=>{
 const json=res.json.bind(res);
 res.json=function(body){
  if(res.statusCode>=200&&res.statusCode<300&&body?.success===true){
   Promise.resolve().then(()=>eventFor(req,event,body)).catch(e=>console.error('[activity-notification]',e.message)).finally(()=>{if(!res.headersSent)json(body)});
   return res;
  }
  return json(body);
 };
 next();
};}
async function reminders(user){
 if(!user||!['MEMBER','TRAINER','ADMIN'].includes(user.role))return;
 const now=new Date(),end=new Date(+now+7*86400000), date=now.toISOString().slice(0,10), admin=user.role==='ADMIN';
 // Lazily generate persistent one-per-due-state reminders, not emails or repeated alerts each poll.
 const remindersList=[];
 if(user.role==='MEMBER'||admin){
  const filter={status:'ACTIVE',$or:[{expiryDate:{$lte:end}},{nextDueDate:{$ne:null,$lte:end}}],...(admin?{}:{member:user._id})};
  const rows=await Membership.find(filter).select('member expiryDate nextDueDate amount status').lean();
  const latest=await Membership.find({status:'ACTIVE',...(admin?{}:{member:user._id})}).select('member expiryDate').lean();const latestExpiry=new Map();for(const m of latest){const time=+new Date(m.expiryDate);if(time>(latestExpiry.get(key(m.member))||0))latestExpiry.set(key(m.member),time);}
  for(const m of rows){
   if(!await User.exists({_id:m.member,role:'MEMBER',...live}))continue;
   const expiry=new Date(m.expiryDate),expired=expiry<=now;
   if(Number.isFinite(+expiry)&&expiry<=end&&+expiry===latestExpiry.get(key(m.member)))remindersList.push({kind:'membership',id:key(m._id)+'|'+expiry.toISOString()+'|'+(expired?'expired':'soon'),title:expired?'Membership expired':'Membership expiring soon',message:(admin?'A member’s membership':'Your membership')+' '+(expired?'has expired.':'expires within seven days.'),link:admin?'/admin/memberships':'/member/memberships'});
   if(m.nextDueDate&&new Date(m.nextDueDate)<=end){const paid=await ledger.paidCents(m._id),balance=ledger.balance(m,paid).outstandingBalance;if(balance>0){const overdue=new Date(m.nextDueDate)<now;remindersList.push({kind:'payment',id:key(m._id)+'|'+new Date(m.nextDueDate).toISOString()+'|'+(overdue?'overdue':'due'),title:overdue?'Payment overdue':'Payment due soon',message:(admin?'A membership':'Your membership')+' has an outstanding payment.',link:admin?'/admin/payments':'/member/payments'});}}
  }
 }
 if(admin){
  const rows=await Salary.find({...(admin?{}:{trainer:user._id}),dueDate:{$lte:end.toISOString().slice(0,10)}}).select('trainer dueDate base bonus deduction paid').lean();
  const activeTrainers=await User.find({role:'TRAINER',...live}).select('_id name').lean();
  const names=new Map(activeTrainers.map(t=>[key(t._id),t.name]));
  for(const s of rows)if(names.has(key(s.trainer))&&s.base+(s.bonus||0)-(s.deduction||0)>(s.paid||0)){const overdue=s.dueDate<date;remindersList.push({kind:'salary',id:key(s._id)+'|'+s.dueDate+'|'+(overdue?'overdue':'due'),title:overdue?'Salary payment overdue':'Salary payment due soon',message:names.get(key(s.trainer))+' has an outstanding salary balance.',link:admin?'/admin/salaries':'/trainer/salary'});}
 }
 if(user.role==='MEMBER'){
  const yesterday=new Date(Date.now()+19800000-86400000).toISOString().slice(0,10);
  const day=new Date(yesterday).toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'});
  const assignments=await WorkoutAssignment.find({member:user._id,status:'ACTIVE',assignmentDate:{$lt:new Date(+new Date(yesterday)+86400000)}}).populate('workout','exercises restDays').lean();
  const completed=await WorkoutCompletion.find({member:user._id,date:yesterday,assignment:{$in:assignments.map(a=>a._id)}}).select('assignment exercise').lean();
  const logged=new Set(completed.map(c=>key(c.assignment)+'|'+key(c.exercise)));
  const incomplete=assignments.some(a=>a.workout&&!(a.workout.restDays||[]).includes(day)&&(a.workout.exercises||[]).some(e=>(!e.day||e.day===day)&&!logged.has(key(a._id)+'|'+key(e._id))));
  if(incomplete)remindersList.push({kind:'workout',id:key(user._id)+'|missed|'+yesterday,title:'Workout log reminder',message:'Some exercises scheduled for yesterday were not marked complete. Review your training log if needed; rest and recovery days are important.',link:'/member/workouts'});
 }
 // Reconcile generated salary alerts, without deleting salary history or transactional notifications.
 const activeSalaryIds=remindersList.filter(r=>r.kind==='salary').map(r=>digest(r.kind,r.id));
 await Notification.updateMany({recipient:user._id,origin:'SYSTEM',category:'SALARY',title:{$in:['Salary payment overdue','Salary payment due soon']},requestId:{$nin:activeSalaryIds}},{$set:{inApp:false,read:true}});
 if(activeSalaryIds.length)await Notification.updateMany({recipient:user._id,requestId:{$in:activeSalaryIds},inApp:false},{$set:{inApp:true,read:false}});
 for(const r of remindersList)await safe({actor:user,kind:r.kind,eventId:r.id,title:r.title,recipients:[{id:user._id,message:r.message,link:r.link}],includeAdmins:false});
}
__ihExport={emit,safe,activity,eventFor,reminders};

export default __ihExport;
export { __ihExport as "module.exports" };
