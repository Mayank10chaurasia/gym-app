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
__ihExport.settings=wrap(async()=>await Settings.findOne().sort({_id:1}).lean()||{});
__ihExport.saveSettings=wrap(async req=>{const data={gymName:str(req.body.gymName,120)};for(const k of ['address','contactEmail','contactPhone','businessHours']){const v=req.body[k]||'';if(typeof v!=='string'||v.length>500)fail('Invalid '+k);data[k]=v.trim();}if(data.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail))fail('Invalid email');const old=await Settings.findOne().sort({_id:1});return old?Settings.findByIdAndUpdate(old._id,{$set:data},{new:true,runValidators:true}):Settings.create(data);});

export default __ihExport;
export { __ihExport as "module.exports" };
