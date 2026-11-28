import mongoose from "mongoose";
let __ihExport;
// server/src/models/Payment.js


const paymentSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    memberName: String,
    planName: String,
    balanceAfter: Number,
    memberEmail: String,
    membership: { type: mongoose.Schema.Types.ObjectId, ref: 'Membership' },
    amount: { type: Number, required: true, min: 0.01 },
    paymentDate: { type: Date, default: Date.now },
    method: { type: String, enum: ['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'OTHER'] },
    transactionReference: { type: String, trim: true },
    requestId: { type: String, trim: true },
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'FAILED'], default: 'COMPLETED' },
  },
  { timestamps: true }
);

paymentSchema.index({requestId:1},{unique:true,partialFilterExpression:{requestId:{$type:'string'}}});
__ihExport = mongoose.model('Payment', paymentSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
