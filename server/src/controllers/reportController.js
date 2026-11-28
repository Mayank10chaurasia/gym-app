import Payment from "../models/Payment.js";
import Salary from "../models/TrainerSalary.js";
import Attendance from "../models/Attendance.js";
import Membership from "../models/Membership.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Enquiry from "../models/Enquiry.js";
import Settings from "../models/GymSettings.js";
import Expense from "../models/OperatingExpense.js";
let __ihExport = {};









const wrap=fn=>async(req,res,next)=>{try{res.json({success:true,data:await fn(req)});}catch(e){next(e);}};
const fail=msg=>{const e=new Error(msg);e.status=e.statusCode=400;throw e;};
const str=(v,max=500)=>{if(typeof v!=='string'||!v.trim()||v.length>max)fail('Invalid text');return v.trim();};
const range=q=>{const parse=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))fail('Invalid date');const d=new Date(s+'T00:00:00.000+05:30');if(!Number.isFinite(+d)||new Date(+d+19800000).toISOString().slice(0,10)!==s)fail('Invalid date');return d;};const a=parse(q.from),b=parse(q.to);if(b<a||b-a>366*86400000)fail('Select up to one year');return {$gte:a,$lt:new Date(+b+86400000)};};
const sum=rows=>Math.round(rows.reduce((s,r)=>s+Number(r.amount||0),0)*100)/100;
__ihExport.reports=wrap(async req=>{const r=range(req.query);const [payments,salaries,expenses,attendance,memberships]=await Promise.all([Payment.find({status:'COMPLETED',paymentDate:r}).select('amount paymentDate method').lean(),Salary.aggregate([{$unwind:'$payments'},{$match:{'payments.date':r}},{$project:{_id:0,amount:'$payments.amount',date:'$payments.date'}}]),Expense.find({date:r}).lean(),Attendance.aggregate([{$match:{date:r}},{$group:{_id:'$status',count:{$sum:1}}}]),Membership.countDocuments({startDate:r})]);const revenue=sum(payments),salaryExpense=sum(salaries)/100,otherExpense=sum(expenses);return {revenue,salaryExpense,otherExpense,net:Math.round((revenue-salaryExpense-otherExpense)*100)/100,attendance,memberships,payments:payments.length,expenses};});
__ihExport.expense=wrap(async req=>{const amount=Number(req.body.amount);if(!Number.isFinite(amount)||amount<=0||amount>1e9||Math.abs(amount*100-Math.round(amount*100))>1e-6)fail('Invalid amount');return Expense.create({title:str(req.body.title,120),amount,date:range({from:req.body.date,to:req.body.date}).$gte,recordedBy:req.user._id});});

export default __ihExport;
export { __ihExport as "module.exports" };
