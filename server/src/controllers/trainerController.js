import __ihImport0 from "../services/planHistory.js";
import wrap from "../utils/asyncHandler.js";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import Workout from "../models/Workout.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietPlan from "../models/DietPlan.js";
import DietAssignment from "../models/DietAssignment.js";
import Attendance from "../models/Attendance.js";
import Progress from "../models/Progress.js";
import Membership from "../models/Membership.js";
import Salary from "../models/TrainerSalary.js";
import __ihImport12 from "../services/salaryPdf.js";
import __ihImport13 from "./portalUtilities.js";
import __ihImport14 from "./notificationController.js";
let __ihExport = {};
const {snapshot,preserve}=__ihImport0;











const {salaryPdf} = __ihImport12;
const {publicUserFields,today,validDate,fail,ok,id,monthRange,pick,assignedIds,owns,salaryView} = __ihImport13;
const profileFields = 'address dateOfBirth gender trainer user';
const userId = req => req.user._id;

__ihExport.getDashboard = wrap(async(req,res)=>{
  const trainer=userId(req), members=await assignedIds(trainer), date=new Date(today());
  const [todaysAttendance,workouts,dietPlans,salaries,progress] = await Promise.all([
    Attendance.countDocuments({member:{$in:members},date:{$gte:date,$lt:new Date(+date+86400000)},status:'PRESENT'}),
    Workout.countDocuments({createdBy:trainer}), DietPlan.countDocuments({createdBy:trainer}),
    Salary.find({trainer}).lean(), Progress.countDocuments({member:{$in:members}})
  ]);
  ok(res,{assignedMembers:members.length,todaysAttendance,workouts,dietPlans,progress,outstandingSalary:salaries.reduce((n,s)=>n+salaryView(s).balance,0)});
});
__ihExport.getMyMembers = wrap(async(req,res)=>{
  const ids=await assignedIds(userId(req));
  const rows=await User.find({_id:{$in:ids}}).select(publicUserFields).sort({name:1}).lean();
  ok(res,rows);
});
__ihExport.getMemberDetail = wrap(async(req,res)=>{
  const member=req.params.id;
  if(!await owns(userId(req),member))return fail(res,403,'Member is not assigned to you.');
  const [user,profile,membership,workouts,diets,attendance,progress]=await Promise.all([
    User.findById(member).select(publicUserFields).lean(),
    MemberProfile.findOne({user:member,trainer:userId(req)}).select(profileFields).lean(),
    Membership.findOne({member,status:'ACTIVE'}).select('planName plan startDate expiryDate status').populate('plan','name').sort({expiryDate:-1}).lean(),
    WorkoutAssignment.find({member,status:'ACTIVE'}).populate('workout','name goal difficulty').lean(),
    DietAssignment.find({member,status:'ACTIVE'}).populate('dietPlan','name goal').lean(),
    Attendance.find({member}).select('date status').sort({date:-1}).limit(30).lean(),
    Progress.find({member}).select('weight measurements notes createdAt').sort({createdAt:-1}).limit(30).lean()
  ]);
  ok(res,{user,profile,membership,workouts,diets,attendance,progress});
});
const workoutFields=['name','description','goal','difficulty','duration','exercises','restDays'];
const dietFields=['name','description','goal','dailyNutritionTargets','nutritionTargets','meals'];
function validateWorkout(data){
  if(!Array.isArray(data.exercises)||!Array.isArray(data.restDays||[])||data.exercises.length>300)return 'Invalid workout schedule.';
  if(data.exercises.some(e=>!e||typeof e!=='object'||(e.day&&(data.restDays||[]).includes(e.day))))return 'An exercise cannot be scheduled on a rest day.';
  if(typeof data.name!=='string'||!data.name.trim()||data.name.length>150)return 'Enter a valid workout name.';
  return null;
}
function plans(Model,Assignment,ref,fields,validate){
  const owner=req=>({createdBy:userId(req)});
  const list=wrap(async(req,res)=>{
    const rows=await Model.find(owner(req)).sort({createdAt:-1}).lean();
    const members=await assignedIds(userId(req));
    const assignments=await Assignment.find({[ref]:{$in:rows.map(r=>r._id)},member:{$in:members},status:'ACTIVE'}).select(ref+' member').lean();
    const data=rows.map(r=>({...r,assignedMemberIds:[...new Set(assignments.filter(a=>String(a[ref])===String(r._id)).map(a=>String(a.member)))]}));
    res.json({success:true,data,stats:{assignedMembers:new Set(assignments.map(a=>String(a.member))).size}});
  });
  const create=wrap(async(req,res)=>{
    const input=pick(req.body,fields), error=validate?.(input);
    if(error)return fail(res,400,error);
    try{ok(res,await Model.create({...input,createdBy:userId(req)}),201);}
    catch(e){if(e.name==='ValidationError'||e.name==='CastError')return fail(res,400,e.message);throw e;}
  });
  const update=wrap(async(req,res)=>{
    if(!id(req.params.id))return fail(res,400,'Invalid plan ID.');
    const filter={...owner(req),_id:req.params.id}, old=await Model.findOne(filter).lean();
    if(!old)return fail(res,404,'Plan not found.');
    const input=pick(req.body,fields),error=validate?.({...old,...input});
    if(error)return fail(res,400,error);
    await preserve(Assignment,ref,old);
    try{const row=await Model.findOneAndUpdate(filter,{$set:input},{new:true,runValidators:true});if(!row)return fail(res,404,'Plan not found.');ok(res,row);}
    catch(e){if(e.name==='ValidationError'||e.name==='CastError')return fail(res,400,e.message);throw e;}
  });
  const remove=wrap(async(req,res)=>{
    if(!id(req.params.id))return fail(res,400,'Invalid plan ID.');
    const filter={...owner(req),_id:req.params.id};
    if(!await Model.exists(filter))return fail(res,404,'Plan not found.');
    if(await Assignment.exists({[ref]:req.params.id}))return fail(res,409,'This plan has assignment history and cannot be deleted. Unassign it or create a new plan instead.');
    await Model.deleteOne(filter);
    ok(res,{deleted:true});
  });
  return {list,create,update,remove};
}
const w=plans(Workout,WorkoutAssignment,'workout',workoutFields,validateWorkout);
const d=plans(DietPlan,DietAssignment,'dietPlan',dietFields);
Object.assign(__ihExport,{getWorkouts:w.list,createWorkout:w.create,updateWorkout:w.update,deleteWorkout:w.remove,getDietPlans:d.list,createDietPlan:d.create,updateDietPlan:d.update,deleteDietPlan:d.remove});
__ihExport.assignWorkout=wrap(async(req,res)=>{
  const {workoutId,memberId,memberIds,previousMemberIds=[]}=req.body;
  const desired=Array.isArray(memberIds)?[...new Set(memberIds)]:[memberId];
  const previous=Array.isArray(memberIds)?previousMemberIds:[];
  if(!id(workoutId)||!Array.isArray(previous)||![...desired,...previous].every(id))return fail(res,400,'Invalid assignment selection.');
  const plan=await Workout.findOne({_id:workoutId,createdBy:userId(req)}).lean();
  if(!plan)return fail(res,404,'Workout not found.');
  const owned=new Set((await assignedIds(userId(req))).map(String)), eligible=new Set((await assignedIds(userId(req),true)).map(String));
  if([...desired,...previous].some(x=>!owned.has(x)))return fail(res,403,'Only your assigned members may be selected.');
  const additions=desired.filter(x=>!previous.includes(x)), removals=previous.filter(x=>!desired.includes(x));
  if(additions.some(x=>!eligible.has(x)))return fail(res,400,'New assignments require active, approved, verified members.');
  // Restrict both additions and removals to members currently managed by this trainer.
  const activityChanges={added:[],removed:[]};
  for(const member of additions)if(await owns(userId(req),member,true)){const r=await WorkoutAssignment.updateOne({member,workout:workoutId,status:"ACTIVE"},{$setOnInsert:{assignedBy:userId(req),planSnapshot:snapshot(plan),snapshotOrigin:"ASSIGNMENT"}},{upsert:true,runValidators:true});if(r.upsertedCount)activityChanges.added.push(member);}
  if(removals.length)await preserve(WorkoutAssignment,"workout",plan);
  for(const member of removals)if(await owns(userId(req),member)){const r=await WorkoutAssignment.updateMany({member,workout:workoutId,status:"ACTIVE"},{$set:{status:"INACTIVE",endedAt:new Date()}});if(r.modifiedCount)activityChanges.removed.push(member);}
  ok(res,{updated:true,activityChanges});
});
__ihExport.getDietAssignments=wrap(async(req,res)=>{
  const [members,plans]=await Promise.all([assignedIds(userId(req)),DietPlan.find({createdBy:userId(req)}).distinct('_id')]);
  ok(res,await DietAssignment.find({member:{$in:members},dietPlan:{$in:plans}}).populate('member','name email').populate('dietPlan').sort({assignmentDate:-1}).lean());
});
function dietAssign(remove){return wrap(async(req,res)=>{
  const {memberId,dietPlanId}=req.body;
  if(!id(dietPlanId)||!id(memberId))return fail(res,400,'Invalid assignment ID.');
  if(!await owns(userId(req),memberId,!remove))return fail(res,403,'Only your assigned members may be selected.');
  const plan=await DietPlan.findOne({_id:dietPlanId,createdBy:userId(req)}).lean();
  if(!plan)return fail(res,404,'Diet plan not found.');
  const filter={member:memberId,dietPlan:dietPlanId,status:'ACTIVE'};
  if(remove)await preserve(DietAssignment,"dietPlan",plan);
  const r=remove?await DietAssignment.updateMany(filter,{$set:{status:"INACTIVE",endedAt:new Date()}}):await DietAssignment.updateOne(filter,{$setOnInsert:{assignedBy:userId(req),planSnapshot:snapshot(plan),snapshotOrigin:"ASSIGNMENT"}},{upsert:true,runValidators:true});
  ok(res,{updated:true,activityChanges:{added:!remove&&r.upsertedCount?[memberId]:[],removed:remove&&r.modifiedCount?[memberId]:[]}});
});}
__ihExport.assignDietPlan=dietAssign(false);__ihExport.unassignDietPlan=dietAssign(true);
__ihExport.getAttendance=wrap(async(req,res)=>{
  const members=await assignedIds(userId(req)), filter={member:{$in:members}};
  if(req.query.memberId){if(!await owns(userId(req),req.query.memberId))return fail(res,403,'Member is not assigned to you.');filter.member=req.query.memberId;}
  if(req.query.date){if(!validDate(req.query.date))return fail(res,400,'Invalid date.');const start=new Date(req.query.date);filter.date={$gte:start,$lt:new Date(+start+86400000)};}
  else if(req.query.month){const range=monthRange(req.query.month);if(!range)return fail(res,400,'Invalid month.');filter.date=range;}
  ok(res,await Attendance.find(filter).populate('member','name email').select('member date status').sort({date:-1}).lean());
});
__ihExport.markAttendance=wrap(async(req,res)=>{
  const {memberId,date,status}=req.body;
  if(!validDate(date)||date>today()||!['PRESENT','ABSENT'].includes(status))return fail(res,400,'Invalid attendance details.');
  if(!await owns(userId(req),memberId,true))return fail(res,403,'Member is not assigned to you or is not eligible.');
  const start=new Date(date);
  if(await Attendance.exists({member:memberId,date:{$gte:start,$lt:new Date(+start+86400000)}}))return fail(res,409,'Attendance already recorded for this date.');
  const person=await User.findById(memberId).select('name email role');
  if(!person)return fail(res,404,'Member unavailable.');
  try{ok(res,await Attendance.create({member:memberId,date:start,status,markedBy:userId(req),personName:person.name,personEmail:person.email,personRole:person.role,markedByName:req.user.name}),201);}
  catch(e){if(e.code===11000)return fail(res,409,'Attendance already recorded.');throw e;}
});
__ihExport.getProgress=wrap(async(req,res)=>{
  const filter={member:{$in:await assignedIds(userId(req))}};
  if(req.query.memberId){if(!await owns(userId(req),req.query.memberId))return fail(res,403,'Member is not assigned to you.');filter.member=req.query.memberId;}
  ok(res,await Progress.find(filter).populate('member','name email').select('member weight measurements customMeasurements notes createdAt').sort({createdAt:-1}).lean());
});
__ihExport.addProgress=wrap(async(req,res)=>{
  const {memberId,weight,measurements={},customMeasurements=[],notes=''}=req.body;
  if(!await owns(userId(req),memberId,true))return fail(res,403,'Member is not assigned to you or is not eligible.');
  const numeric=v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=1000;
  const allowed=['chest','waist','hips','arm','thigh'];
  if((weight!=null&&!numeric(weight))||!measurements||typeof measurements!=='object'||Array.isArray(measurements)||Object.keys(measurements).some(k=>!allowed.includes(k)||!numeric(measurements[k]))||!Array.isArray(customMeasurements)||customMeasurements.length>30||customMeasurements.some(x=>!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>60||typeof x.unit!=='string'||x.unit.length>15||!numeric(x.value))||new Set(customMeasurements.map(x=>x.name.trim().toLowerCase()+'|'+x.unit.trim().toLowerCase())).size!==customMeasurements.length||typeof notes!=='string'||notes.length>2000||(!weight&&!Object.keys(measurements).length&&!customMeasurements.length&&!notes.trim()))return fail(res,400,'Enter valid measurements or notes.');
  ok(res,await Progress.create({member:memberId,...(weight!=null?{weight}:{}),measurements,customMeasurements:customMeasurements.map(x=>({name:x.name.trim(),unit:x.unit.trim(),value:x.value})),notes:notes.trim(),recordedBy:userId(req)}),201);
});
__ihExport.getSalary=wrap(async(req,res)=>ok(res,(await Salary.find({trainer:userId(req)}).populate('trainer','name email').sort({month:-1}).lean()).map(salaryView).map(s=>({...s,payments:(s.payments||[]).map(({amount,method,kind,reference,date,_id})=>({amount,method,kind,reference,date,_id}))}))));
__ihExport.salaryPdf=wrap(async(req,res)=>{
  if(!id(req.params.id))return fail(res,400,'Invalid salary ID.');
  const record=await Salary.findOne({_id:req.params.id,trainer:userId(req)}).populate('trainer','name email').lean();
  if(!record)return fail(res,404,'Salary statement not found.');
  res.set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="IH-salary-${record.month}.pdf"`,'Cache-Control':'private, no-store'}).send(salaryPdf(salaryView(record)));
});
__ihExport.getProfile=wrap(async(req,res)=>ok(res,await User.findById(userId(req)).select(publicUserFields).lean()));
__ihExport.updateProfile=wrap(async(req,res)=>{
  const {phone,experience,specializations,qualifications}=req.body;
  if(typeof phone!=='string'||phone.length>30||typeof experience!=='number'||!Number.isFinite(experience)||experience<0||experience>100||typeof specializations!=='string'||specializations.length>1000||typeof qualifications!=='string'||qualifications.length>1000)return fail(res,400,'Invalid profile details.');
  const row=await User.findByIdAndUpdate(userId(req),{$set:{phone:phone.trim(),'trainerApplication.experience':experience,'trainerApplication.specializations':specializations.trim(),'trainerApplication.qualifications':qualifications.trim()}},{new:true,runValidators:true}).select(publicUserFields).lean();
  ok(res,row);
});
__ihExport.getMyNotifications=__ihImport14.mine;

export default __ihExport;
export { __ihExport as "module.exports" };
