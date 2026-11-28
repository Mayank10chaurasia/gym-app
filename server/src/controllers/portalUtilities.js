import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import __ihImport2 from "../utils/dates.js";
import __ihImport3 from "../utils/accounts.js";
import ApiResponse from "../utils/ApiResponse.js";
let __ihExport;



const publicUserFields = 'name email phone role active approvalStatus emailVerified trainerApplication createdAt';
const eligibleMember = { role: 'MEMBER', active: true, emailVerified: true, approvalStatus: 'APPROVED', deletedAt: null, 'hold.active': { $ne: true } };
const {today,validDate,monthRange,dayRange} = __ihImport2;
const {id}=__ihImport3;

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const ok = (res, data, status=200) => res.status(status).json(new ApiResponse(data));
const pick = (body, fields) => Object.fromEntries(fields.filter(k => Object.hasOwn(body || {}, k)).map(k=>[k,body[k]]));
async function assignedIds(trainer, eligibleOnly=false) {
  const ids = await MemberProfile.find({trainer}).distinct('user');
  return User.find({_id:{$in:ids}, ...(eligibleOnly ? eligibleMember : {role:'MEMBER',deletedAt:null})}).distinct('_id');
}
async function owns(trainer, member, eligibleOnly=false) {
  if (!id(member)) return false;
  const ids = await assignedIds(trainer, eligibleOnly);
  return ids.some(x=>String(x)===member);
}
const salaryView = row => {
  const s = row.toObject ? row.toObject() : row;
  const total = s.base + (s.bonus || 0) - (s.deduction || 0), balance = Math.max(0,total-(s.paid||0));
  return {...s,total,balance,status:balance===0?'PAID':s.dueDate<today()?'OVERDUE':s.paid?'PARTIAL':'UNPAID'};
};
__ihExport = {publicUserFields,eligibleMember,today,validDate,fail,ok,id,monthRange,dayRange,pick,assignedIds,owns,salaryView};

export default __ihExport;
export { __ihExport as "module.exports" };
