import {Check as IHActionCheck} from "lucide-react";
import AccountSecurity from "../../components/ui/AccountSecurity";
import React,{useState,useEffect} from 'react';import Page from '../../components/ui/AdminPage';
import {useData,mutate} from '../../hooks/useData';
import {money,today} from '../../utils/format';
import {field,primary as button,StatCard} from './MembershipPlans';
const panel='rounded-xl border border-[#30343B] bg-[#1C1F24] p-5';
export default function Settings(){const s=useData('/admin/settings'),[form,F]=useState({}),[busy,B]=useState(false),[saved,S]=useState(false);useEffect(()=>{if(s.data)F(s.data);},[s.data]);return <Page title="Gym Settings" description="Manage gym contact and business information." state={s}><form className={panel+' space-y-4'} onSubmit={async e=>{e.preventDefault();B(true);S(await mutate(s,'patch','/admin/settings',form));B(false);}}>{[['gymName','Gym name'],['address','Address'],['contactEmail','Contact email'],['contactPhone','Contact phone'],['businessHours','Business hours']].map(([k,label])=><label className="block" key={k}>{label}<input required={k==='gymName'} type={k==='contactEmail'?'email':'text'} className={field} value={form[k]??''} onChange={e=>{S(false);F(x=>({...x,[k]:e.target.value}));}}/></label>)}<button data-compact-action disabled={busy||!s.data} className={button}><IHActionCheck size={16} aria-hidden="true"/>Save settings</button>{saved&&<p role="status">Settings saved.</p>}</form><AccountSecurity/></Page>}
