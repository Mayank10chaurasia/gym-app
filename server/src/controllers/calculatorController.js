import Result from "../models/CalculatorResult.js";
import wrap from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import __ihImport3 from "../utils/fitnessCalculations.js";
import __ihImport4 from "./portalUtilities.js";
let __ihExport = {};



const {calculate}=__ihImport3;
const {ok,owns,id}=__ihImport4;
__ihExport.calculate=wrap(async(req,res)=>ok(res,calculate(req.body?.calculator,req.body?.inputs)));
__ihExport.save=wrap(async(req,res)=>{
 const values=calculate(req.body?.calculator,req.body?.inputs);
 ok(res,await Result.create({user:req.user._id,...values}),201);
});
__ihExport.history=wrap(async(req,res)=>{
 let user=req.user._id;
 if(req.query.memberId){
  if(req.user.role!=='TRAINER'||!await owns(req.user._id,req.query.memberId,true))throw new ApiError(403,'Member is not assigned to you.');
  user=req.query.memberId;
 }
 ok(res,await Result.find({user}).sort({createdAt:-1}).limit(200).lean());
});
__ihExport.remove=wrap(async(req,res)=>{
 if(!id(req.params.id))throw new ApiError(400,'Invalid result ID.');
 const result=await Result.deleteOne({_id:req.params.id,user:req.user._id});
 if(!result.deletedCount)throw new ApiError(404,'Result not found.');
 ok(res,{deleted:true});
});

export default __ihExport;
export { __ihExport as "module.exports" };
