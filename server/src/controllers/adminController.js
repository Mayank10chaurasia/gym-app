import __ihImport0 from "../services/planHistory.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
import MembershipPlan from "../models/MembershipPlan.js";
import Membership from "../models/Membership.js";
import Workout from "../models/Workout.js";
import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietPlan from "../models/DietPlan.js";
import DietAssignment from "../models/DietAssignment.js";
import Attendance from "../models/Attendance.js";
import Payment from "../models/Payment.js";
import Notification from "../models/Notification.js";
import Enquiry from "../models/Enquiry.js";
import GymSettings from "../models/GymSettings.js";
import __ihImport16 from "./dashboardController.js";
import history from "./adminAccountHistoryController.js";
import __ihImport18 from "crypto";
import bcrypt from "bcryptjs";
import __ihImport20 from "../services/emailService.js";
import __ihImport21 from "../services/paymentConfirmation.js";
import ledger from "../services/paymentLedger.js";
let __ihExport;
const {snapshot,preserve}=__ihImport0;

















// ---------- Helper ----------
const pickFields = (obj, fields) => {
  const res = {};
  fields.forEach((f) => {
    if (obj[f] !== undefined) res[f] = obj[f];
  });
  return res;
};

// ---------- 1. Dashboard Overview ----------
const {getDashboard} = __ihImport16;


// ---------- 2. Members Management ----------
const getMembers = asyncHandler(async (req,res)=>{
 const page=Math.max(1,Math.floor(Number(req.query.page)||1)),limit=Math.min(1000,Math.max(1,Math.floor(Number(req.query.limit)||20)));
 const archive=['all','former','current'].includes(req.query.archive)?req.query.archive:'current';
 const term=typeof req.query.search==='string'?req.query.search.trim().slice(0,150):'';
 const filter={role:'MEMBER',emailVerified:true,approvalStatus:'APPROVED'};
 if(archive==='current')filter.deletedAt=null;
 if(archive==='former')filter.deletedAt={$ne:null};
 if(term)filter.$or=['name','email','phone'].map(k=>({[k]:{$regex:history.escapeRegex(term),$options:'i'}}));
 if(['ACTIVE','INACTIVE'].includes(req.query.accountStatus)){filter.active=req.query.accountStatus==='ACTIVE';filter.deletedAt=null;}
 const rows=await User.find(filter).select(history.fields).sort({createdAt:-1}).lean();
 const old=archive!=='current'&&!req.query.accountStatus?(await history.orphanAccounts('MEMBER')).filter(m=>!term||[m.name,m.email,m.phone].join(' ').toLowerCase().includes(term.toLowerCase())):[];
 const combined=[...rows,...old],members=combined.slice((page-1)*limit,page*limit);
 for(const m of members){const profile=await MemberProfile.findOne({user:m._id}).populate('trainer','name email role deletedAt').lean();m.trainer=profile?.trainer||null;m.accountStatus=m.deletedAt||m.historicalOnly?'FORMER':m.active===false?'INACTIVE':'ACTIVE';}
 res.json({success:true,data:{members,total:combined.length,page,pages:Math.ceil(combined.length/limit)}});
});

// Detailed member list
const getMemberDetails = asyncHandler(async (req, res) => {
  const members = await User.aggregate([
    { $match: { role: "MEMBER", emailVerified:true, approvalStatus:"APPROVED", deletedAt:null } },
    {
      $lookup: {
        from: "memberprofiles",
        localField: "_id",
        foreignField: "user",
        as: "profile",
      },
    },
    {
      $unwind: {
        path: "$profile",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "memberships",
        localField: "_id",
        foreignField: "member",
        as: "membership",
      },
    },
    {
      $unwind: {
        path: "$membership",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "membershipplans",
        localField: "membership.plan",
        foreignField: "_id",
        as: "plan",
      },
    },
    {
      $unwind: {
        path: "$plan",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "trainers",
        localField: "profile.trainer",
        foreignField: "_id",
        as: "trainer",
      },
    },
    {
      $unwind: {
        path: "$trainer",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        createdAt: 1,
        "profile.photo": 1,
        "membership.startDate": 1,
        "membership.endDate": 1,
        "plan.name": 1,
        "trainer.name": 1,
        "trainer._id": 1,
      },
    },
  ]);

  res.json({ success: true, data: members });
});

