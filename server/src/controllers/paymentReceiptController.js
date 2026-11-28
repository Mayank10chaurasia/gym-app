import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import Payment from "../models/Payment.js";
import __ihImport3 from "../services/paymentReceipt.js";
let __ihExport;



const {receiptPdf,receiptNumber}=__ihImport3;
const download=asyncHandler(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:'Invalid payment ID'});
 const filter={_id:req.params.id,status:'COMPLETED'};
 if(req.user.role!=='ADMIN')filter.member=req.user._id;
 const p=await Payment.findOne(filter).populate('member','name').lean();
 if(!p)return res.status(404).json({message:'Receipt not found'});
 res.set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${receiptNumber(p)}.pdf"`,'Cache-Control':'private, no-store'}).send(receiptPdf(p));
});
const history=asyncHandler(async(req,res)=>{
 const data=await Payment.find({member:req.user._id}).select('amount paymentDate method transactionReference status planName balanceAfter').sort({paymentDate:-1}).lean();
 res.json({success:true,data});
});
__ihExport={download,history};

export default __ihExport;
export { __ihExport as "module.exports" };
