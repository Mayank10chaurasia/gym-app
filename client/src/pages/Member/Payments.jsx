import {Eye as IHActionEye} from "lucide-react";
import React from 'react';
import {Wallet,Receipt,IndianRupee} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePortal} from '../../hooks/usePortal';
import {SectionTitle,Pagination,usePagination} from '../../components/ui/HistoryUI';
import ReceiptButton from '../../components/ui/ReceiptButton';
import {Page,Stat,Table,Cell,Status,dateLabel,secondary,panel} from '../../components/ui/PortalUI';
import {money} from '../../utils/format';
const methods={CASH:'Cash',UPI:'UPI',CARD:'Card',BANK_TRANSFER:'Bank transfer',OTHER:'Other'};
export default function Payments(){
 const s=usePortal('/member/payments'),m=usePortal('/member/memberships'),rows=s.data||[],membership=m.data?.memberships||[],p=usePagination(rows,8);
 return <Page title="My Payments" description="View recorded payments, outstanding membership balances and PDF receipts." state={s}><div className="grid gap-4 sm:grid-cols-3"><Stat label="Total Recorded Payments" value={s.data?money(rows.filter(p=>p.status==='COMPLETED').reduce((n,p)=>n+p.amount,0)):null} icon={Wallet}/><Stat label="Outstanding Balance" value={m.data?money(membership.reduce((n,p)=>n+p.outstandingBalance,0)):null} icon={IndianRupee}/><Stat label="Payment Records" value={s.data?rows.length:null} icon={Receipt}/></div>{m.error&&<p role="alert" className="text-red-400">{m.error}</p>}{m.data?.unlinkedPayments>0&&<p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">Some older payments are not linked to a membership. Contact the gym to verify the outstanding balance.</p>}<section className={panel+' space-y-3'}><SectionTitle icon={Receipt} title='Payment History' description={rows.length+' records'}/><Table headers={['Date','Membership','Amount','Method','Reference','Status','Receipt']} empty={!rows.length} message={s.busy?'Loading history…':'No payments recorded.'}>{p.items.map(p=><tr key={p._id}><Cell>{dateLabel(p.paymentDate)}</Cell><Cell>{p.planName||'—'}</Cell><Cell>{money(p.amount)}</Cell><Cell>{methods[p.method]||p.method||'—'}</Cell><Cell>{p.transactionReference||'—'}</Cell><Cell><Status value={p.status}/></Cell><Cell>{p.status==='COMPLETED'?<ReceiptButton id={p._id} role="member"/>:'—'}</Cell></tr>)}</Table><Pagination {...p}/></section><div className={panel}><h2 className="font-heading text-lg text-[#FF7417]">Membership balances</h2><p className="mt-2 text-sm text-zinc-400">Payments are recorded by the gym after receipt; no online payment gateway is used.</p><Link data-compact-action className={(secondary+' mt-4')+" ih-view-action"} to="/member/memberships"><IHActionEye size={16} aria-hidden="true"/>View memberships</Link></div></Page>
}