// Member statistics
const getMemberStats = asyncHandler(async (req, res) => {
  const totalMembers = await User.countDocuments({
    role: "MEMBER", emailVerified:true, approvalStatus:"APPROVED", deletedAt:null,
  });

  const now = new Date();
  const liveMembers=await User.find({role:"MEMBER",deletedAt:null,active:true,emailVerified:true,approvalStatus:"APPROVED"}).distinct("_id");
  const formerMembers=await User.countDocuments({role:"MEMBER",deletedAt:{$ne:null}});
  const old=(await history.orphanAccounts("MEMBER")).length;

  const activeMemberships = await Membership.countDocuments({
    member:{$in:liveMembers},
    status: "ACTIVE",
    expiryDate: { $gt: now },
  });

  const expiring = await Membership.countDocuments({
    member:{$in:liveMembers},
    status: "ACTIVE",
    expiryDate: {
      $gt: now,
      $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  res.json({
    success: true,
    data: { totalMembers, activeMemberships, expiring, formerMembers:formerMembers+old },
  });
});

const getMemberById = asyncHandler(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({success:false,message:'Invalid member ID'});
 const member=await history.detail(req.params.id);
 if(!member||!['MEMBER','UNKNOWN'].includes(member.role))return res.status(404).json({success:false,message:'Member not found'});
 res.json({success:true,data:member});
});

const updateMember = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone"];

  const updates = pickFields(req.body, allowed);

  const member = await User.findOneAndUpdate({_id:req.params.id, role:"MEMBER",deletedAt:null}, updates, {
    new: true,
  }).select("-password -refreshTokens -verification -passwordReset -invitationTokenHash");

  if (!member) {
    res.status(404);
    throw new Error("Member not found");
  }

  res.json({ success: true, data: member });
});

const reasonText = req => String(req.body?.reason || "").trim().slice(0,2000);
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function accountMail(user, subject, message) {
  try { const info = await sendMail(user.email, subject + " - IRON HOUSE", `<h2>IRON HOUSE</h2><p>Hello ${escapeHtml(user.name)},</p><p>${escapeHtml(message)}</p>`); if (!info?.accepted?.length || info.rejected?.length) throw new Error("SMTP did not accept recipient"); console.info("[account-mail] accepted:", subject, info.messageId); return true; } catch(e) { console.error("[account-mail] failed:", subject, e.code || "SMTP_ERROR", e.message); return false; }
}
async function removeAccount(req,res,role,pending=false){
 const filter={_id:req.params.id,role,deletedAt:null,...(pending?{approvalStatus:'PENDING',emailVerified:true}:{approvalStatus:{$ne:'PENDING'}})};
 if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({success:false,message:'Invalid account ID'});
 if(pending){
   // Rejected pending registration is not a former active account; retain existing re-apply behavior.
   const user=await User.findOneAndDelete(filter);
   if(!user)return res.status(404).json({success:false,message:'Pending registration not found'});
   const emailSent=await accountMail(user,'Registration rejected',reasonText(req)||'Your registration was not approved. You may register again.');
   return res.json({success:true,emailSent,message:emailSent?'Registration rejected; email accepted by SMTP':'Registration rejected; email failed'});
 }
 const user=await User.findOneAndUpdate(filter,{$set:{deletedAt:new Date(),archivedReason:reasonText(req),archiveSource:"ADMIN",active:false,refreshTokens:[]},$unset:{verification:1,passwordReset:1,invitationTokenHash:1,invitationExpires:1,invitationResendCooldown:1}},{new:true});
 if(!user)return res.status(404).json({success:false,message:'Account not found or already archived'});
 // All profile, attendance, membership, assignment, progress and financial references stay intact.
 const emailSent=await accountMail(user,'Account archived',reasonText(req)||'Your account is no longer active. Contact the gym administration for assistance.');
 res.json({success:true,emailSent,message:emailSent?'Account archived; all records retained. Email accepted by SMTP.':'Account archived; all records retained. Email delivery failed.'});
}
const changeAccountStatus = asyncHandler(async(req,res)=>{
 const role=req.path.startsWith("/trainers/")?"TRAINER":"MEMBER";
 const held=req.body.status==="ON_HOLD";
 if(!["ACTIVE","ON_HOLD"].includes(req.body.status)) return res.status(400).json({message:"Invalid status"});
 const reason=reasonText(req)|| (held?"Your account has been temporarily placed on hold. Contact the gym administration.":"Your account restrictions have been removed.");
 const user=await User.findOneAndUpdate({_id:req.params.id,role,emailVerified:true,approvalStatus:"APPROVED",deletedAt:null},{$set:{active:!held,hold:{active:held,reason:held?reason:"",timestamp:new Date()},refreshTokens:[]}},{new:true});
 if(!user) return res.status(404).json({message:"Eligible account not found"});
 const emailSent=await accountMail(user,held?"Account on hold":"Account released",reason);
 res.json({success:true,emailSent,message:emailSent?"Status updated; email accepted by SMTP":"Status updated; email delivery failed"});
});
const deleteMember = asyncHandler(async (req,res) => removeAccount(req,res,"MEMBER"));

// ---------- 3. Trainers Management ----------

// Create trainer
const crypto = __ihImport18;

