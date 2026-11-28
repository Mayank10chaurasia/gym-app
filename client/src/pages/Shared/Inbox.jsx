import React,{useContext,useEffect,useState} from 'react';
import {Bell,CheckCheck,ChevronRight,RefreshCw,Megaphone,CalendarCheck,Wallet,Dumbbell,Utensils,UserCheck,TrendingUp,MessageSquare} from 'lucide-react';
import {Link} from 'react-router-dom';
import {AuthContext} from '../../context/AuthContext';
import {usePortal} from '../../hooks/usePortal';
import {notificationsChanged} from '../../hooks/useNotificationCount';
import {Page,panel,secondary,Empty,field,SearchField} from '../../components/ui/PortalUI';
import Dropdown from '../../components/ui/Dropdown';
import {SectionTitle,IconTile,Pagination,usePagination} from '../../components/ui/HistoryUI';
import Tabs from '../../components/ui/Tabs';
import api from '../../services/api';
export function NotificationInbox({embedded=false}){
 const s=usePortal('/enquiries/notifications'),{user}=useContext(AuthContext),[busy,B]=useState(false),[error,E]=useState(''),[unreadOnly,U]=useState(false),[query,Q]=useState(''),[category,C]=useState('ALL'),[tab,T]=useState('ALL');
 const rows=Array.isArray(s.data)?s.data:[],filtered=rows.filter(n=>(!unreadOnly||!n.read)&&(category==='ALL'||n.category===category)&&(tab==='ALL'||(tab==='ANNOUNCEMENTS'?n.origin==='MANUAL':n.origin==='SYSTEM'))&&((n.title+' '+n.message).toLowerCase().includes(query.trim().toLowerCase())));
 const p=usePagination(filtered,10,[unreadOnly,query,category,tab].join("|"));
 const icons={GENERAL:Megaphone,MEMBERSHIP:CalendarCheck,PAYMENT:Wallet,SALARY:Wallet,WORKOUT:Dumbbell,DIET:Utensils,ACCOUNT:UserCheck,ATTENDANCE:CalendarCheck,PROGRESS:TrendingUp,ENQUIRY:MessageSquare,TRAINING:UserCheck};
 useEffect(()=>{const t=setInterval(s.load,30000);return()=>clearInterval(t)},[s.load]);
 async function mark(id){B(true);E('');try{await api.patch(id?'/enquiries/notifications/'+id+'/read':'/enquiries/notifications/read-all');s.setData(old=>(old||[]).map(n=>!id||id===n._id?{...n,read:true}:n));notificationsChanged()}catch(e){E(e.response?.data?.message||'Unable to update notifications.')}finally{B(false)}}
 const prefix='/'+user?.role?.toLowerCase()+'/';
 return <section className={panel+' space-y-4'}><div className="flex flex-wrap items-center justify-between gap-2"><SectionTitle icon={Bell} title={embedded?"Your activity notifications":"Inbox"} description="Updates relevant to your account."/><div className="flex flex-wrap gap-2"><button data-compact-action type="button" className={secondary} onClick={()=>U(v=>!v)}>{unreadOnly?'Show all':'Unread only'}</button><button data-compact-action type="button" className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50" disabled={busy} onClick={()=>mark(null)}><CheckCheck size={17}/> Mark all read</button><button type="button" aria-label="Refresh notifications" className={secondary} onClick={s.load}><RefreshCw size={17}/></button></div></div><Tabs items={ [['ALL','All'],['ANNOUNCEMENTS','Announcements'],['SYSTEM','System activity']] } value={tab} onChange={T} label="Notification type"/><div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(180px,300px)]"><SearchField value={query} onChange={Q} placeholder="Search notifications"/><Dropdown className={field} value={category} onChange={e=>C(e.target.value)}><option value="ALL">All categories</option>{[...new Set(rows.map(n=>n.category).filter(Boolean))].map(c=><option key={c}>{c}</option>)}</Dropdown></div>{error||s.error?<p role="alert" className="text-sm text-red-400">{error||s.error}</p>:null}
 {s.busy&&!rows.length?<p className="text-sm text-zinc-400">Loading…</p>:null}{!s.busy&&!filtered.length&&<Empty message={unreadOnly?'No unread notifications.':'No notifications yet.'}/>}
 <div className="space-y-2">{p.items.map(n=>{
  const Icon=icons[n.category]||Bell;
  const labels={MEMBERSHIP:'View membership',PAYMENT:'View payments',SALARY:'View salary',WORKOUT:'View workouts',DIET:'View diet plans',ACCOUNT:'View account',ATTENDANCE:'View attendance',PROGRESS:'View progress',ENQUIRY:'View enquiries',TRAINING:'View trainer'};
  const canView=typeof n.link==='string'&&n.link.startsWith(prefix)&&!n.link.startsWith('//');
  const viewLabel=labels[n.category]||'View details';
  return <article key={n._id} className="ih-record-hover flex flex-wrap items-center gap-3 rounded-lg border border-[#30343B] bg-[#111317] p-3 sm:flex-nowrap">
   <IconTile icon={Icon} item size={38}/>
   <div className="min-w-0 flex-1">
    <div className="flex flex-wrap items-center justify-between gap-1"><span className="text-xs font-semibold text-[#FF7417]">{n.category?.replaceAll('_',' ')||'GENERAL'}</span><time className="text-xs text-zinc-400">{new Date(n.createdAt).toLocaleString('en-IN')}</time></div>
    <h3 className="mt-1 flex items-center gap-2 break-words font-semibold text-white">{n.title}{!n.read&&<span className="h-2 w-2 shrink-0 rounded-full bg-[#FF7417]" aria-label="Unread"/>}</h3>
    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-300">{n.message}</p>
   </div>
   {(canView||!n.read)&&<div className="ml-auto flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
    {canView&&<Link to={n.link} title={viewLabel} aria-label={viewLabel} className="ih-view-action inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#30343B] bg-[#25282D] px-3 text-sm font-semibold text-white hover:bg-[#35383E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF7417]" onClick={()=>{if(!n.read)mark(n._id)}}>View <ChevronRight size={16} aria-hidden="true"/></Link>}
    {!n.read&&<button type="button" title="Mark as read" aria-label="Mark as read" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF7417]" disabled={busy} onClick={()=>mark(n._id)}><CheckCheck size={17} aria-hidden="true"/></button>}
   </div>}
  </article>
 })}</div><Pagination {...p} label="notifications"/></section>;
}
export default function Inbox(){return <Page title="Notifications" description="Your gym announcements, account activity and reminders."><NotificationInbox/></Page>}
