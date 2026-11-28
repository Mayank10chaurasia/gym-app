import User from "../models/User.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import Salary from "../models/TrainerSalary.js";
import Expense from "../models/OperatingExpense.js";
import Enquiry from "../models/Enquiry.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietAssignment from "../models/DietAssignment.js";
import __ihImport9 from "../services/paymentLedger.js";
let __ihExport = {};









const {balance,cents} = __ihImport9;
const DAY=86400000, IST=19800000;
const key=(date,offset=0)=>new Date(+new Date(date)+offset).toISOString().slice(0,10);
const dateGroup=(field,timezone='Asia/Kolkata',format='%Y-%m')=>({$dateToString:{date:field,format,timezone}});
const count=(q)=>User.countDocuments(q);
const live={deletedAt:null,emailVerified:true};
const pending={...live,approvalStatus:'PENDING'};
const aggregateMoney=(Model,field,match,extra=[])=>Model.aggregate([...extra,{$match:match},{$group:{_id:dateGroup(field),amount:{$sum:extra.length?'$payments.amount':'$amount'}}}]);
const latest=(Model,match,field,select)=>Model.find(match).select(select).sort({[field]:-1}).limit(8).lean();
__ihExport.getDashboard=async(req,res,next)=>{try{
 const now=new Date(), today=key(now,IST), midnight=new Date(today+'T00:00:00Z');
 const [year,month]=today.split('-').map(Number);
 const monthKeys=Array.from({length:6},(_,i)=>new Date(Date.UTC(year,month-6+i,1)).toISOString().slice(0,7));
 const from=new Date(monthKeys[0]+'-01T00:00:00+05:30'), until=new Date(Date.UTC(year,month,1)-IST);
 const range={$gte:from,$lt:until};
 const days=Array.from({length:7},(_,i)=>key(+midnight-(6-i)*DAY));
 const [totalMembers,activeMembers,totalTrainers,pendingMembers,pendingTrainers,expiredMemberships,todaysAttendance,expiringMemberships,unansweredEnquiries,salaryCount,memberships,paid,revenue,salary,expenses,attendance,latestPayments,latestApplicants,latestEnquiries,latestWorkouts,latestDiets]=await Promise.all([
 count({...live,role:'MEMBER'}),count({...live,role:'MEMBER',approvalStatus:'APPROVED',active:true}),count({...live,role:'TRAINER',approvalStatus:'APPROVED'}),count({...pending,role:'MEMBER'}),count({...pending,role:'TRAINER'}),
 Membership.countDocuments({status:{$ne:'INACTIVE'},expiryDate:{$lte:now}}),Attendance.countDocuments({date:{$gte:midnight,$lt:new Date(+midnight+DAY)},status:'PRESENT'}),Membership.countDocuments({status:{$ne:'INACTIVE'},startDate:{$lte:now},expiryDate:{$gt:now,$lte:new Date(+now+7*DAY)}}),Enquiry.countDocuments({status:{$in:['PENDING','OPEN','IN_PROGRESS']}}),
 Salary.countDocuments({$expr:{$gt:[{$subtract:[{$add:['$base',{$ifNull:['$bonus',0]}]},{$ifNull:['$deduction',0]}]},{$ifNull:['$paid',0]}]}}),
 Membership.find({status:{$ne:'INACTIVE'}}).select('amount nextDueDate').lean(),Payment.aggregate([{$match:{status:'COMPLETED',membership:{$ne:null}}},{$group:{_id:'$membership',amount:{$sum:'$amount'}}}]),
 aggregateMoney(Payment,'$paymentDate',{status:'COMPLETED',paymentDate:range}),aggregateMoney(Salary,'$payments.date',{'payments.date':range},[{$unwind:'$payments'}]),aggregateMoney(Expense,'$date',{date:range}),
 Attendance.aggregate([{$match:{date:{$gte:new Date(days[0]),$lt:new Date(+midnight+DAY)}}},{$group:{_id:{day:dateGroup('$date','UTC','%Y-%m-%d'),status:'$status'},count:{$sum:1}}}]),
 latest(Payment,{status:'COMPLETED'},'paymentDate','paymentDate amount memberName'),latest(User,{...live,role:{$in:['MEMBER','TRAINER']},approvalStatus:'PENDING'},'createdAt','createdAt name role'),latest(Enquiry,{},'createdAt','createdAt subject'),latest(WorkoutAssignment,{},'assignmentDate','assignmentDate'),latest(DietAssignment,{},'assignmentDate','assignmentDate')]);
 const paidMap=new Map(paid.map(p=>[String(p._id),Math.round(p.amount*100)]));
 const paymentStatuses={PAID:0,PARTIAL:0,UNPAID:0,OVERDUE:0};
 for(const m of memberships){const b=balance(m,paidMap.get(String(m._id))||0,now);paymentStatuses[b.paymentStatus]++;}
 const byMonth=(rows,m)=>rows.find(r=>r._id===m)?.amount||0;
 const financial=monthKeys.map(m=>({month:m,revenue:byMonth(revenue,m),expenses:byMonth(expenses,m)+byMonth(salary,m)/100}));
 const attendanceSeries=days.map(day=>({day,present:attendance.find(r=>r._id.day===day&&r._id.status==='PRESENT')?.count||0,absent:attendance.find(r=>r._id.day===day&&r._id.status==='ABSENT')?.count||0}));
 const activity=[...latestPayments.map(p=>({id:`payment-${p._id}`,title:'Membership payment recorded',detail:`${p.memberName||'Member'} · INR ${p.amount.toFixed(2)}`,at:p.paymentDate,to:'/admin/payments',type:'payment'})),...latestApplicants.map(p=>({id:`user-${p._id}`,title:`New ${p.role.toLowerCase()} application`,detail:p.name,at:p.createdAt,to:'/admin/approvals',type:'approval'})),...latestEnquiries.map(p=>({id:`enquiry-${p._id}`,title:'Enquiry received',detail:p.subject||'General enquiry',at:p.createdAt,to:'/admin/enquiries',type:'enquiry'})),...latestWorkouts.map(p=>({id:`workout-${p._id}`,title:'Workout assigned',detail:'Workout management',at:p.assignmentDate,to:'/admin/workouts',type:'workout'})),...latestDiets.map(p=>({id:`diet-${p._id}`,title:'Diet plan assigned',detail:'Nutrition management',at:p.assignmentDate,to:'/admin/diet-plans',type:'diet'}))].filter(a=>a.at).sort((a,b)=>new Date(b.at)-new Date(a.at)).slice(0,8);
 res.json({success:true,data:{totalMembers,activeMembers,totalTrainers,pendingRegistrations:pendingMembers+pendingTrainers,expiredMemberships,todaysAttendance,monthlyRevenue:financial.at(-1).revenue,attention:{pendingMembers,pendingTrainers,expiringMemberships,overduePayments:paymentStatuses.OVERDUE,outstandingSalaries:salaryCount,unansweredEnquiries},financial,paymentStatuses,attendanceSeries,activity}});
}catch(e){next(e);}};

export default __ihExport;
export { __ihExport as "module.exports" };
