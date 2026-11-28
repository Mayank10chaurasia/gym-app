import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import User from "../models/User.js";
import history from "./adminAccountHistoryController.js";
import __ihImport5 from "../utils/dates.js";
let __ihExport = {};





const {validDate,monthRange}=__ihImport5;
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const eligible={role:{$in:['MEMBER','TRAINER']},approvalStatus:'APPROVED',emailVerified:true,active:{$ne:false},deletedAt:null,'hold.active':{$ne:true}};
__ihExport.people=asyncHandler(async(req,res)=>{const rows=await User.find(eligible).select('name email role approvalStatus').sort({name:1});res.json({success:true,data:rows});});
__ihExport.list=asyncHandler(async(req,res)=>{
 const filter={};if(req.query.memberId){if(!mongoose.isValidObjectId(req.query.memberId))return fail(res,400,'Invalid person');filter.member=req.query.memberId;}if(req.query.date){if(!validDate(req.query.date))return fail(res,400,'Invalid date');const start=new Date(req.query.date);filter.date={$gte:start,$lt:new Date(+start+86400000)};}
 if(!req.query.date&&req.query.month){const range=monthRange(req.query.month);if(!range)return fail(res,400,'Invalid month');filter.date=range;}
 if(req.query.status){if(!['PRESENT','ABSENT'].includes(req.query.status))return fail(res,400,'Invalid status');filter.status=req.query.status;}
 const rows=await Attendance.find(filter).sort({date:-1,createdAt:-1}).lean();
 const ids=[...new Set(rows.flatMap(r=>[r.member,r.markedBy]).filter(Boolean).map(String))];
 const users=await User.find({_id:{$in:ids}}).select('name email role deletedAt').lean();
 const people=new Map(users.map(u=>[String(u._id),u]));
 if(rows.some(r=>!people.has(String(r.member))))for(const u of await history.orphanAccounts())people.set(String(u._id),u);
 const data=rows.map(r=>({...r,personId:r.member,member:people.get(String(r.member))||{_id:r.member,name:r.personName||'Historical person',email:r.personEmail,role:r.personRole||'UNKNOWN',historicalOnly:true},markedBy:people.get(String(r.markedBy))||(r.markedByName?{name:r.markedByName}:null)}));
 res.json({success:true,data:req.query.role&&['MEMBER','TRAINER'].includes(req.query.role)?data.filter(r=>(r.personRole||r.member?.role)===req.query.role):data});
});
__ihExport.mark=asyncHandler(async(req,res)=>{const {memberId,date,status}=req.body;if(!mongoose.isValidObjectId(memberId)||!validDate(date)||!['PRESENT','ABSENT'].includes(status)||date>new Date(Date.now()+19800000).toISOString().slice(0,10))return fail(res,400,'Invalid attendance details');const person=await User.findOne({_id:memberId,...eligible}).select('name email role');if(!person)return fail(res,400,'Person unavailable');const start=new Date(date);if(await Attendance.exists({member:memberId,date:{$gte:start,$lt:new Date(+start+86400000)}}))return fail(res,409,'Attendance already recorded for this date');try{const record=await Attendance.create({member:memberId,date:start,status,markedBy:req.user._id,personName:person.name,personEmail:person.email,personRole:person.role,markedByName:req.user.name});res.status(201).json({success:true,data:record});}catch(e){if(e.code===11000)return fail(res,409,'Attendance already recorded');throw e;}});

export default __ihExport;
export { __ihExport as "module.exports" };