const { sendMail } = __ihImport20;
const createTrainer = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const email = String(req.body.email || "").trim().toLowerCase();

  if (typeof name !== "string" || !name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400);
    throw new Error("Name and email are required");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error("Email already in use");
  }

  // Generate placeholder password and hash
  const placeholder = crypto.randomBytes(12).toString("hex");
  const hashedPassword = await bcrypt.hash(placeholder, 12);

  // Generate invitation token
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const sentAt = new Date();

  const trainer = await User.create({
    name,
    email,
    phone,
    password: hashedPassword,
    role: "TRAINER",
    approvalStatus: "APPROVED",
    active: true,
    emailVerified: false,
    invitationTokenHash: tokenHash,
    invitationExpires: expires,
    invitationSentAt: sentAt,
  });

  // Send invitation email
  const link = `${process.env.CLIENT_URL || "http://localhost:5173"}/trainer/setup-password/${token}`;
  const html = `
    <h2>IRON HOUSE - Trainer Invitation</h2>
    <p>Hello ${name},</p>
    <p>An account has been created for you as a Trainer. Please set your password using the link below. This link expires in 24 hours.</p>
    <p><a href="${link}">Set Password</a></p>
    <p>If you did not expect this email, you may ignore it.</p>
  `;
  try {
    await sendMail(email, "Trainer Invitation - IRON HOUSE", html);
  } catch (e) {
    // email failed, but trainer account remains; inform client
    return res.status(201).json({
      success: true,
      data: { trainerId: trainer._id, emailSent: false, error: e.message },
    });
  }

  const safeTrainer = trainer.toObject();
  delete safeTrainer.password;
  delete safeTrainer.refreshTokens;
  delete safeTrainer.verification;
  delete safeTrainer.passwordReset;
  delete safeTrainer.invitationTokenHash; // do not expose

  res.status(201).json({
    success: true,
    data: { ...safeTrainer, emailSent: true },
  });
});



const resendTrainerInvitation = asyncHandler(async (req, res) => {
  const trainerId = req.params.id;
  const trainer = await User.findById(trainerId);
  if (!trainer || trainer.role !== "TRAINER") {
    res.status(404);
    throw new Error("Trainer not found");
  }
  if (trainer.emailVerified) {
    return res.json({ success: true, data: { emailSent: false, message: "Trainer already verified" } });
  }
  const now = new Date();
  if (trainer.invitationResendCooldown && now < trainer.invitationResendCooldown) {
    return res.json({ success: true, data: { emailSent: false, message: "Resend cooldown active" } });
  }
  // generate new token
  const token = __ihImport18.randomBytes(32).toString("hex");
  const tokenHash = __ihImport18.createHash("sha256").update(token).digest("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  trainer.invitationTokenHash = tokenHash;
  trainer.invitationExpires = expires;
  trainer.invitationSentAt = now;
  trainer.invitationResendCooldown = new Date(Date.now() + 5 * 60 * 1000);
  await trainer.save();

  const link = `${process.env.CLIENT_URL || "http://localhost:5173"}/trainer/setup-password/${token}`;
  const html = `
    <h2>IRON HOUSE - Trainer Invitation</h2>
    <p>Hello ${trainer.name},</p>
    <p>Please set your password using the link below. This link expires in 24 hours.</p>
    <p><a href="${link}">Set Password</a></p>
  `;
  try {
    await sendMail(trainer.email, "Trainer Invitation - IRON HOUSE", html);
    return res.json({ success: true, data: { emailSent: true } });
  } catch (e) {
    return res.json({ success: true, data: { emailSent: false, error: e.message } });
  }
});
const getTrainers = asyncHandler(async(req,res)=>{
 const archive=['all','former','current'].includes(req.query.archive)?req.query.archive:'current';
 const filter={role:'TRAINER',approvalStatus:{$ne:'PENDING'}};
 if(archive==='current')filter.deletedAt=null;
 if(archive==='former')filter.deletedAt={$ne:null};
 const trainers=await User.find(filter).select(history.fields).sort({createdAt:-1}).lean();
 const old=archive==='current'?[]:await history.orphanAccounts('TRAINER');
 const data=await Promise.all([...trainers,...old].map(async t=>{
   const ids=await MemberProfile.find({trainer:t._id}).distinct('user');
   const historical=!!(t.deletedAt||t.historicalOnly);
   return {...t,accountStatus:historical?'FORMER':t.active===false?'INACTIVE':'ACTIVE',assignedMembersCount:historical?0:await User.countDocuments({_id:{$in:ids},role:'MEMBER',deletedAt:null,active:true})};
 }));
 res.json({success:true,data});
});

// Update trainer
const updateTrainer = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone"];

  const updates = pickFields(req.body, allowed);

  const trainer = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      role: "TRAINER",
      deletedAt:null,
    },
    updates,
    {
      new: true,
      runValidators: true,
    },
  ).select("-password -refreshTokens -verification -passwordReset -invitationTokenHash");

  if (!trainer) {
    res.status(404);
    throw new Error("Trainer not found");
  }

  res.json({
    success: true,
    data: trainer,
  });
});

// Delete trainer
const deleteTrainer = asyncHandler(async (req,res) => removeAccount(req,res,"TRAINER"));

