import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import Salary from "../models/TrainerSalary.js";
import history from "./adminAccountHistoryController.js";
import User from "../models/User.js";
import __ihImport5 from "../services/emailService.js";
import __ihImport6 from "../services/salaryPdf.js";
let __ihExport = {};





const {sendMail}=__ihImport5;
const {salaryPdf}=__ihImport6;
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
const cents=v=>{if(v===''||v==null||!['number','string'].includes(typeof v))return NaN;const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=10000000&&Math.abs(n*100-Math.round(n*100))<0.00001?Math.round(n*100):NaN;};
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const view=s=>{const o=s.toObject?s.toObject():s;const total=o.base+o.bonus-o.deduction;const balance=total-o.paid;return {...o,total,balance,status:balance===0?'PAID':o.dueDate<today()?'OVERDUE':o.paid?'PARTIAL':'UNPAID'};};
__ihExport.list=asyncHandler(async(req,res)=>{const filter={};if(req.query.month){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(req.query.month))return fail(res,400,'Invalid month');filter.month=req.query.month;}const rows=await history.attachPeople(await Salary.find(filter).sort({month:-1,createdAt:-1}).lean(),'trainer','TRAINER');res.json({success:true,data:rows.map(view)});});
__ihExport.create=asyncHandler(async(req,res)=>{const {trainer,month,dueDate,bonusReason='',deductionReason=''}=req.body;const base=cents(req.body.base),bonus=cents(req.body.bonus??0),deduction=cents(req.body.deduction??0);if(!mongoose.isValidObjectId(trainer)||typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!validDate(dueDate)||![base,bonus,deduction].every(Number.isSafeInteger)||base<=0||base+bonus<deduction||typeof bonusReason!=='string'||typeof deductionReason!=='string'||bonusReason.length>200||deductionReason.length>200||(bonus&&!bonusReason.trim())||(deduction&&!deductionReason.trim()))return fail(res,400,'Invalid salary details or missing adjustment reason');if(!await User.exists({_id:trainer,role:'TRAINER',approvalStatus:'APPROVED',deletedAt:null,active:{$ne:false}}))return fail(res,400,'Trainer unavailable');try{const s=await Salary.create({trainer,month,dueDate,base,bonus,deduction,bonusReason,deductionReason});res.status(201).json({success:true,data:view(s)});}catch(e){if(e.code===11000)return fail(res,409,'Salary already configured for this month');throw e;}});
__ihExport.pay=asyncHandler(async(req,res)=>{const {id}=req.params;const {method,kind='SALARY',reference='',requestId}=req.body;const amount=cents(req.body.amount);if(!mongoose.isValidObjectId(id)||!Number.isSafeInteger(amount)||amount<=0||!['CASH','UPI','CARD','BANK_TRANSFER','OTHER'].includes(method)||!['SALARY','ADVANCE'].includes(kind)||typeof reference!=='string'||reference.length>150||typeof requestId!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(requestId))return fail(res,400,'Invalid payment details');const payment={amount,method,kind,reference,requestId,date:new Date(),recordedBy:req.user._id};const s=await Salary.findOneAndUpdate({_id:id,'payments.requestId':{$ne:requestId},$expr:{$gte:[{$subtract:[{$subtract:[{$add:['$base','$bonus']},'$deduction']},'$paid']},amount]}},{$inc:{paid:amount},$push:{payments:payment}},{new:true}).populate('trainer','name email');if(!s){const old=await Salary.findById(id).populate('trainer','name email');if(!old)return fail(res,404,'Salary not found');const p=old.payments.find(x=>x.requestId===requestId);if(p&&p.amount===amount&&p.method===method&&p.kind===kind&&p.reference===reference)return res.json({success:true,data:view(old),emailStatus:'NOT_RETRIED'});return fail(res,409,'Duplicate request or amount exceeds outstanding salary');}let emailStatus='NOT_SENT';try{if(s.trainer?.email){await sendMail(s.trainer.email,'IRON HOUSE salary payment recorded',`<p>Salary payment of INR ${(amount/100).toFixed(2)} for ${s.month} has been recorded.</p><p>Outstanding: INR ${(view(s).balance/100).toFixed(2)}</p>`);emailStatus='SENT';}}catch{emailStatus='FAILED';}res.json({success:true,data:view(s),emailStatus});});
__ihExport.pdf=asyncHandler(async(req,res)=>{if(!mongoose.isValidObjectId(req.params.id))return fail(res,400,'Invalid salary ID');const s=await Salary.findById(req.params.id).populate('trainer','name email');if(!s)return fail(res,404,'Salary not found');res.set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="IH-salary-${s.month}-${s.id}.pdf"`});res.send(salaryPdf(view(s)));});

export default __ihExport;
export { __ihExport as "module.exports" };
