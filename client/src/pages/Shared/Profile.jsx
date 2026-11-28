import ProfileCard from '../../components/ui/ProfileCard';
import React,{useEffect,useState} from 'react';
import {User,Mail,Phone,MapPin,Briefcase,Save} from 'lucide-react';
import api from '../../services/api';
import {usePortal} from '../../hooks/usePortal';
import {Page,Field,field,primary,panel,Person,Status} from '../../components/ui/PortalUI';
export default function Profile({trainer=false,admin=false}){
 const path=admin?'/admin/profile':trainer?'/trainer/profile':'/member/profile',s=usePortal(path),[form,F]=useState(null),[busy,B]=useState(false),[notice,N]=useState('');
 const user=trainer||admin?s.data:s.data?.user;
 useEffect(()=>{if(!s.data)return;F(admin?{phone:s.data.phone||''}:trainer?{phone:s.data.phone||'',experience:s.data.trainerApplication?.experience??0,specializations:s.data.trainerApplication?.specializations||'',qualifications:s.data.trainerApplication?.qualifications||''}:{phone:s.data.user?.phone||'',address:s.data.address||''})},[s.data,trainer,admin]);
 async function submit(e){e.preventDefault();B(true);N('');s.setError('');try{await api.patch(path,trainer?{...form,experience:Number(form.experience)}:form);await s.load();N('Profile updated.')}catch(e){s.setError(e.response?.data?.message||e.message)}finally{B(false)}}
 return <Page title="My Profile" description="View your account details and update your contact information." state={s}>{user&&<ProfileCard user={user} showExperience={trainer}/>}{form&&<form className={panel+' space-y-4'} onSubmit={submit}><h2 className="font-heading text-xl font-semibold text-[#FF7417]">Personal Details</h2><Field label="Phone"><input className={field} type="tel" maxLength={30} value={form.phone} onChange={e=>F({...form,phone:e.target.value})}/></Field>{trainer?<><Field label="Experience (years)"><input className={field} type="number" min="0" max="100" step="0.5" required value={form.experience} onChange={e=>F({...form,experience:e.target.value})}/></Field>{['specializations','qualifications'].map(k=><Field key={k} label={k[0].toUpperCase()+k.slice(1)}><textarea className={field} maxLength={1000} rows={3} value={form[k]} onChange={e=>F({...form,[k]:e.target.value})}/></Field>)}</>:!admin&&<Field label="Address"><textarea className={field} maxLength={500} rows={3} value={form.address} onChange={e=>F({...form,address:e.target.value})}/></Field>}{notice&&<p role="status" className="text-sm text-green-400">{notice}</p>}<button data-compact-action className={primary} disabled={busy}><Save size={17}/>{busy?'Saving…':'Save Changes'}</button></form>}</Page>
}
