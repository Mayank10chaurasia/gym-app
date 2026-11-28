import {PersonAvatar,PersonName} from "./PersonIdentity";
import {DetailCard} from './ProfileCard';
import React,{useEffect,useState} from 'react';
import {UserRound,Archive,Eye,Briefcase,UserCheck,Award} from 'lucide-react';
import api from '../../services/api';
import {Dialog,secondary,dateLabel,Status,Person} from './PortalUI';
import ReceiptButton from './ReceiptButton';
import {money} from '../../utils/format';

export const isFormer=u=>!!(u?.deletedAt||u?.historicalOnly||u?.accountStatus==='FORMER');
export function FormerLabel({user}){return isFormer(user)?<span className="inline-block whitespace-nowrap bg-transparent p-0 text-sm font-medium text-zinc-400">{user.archiveSource==='SELF'?'Left Gym':user.role==='TRAINER'?'Former Trainer':user.role==='MEMBER'?'Former Member':'Historical Person'}</span>:null}
const date=v=>v&&Number.isFinite(+new Date(v))?dateLabel(v):'Not available';
const text=v=>v===null||v===undefined||v===''?'Not available':String(v);
const amount=v=>v===null||v===undefined?'Not available':money(v);
const salaryAmount=v=>v===null||v===undefined?'Not available':amount(v/100);
const identity=u=><PersonName name={u?.name} fallback="Identity unavailable" compact/>;
function Info({label,value}){return <div className="min-w-0"><dt className="text-xs text-zinc-400">{label}</dt><dd className="mt-1 break-words text-sm text-white">{value??'Not available'}</dd></div>}
function Grid({items}){return <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">{items.map(([label,value])=><Info key={label} label={label} value={value}/>)}</dl>}
function History({title,rows,render}){return <details className="rounded-lg border border-[#30343B] bg-[#111317]" open={rows?.length>0}><summary className="ih-record-summary cursor-pointer p-4 font-heading text-sm font-semibold text-[#FF7417]">{title} ({rows?.length||0})</summary><div className="divide-y divide-[#30343B] px-4 pb-2">{rows?.length?rows.map((r,i)=><div className="space-y-3 py-3" key={r._id||i}>{render(r)}</div>):<p className="pb-3 text-sm text-zinc-400">No records available.</p>}</div></details>}
export default function AccountHistory({id,onClose}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(true);
 useEffect(()=>{let live=true;setBusy(true);setData(null);setError('');api.get('/admin/people/'+encodeURIComponent(id)).then(r=>{if(live)setData(r.data.data)}).catch(e=>{if(live)setError(e.response?.data?.message||'Unable to load account history.')}).finally(()=>{if(live)setBusy(false)});return()=>{live=false}},[id]);
 const u=data,p=u?.profile,app=u?.trainerApplication;
 return <Dialog title="Account information & history" description="Profile, activity and financial records" icon={UserRound} onClose={onClose} error={error}>
 {busy&&<p role="status" className="text-zinc-400">Loading account history…</p>}
 {u&&<>
 <div className="flex flex-wrap items-center justify-between gap-3"><Person user={u}/>{isFormer(u)?<FormerLabel user={u}/>:<Status value={u.displayStatus||u.accountStatus}/>}</div>
 {u.historicalOnly&&<p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">This account was previously permanently deleted. Only surviving records are shown. Missing profile details and dates cannot be recovered from these records.</p>}
 {isFormer(u)&&!u.historicalOnly&&<p className="flex items-center gap-2 rounded-lg bg-[#FF7417]/10 p-3 text-sm text-zinc-300"><Archive size={17}/>Archived account — login disabled; history retained.</p>}
 <section className="space-y-4 rounded-lg border border-[#30343B] p-4"><h3 className="font-heading font-semibold text-[#FF7417]">Personal information</h3><Grid items={[['Full name',text(u.name)],['Email',text(u.email)],['Phone',text(u.phone)],['Role',u.role==='UNKNOWN'?'Not established':text(u.role)],['Joined / registered',date(u.createdAt)],['Account status',text(u.displayStatus)],['Approval status',text(u.approvalStatus)],['Email verified',u.emailVerified===undefined?'Not available':u.emailVerified?'Yes':'No'],['Date of birth',date(p?.dateOfBirth)],['Gender',text(p?.gender)],['Address',text(p?.address)],['Account ID',text(u._id)],...(isFormer(u)?[['Archived on',date(u.deletedAt)],['Archive reason',text(u.archivedReason)],['Departure',u.archiveSource==='SELF'?'Voluntarily left':u.archiveSource==='ADMIN'?'Archived by admin':'Not available']]:[]),...(u.hold?.active?[['Hold reason',text(u.hold.reason)],['Hold since',date(u.hold.timestamp)]]:[])]}/></section>
 {u.role==='TRAINER'&&<section className="space-y-4 rounded-lg border border-[#30343B] p-4"><h3 className="font-heading font-semibold text-[#FF7417]">Trainer information</h3><div className="grid gap-3 sm:grid-cols-3"><DetailCard title="Experience (years)" icon={Briefcase} value={text(app?.experience)}/><DetailCard title="Qualifications" icon={Award} value={text(app?.qualifications)}/><DetailCard title="Specializations" icon={UserCheck} value={text(app?.specializations)}/></div><Info label="Additional information" value={text(app?.additionalInfo)}/></section>}
 {u.role!=='TRAINER'&&<><section className="space-y-3 rounded-lg border border-[#30343B] p-4"><h3 className="font-heading font-semibold text-[#FF7417]">Trainer assignment</h3><Grid items={[[isFormer(u)?'Last recorded trainer':'Assigned trainer',p?.trainer?identity(p.trainer):'Not assigned'],['Assigned on',date(p?.trainerAssignedAt)]]}/><FormerLabel user={p?.trainer}/></section><History title="Previous trainers" rows={p?.trainerHistory} render={r=><Grid items={[[ 'Trainer',identity(r.trainer)],['Assigned on',date(r.assignedAt)],['Ended on',date(r.endedAt)]]}/>}/></>}
 {u.role!=='TRAINER'&&<><History title="Membership history" rows={u.membershipHistory} render={r=><><p className="font-semibold">{r.planName||r.plan?.name||'Membership'}</p><Grid items={[[ 'Started',date(r.startDate)],['Expiry',date(r.expiryDate)],['Recorded status',text(r.status)],['Payment status',text(r.paymentStatus)],['Total fee',amount(r.totalFee)],['Paid',amount(r.paidAmount)],['Outstanding',amount(r.outstandingBalance)],['Next due',date(r.nextDueDate)]]}/></>}/>
 <History title="Payment history" rows={u.payments} render={r=><><Grid items={[[ 'Amount',amount(r.amount)],['Payment date',date(r.paymentDate)],['Method',text(r.method)],['Reference',text(r.transactionReference)],['Plan',text(r.planName)],['Status',text(r.status)]]}/>{r.status==='COMPLETED'&&<ReceiptButton id={r._id} role="admin"/>}</>}/></>}
 {u.role==='TRAINER'&&<><History title="Salary history" rows={u.salaryHistory} render={r=><><p className="font-semibold">{r.month}</p><Grid items={[[ 'Base',salaryAmount(r.base)],['Bonus',salaryAmount(r.bonus)],['Deductions',salaryAmount(r.deduction)],['Total',salaryAmount(r.total)],['Paid',salaryAmount(r.paid)],['Outstanding',salaryAmount(r.balance)],['Due date',date(r.dueDate)],['Status',text(r.status)],['Bonus reason',text(r.bonusReason)],['Deduction reason',text(r.deductionReason)]]}/>{r.payments?.map((pay,i)=><div className="rounded-md bg-[#1C1F24] p-3" key={pay._id||i}><Grid items={[[ 'Payment',salaryAmount(pay.amount)],['Date',date(pay.date)],['Method',text(pay.method)],['Reference',text(pay.reference)],['Type',text(pay.kind)]]}/></div>)}</>}/><History title="Assigned member history" rows={u.assignedMembers} render={r=><><p>{identity(r.user)} <FormerLabel user={r.user}/></p><Grid items={[[ 'Assignment',r.current?(isFormer(u)?'Last recorded assignment':'Current assignment'):'Previous assignment'],['Assigned on',date(r.assignedAt)]]}/>{r.history?.map((h,i)=><p key={i} className="text-xs text-zinc-400">{date(h.assignedAt)} – {date(h.endedAt)}</p>)}</>}/></>}
 <History title="Attendance" rows={u.attendance} render={r=><Grid items={[[ 'Date',date(r.date)],['Status',<Status value={r.status}/>],['Marked by',<PersonName name={r.markedBy?.name||r.markedByName} fallback="Not available" compact/>]]}/>}/>
 {u.role!=='TRAINER'&&<><History title="Workout assignments" rows={u.workouts} render={r=><Grid items={[[ 'Workout',text(r.workout?.name)],['Assigned on',date(r.assignmentDate)],['Assigned by',identity(r.assignedBy)],['Status',text(r.status)]]}/>}/><History title="Diet assignments" rows={u.diets} render={r=><Grid items={[[ 'Diet plan',text(r.dietPlan?.name)],['Assigned on',date(r.assignmentDate)],['Assigned by',identity(r.assignedBy)],['Status',text(r.status)]]}/>}/><History title="Progress records" rows={u.progress} render={r=><Grid items={[[ 'Date',date(r.createdAt)],['Weight (kg)',text(r.weight)],['Notes',text(r.notes)],['Recorded by',identity(r.recordedBy)],...Object.entries(r.measurements||{}).map(([k,v])=>[k,text(v)])]}/>}/></>}
 <History title="Enquiries" rows={u.enquiries} render={r=><Grid items={[[ 'Subject',text(r.subject)],['Category',text(r.category)],['Date',date(r.createdAt)],['Status',text(r.status)]]}/>}/>
 </>}
 </Dialog>;
}
export function HistoryButton({id,label='View full history',compact=false,children}){
 const [open,setOpen]=useState(false);
 if(!id)return null;
 const title='View account profile and history for '+label;
 return <>
  {compact?<button data-history-action type="button" className="flex w-full items-center justify-between gap-3 rounded-lg text-left whitespace-nowrap text-white hover:text-[#FF7417] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7417]" title={title} aria-label={title} onClick={()=>setOpen(true)}>
   <span className="flex min-w-max items-center gap-3"><PersonAvatar name={label}/><span className="flex min-w-max flex-col items-start gap-0.5"><span className="ih-person-name font-semibold">{label}</span>{children}</span></span>
   <span className="ih-view-action inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#30343B] bg-[#25282D] text-white"><Eye size={18} aria-hidden="true"/></span>
  </button>:<button type="button" className={(secondary)+" ih-view-action"} title="View account profile and history" onClick={()=>setOpen(true)}><Eye size={16}/>{label}</button>}
  {open&&<AccountHistory id={id} onClose={()=>setOpen(false)}/>}
 </>
}
