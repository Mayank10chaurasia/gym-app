import mongoose from "mongoose";
let __ihExport;
// server/src/models/Enquiry.js


const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    message: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'PENDING' },
    internalNotes: { type: String },
    subject: String, category: String, source: {type:String, default:"PUBLIC"},
    user: {type:mongoose.Schema.Types.ObjectId,ref:"User",index:true}, fingerprint:{type:String,index:true},
    replies:[{role:String,message:String,at:{type:Date,default:Date.now}}],
  },
  { timestamps: true }
);

__ihExport = mongoose.model('Enquiry', enquirySchema);

export default __ihExport;
export { __ihExport as "module.exports" };
