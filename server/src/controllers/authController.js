import asyncHandler from "../utils/asyncHandler.js";
import __ihImport1 from "../utils/accounts.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import __ihImport5 from "../services/verificationStatus.js";
import __ihImport6 from "./authVerificationController.js";
import __ihImport7 from "../services/verificationExpiry.js";
import __ihImport8 from "crypto";
let __ihExport;

const {validPhone}=__ihImport1;





const {ticket}=__ihImport5;
const { issueVerificationEmail } = __ihImport6;

const {deadline,expiredFilter}=__ihImport7;
const COOKIE_NAME = "refreshToken";
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
};

function createAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, passwordVersion: user.passwordChangedAt ? +user.passwordChangedAt : 0 },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );
}

function createRefreshToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      jti: __ihImport8.randomUUID(),
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );
}

async function findRefreshSession(user, token) {
  for (const session of user.refreshTokens || []) {
    if (new Date(session.expires) <= new Date()) {
      continue;
    }

    if (await bcrypt.compare(token, session.tokenHash)) {
      return session;
    }
  }

  return null;
}

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  const isTrainer = req.path === "/register-trainer";
  const application = req.body?.trainerApplication;
  if (!validPhone(phone)) return res.status(400).json({success:false,message:"Enter a valid phone number (10–15 digits)."});
  if (req.body.confirmPassword !== undefined && req.body.confirmPassword !== password) return res.status(400).json({success:false,message:"Passwords do not match."});
  if(isTrainer && (!application || !Number.isInteger(application.experience) || application.experience<0 || application.experience>80 || typeof phone!=="string" || !phone.trim() || ![application.specializations,application.qualifications].every(v=>typeof v==="string" && v.trim() && v.length<=1000) || (application.additionalInfo!=null && (typeof application.additionalInfo!=="string" || application.additionalInfo.length>2000)))) return res.status(400).json({success:false,message:"Enter valid trainer application details."});

  if (
    typeof name!=="string" || !name.trim() || name.length>120 ||
    typeof email!=="string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length>254 ||
    typeof password !== "string" ||
    password.length < 8 || Buffer.byteLength(password)>72
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password (minimum 8 characters) are required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  await User.deleteMany({...expiredFilter(),email:normalizedEmail});
  const existing = await User.findOne({
    email: normalizedEmail,
  });

  if (existing) {
    return res.status(400).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone,
    password: hashedPassword,
    role: isTrainer ? "TRAINER" : "MEMBER",
    ...(isTrainer ? {trainerApplication: {experience:application.experience,specializations:application.specializations.trim(),qualifications:application.qualifications.trim(),additionalInfo:application.additionalInfo||""}} : {}),
    approvalStatus: "PENDING",
    emailVerified: false,
    verificationDeadline:new Date(Date.now()+86400000),
  });

  try { await issueVerificationEmail(user); } catch(e) { console.error("Verification delivery failed",e.message); }

  return res.status(201).json({
    success: true,
    message: "Registration successful. Please verify your email.",
    data: {
      id: user._id,
      email: user.email,
      statusToken: ticket(user),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  if (user.deletedAt || user.active === false || user.hold?.active) return res.status(403).json({success:false,code:"ACCOUNT_ON_HOLD",message:user.hold?.reason||"Your account has been temporarily placed on hold. Contact the gym administration."});
  if (!user.emailVerified) {
    if(["MEMBER","TRAINER"].includes(user.role) && user.approvalStatus==="PENDING" && deadline(user)<=new Date()){await User.deleteOne({...expiredFilter(),_id:user._id});return res.status(410).json({success:false,code:"REGISTRATION_EXPIRED",message:"Registration expired. Please register again."});}
    return res.status(403).json({
      success: false,
      message: "Email not verified",
      code:user.approvalStatus==="PENDING"?"EMAIL_UNVERIFIED":"INVITATION_PENDING",
      ...(user.approvalStatus==="PENDING"?{data:{email:user.email,statusToken:ticket(user)}}:{}),
    });
  }

  if (user.approvalStatus !== "APPROVED") {
    return res.status(403).json({
      success: false,
      message: "Account not approved",
      code:"PENDING_APPROVAL",
      data:{email:user.email,statusToken:ticket(user)},
    });
  }

  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);

  user.refreshTokens = user.refreshTokens || [];

  user.refreshTokens.push({
    tokenHash: await bcrypt.hash(refreshToken, 12),
    createdAt: new Date(),
    expires: new Date(Date.now() + REFRESH_MAX_AGE),
  });

  await user.save();

  res.cookie(COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_MAX_AGE,
  });

  return res.json({
    success: true,
    token: accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      approvalStatus: user.approvalStatus,
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .select("-password -refreshTokens -verification -passwordReset -invitationTokenHash")
    .lean();

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  return res.json({
    success: true,
    data: user,
  });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Refresh token missing",
    });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid refresh token",
    });
  }

  const user = await User.findById(payload.id);

  if (!user || user.deletedAt || user.active === false || user.hold?.active || !user.emailVerified || user.approvalStatus !== "APPROVED") {
    return res.status(401).json({
      success: false,
      message: "Session unavailable",
    });
  }

  const session = await findRefreshSession(user, token);

  if (!session) {
    return res.status(401).json({
      success: false,
      message: "Refresh token revoked",
    });
  }

  const newRefreshToken = createRefreshToken(user);

  session.tokenHash = await bcrypt.hash(newRefreshToken, 12);

  session.createdAt = new Date();
  session.expires = new Date(Date.now() + REFRESH_MAX_AGE);

  await user.save();

  res.cookie(COOKIE_NAME, newRefreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_MAX_AGE,
  });

  return res.json({
    success: true,
    token: createAccessToken(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (token) {
    try {
      const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

      const user = await User.findById(payload.id);

      if (user) {
        const session = await findRefreshSession(user, token);

        if (session) {
          user.refreshTokens = user.refreshTokens.filter(
            (item) => item._id.toString() !== session._id.toString(),
          );

          await user.save();
        }
      }
    } catch {
      // Clear the cookie even if the token is invalid.
    }
  }

  res.clearCookie(COOKIE_NAME, cookieOptions);

  return res.json({
    success: true,
    message: "Logged out successfully",
  });
});

__ihExport = {
  register,
  login,
  getMe,
  refreshAccessToken,
  logout,
};

export default __ihExport;
export { __ihExport as "module.exports" };
