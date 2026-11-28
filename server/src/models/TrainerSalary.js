import mongoose from "mongoose";
let __ihExport;

const schema=new mongoose.Schema({trainer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},month:{type:String,required:true},base:{type:Number,required:true},bonus:{type:Number,default:0},deduction:{type:Number,default:0},bonusReason:String,deductionReason:String,dueDate:{type:String,required:true},paid:{type:Number,default:0},payments:[{amount:Number,method:String,kind:String,reference:String,requestId:String,date:Date,recordedBy:mongoose.Schema.Types.ObjectId}]},{timestamps:true});
schema.index({trainer:1,month:1},{unique:true});
__ihExport=mongoose.model('TrainerSalary',schema);

export default __ihExport;
export { __ihExport as "module.exports" };
