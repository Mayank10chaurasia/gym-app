import React,{useEffect,useContext} from 'react';
import {Megaphone,ChevronRight,CheckCheck} from 'lucide-react';
import {Link} from 'react-router-dom';
import {AuthContext} from '../../context/AuthContext';
import {usePortal} from '../../hooks/usePortal';
import {notificationsChanged} from '../../hooks/useNotificationCount';
import {panel,dateLabel} from './PortalUI';
import api from '../../services/api';
export default function DashboardAnnouncements(){
 const {user}=useContext(AuthContext),s=usePortal('/enquiries/notifications?announcements=true');
 const rows=s.data||[];
 useEffect(()=>{const t=setInterval(s.load,30000);return()=>clearInterval(t)},[s.load]);
 async function mark(id){try{await api.patch('/enquiries/notifications/'+id+'/read');s.setData(old=>(old||[]).map(n=>n._id===id?{...n,read:true}:n));notificationsChanged()}catch(e){s.setError(e.response?.data?.message||e.message)}}
 if(!rows.length&&!s.error)return null;
 return <section className={panel+' space-y-3'}><header className="flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#FF7417]"><Megaphone size={21}/> Gym Announcements</h2><Link to={'/'+user.role.toLowerCase()+'/notifications'} className="ih-view-action inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#30343B] bg-[#25282D] px-3 text-sm font-semibold text-white hover:bg-[#35383E]">View inbox <ChevronRight size={16}/></Link></header>{s.error&&<p className="text-red-400 text-sm">{s.error}</p>}{rows.map(n=><article key={n._id} className="flex flex-wrap items-start gap-3 border-t border-[#30343B] pt-3"><div className="min-w-0 flex-1"><h3 className="font-semibold">{n.title}{!n.read&&<span className="ml-2 text-xs text-[#FF7417]">New</span>}</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-300">{n.message}</p><p className="mt-2 text-xs text-zinc-400">{dateLabel(n.createdAt)}</p></div>{!n.read&&<button type="button" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]" onClick={()=>mark(n._id)}><CheckCheck size={16}/>Mark read</button>}</article>)}</section>
}
