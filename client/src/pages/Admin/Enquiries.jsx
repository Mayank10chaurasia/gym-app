import {PersonName,PersonAvatar} from "../../components/ui/PersonIdentity";
import React,{useState} from 'react';
import {MessageSquare,Eye,Inbox} from 'lucide-react';
import Page from '../../components/ui/AdminPage';
import Dropdown from '../../components/ui/Dropdown';
import {useData} from '../../hooks/useData';
import api from '../../services/api';
import {Dialog,Field,Status,Table,Cell,field,secondary,dateLabel,panel,SearchField} from '../../components/ui/PortalUI';
import {SectionTitle,IconTile,Pagination,usePagination} from '../../components/ui/HistoryUI';
const statuses=['PENDING','OPEN','IN_PROGRESS','RESOLVED','CLOSED'];
function Item({x,onClose,onSaved}){
 const [notes,N]=useState(x.internalNotes||''),[status,T]=useState(x.status),[reply,R]=useState(''),[busy,B]=useState(false),[error,E]=useState('');
 async function save(e){e.preventDefault();if(busy)return;B(true);E('');try{const r=await api.patch('/admin/enquiries/'+x._id,{status,internalNotes:notes,...(reply.trim()?{reply}:{})});onSaved(reply.trim()?(r.data.emailSent?'Reply saved and email accepted.':'Reply saved; email was not confirmed.'):'Enquiry updated.')}catch(e){E(e.response?.data?.message||e.message)}finally{B(false)}}
 return <Dialog title={x.subject||'Enquiry'} icon={MessageSquare} description={(x.source||'PUBLIC')+' · '+(x.category||'OTHER')+' · '+dateLabel(x.createdAt)} onClose={onClose} onSubmit={save} busy={busy} error={error} submitLabel={reply.trim()?'Save and send reply':'Save enquiry'}>
 <div className="rounded-lg border border-[#30343B] p-3"><div className="font-semibold"><PersonName name={x.name}/></div><p className="break-all text-sm text-zinc-400">{x.email}{x.phone?' · '+x.phone:''}</p></div>
 <SectionTitle icon={MessageSquare} title="Conversation"/><div className="space-y-2"><p className="rounded-lg bg-[#111317] p-3 whitespace-pre-wrap break-words">{x.message}</p>{(x.replies||[]).map((r,i)=><div key={i} className="rounded-lg bg-[#111317] p-3"><p className="text-xs text-zinc-400">{r.role} · {new Date(r.at).toLocaleString('en-IN')}</p><p className="whitespace-pre-wrap break-words">{r.message}</p></div>)}</div>
 <Field label="Status"><Dropdown className={field} value={status} onChange={e=>T(e.target.value)}>{statuses.map(v=><option key={v} value={v}>{v.replaceAll('_',' ')}</option>)}</Dropdown></Field><Field label="Internal notes (private)"><textarea className={field} value={notes} maxLength={2000} onChange={e=>N(e.target.value)}/></Field><Field label="Reply (optional, sent by email)"><textarea className={field} value={reply} maxLength={3000} onChange={e=>R(e.target.value)}/></Field></Dialog>
}
export default function Enquiries(){
 const s=useData('/admin/enquiries'),[filter,F]=useState('ALL'),[source,U]=useState('ALL'),[query,Q]=useState(''),[category,C]=useState('ALL'),[selected,S]=useState(null),[notice,N]=useState('');
 const rows=(s.data||[]).filter(x=>(filter==='ALL'||x.status===filter)&&(source==='ALL'||(x.source||'PUBLIC')===source)&&(category==='ALL'||(x.category||'OTHER')===category)&&[x.name,x.email,x.subject,x.message].join(' ').toLowerCase().includes(query.toLowerCase()));
 const p=usePagination(rows,10,[filter,source,query,category].join('|'));
 return <Page title="Enquiries" description="Review public, member and trainer enquiries." state={s}>
 {notice&&<p role="status" className="text-green-300">{notice}</p>}
 <section className={panel+' space-y-4'}><SectionTitle icon={Inbox} title="Enquiry inbox" description={rows.length+' matching enquiries'}/>
 <div className="grid gap-3 md:grid-cols-4"><SearchField value={query} onChange={Q} placeholder="Search enquiries"/>{[[filter,F,['ALL',...statuses],'All statuses'],[source,U,['ALL','PUBLIC','MEMBER','TRAINER'],'All sources'],[category,C,['ALL','MEMBERSHIP','TRAINING','FACILITIES','CAREER','PRICING','PAYMENT','OTHER'],'All categories']].map(([v,set,opts,label])=><Dropdown key={label} aria-label={label} className={field} value={v} onChange={e=>set(e.target.value)}>{opts.map(x=><option key={x} value={x}>{x==='ALL'?label:x.replaceAll('_',' ')}</option>)}</Dropdown>)}</div>
 <Table headers={['Enquiry','Contact','Category','Date','Status','Action']} empty={!rows.length} message="No matching enquiries.">{p.items.map(x=><tr key={x._id}><Cell><div className="flex items-center gap-3"><IconTile icon={MessageSquare} item size={36}/><div><p className="font-semibold">{x.subject||'Enquiry'}</p><p className="text-xs text-zinc-400">{x.source||'PUBLIC'}</p></div></div></Cell><Cell><div className="flex items-center gap-3"><PersonAvatar name={x.name}/><div><p className="ih-person-name font-semibold">{x.name}</p><p className="text-xs text-zinc-400">{x.email}</p></div></div></Cell><Cell>{x.category||'OTHER'}</Cell><Cell>{dateLabel(x.createdAt)}</Cell><Cell><Status value={x.status}/></Cell><Cell><button type="button" className={(secondary+' !px-3')+" ih-view-action"} title="View enquiry" aria-label="View enquiry" onClick={()=>{N('');S(x)}}><Eye size={17}/></button></Cell></tr>)}</Table><Pagination {...p} label="enquiries"/></section>
 {selected&&<Item key={selected._id} x={selected} onClose={()=>S(null)} onSaved={msg=>{S(null);N(msg);s.load()}}/>}</Page>
}
