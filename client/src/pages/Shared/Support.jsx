import React,{useState} from 'react';
import {MessageSquare,Plus,History} from 'lucide-react';
import EnquiryForm from '../../components/ui/EnquiryForm';
import ModalHeader from '../../components/ui/ModalHeader';
import {useData} from '../../hooks/useData';
import {Page,Status,field,primary,dateLabel} from '../../components/ui/PortalUI';
import {HistoryList,IconTile} from '../../components/ui/HistoryUI';
import api from '../../services/api';
function Thread({row,load}){
 const [msg,M]=useState(''),[busy,B]=useState(false),[error,E]=useState('');
 return <div className="space-y-3"><p className="whitespace-pre-wrap break-words">{row.message}</p>{(row.replies||[]).map((r,i)=><div key={i} className="rounded-lg bg-[#1C1F24] p-3"><p className="text-xs text-zinc-400">{r.role==='ADMIN'?'Gym administration':r.role} · {new Date(r.at).toLocaleString('en-IN')}</p><p className="whitespace-pre-wrap break-words">{r.message}</p></div>)}{row.status!=='CLOSED'&&<form className="space-y-2" onSubmit={async e=>{e.preventDefault();if(busy)return;B(true);E('');try{await api.post('/enquiries/mine/'+row._id+'/reply',{message:msg});M('');await load()}catch(e){E(e.response?.data?.message||e.message)}finally{B(false)}}}><textarea required className={field} value={msg} onChange={e=>M(e.target.value)} placeholder="Reply to this enquiry" maxLength={3000}/>{error&&<p role="alert" className="text-red-400">{error}</p>}<button disabled={busy} className={primary}>Send reply</button></form>}</div>
}
export default function Support(){
 const s=useData('/enquiries/mine'),[open,O]=useState(false),[notice,N]=useState('');
 return <Page title="Enquiries & Support" description="Contact the gym administration and track your enquiries." state={s} action={<button className={primary} onClick={()=>{N('');O(true)}}><Plus size={18}/>New enquiry</button>}>
 {notice&&<p role="status" className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">{notice}</p>}
 <HistoryList rows={s.data||[]} title="Enquiry history" icon={History} label="enquiries" renderHeader={r=><><IconTile icon={MessageSquare} item/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.subject||'Enquiry'}</p><p className="text-xs text-zinc-400">{r.category} · {dateLabel(r.createdAt)}</p></div><Status value={r.status}/></>} renderDetails={r=><Thread key={r._id} row={r} load={s.load}/>}/>
 {open&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"><section role="dialog" aria-modal="true" aria-label="New enquiry" className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-xl bg-[#1C1F24] border border-[#30343B]"><ModalHeader title="New enquiry" description="Send a question to the gym administration." icon={MessageSquare} onClose={()=>O(false)}/><div className="overflow-y-auto p-5"><EnquiryForm onSuccess={result=>{O(false);N(result.emailSent?'Enquiry submitted. Acknowledgement email accepted.':'Enquiry submitted. Email acknowledgement could not be confirmed.');s.load()}}/></div></section></div>}</Page>
}
