import mongoose from "mongoose";
let __ihExport;
// server/src/models/Membership.js


const membershipSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan', required: function () { return this.planType !== 'CUSTOM'; } },
    planType: { type: String, enum: ['EXISTING', 'CUSTOM'], default: 'EXISTING' },
    planName: { type: String, trim: true },
    benefits: [String],
    startDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    amount: { type: Number, required: true },
    nextDueDate: { type: Date, default: null },
    paymentRevision: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'EXPIRED', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

__ihExport = mongoose.model('Membership', membershipSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
