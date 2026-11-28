import logo from "./pdfBrand.js";
let __ihExport;

// Dependency-free, single-page PDF receipt. Standard PDF fonts use ASCII transliteration.
const clean = v => String(v ?? '').normalize('NFKD').replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
const receiptNumber = p => `IH-${String(p._id).toUpperCase()}`;
const money = n => `INR ${Number(n).toFixed(2)}`;
const date = d => d ? new Date(d).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}) : 'Not recorded';
function salaryPdf(p) {
 const commands=['0.07 0.08 0.09 rg 0 690 595 152 re f','1 0.45 0.09 rg 0 686 595 4 re f'];
 const text=(x,y,size,value,bold=false,color='0.12 0.14 0.16')=>commands.push(`${color} rg BT /${bold?'F2':'F1'} ${size} Tf ${x} ${y} Td (${clean(value)}) Tj ET`);
 text(42,785,30,'IRON HOUSE',true,'1 0.45 0.09');text(42,755,14,'GYM & FITNESS',false,'1 1 1');text(42,715,18,'SALARY STATEMENT',true,'1 1 1');
 let y=650;const row=(label,value)=>{text(42,y,10,label,true);const s=String(value??'Not recorded');for(let i=0;i<Math.max(1,s.length);i+=58){text(190,y,11,s.slice(i,i+58));y-=17;}y-=12;};
 row('Trainer',p.trainer?.name||'Not recorded');row('Salary month',p.month);row('Due date',p.dueDate);row('Base salary',money(p.base/100));row('Bonus',money(p.bonus/100));row('Deduction',money(p.deduction/100));row('Net salary',money(p.total/100));row('Paid (incl. advances)',money(p.paid/100));row('Outstanding',money(p.balance/100));row('Status',p.status);
 text(42,65,10,'Manual salary record. No online payment was processed.');
 commands.push('q 90 0 0 90 463 730 cm /Logo Do Q');
 const stream=commands.join('\n');const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Logo 7 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`, `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length ${logo.hex.length} >>\nstream\n${logo.hex}\nendstream`];
 let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});const xref=Buffer.byteLength(pdf);pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>`${String(o).padStart(10,'0')} 00000 n \n`).join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;return Buffer.from(pdf);
}
__ihExport={salaryPdf};

export default __ihExport;
export { __ihExport as "module.exports" };