// Assign trainer to member
const assignTrainer = asyncHandler(async (req,res) => {
 const {trainerId,memberId}=req.body;
 if (![trainerId,memberId].every(id=>mongoose.isValidObjectId(id))) return res.status(400).json({success:false,message:"Invalid account ID"});
 const eligible={active:true,approvalStatus:"APPROVED",emailVerified:true,deletedAt:null,"hold.active":{$ne:true}};
 const trainer=await User.findOne({...eligible,_id:trainerId,role:"TRAINER"});
 const member=await User.findOne({...eligible,_id:memberId,role:"MEMBER"});
 if(!trainer||!member) {
  const role = !trainer ? "TRAINER" : "MEMBER";
  const account = await User.findOne({_id: !trainer ? trainerId : memberId, role, deletedAt:null});
  const label = role === "TRAINER" ? "Trainer" : "Member";
  const reason = !account ? "not found" : !account.emailVerified ? (role === "TRAINER" ? "invitation/password setup incomplete" : "email not verified") : account.approvalStatus !== "APPROVED" ? "not approved" : account.hold?.active ? "on hold" : "inactive";
  return res.status(400).json({success:false,message:`${label}: ${reason}.`});
 }
 let profile=await MemberProfile.findOne({user:memberId});
 if (!profile) profile=await MemberProfile.create({user:memberId,trainer:trainerId,trainerAssignedAt:new Date()});
 else {
  if(String(profile.trainer||'')===trainerId)return res.json({success:true,data:{...profile.toObject(),unchanged:true}});
  const oldTrainer=profile.trainer;
  if(oldTrainer&&await User.exists({_id:oldTrainer,deletedAt:null}))return res.status(409).json({success:false,message:'Member already has another trainer. Unassign first.'});
  const now=new Date(), update={$set:{trainer:trainerId,trainerAssignedAt:now}};
  if(oldTrainer)update.$push={trainerHistory:{trainer:oldTrainer,assignedAt:profile.trainerAssignedAt,endedAt:now}};
  profile=await MemberProfile.findOneAndUpdate({_id:profile._id,trainer:oldTrainer||null},update,{new:true,runValidators:true});
  if(!profile)return res.status(409).json({success:false,message:'Assignment changed. Refresh and retry.'});
 }

 res.json({success:true,data:profile});
});

const unassignTrainer = asyncHandler(async(req,res)=>{
 const {memberId,trainerId}=req.body;
 if(![memberId,trainerId].every(id=>mongoose.isValidObjectId(id))) return res.status(400).json({success:false,message:"Invalid account ID"});
 const profile=await MemberProfile.findOne({user:memberId,trainer:trainerId});
 if(!profile)return res.status(409).json({success:false,message:'Assignment no longer matches this trainer.'});
 const result=await MemberProfile.updateOne({_id:profile._id,trainer:trainerId},{$unset:{trainer:1,trainerAssignedAt:1},$push:{trainerHistory:{trainer:trainerId,assignedAt:profile.trainerAssignedAt,endedAt:new Date()}}});
 if(!result.matchedCount) return res.status(409).json({success:false,message:"Assignment no longer matches this trainer."});
 res.json({success:true});
});

// ---------- 4. Registration Approvals ----------
const getPendingApprovals = asyncHandler(async (req, res) => {
  const pending = await User.find({
    role: {$in:["MEMBER","TRAINER"]},
    approvalStatus: "PENDING",
    emailVerified: true,
    deletedAt: null,
  }).select("-password -refreshTokens -verification -passwordReset -invitationTokenHash");

  res.json({
    success: true,
    data: pending,
  });
});

const approveRegistration = asyncHandler(async (req, res) => {
  const member = await User.findOneAndUpdate(
    {_id:req.params.id,role:{$in:["MEMBER","TRAINER"]},emailVerified:true,approvalStatus:"PENDING",deletedAt:null},
    { approvalStatus: "APPROVED" },
    { new: true },
  ).select("-password -refreshTokens -verification -passwordReset -invitationTokenHash");

  if (!member) {
    res.status(404);
    throw new Error("Member not found");
  }

  const emailSent=await accountMail(member,"Registration approved",reasonText(req)||"Your registration has been approved. You may now log in.");
  res.json({
    emailSent,
    success: true,
    data: member,
  });
});

const rejectRegistration = asyncHandler(async(req,res)=>removeAccount(req,res,{$in:["MEMBER","TRAINER"]},true));

// ---------- 5. Membership Plans ----------
const getMembershipPlans = asyncHandler(async (req, res) => {
  const plans = await MembershipPlan.find();

  res.json({
    success: true,
    data: plans,
  });
});

const createMembershipPlan = asyncHandler(async (req, res) => {
  const { name, description, durationInDays, price, benefits, status } =
    req.body;

  if (!String(name||"").trim() || !Number.isInteger(Number(durationInDays)) || Number(durationInDays)<1 || price==null || price==="" || !Number.isFinite(Number(price)) || Number(price)<0) return res.status(400).json({message:"Enter a name, positive duration and nonnegative price"});
  const plan = await MembershipPlan.create({
    name,
    description,
    durationInDays,
    price,
    benefits,
    status,
  });

  res.status(201).json({
    success: true,
    data: plan,
  });
});

