import mongoose from "mongoose";
let __ihExport;

const schema=new mongoose.Schema({
 sender:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 recipient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 body:{type:String,required:true,maxlength:2000},
 kind:{type:String,enum:['MESSAGE','WORKOUT_REMINDER','HABIT_CHECK_IN','FORM_CHECK'],default:'MESSAGE'},
 videoUrl:{type:String,maxlength:1500,default:''},
 inApp:{type:Boolean,default:true},
 emailStatus:{type:String,enum:['NOT_REQUESTED','PENDING','SENT','FAILED'],default:'NOT_REQUESTED'},
 requestId:{type:String},
 readAt:{type:Date,default:null}
},{timestamps:true});
schema.index({sender:1,recipient:1,createdAt:-1});
schema.index({recipient:1,readAt:1});
schema.index({sender:1,requestId:1},{unique:true,partialFilterExpression:{requestId:{$type:'string'}}});
__ihExport=mongoose.model('DirectMessage',schema);

export default __ihExport;
export { __ihExport as "module.exports" };
