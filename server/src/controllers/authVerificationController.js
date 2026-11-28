import asyncHandler from "../utils/asyncHandler.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";
import __ihImport4 from "../services/emailService.js";
import __ihImport5 from "../services/verificationStatus.js";
import __ihImport6 from "../services/verificationExpiry.js";
import __ihImport7 from "../services/activityNotifications.js";
let __ihExport;





const { sendMail } = __ihImport4;

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const OTP_EXPIRY = 10 * 60 * 1000;
const LINK_EXPIRY = 24 * 60 * 60 * 1000;
const RESET_EXPIRY = 60 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;
const {completion}=__ihImport5;
const {deadline}=__ihImport6;

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function issueVerificationEmail(user) {
  const otp = generateOTP();
  const token = generateToken();

  const now=new Date();
  if((!["MEMBER","TRAINER"].includes(user.role)||user.approvalStatus!=="PENDING")||user.emailVerified||deadline(user)<=now) throw new Error("Registration expired or unavailable");
  const verification = {
    otpHash: await bcrypt.hash(otp, 12),
    otpExpires: new Date(Date.now() + OTP_EXPIRY),
    tokenHash: hashToken(token),
    tokenExpires: deadline(user),
  };

  const updated=await User.updateOne({_id:user._id,role:{$in:["MEMBER","TRAINER"]},approvalStatus:"PENDING",emailVerified:false,createdAt:{$gt:new Date(Date.now()-LINK_EXPIRY)},$or:[{"verification.otpExpires":{$exists:false}},{"verification.otpExpires":{$lte:new Date(Date.now()+OTP_EXPIRY-RESEND_COOLDOWN)}}]},{$set:{verification}});
  if(!updated.modifiedCount)return false;

  const verificationLink = `${CLIENT_URL}/verify-email/confirm/${token}`;

  const html = `
    <h2>Welcome to IRON HOUSE</h2>
    <p>Verify your email address to continue registration.</p>
    <p>Your verification code is:</p>
    <h1>${otp}</h1>
    <p>This code expires in 10 minutes.</p>
    <p>Alternatively, verify your email using this link:</p>
    <p><a href="${verificationLink}">Verify Email</a></p>
    <p>The verification link expires in 24 hours.</p>
    <p>If you did not register, you can ignore this email.</p>
  `;

  await sendMail(user.email, "IRON HOUSE - Verify Your Email", html);
  return true;
}

const sendVerification = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email || req.user?.email);

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  const user = await User.findOne({ email, deletedAt:null, $or:[{role:{$ne:"TRAINER"}},{emailVerified:true},{role:"TRAINER",approvalStatus:"PENDING"}] });

  if (user && ["MEMBER","TRAINER"].includes(user.role)&&user.approvalStatus==="PENDING" && !user.emailVerified && deadline(user)>new Date()) {
    await issueVerificationEmail(user);
  }

  return res.json({
    success: true,
    message:
      "If this email is registered and unverified, a verification email has been sent.",
  });
});

const verifyOTP = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const otp = String(req.body?.otp || "");

  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      success: false,
      message: "A valid email and 6-digit OTP are required",
    });
  }

  const user = await User.findOne({ email, deletedAt:null, $or:[{role:{$ne:"TRAINER"}},{emailVerified:true},{role:"TRAINER",approvalStatus:"PENDING"}] });

  if (
    !user ||
    (!["MEMBER","TRAINER"].includes(user.role)||user.approvalStatus!=="PENDING") || deadline(user)<=new Date() ||
    user.emailVerified ||
    !user.verification?.otpHash ||
    !user.verification?.otpExpires ||
    new Date(user.verification.otpExpires) <= new Date()
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired OTP",
    });
  }

  const valid = await bcrypt.compare(otp, user.verification.otpHash);

  if (!valid) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired OTP",
    });
  }

  const result=await User.updateOne({_id:user._id,role:{$in:["MEMBER","TRAINER"]},approvalStatus:"PENDING",emailVerified:false,createdAt:{$gt:new Date(Date.now()-LINK_EXPIRY)},"verification.otpExpires":{$gt:new Date()},"verification.otpHash":user.verification.otpHash},{$set:{emailVerified:true,verifiedLinkHash:user.verification.tokenHash,verifiedLinkExpires:user.verification.tokenExpires},$unset:{verification:1,verificationDeadline:1}});
  if(!result.modifiedCount)return res.status(400).json({success:false,message:"Verification expired or replaced"});

  return res.json({
    success: true,
    message: "Email verified successfully.",
    data: completion(user),
  });
});