const updateMembershipPlan = asyncHandler(async (req,res) => {
  const plan = await MembershipPlan.findByIdAndUpdate(req.params.id,pickFields(req.body,["name","description","durationInDays","price","benefits","status"]),{new:true,runValidators:true});
  if(!plan) return res.status(404).json({message:"Plan not found"});
  res.json({success:true,data:plan});
});
const deleteMembershipPlan = asyncHandler(async (req,res) => {
  const plan=await MembershipPlan.findById(req.params.id);
  if(!plan) return res.status(404).json({message:"Plan not found"});
  if(await Membership.exists({plan:plan._id})) {plan.status="INACTIVE";await plan.save();return res.json({success:true,message:"Plan archived"});}
  await plan.deleteOne();res.json({success:true,message:"Plan deleted"});
});
const getMemberships = asyncHandler(async(req,res)=>{
  const data=await history.attachPeople(await Membership.find().populate("plan","name durationInDays price").sort({startDate:-1}).lean(),"member","MEMBER");
  res.json({success:true,data:await Promise.all(data.map(async m=>({...m,...ledger.balance(m,await ledger.paidCents(m._id))})))});
});
const cancelMembership=asyncHandler(async(req,res)=>{
  const data=await Membership.findByIdAndUpdate(req.params.id,{status:"INACTIVE"},{new:true});
  if(!data)return res.status(404).json({message:"Membership not found"});
  const member=await User.findById(data.member);
  const emailSent=member?await accountMail(member,"Membership cancelled",`Your membership ${data.planName||"plan"} has been cancelled.`):false;
  res.json({success:true,data,emailSent});
});
const assignMembership=asyncHandler(async(req,res)=>{
  const {memberId,planId,startDate,planType,planName,amount,expiryDate,benefits}=req.body;
  const custom=planType==='CUSTOM';
  if(!mongoose.isValidObjectId(memberId)||(!custom&&!mongoose.isValidObjectId(planId)))return res.status(400).json({message:"Invalid member or plan"});
  const member=await User.findOne({_id:memberId,role:"MEMBER",active:true,emailVerified:true,approvalStatus:"APPROVED",deletedAt:null,"hold.active":{$ne:true}});
  const plan=custom?null:await MembershipPlan.findOne({_id:planId,status:"ACTIVE"});
  if(!member||(!custom&&!plan))return res.status(400).json({message:"Select an eligible member and active plan"});
  const parseDate=v=>{if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;const d=new Date(v);return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v?d:null;};
  const start=parseDate(startDate);
  if(!start)return res.status(400).json({message:"Invalid start date"});
  const expiry=custom?parseDate(expiryDate):new Date(+start+plan.durationInDays*86400000);
  if(!expiry||expiry<=start)return res.status(400).json({message:"End date must be after start date"});
  if(custom&&(typeof planName!=="string"||!planName.trim()||planName.length>150||amount==null||amount===""||!Number.isFinite(Number(amount))||Number(amount)<0))return res.status(400).json({message:"Enter a custom name and valid fee"});
  if(await Membership.exists({member:memberId,status:{$ne:"INACTIVE"},startDate:{$lt:expiry},expiryDate:{$gt:start}}))return res.status(409).json({message:"Membership dates overlap an existing subscription"});
  const mode=req.body.paymentMode||'DEFERRED';
  let fee,initial,due,reference,requestId;
  try {
    fee=ledger.cents(custom?amount:plan.price);
    if(!['FULL','INSTALLMENT','DEFERRED'].includes(mode))throw new Error('Invalid payment mode');
    initial=mode==='FULL'?fee:mode==='INSTALLMENT'?ledger.cents(req.body.initialPayment??0):0;
    if(initial>fee||(mode==='INSTALLMENT'&&initial===fee))throw new Error('Invalid initial payment');
    due=mode==='INSTALLMENT'?parseDate(req.body.nextDueDate):null;
    const localToday=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    if(mode==='INSTALLMENT'&&(!due||req.body.nextDueDate<localToday))throw new Error('Select a valid next due date');
    reference=String(req.body.transactionReference||'').trim();requestId=req.body.requestId;
    if(initial&&(!ledger.methods.includes(req.body.method)||typeof requestId!=='string'||!requestId.trim()||requestId.length>150||reference.length>150))throw new Error('Valid payment method and request ID required');
  }catch(e){return res.status(400).json({message:e.message});}
  const fields={member:memberId,plan:plan?._id,planType:custom?"CUSTOM":"EXISTING",planName:custom?planName.trim():plan.name,benefits:custom?String(benefits||"").split("\n").map(x=>x.trim()).filter(Boolean):plan.benefits,startDate:start,expiryDate:expiry,amount:custom?Number(amount):plan.price,status:"ACTIVE"};
  fields.nextDueDate=due;
  let data, initialPayment;
  if(!initial){data=await Membership.create(fields);}else{
    const session=await mongoose.startSession();
    try{await session.withTransaction(async()=>{
      if(await Payment.exists({$or:[{requestId:requestId.trim()},...(reference?[{method:req.body.method,transactionReference:reference}]:[])]}).session(session))throw new Error('Duplicate payment');
      [data]=await Membership.create([fields],{session});
      [initialPayment]=await Payment.create([{member:member._id,memberName:member.name,memberEmail:member.email,membership:data._id,amount:initial/100,planName:data.planName,balanceAfter:(fee-initial)/100,method:req.body.method,transactionReference:reference||undefined,requestId:requestId.trim(),status:'COMPLETED'}],{session});
    });}catch(e){if(e.code===11000||e.message==='Duplicate payment')return res.status(409).json({message:'Duplicate payment'});throw e;}finally{await session.endSession();}
  }
  const emailSent=await accountMail(member,req.body.renewal===true?"Membership renewed":"Membership assigned",`${data.planName}: ${startDate} to ${expiry.toISOString().slice(0,10)}. Fee: INR ${data.amount}.`);
  const paymentEmailSent=initialPayment?await confirmPayment(initialPayment):null;
  res.status(201).json({success:true,data,emailSent,paymentEmailSent});
});
// ---------- 6. Workouts ----------
const getWorkouts = asyncHandler(async (req, res) => {
  const workouts = await Workout.find();
  const assigned = await WorkoutAssignment.distinct("member", {workout: {$in: workouts.map(w=>w._id)}, status: {$nin:["INACTIVE","CANCELLED","COMPLETED"]}});
  const assignedMembers = await User.countDocuments({_id: {$in: assigned}, role:"MEMBER"});

  res.json({
    success: true,
    stats: {assignedMembers},
    data: await Promise.all(workouts.map(async w=>({...w.toObject(),assignedMemberIds:await WorkoutAssignment.distinct("member",{workout:w._id,status:"ACTIVE"})}))),
  });
});

