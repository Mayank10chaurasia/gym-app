import mongoose from "mongoose";
let __ihExport;
// server/src/models/Notification.js


const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null => broadcast to all
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: { type: String, enum: ['GENERAL', 'MEMBERSHIP', 'PAYMENT', 'WORKOUT', 'DIET', 'OTHER', 'ACCOUNT', 'TRAINING', 'SALARY', 'ATTENDANCE', 'PROGRESS', 'ENQUIRY'], default: 'GENERAL' },
    origin:{type:String,enum:["MANUAL","SYSTEM"],default:"MANUAL"},
    link:{type:String,default:""},
    read: { type: Boolean, default: false },
    channels:[String], inApp:{type:Boolean,default:true}, requestId:String, emailStatus:String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

notificationSchema.index({createdBy:1,requestId:1,recipient:1},{unique:true,partialFilterExpression:{requestId:{$type:'string'}}});
__ihExport = mongoose.model('Notification', notificationSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
