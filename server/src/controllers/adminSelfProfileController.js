import User from "../models/User.js";
import wrap from "../utils/asyncHandler.js";
import __ihImport2 from "./portalUtilities.js";
let __ihExport = {};


const {ok,fail,publicUserFields}=__ihImport2;
__ihExport.get=wrap(async(req,res)=>ok(res,await User.findById(req.user._id).select(publicUserFields).lean()));
__ihExport.update=wrap(async(req,res)=>{
 const {phone}=req.body||{};
 if(typeof phone!=='string'||phone.length>30)return fail(res,400,'Invalid phone number.');
 ok(res,await User.findByIdAndUpdate(req.user._id,{$set:{phone:phone.trim()}},{new:true,runValidators:true}).select(publicUserFields).lean());
});

export default __ihExport;
export { __ihExport as "module.exports" };
