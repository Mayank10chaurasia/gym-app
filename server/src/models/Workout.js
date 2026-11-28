import mongoose from "mongoose";
let __ihExport;
// server/src/models/Workout.js


const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number },
  repetitions: { type: Number },
  restDuration: { type: Number }, // seconds
  day: {type:String,enum:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']},
  muscleGroup: String,
  weight: {type:Number,min:0},
  duration: {type:Number,min:0},
  instructions: { type: String },
});

const workoutSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    goal: { type: String },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    duration: { type: Number }, // minutes
    restDays: [{type:String,enum:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']}],
    exercises: [exerciseSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

__ihExport = mongoose.model('Workout', workoutSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
