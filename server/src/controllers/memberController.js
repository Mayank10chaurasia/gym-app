import __ihImport0 from "../services/planHistory.js";
import wrap from "../utils/asyncHandler.js";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietAssignment from "../models/DietAssignment.js";
import Attendance from "../models/Attendance.js";
import Progress from "../models/Progress.js";
import WorkoutCompletion from "../models/WorkoutCompletion.js";
import ledger from "../services/paymentLedger.js";
import __ihImport12 from "./portalUtilities.js";
import __ihImport13 from "./personalAttendanceController.js";
let __ihExport = {};
const {historyView}=__ihImport0;











const {publicUserFields,today,validDate,fail,ok,id,monthRange}=__ihImport12;
const userId=req=>req.user._id;
async function memberships(member){
  const rows=await Membership.find({member}).populate('plan','name benefits description durationInDays').sort({startDate:-1}).lean();
  return Promise.all(rows.map(async m=>{
    const date=new Date(), status=m.status==='INACTIVE'?'INACTIVE':new Date(m.startDate)>date?'UPCOMING':new Date(m.expiryDate)<=date?'EXPIRED':'ACTIVE';
    return {...m,status,...ledger.balance(m,await ledger.paidCents(m._id),date)};
  }));
}
async function missingPayments(member){return Payment.countDocuments({member,status:'COMPLETED',membership:null});}
__ihExport.getMemberships=wrap(async(req,res)=>ok(res,{memberships:await memberships(userId(req)),unlinkedPayments:await missingPayments(userId(req))}));
__ihExport.getMemberDashboard=wrap(async(req,res)=>{
  const member=userId(req), month=monthRange(today().slice(0,7));
  const [workouts,dietPlans,payments,attendance,rows,unlinkedPayments]=await Promise.all([
    WorkoutAssignment.countDocuments({member,status:'ACTIVE'}),DietAssignment.countDocuments({member,status:'ACTIVE'}),
    Payment.countDocuments({member,status:'COMPLETED'}),Attendance.countDocuments({member,date:month,status:'PRESENT'}),memberships(member),missingPayments(member)
  ]);
  const current=rows.find(x=>x.status==='ACTIVE');
  ok(res,{workouts,dietPlans,payments,attendance,membership:current||null,unlinkedPayments,outstanding:rows.reduce((n,m)=>n+m.outstandingBalance,0)});
});
__ihExport.getMemberProfile=wrap(async(req,res)=>{
  const member=userId(req);
  const [user,profile]=await Promise.all([User.findById(member).select(publicUserFields).lean(),MemberProfile.findOne({user:member}).select('address dateOfBirth gender').lean()]);
  ok(res,{...profile,user});
});
__ihExport.updateProfile=wrap(async(req,res)=>{
  const {phone,address}=req.body;
  if(typeof phone!=='string'||phone.length>30||typeof address!=='string'||address.length>500)return fail(res,400,'Invalid profile details.');
  await User.updateOne({_id:userId(req)},{$set:{phone:phone.trim()}},{runValidators:true});
  await MemberProfile.updateOne({user:userId(req)},{$set:{address:address.trim()}},{upsert:true,runValidators:true});
  ok(res,{updated:true});
});
__ihExport.getTrainer=wrap(async(req,res)=>{
  const profile=await MemberProfile.findOne({user:userId(req)}).select('trainer').lean();
  const trainer=profile?.trainer?await User.findOne({_id:profile.trainer,role:'TRAINER',deletedAt:null,active:true,approvalStatus:'APPROVED',emailVerified:true,'hold.active':{$ne:true}}).select('name email trainerApplication.experience trainerApplication.specializations trainerApplication.qualifications').lean():null;
  ok(res,trainer);
});
__ihExport.getWorkouts=wrap(async(req,res)=>{
  const date=req.query.date||today();
  if(!validDate(date)||date>today())return fail(res,400,'Invalid workout date.');
  const member=userId(req);
  const assignments=await WorkoutAssignment.find({member,status:'ACTIVE'}).populate('workout').populate('assignedBy','name role').sort({assignmentDate:-1}).lean();
  const completion=await WorkoutCompletion.find({member,date,assignment:{$in:assignments.map(a=>a._id)}}).select('assignment exercise').lean();
  const history=(await WorkoutAssignment.find({member,status:{$ne:'ACTIVE'}}).populate('workout').populate('assignedBy','name role').sort({assignmentDate:-1}).lean()).map(a=>historyView(a,'workout'));
  ok(res,{assignments:assignments.map(a=>historyView(a,'workout')).filter(a=>a.workout),history,completion,date});
});
__ihExport.completeExercise=wrap(async(req,res)=>{
  const {assignmentId,exerciseId,date,completed}=req.body;
  if(!id(assignmentId)||!id(exerciseId)||!validDate(date)||date>today()||typeof completed!=='boolean')return fail(res,400,'Invalid completion details.');
  const member=userId(req), assignment=await WorkoutAssignment.findOne({_id:assignmentId,member,status:'ACTIVE'}).populate('workout');
  if(!assignment?.workout)return fail(res,404,'Workout assignment not found.');
  const exercise=assignment.workout.exercises.id(exerciseId), day=new Date(date).toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'});
  if(!exercise||(exercise.day&&exercise.day!==day)||(assignment.workout.restDays||[]).includes(day))return fail(res,400,'This exercise is not scheduled for that day.');
  const filter={member,assignment:assignmentId,exercise:exerciseId,date};
  let changed=false;
  if(completed){try{const r=await WorkoutCompletion.updateOne(filter,{$setOnInsert:filter},{upsert:true,runValidators:true});changed=!!r.upsertedCount;}catch(e){if(e.code!==11000)throw e;}}
  else{const r=await WorkoutCompletion.deleteOne(filter);changed=!!r.deletedCount;}
  ok(res,{completed,changed});
});
__ihExport.getDietPlans=wrap(async(req,res)=>ok(res,(await DietAssignment.find({member:userId(req)}).populate('dietPlan').populate('assignedBy','name role').sort({assignmentDate:-1}).lean()).map(a=>historyView(a,'dietPlan'))));
__ihExport.getAttendance=__ihImport13.list;
__ihExport.getProgress=wrap(async(req,res)=>ok(res,await Progress.find({member:userId(req)}).select('weight measurements customMeasurements notes createdAt').sort({createdAt:-1}).lean()));

export default __ihExport;
export { __ihExport as "module.exports" };
