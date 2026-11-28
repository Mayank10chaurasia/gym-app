import __ihImport0 from "./emailService.js";
import __ihImport1 from "./paymentReceipt.js";
let __ihExport;
const {sendMail}=__ihImport0;
const {receiptNumber,money}=__ihImport1;
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function confirmPayment(payment){
 try {
  if(!payment?.memberEmail)return false;
  const info=await sendMail(payment.memberEmail,'Payment confirmation - IRON HOUSE',`<h2>Payment received</h2><p>Hello ${escape(payment.memberName)},</p><p>We have recorded your payment of <strong>${money(payment.amount)}</strong> via ${escape(payment.method)}.</p><p>Receipt: ${escape(receiptNumber(payment))}</p>${payment.balanceAfter!=null?`<p>Remaining balance after payment: ${money(payment.balanceAfter)}</p>`:''}<p>Sign in to your member dashboard to download your receipt.</p>`);
  return !!info?.accepted?.length;
 }catch(e){console.error('[payment-confirmation]',e.code||'EMAIL_ERROR');return false;}
}
__ihExport={confirmPayment};

export default __ihExport;
export { __ihExport as "module.exports" };