function validateWorkoutSchedule(exercises, restDays, res) {
  if ((exercises||[]).some(e=>e.day && (restDays||[]).includes(e.day))) { res.status(400); throw new Error("Exercise day cannot be a weekly rest day"); }
}
const createWorkout = asyncHandler(async (req, res) => {
  const { name, description, goal, difficulty, duration, exercises, restDays } = req.body;

  validateWorkoutSchedule(exercises,restDays,res);
  const workout = await Workout.create({
    name,
    description,
    goal,
    difficulty,
    duration,
    exercises, restDays,
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    data: workout,
  });
});

const updateWorkout = asyncHandler(async (req, res) => {
  const existing = await Workout.findById(req.params.id);
  if(existing) await preserve(WorkoutAssignment,"workout",existing);
  if(existing) validateWorkoutSchedule(req.body.exercises??existing.exercises,req.body.restDays??existing.restDays,res);
  const workout = await Workout.findByIdAndUpdate(req.params.id, pickFields(req.body,["name","description","goal","difficulty","duration","exercises","restDays"]), {
    new: true, runValidators:true,
  });

  if (!workout) {
    res.status(404);
    throw new Error("Workout not found");
  }

  res.json({
    success: true,
    data: workout,
  });
});

const deleteWorkout = asyncHandler(async (req, res) => {
  const workout = await Workout.findById(req.params.id);

  if (!workout) {
    res.status(404);
    throw new Error("Workout not found");
  }

  const removed=await WorkoutAssignment.find({workout:workout._id,status:"ACTIVE"}).distinct("member");
  await preserve(WorkoutAssignment,"workout",workout);
  await WorkoutAssignment.updateMany({workout:workout._id,status:"ACTIVE"},{$set:{status:"INACTIVE",endedAt:new Date()}});
  await Workout.deleteOne({_id:workout._id});

  res.json({
    success: true,
    message: "Workout deleted",activityChanges:{removed},
  });
});

const assignWorkout = asyncHandler(async (req, res) => {
  const {memberId,workoutId,memberIds,previousMemberIds=[]}=req.body;
  const plan=await Workout.findById(workoutId);
  if(!plan){res.status(404);throw new Error("Workout not found");}
  const desired=Array.isArray(memberIds)?[...new Set(memberIds)]:[memberId];
  const previous=Array.isArray(memberIds)?previousMemberIds:[];
  if(!Array.isArray(previous)||desired.some(id=>typeof id!=="string"||!mongoose.isValidObjectId(id))||previous.some(id=>!mongoose.isValidObjectId(id))){res.status(400);throw new Error("Invalid member selection");}
  const additions=desired.filter(id=>!previous.includes(id));
  const eligible=await User.countDocuments({_id:{$in:additions},role:"MEMBER",active:true,emailVerified:true,approvalStatus:"APPROVED",deletedAt:null,"hold.active":{$ne:true}});
  if(eligible!==additions.length){res.status(400);throw new Error("New assignments require active, verified, approved members");}
  const changed={added:[],removed:[]};
  for(const id of additions){const result=await WorkoutAssignment.updateOne({member:id,workout:workoutId,status:"ACTIVE"},{$setOnInsert:{assignedBy:req.user.id,planSnapshot:snapshot(plan),snapshotOrigin:"ASSIGNMENT"}},{upsert:true});if(result.upsertedCount)changed.added.push(id);}
  if(previous.some(id=>!desired.includes(id)))await preserve(WorkoutAssignment,"workout",plan);
  for(const id of previous.filter(id=>!desired.includes(id))){const result=await WorkoutAssignment.updateMany({workout:workoutId,member:id,status:"ACTIVE"},{$set:{status:"INACTIVE",endedAt:new Date()}});if(result.modifiedCount)changed.removed.push(id);}
  res.json({success:true,message:"Workout assignments updated",activityChanges:changed});
});

