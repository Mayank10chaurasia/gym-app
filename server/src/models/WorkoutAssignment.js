import mongoose from "mongoose";
let __ihExport;
// server/src/models/WorkoutAssignment.js


const workoutAssignmentSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    workout: { type: mongoose.Schema.Types.ObjectId, ref: 'Workout', required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // admin or trainer
    planSnapshot: { type: mongoose.Schema.Types.Mixed, default: undefined },
    snapshotOrigin: { type: String, enum: ["ASSIGNMENT","LEGACY_LAST_AVAILABLE"] },
    endedAt: Date,
    assignmentDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

__ihExport = mongoose.model('WorkoutAssignment', workoutAssignmentSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
