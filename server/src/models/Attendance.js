import mongoose from "mongoose";
let __ihExport;
// server/src/models/Attendance.js


const attendanceSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    personName: String,
    personEmail: String,
    personRole: { type: String, enum: ['MEMBER','TRAINER'] },
    markedByName: String,
    date: { type: Date, required: true },
    status: { type: String, enum: ['PRESENT', 'ABSENT'], default: 'PRESENT' },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // trainer or admin
  },
  { timestamps: true }
);

// Ensure one record per member per day
attendanceSchema.index({ member: 1, date: 1 }, { unique: true });

__ihExport = mongoose.model('Attendance', attendanceSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