// ---------- 7. Diet Plans ----------
const getDietPlans = asyncHandler(async (req, res) => {
  const diets = await DietPlan.find();

  res.json({
    success: true,
    data: diets,
  });
});

const createDietPlan = asyncHandler(async (req, res) => {
  const { name, description, goal, dailyNutritionTargets, nutritionTargets, meals } = req.body;

  const diet = await DietPlan.create({
    name,
    description,
    goal,
    dailyNutritionTargets,
    nutritionTargets,
    meals,
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    data: diet,
  });
});

const updateDietPlan = asyncHandler(async (req, res) => {
  const existing=await DietPlan.findById(req.params.id);
  if(existing)await preserve(DietAssignment,"dietPlan",existing);
  const diet = await DietPlan.findByIdAndUpdate(req.params.id, pickFields(req.body,["name","description","goal","dailyNutritionTargets","nutritionTargets","meals"]), {
    new: true, runValidators: true,
  });

  if (!diet) {
    res.status(404);
    throw new Error("Diet plan not found");
  }

  res.json({
    success: true,
    data: diet,
  });
});

const deleteDietPlan = asyncHandler(async (req, res) => {
  const diet = await DietPlan.findById(req.params.id);

  if (!diet) {
    res.status(404);
    throw new Error("Diet plan not found");
  }

  const removed=await DietAssignment.find({dietPlan:diet._id,status:"ACTIVE"}).distinct("member");
  await preserve(DietAssignment,"dietPlan",diet);
  await DietAssignment.updateMany({dietPlan:diet._id,status:"ACTIVE"},{$set:{status:"INACTIVE",endedAt:new Date()}});
  await DietPlan.deleteOne({_id:diet._id});

  res.json({
    success: true,
    message: "Diet plan deleted",activityChanges:{removed},
  });
});

const assignDietPlan = asyncHandler(async (req, res) => {
  const { memberId, dietPlanId } = req.body;

  if (!memberId || !dietPlanId) {
    res.status(400);
    throw new Error("memberId and dietPlanId are required");
  }

  const [member, dietPlan] = await Promise.all([
    User.findOne({_id:memberId,role:"MEMBER",active:true,emailVerified:true,approvalStatus:"APPROVED",deletedAt:null,"hold.active":{$ne:true}}),
    DietPlan.findById(dietPlanId),
  ]);

  if (!member) {
    res.status(404);
    throw new Error("Member not found");
  }

  if (!dietPlan) {
    res.status(404);
    throw new Error("Diet plan not found");
  }

  const existing = await DietAssignment.findOne({
    member: memberId,
    dietPlan: dietPlanId,
    status: "ACTIVE",
  });

  if (existing) {
    res.status(400);
    throw new Error(
      "Member already has an active assignment for this diet plan",
    );
  }

  const assignment = await DietAssignment.create({
    member: memberId,
    dietPlan: dietPlanId,
    planSnapshot:snapshot(dietPlan),snapshotOrigin:"ASSIGNMENT",
    assignedBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    data: assignment,
  });
});

const unassignDietPlan = asyncHandler(async(req,res)=>{
 const {memberId,dietPlanId}=req.body;
 if(![memberId,dietPlanId].every(id=>mongoose.isValidObjectId(id))) return res.status(400).json({success:false,message:"Invalid assignment ID"});
 await preserve(DietAssignment,"dietPlan",await DietPlan.findById(dietPlanId));
 const result=await DietAssignment.updateMany({member:memberId,dietPlan:dietPlanId,status:"ACTIVE"},{$set:{status:"INACTIVE",endedAt:new Date()}},{runValidators:true});
 res.json({success:true,activityChanges:{added:[],removed:result.modifiedCount?[memberId]:[]}});
});

// ---------- 8. Attendance ----------
const getAttendance = asyncHandler(async (req, res) => {
  const { memberId, date } = req.query;
  const filter = {};

  if (memberId) filter.member = memberId;
  if (date) filter.date = new Date(date);

  const records = await Attendance.find(filter).populate(
    "member",
    "name email",
  );

  res.json({
    success: true,
    data: records,
  });
});

const markAttendance = asyncHandler(async (req, res) => {
  const { memberId, date, status } = req.body;

  const attendanceDate = date ? new Date(date) : new Date();

  const existing = await Attendance.findOne({
    member: memberId,
    date: attendanceDate,
  });

  if (existing) {
    res.status(400);
    throw new Error("Attendance already recorded for this date");
  }

  const record = await Attendance.create({
    member: memberId,
    date: attendanceDate,
    status,
    markedBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    data: record,
  });
});

// ---------- 9. Payments ----------
const getPayments = asyncHandler(async (req, res) => {
  const { memberId, startDate, endDate } = req.query;

  const filter = {};

  if (memberId) filter.member = memberId;

  if (startDate || endDate) {
    filter.paymentDate = {};

    if (startDate) {
      filter.paymentDate.$gte = new Date(startDate);
    }

    if (endDate) {
      filter.paymentDate.$lte = new Date(endDate);
    }
  }

  const payments = await history.attachPeople(await Payment.find(filter).lean(),"member","MEMBER");

  res.json({
    success: true,
    data: payments,
  });
});

