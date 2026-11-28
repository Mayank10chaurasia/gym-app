import mongoose from "mongoose";
let __ihExport;
// server/src/models/MembershipPlan.js


const membershipPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    durationInDays: { type: Number, required: true }, // e.g., 30, 90
    price: { type: Number, required: true },
    benefits: { type: [String] }, // list of benefit descriptions
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

__ihExport = mongoose.model('MembershipPlan', membershipPlanSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
