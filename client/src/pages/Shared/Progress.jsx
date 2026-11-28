import {PersonAvatar} from "../../components/ui/PersonIdentity";
import React,{useState} from 'react';
import {TrendingUp,ClipboardList,Plus,Calculator,Ruler,Scale,History} from 'lucide-react';
import {Link,useSearchParams} from 'react-router-dom';
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid} from 'recharts';
import api from '../../services/api';
import {usePortal} from '../../hooks/usePortal';
import {HistoryList,IconTile,SectionTitle} from '../../components/ui/HistoryUI';
import Dropdown from '../../components/ui/Dropdown';
import MeasurementFields,{defaultMeasurements} from '../../components/ui/MeasurementFields';
import {Page,Stat,Person,Dialog,Field,MemberPicker,field,primary,secondary,dateLabel,panel} from '../../components/ui/PortalUI';
import {measurementEntries as entries,measurementKey,comparisonsByRecord,recordedChange,historyThroughRecord,seriesForMetric} from '../../utils/progressHistory';
const valueLabel=(v,unit)=>v==null?'—':String(v)+(unit?' '+unit:'');
const changeLabel=(v,unit)=>v==null?'—':(v>0?'+':'')+String(v)+(unit?' '+unit:'');
// Uses only recorded values; the nested chart ends at the selected record.
function MeasurementHistoryChart({rows,record}){
 const [metric,setMetric]=useState('weight|kg');
 const options=new Map((record?entries(record):rows.flatMap(entries)).map(x=>[measurementKey(x),x]));
 const keys=[...options.keys()],current=options.has(metric)?metric:keys[0],selected=options.get(current);
 const unit=selected?.unit||'',points=current?seriesForMetric(rows,current).map(x=>({...x,date:dateLabel(x.createdAt)})):[];
 if(!points.length)return null;
 const first=points[0],latest=points.at(-1),overall=points.length>1?recordedChange(first.value,latest.value):null;
 const domain=points.length===1?[Math.max(0,first.value-Math.max(1,Math.abs(first.value)*.02)),first.value+Math.max(1,Math.abs(first.value)*.02)]:['auto','auto'];
 return <section className={(record?'rounded-lg border border-[#30343B] bg-[#1C1F24] p-3 sm:p-4':panel)+' min-w-0 space-y-4'}>
  <div className="flex flex-wrap items-center justify-between gap-3">
   <SectionTitle item={!record} icon={TrendingUp} title="Measurement History" description={points.length+' recorded measurement'+(points.length===1?'':'s')+(record?' · Through '+dateLabel(record.createdAt):'')}/>
   <Dropdown className={field+' max-w-xs'} aria-label="Select measurement for graph" value={current} onChange={e=>setMetric(e.target.value)}>{keys.map(key=>{const x=options.get(key);return <option key={key} value={key}>{x.name}{x.unit?' · '+x.unit:''}</option>})}</Dropdown>
  </div>
  <div className={record?'h-48 min-w-0 sm:h-56':'h-48 min-w-0'}>
   <ResponsiveContainer width="100%" height="100%">
    <LineChart data={points} margin={{top:10,right:24,left:4,bottom:4}}>
     <CartesianGrid stroke="#30343B" strokeDasharray="4 4"/>
     <XAxis dataKey="date" tick={{fill:'#A1A1AA',fontSize:11}} minTickGap={24}/>
     <YAxis tick={{fill:'#A1A1AA',fontSize:12}} domain={domain}/>
     <Tooltip contentStyle={{background:'#1C1F24',border:'1px solid #30343B',color:'white'}} formatter={v=>[valueLabel(v,unit),'Recorded value']}/>
     <Line dataKey="value" stroke="#FF7417" strokeWidth={2} dot={{r:4,fill:'#FFFFFF',stroke:'#FF7417',strokeWidth:2}}/>
    </LineChart>
   </ResponsiveContainer>
  </div>
  {points.length===1&&<p className="text-xs text-zinc-400">One measurement recorded. A trend line will appear when another value is recorded.</p>}
  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
   {[['First recorded',valueLabel(first.value,unit),first.date],['Latest recorded',valueLabel(latest.value,unit),latest.date],['Overall change',changeLabel(overall,unit),points.length===1?'No previous measurement':null]].map(([label,value,date])=><div key={label} className="ih-stat-hover rounded-lg border border-[#30343B] bg-[#111317] p-3"><p className="text-xs text-zinc-400">{label}</p><p className="mt-1 font-semibold text-white">{value}</p>{date&&<p className="mt-1 text-xs text-zinc-400">{date}</p>}</div>)}
  </div>
 </section>
}
export default function Progress({trainer=false}){
 const [params]=useSearchParams(),[member,U]=useState(trainer?params.get('member')||'':''),[form,F]=useState(null),[busy,B]=useState(false),[error,E]=useState('');
 const people=usePortal(trainer?'/trainer/members':null),s=usePortal('/'+(trainer?'trainer':'member')+'/progress'+(trainer&&member?'?memberId='+encodeURIComponent(member):'')),rows=s.data||[],members=trainer?(people.data||[]):[],eligible=members.filter(m=>m.active&&m.emailVerified&&m.approvalStatus==='APPROVED');
 const comparison=comparisonsByRecord(rows,{trainer,memberId:member});
 async function submit(e){e.preventDefault();if(busy)return;B(true);E('');const filled=form.measurements.filter(x=>x.value!=='');try{await api.post('/trainer/progress',{memberId:form.memberId,weight:filled.find(x=>x.key==='weight')?Number(filled.find(x=>x.key==='weight').value):undefined,measurements:Object.fromEntries(filled.filter(x=>!x.custom&&x.key!=='weight').map(x=>[x.key,Number(x.value)])),customMeasurements:filled.filter(x=>x.custom).map(x=>({name:x.name,unit:x.unit,value:Number(x.value)})),notes:form.notes});F(null);U(form.memberId);await s.load()}catch(e){E(e.response?.data?.message||e.message)}finally{B(false)}}
 return <Page title={trainer?'Member Progress':'My Progress'} description={trainer?'Keep a record of measurements and coaching notes.':'View your recorded measurements and coaching notes.'} state={s} action={<>{trainer&&<button className={primary} onClick={()=>{E('');F({memberId:member,measurements:defaultMeasurements.map(x=>({...x,value:''})),notes:''})}}><Plus size={18}/>Record Progress</button>}<Link className={secondary} to={'/'+(trainer?'trainer':'member')+'/calculators'}><Calculator size={18}/>Fitness Calculators</Link></>}>
 <div className="grid gap-4 sm:grid-cols-2"><Stat label="Progress Records" value={s.data?rows.length:null} icon={ClipboardList}/><Stat label={trainer&&!member?'Members Recorded':'Last Recorded'} value={s.data?(trainer&&!member?new Set(rows.map(r=>r.member?._id)).size:dateLabel(rows[0]?.createdAt)):null} icon={TrendingUp}/></div>
 {trainer&&<div className="max-w-xs"><Field label="Filter by member"><Dropdown searchable className={field} value={member} onChange={e=>U(e.target.value)}><option value="">All assigned members</option>{members.map(m=><option key={m._id} value={m._id} person={m.name} email={m.email}>{m.name}</option>)}</Dropdown></Field></div>}{trainer&&people.error&&<p className="text-red-400">{people.error}</p>}
 {(!trainer||member)&&<MeasurementHistoryChart rows={rows}/>}
 <HistoryList rows={rows} title="Progress Records" icon={History} resetKey={member} renderHeader={r=><>{trainer?<PersonAvatar name={r.member?.name}/>:<IconTile icon={Ruler} item/>}<div className="min-w-0"><h3 className="font-semibold break-words">{trainer?r.member?.name||'Member':'Progress record'}</h3><p className="text-xs text-zinc-400">{dateLabel(r.createdAt)}</p></div><span className="ml-auto text-xs text-zinc-400">{entries(r).length} measurements</span></>} renderDetails={r=><>{entries(r).length>0&&<><SectionTitle icon={ClipboardList} title="Measurements"/><div className="ih-table-scroll overflow-x-auto rounded-lg border border-[#30343B]"><table className="w-full whitespace-nowrap text-left text-sm"><thead className="bg-[#25282D] text-zinc-300"><tr>{['Measurement','Old value','New value','Change'].map(h=><th key={h} className="px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-[#30343B]">{(comparison.get(r._id)||[]).map((x,i)=><tr key={measurementKey(x)+i}><td className="px-3 py-3"><div className="flex items-center gap-2"><IconTile item icon={x.name==='Weight'?Scale:Ruler} size={34}/><span className="font-medium">{x.name}</span></div></td><td className="px-3 py-3 text-zinc-300">{valueLabel(x.oldValue,x.unit)}{x.oldDate&&<p className="text-xs text-zinc-500">{dateLabel(x.oldDate)}</p>}</td><td className="px-3 py-3 font-semibold">{valueLabel(x.value,x.unit)}</td><td className="px-3 py-3 text-zinc-300">{changeLabel(x.change,x.unit)}</td></tr>)}</tbody></table></div><MeasurementHistoryChart key={r._id} rows={historyThroughRecord(rows,r,{trainer,memberId:member})} record={r}/></>}{r.notes&&<><h4 className="font-semibold text-[#FF7417]">Coaching Notes</h4><p className="whitespace-pre-wrap break-words text-sm text-zinc-300">{r.notes}</p></>}</>}/>
 {form&&<Dialog title="Record Progress" description="Record observations for an assigned member." icon={TrendingUp} onClose={()=>F(null)} onSubmit={submit} busy={busy} error={error} submitLabel="Save Record"><Field label="Member"><MemberPicker members={eligible} value={form.memberId} onChange={memberId=>F({...form,memberId})}/></Field><MeasurementFields rows={form.measurements} onChange={measurements=>F({...form,measurements})}/><Field label="Coaching notes"><textarea rows={4} maxLength={2000} value={form.notes} className={field} onChange={e=>F({...form,notes:e.target.value})}/></Field></Dialog>}</Page>
}