const {confirmPayment}=__ihImport21;

const recordPayment = asyncHandler(async (req,res) => {
  if(!mongoose.isValidObjectId(req.body.memberId))return res.status(400).json({success:false,message:'Invalid member'});
  const member=await User.findOne({_id:req.body.memberId,role:'MEMBER'});
  if(!member)return res.status(404).json({success:false,message:'Member not found'});
  try {
    const result=await ledger.record(req.body,member);
    const paymentEmailSent=await confirmPayment(result.payment);
    res.status(201).json({success:true,data:result.payment,balance:result.balance,paymentEmailSent});
  } catch(error) {
    if(error.code===11000||error.message==='Duplicate payment')return res.status(409).json({success:false,message:'Duplicate payment'});
    if(/^(Invalid|Valid membership|Only received|A unique|Membership does|Payment exceeds)/.test(error.message))return res.status(400).json({success:false,message:error.message});
    throw error;
  }
});
const getPaymentBalances=asyncHandler(async(req,res)=>{
  const filter={};
  if(req.query.memberId){if(!mongoose.isValidObjectId(req.query.memberId))return res.status(400).json({message:'Invalid member'});filter.member=req.query.memberId;}
  const memberships=await history.attachPeople(await Membership.find(filter).lean(),'member','MEMBER');
  const data=await Promise.all(memberships.map(async m=>({...m,...ledger.balance(m,await ledger.paidCents(m._id))})));
  res.json({success:true,data});
});

// ---------- 10. Reports ----------
const getReports = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const start = startDate ? new Date(startDate) : new Date("1970-01-01");

  const end = endDate ? new Date(endDate) : new Date();

  const membershipAgg = await Membership.aggregate([
    {
      $match: {
        startDate: {
          $gte: start,
          $lte: end,
        },
      },
    },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const revenueAgg = await Payment.aggregate([
    {
      $match: {
        status: "COMPLETED",
        paymentDate: {
          $gte: start,
          $lte: end,
        },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  const attendanceAgg = await Attendance.aggregate([
    {
      $match: {
        date: {
          $gte: start,
          $lte: end,
        },
      },
    },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      memberships: membershipAgg,
      revenue: revenueAgg[0] ? revenueAgg[0].total : 0,
      attendance: attendanceAgg,
    },
  });
});

// ---------- 11. Notifications ----------
const getNotifications = asyncHandler(async (req, res) => {
  const { recipientId } = req.query;

  const filter = recipientId ? { recipient: recipientId } : {};

  const notes = await Notification.find(filter)
    .populate("createdBy", "name")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: notes,
  });
});

const createNotification = asyncHandler(async (req, res) => {
  const { title, message, category, recipientId } = req.body;

  const notif = await Notification.create({
    title,
    message,
    category,
    recipient: recipientId,
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    data: notif,
  });
});

// ---------- 12. Enquiries ----------
const getEnquiries = asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    data: enquiries,
  });
});

const updateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.json({
    success: true,
    data: enquiry,
  });
});

// ---------- 13. Settings ----------
const getSettings = asyncHandler(async (req, res) => {
  let settings = await GymSettings.findOne();

  if (!settings) {
    settings = await GymSettings.create({
      gymName: "IRON HOUSE",
      address: "",
      contactEmail: "",
    });
  }

  res.json({
    success: true,
    data: settings,
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  let settings = await GymSettings.findOne();

  if (!settings) {
    settings = await GymSettings.create(req.body);
  } else {
    settings = await GymSettings.findByIdAndUpdate(settings._id, req.body, {
      new: true,
    });
  }

  res.json({
    success: true,
    data: settings,
  });
});

// ---------- EXPORTS ----------
__ihExport = {
  changeAccountStatus,
  // Dashboard
  getDashboard,

  // Members
  getMembers,
  getMemberDetails,
  getMemberStats,
  getMemberById,
  updateMember,
  deleteMember,

  // Trainers
  createTrainer,
  getTrainers,
  updateTrainer,
  deleteTrainer,
  resendTrainerInvitation,
  assignTrainer,
  unassignTrainer,

  // Approvals
  getPendingApprovals,
  approveRegistration,
  rejectRegistration,

  // Membership Plans
  getMemberships,
  cancelMembership,
  getMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
  assignMembership,

  // Workouts
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  assignWorkout,

  // Diet Plans
  getDietPlans,
  createDietPlan,
  updateDietPlan,
  deleteDietPlan,
  assignDietPlan,
  unassignDietPlan,

  // Attendance
  getAttendance,
  markAttendance,

  // Payments
  getPayments,
  recordPayment,
  getPaymentBalances,

  // Reports
  getReports,

  // Notifications
  getNotifications,
  createNotification,

  // Enquiries
  getEnquiries,
  updateEnquiry,

  // Settings
  getSettings,
  updateSettings,
};

export default __ihExport;
export { __ihExport as "module.exports" };
