import bcrypt from "bcryptjs";
import User from "../models/User.js";
import __ihImport2 from "../services/emailService.js";
let __ihExport = {};
const {sendMail}=__ihImport2;
__ihExport.changePassword=async(req,res)=>{const {currentPassword,newPassword,confirmPassword}=req.body||{};if(typeof currentPassword!=='string'||typeof newPassword!=='string'||newPassword.length<8||Buffer.byteLength(newPassword)>72||newPassword!==confirmPassword||currentPassword===newPassword)return res.status(400).json({success:false,message:'Use a different password of at least 8 characters (maximum 72 bytes), and confirm it.'});const u=await User.findById(req.user._id);if(!u||!await bcrypt.compare(currentPassword,u.password))return res.status(400).json({success:false,message:'Current password is incorrect.'});const hash=await bcrypt.hash(newPassword,12);const result=await User.updateOne({_id:u._id,password:u.password},{$set:{password:hash,passwordChangedAt:new Date(),refreshTokens:[]},$unset:{passwordReset:1}});if(!result.modifiedCount)return res.status(409).json({success:false,message:'Password changed concurrently; sign in again.'});let emailSent=false;try{const info=await sendMail(u.email,'IRON HOUSE - Password changed','<p>Your account password was changed. If you did not make this change, contact gym administration immediately.</p>');emailSent=!!info.accepted?.length;}catch{}res.json({success:true,emailSent,message:'Password changed. Sign in again.'});};

export default __ihExport;
export { __ihExport as "module.exports" };
