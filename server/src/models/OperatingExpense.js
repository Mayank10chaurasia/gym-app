import mongoose from "mongoose";
let __ihExport;

__ihExport=mongoose.model('OperatingExpense',new mongoose.Schema({title:{type:String,required:true},amount:{type:Number,required:true,min:0.01},date:{type:Date,required:true,index:true},recordedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}},{timestamps:true}));

export default __ihExport;
export { __ihExport as "module.exports" };
