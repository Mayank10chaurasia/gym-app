import mongoose from "mongoose";
let __ihExport;


const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    trainerApplication: { experience: Number, specializations: String, qualifications: String, additionalInfo: String },
    passwordChangedAt: Date,
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['ADMIN', 'TRAINER', 'MEMBER'],
      default: 'MEMBER',
    },
    // Account activation status
    active: { type: Boolean, default: true },
    approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    refreshTokens: [{
      tokenHash: { type: String },
      createdAt: { type: Date, default: Date.now },
      expires: { type: Date },
    }],

    // New fields for security & verification
    verificationDeadline: { type: Date },
    emailVerified: { type: Boolean, default: false },
    // Invitation token fields for trainer setup
    invitationTokenHash: { type: String },
    invitationExpires: { type: Date },
    invitationSentAt: { type: Date },
    invitationResendCooldown: { type: Date },
        // Soft delete flag
    deletedAt: { type: Date, default: null },
    archiveSource: {type:String,enum:["SELF","ADMIN"]},
    archivedReason: { type: String, maxlength: 2000 },

    // Account hold sub-document
    hold: {
      active: { type: Boolean, default: false },
      reason: { type: String },
      timestamp: { type: Date },
    },

    // Verification sub‑document stores OTP & token hashes with expiry
    verification: {
      otpHash: { type: String },
      otpExpires: { type: Date },
      tokenHash: { type: String },
      tokenExpires: { type: Date },
    },
    // Consumed email link proof, kept only until its original expiry for safe replay.
    verifiedLinkHash: { type: String, select: false },
    verifiedLinkExpires: { type: Date, select: false },
    // Password reset token information
    passwordReset: {
      tokenHash: { type: String },
      expires: { type: Date },
    },
  },
  { timestamps: true }
);

__ihExport = mongoose.model('User', userSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
