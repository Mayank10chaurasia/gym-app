import logo from "./pdfBrand.js";
let __ihExport;

// Dependency-free, single-page PDF receipt. Standard PDF fonts use ASCII transliteration.
const clean = v => String(v ?? '').normalize('NFKD').replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
const receiptNumber = p => `IH-${String(p._id).toUpperCase()}`;
const money = n => `INR ${Number(n).toFixed(2)}`;
const date = d => d ? new Date(d).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}) : 'Not recorded';
function receiptPdf(p) {
 const commands=[];
 const rect=(x,y,w,h,color)=>commands.push(`${color} rg ${x} ${y} ${w} ${h} re f`);
 const text=(x,y,size,value,bold=false,color='0.12 0.14 0.16')=>commands.push(`${color} rg BT /${bold?'F2':'F1'} ${size} Tf ${x} ${y} Td (${clean(value)}) Tj ET`);
 rect(0,0,595,842,'1 1 1');rect(0,714,595,128,'0.04 0.04 0.04');rect(0,710,595,4,'1 0.45 0.09');
 text(42,793,26,'IRON HOUSE',true,'1 0.45 0.09');text(43,770,10,'GYM & FITNESS',false,'0.86 0.86 0.86');text(42,736,18,'PAYMENT RECEIPT',true,'1 1 1');
 commands.push('q 86 0 0 86 468 737 cm /Logo Do Q');
 text(42,683,9,'RECEIPT NUMBER',true,'0.35 0.37 0.40');text(42,665,12,receiptNumber(p),true);
 text(42,643,10,`Issued: ${date(p.paymentDate)}`);
 rect(42,548,511,74,'0.96 0.96 0.96');rect(42,548,4,74,'1 0.45 0.09');
 text(56,600,10,'AMOUNT RECEIVED',true,'0.35 0.37 0.40');text(56,568,24,money(p.amount),true);
 text(390,600,10,'PAYMENT STATUS',true,'0.35 0.37 0.40');text(390,577,12,'COMPLETED',true,'0.10 0.45 0.26');
 text(42,518,12,'PAYMENT DETAILS',true);rect(42,509,511,1,'0.85 0.85 0.85');
 let y=490;const row=(label,value)=>{text(42,y,10,label,true,'0.35 0.37 0.40');const v=String(value??'Not recorded');const lines=v.match(/.{1,60}/g)||[''];for(const line of lines){text(208,y,11,line);y-=14;}rect(42,y+3,511,0.6,'0.90 0.90 0.90');y-=15;};
 row('Member',p.memberName||p.member?.name||'Not recorded');row('Membership',p.planName||'Not recorded');row('Payment method',String(p.method||'Not recorded').replace(/_/g,' '));row('Reference',p.transactionReference||'Not provided');
 if(p.balanceAfter!=null)row('Balance after payment',money(p.balanceAfter));
 rect(42,104,511,1,'0.85 0.85 0.85');text(42,83,10,'Thank you for being part of IRON HOUSE.',true);text(42,65,9,'Recorded payment only. No online payment was processed.');
 const stream=commands.join('\n');const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Logo 7 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`, `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length ${logo.hex.length} >>\nstream\n${logo.hex}\nendstream`];
 let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});const xref=Buffer.byteLength(pdf);pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>`${String(o).padStart(10,'0')} 00000 n \n`).join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;return Buffer.from(pdf);
}
__ihExport={receiptPdf,receiptNumber,money};

export default __ihExport;
export { __ihExport as "module.exports" };