const confirmVerification = asyncHandler(async (req, res) => {
  const token = req.params.token;

  if (!/^[a-f0-9]{64}$/i.test(token || "")) {
    return res.status(400).json({
      success: false,
      message: "Invalid verification link",
    });
  }

  const hash = hashToken(token);
  const replay = () => User.findOne({role:{$in:["MEMBER","TRAINER"]},deletedAt:null,emailVerified:true,approvalStatus:{$in:["PENDING","APPROVED"]},verifiedLinkHash:hash,verifiedLinkExpires:{$gt:new Date()}});
  const success = u => res.json({success:true,message:"Email verified successfully.",data:completion(u)});
  const user = await User.findOne({
    role:{$in:["MEMBER","TRAINER"]},approvalStatus:"PENDING", createdAt:{$gt:new Date(Date.now()-LINK_EXPIRY)}, deletedAt:null,
    "verification.tokenHash": hash,
    "verification.tokenExpires": { $gt: new Date() },
    emailVerified: false,
  });

  if (!user) {
    const alreadyVerified=await replay();
    if(alreadyVerified)return success(alreadyVerified);
    return res.status(400).json({
      success: false,
      message: "Invalid or expired verification link",
    });
  }

  const result=await User.updateOne({_id:user._id,role:{$in:["MEMBER","TRAINER"]},approvalStatus:"PENDING",emailVerified:false,createdAt:{$gt:new Date(Date.now()-LINK_EXPIRY)},"verification.tokenExpires":{$gt:new Date()},"verification.tokenHash":user.verification.tokenHash},{$set:{emailVerified:true,verifiedLinkHash:user.verification.tokenHash,verifiedLinkExpires:user.verification.tokenExpires},$unset:{verification:1,verificationDeadline:1}});
  if(!result.modifiedCount){const alreadyVerified=await replay();if(alreadyVerified)return success(alreadyVerified);return res.status(400).json({success:false,message:"Verification expired or replaced"});}
  return success(user);
});

const resendVerification = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  const genericMessage =
    "If this email is registered and unverified, a verification email will be sent.";

  const user = await User.findOne({ email, deletedAt:null, $or:[{role:{$ne:"TRAINER"}},{emailVerified:true},{role:"TRAINER",approvalStatus:"PENDING"}] });

  if (!user || user.emailVerified || (!["MEMBER","TRAINER"].includes(user.role)||user.approvalStatus!=="PENDING") || deadline(user)<=new Date()) {
    return res.json({
      success: true,
      message: genericMessage,
    });
  }

  const otpExpiry = user.verification?.otpExpires;

  if (otpExpiry) {
    const lastSent = new Date(otpExpiry).getTime() - OTP_EXPIRY;

    if (Date.now() - lastSent < RESEND_COOLDOWN) {
      return res.json({
        success: true,
        message: genericMessage,
      });
    }
  }

  await issueVerificationEmail(user);

  return res.json({
    success: true,
    message: genericMessage,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  const genericMessage =
    "If this email exists, a password reset link has been sent.";

  const user = await User.findOne({ email, deletedAt:null, $or:[{role:{$ne:"TRAINER"}},{emailVerified:true}] });

  if (user) {
    const token = generateToken();

    user.passwordReset = {
      tokenHash: hashToken(token),
      expires: new Date(Date.now() + RESET_EXPIRY),
    };

    await user.save();

    const resetLink = `${CLIENT_URL}/reset-password/${token}`;

    await sendMail(
      user.email,
      "IRON HOUSE - Reset Your Password",
      `
        <h2>Password Reset</h2>
        <p>Click the link below to reset your password:</p>
        <p><a href="${resetLink}">Reset Password</a></p>
        <p>This link expires in one hour.</p>
        <p>If you did not request this, ignore this email.</p>
      `,
    );
  }

  return res.json({
    success: true,
    message: genericMessage,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const token = req.params.token;
  const password = req.body?.password;

  if (!/^[a-f0-9]{64}$/i.test(token || "")) {
    return res.status(400).json({
      success: false,
      message: "Invalid reset link",
    });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 8 characters",
    });
  }

  const user = await User.findOne({
    emailVerified:true, deletedAt:null,
    "passwordReset.tokenHash": hashToken(token),
    "passwordReset.expires": { $gt: new Date() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset link",
    });
  }

  user.password = await bcrypt.hash(password, 12);
  user.passwordReset = undefined;
  user.refreshTokens = [];

  await user.save();

  return res.json({
    success: true,
    message: "Password reset successfully",
  });
});

// Trainer password setup via invitation token
const trainerSetupPassword = asyncHandler(async (req,res) => {
 const {token}=req.params; const {password}=req.body||{};
 if(!/^[a-f0-9]{64}$/i.test(token)||typeof password!=="string"||password.length<8||Buffer.byteLength(password)>72) return res.status(400).json({success:false,message:"Invalid link or password (8–72 bytes required)."});
 const hashed=await bcrypt.hash(password,12);
 const trainer=await User.findOneAndUpdate({role:"TRAINER",active:true,approvalStatus:"APPROVED",emailVerified:false,deletedAt:null,"hold.active":{$ne:true},invitationTokenHash:hashToken(token),invitationExpires:{$gt:new Date()}},{$set:{password:hashed,emailVerified:true,refreshTokens:[]},$unset:{invitationTokenHash:1,invitationExpires:1,invitationSentAt:1,invitationResendCooldown:1,verification:1,passwordReset:1}},{new:true});
 if(!trainer)return res.status(400).json({success:false,message:"Invitation expired, invalid or already used."});
 await __ihImport7.safe({actor:trainer,kind:"account",eventId:String(trainer._id)+"-activated",title:"Trainer account activated",adminMessage:"A trainer completed their invitation and can now sign in.",adminLink:"/admin/trainers",recipients:[{id:trainer._id,message:"Your trainer account is ready. Welcome to IRON HOUSE.",link:"/trainer/dashboard"}]});
 res.json({success:true,message:"Password set successfully. You can now log in."});
});

__ihExport = {
  sendVerification,
  verifyOTP,
  confirmVerification,
  resendVerification,
  forgotPassword,
  resetPassword,
  issueVerificationEmail,
  trainerSetupPassword,
};

export default __ihExport;
export { __ihExport as "module.exports" };
