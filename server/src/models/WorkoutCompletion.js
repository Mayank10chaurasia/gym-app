import mongoose from "mongoose";
let __ihExport;

const schema=new mongoose.Schema({
  member:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  assignment:{type:mongoose.Schema.Types.ObjectId,ref:'WorkoutAssignment',required:true},
  exercise:{type:mongoose.Schema.Types.ObjectId,required:true},
  date:{type:String,required:true},
},{timestamps:true});
schema.index({member:1,assignment:1,exercise:1,date:1},{unique:true});
__ihExport=mongoose.model('WorkoutCompletion',schema);

export default __ihExport;
export { __ihExport as "module.exports" };
