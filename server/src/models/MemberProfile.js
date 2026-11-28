import mongoose from "mongoose";
let __ihExport;
// server/src/models/MemberProfile.js


const memberProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    address: { type: String },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    trainerAssignedAt: Date,
    trainerHistory: [{ trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, assignedAt: Date, endedAt: Date }],
    trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // assigned trainer (role TRAINER)
  },
  { timestamps: true }
);

__ihExport = mongoose.model('MemberProfile', memberProfileSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
