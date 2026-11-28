import Payment from "../models/Payment.js";
import Membership from "../models/Membership.js";
import mongoose from "mongoose";
let __ihExport;



const methods = ['CASH','UPI','CARD','BANK_TRANSFER','OTHER'];
function cents(value) {
  if (typeof value !== 'number' && typeof value !== 'string' || String(value).trim()==='') throw new Error('Invalid amount');
  const n=Number(value), c=Math.round(n*100);
  if (!Number.isFinite(n)||!Number.isSafeInteger(c)||n<0||Math.abs(n*100-c)>0.000001) throw new Error('Invalid amount');
  return c;
}
function balance(m, paid, now=new Date()) {
  const fee=cents(m.amount), remaining=Math.max(0,fee-paid);
  return {totalFee:fee/100,paidAmount:paid/100,outstandingBalance:remaining/100,nextDueDate:m.nextDueDate||null,paymentStatus:remaining===0?'PAID':m.nextDueDate&&new Date(m.nextDueDate)<now?'OVERDUE':paid?'PARTIAL':'UNPAID'};
}
async function paidCents(id,session) {
  const q=Payment.find({membership:id,status:'COMPLETED'}).select('amount').lean();
  if(session)q.session(session);
  return (await q).reduce((sum,p)=>sum+cents(p.amount),0);
}
async function record(body, member) {
  const {membershipId,method,transactionReference,requestId,nextDueDate}=body;
  const amount=cents(body.amount);
  if(!amount||!methods.includes(method)||!mongoose.isValidObjectId(membershipId)) throw new Error('Valid membership, positive amount and payment method required');
  if(body.status&&body.status!=='COMPLETED')throw new Error('Only received payments can be recorded');
  const reference=String(transactionReference||'').trim();
  if(reference.length>150||typeof requestId!=='string'||!requestId.trim()||requestId.length>150)throw new Error('A unique requestId is required');
  const due=nextDueDate?new Date(nextDueDate):null;
  if(due&&!Number.isFinite(+due))throw new Error('Invalid due date');
  const session=await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async()=>{
      // Write to the membership first to serialize concurrent payments.
      const m=await Membership.findOneAndUpdate({_id:membershipId,member:member._id},{$inc:{paymentRevision:1}},{new:true,session});
      if(!m)throw new Error('Membership does not belong to member');
      if(await Payment.exists({$or:[{requestId:requestId.trim()},...(reference?[{method,transactionReference:reference}]:[])]}).session(session))throw new Error('Duplicate payment');
      const paid=await paidCents(m._id,session);
      if(paid+amount>cents(m.amount))throw new Error('Payment exceeds outstanding balance');
      if(paid+amount===cents(m.amount))m.nextDueDate=null;
      else if(nextDueDate)m.nextDueDate=due;
      await m.save({session});
      const [payment]=await Payment.create([{member:member._id,memberName:member.name,memberEmail:member.email,membership:m._id,amount:amount/100,planName:m.planName,balanceAfter:(cents(m.amount)-paid-amount)/100,method,transactionReference:reference||undefined,requestId:requestId.trim(),status:'COMPLETED'}],{session});
      result={payment,balance:balance(m,paid+amount)};
    });
    return result;
  }finally{await session.endSession();}
}
__ihExport={record,balance,paidCents,cents,methods};

export default __ihExport;
export { __ihExport as "module.exports" };
