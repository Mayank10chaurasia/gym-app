import mongoose from "mongoose";
let __ihExport;

__ihExport=mongoose.model('GymSettings',new mongoose.Schema({gymName:{type:String,required:true,trim:true,default:'IRON HOUSE'},address:{type:String,trim:true,default:''},contactEmail:{type:String,trim:true,lowercase:true,default:''},contactPhone:{type:String,trim:true,default:''},businessHours:{type:String,trim:true,default:''}},{timestamps:true}));

export default __ihExport;
export { __ihExport as "module.exports" };
