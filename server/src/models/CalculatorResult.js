import mongoose from "mongoose";
let __ihExport;

const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 calculator:{type:String,enum:['maintenance','oneRepMax','bmi','bodyFat','heartRate','strength'],required:true},
 inputs:{type:mongoose.Schema.Types.Mixed,required:true},
 results:{type:mongoose.Schema.Types.Mixed,required:true}
},{timestamps:true});
schema.index({user:1,createdAt:-1});
__ihExport=mongoose.model('CalculatorResult',schema);

export default __ihExport;
export { __ihExport as "module.exports" };
