import mongoose from "mongoose";
let __ihExport;
// server/src/models/Progress.js


const progressSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    weight: { type: Number }, // kg
    measurements: {
      // generic key-value e.g., chest, waist, hips
      type: Map,
      of: Number,
    },
    customMeasurements: [{name:{type:String,required:true,maxlength:60},unit:{type:String,maxlength:15},value:{type:Number,required:true,min:0.001,max:1000},_id:false}],
    notes: { type: String },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // trainer or member
  },
  { timestamps: true }
);

__ihExport = mongoose.model('Progress', progressSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
