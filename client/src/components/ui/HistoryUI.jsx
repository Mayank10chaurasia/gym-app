import React,{useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,ChevronDown,History,ClipboardList} from 'lucide-react';
import {panel} from './PortalUI';
export function IconTile({icon:Icon=ClipboardList,item=false,size=44,className=''}){return <span style={{width:size,height:size}} className={'inline-flex shrink-0 items-center justify-center rounded-xl text-white '+(item?'bg-[#FF7417]':'bg-[#FF7417]/10')+' '+className}><Icon size={Math.round(size*.48)} aria-hidden="true"/></span>}
export function SectionTitle({icon=History,title,description,children,item=false}){return <div className="flex flex-wrap items-center gap-3"><IconTile icon={icon} size={46} item={item}/><div className="min-w-0 flex-1"><h2 className="font-heading text-lg font-semibold text-[#FF7417]">{title}</h2>{description&&<p className="text-xs text-zinc-400">{description}</p>}</div>{children}</div>}
export function Pagination({page,totalPages,onChange,total,label='records',pageSize=10}){
 return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#30343B] pt-3 text-sm"><span className="text-zinc-400">{total===0?'0 '+label:total!=null?`Showing ${(page-1)*pageSize+1}–${Math.min(page*pageSize,total)} of ${total} ${label}`:''}</span><div className="ml-auto flex items-center gap-3"><button type="button" aria-label="Previous page" className="ih-page-button" disabled={page<=1} onClick={()=>onChange(page-1)}><ChevronLeft size={18}/></button><span className="whitespace-nowrap text-white">{page} / {Math.max(1,totalPages)}</span><button type="button" aria-label="Next page" className="ih-page-button" disabled={page>=totalPages} onClick={()=>onChange(page+1)}><ChevronRight size={18}/></button></div></div>
}
export function usePagination(rows,pageSize=10,resetKey=''){
 const [page,P]=useState(1),totalPages=Math.max(1,Math.ceil(rows.length/pageSize)),current=Math.min(page,totalPages);
 useEffect(()=>P(1),[resetKey]);useEffect(()=>{if(page>totalPages)P(totalPages)},[page,totalPages]);
 return {items:rows.slice((current-1)*pageSize,current*pageSize),page:current,totalPages,onChange:P,total:rows.length,pageSize};
}
export function HistoryList({rows,title,icon=History,renderHeader,renderDetails,renderAction,empty='No records yet.',pageSize=6,resetKey='',label='records',toolbar}){
 const p=usePagination(rows,pageSize,resetKey),[open,O]=useState(null);
 useEffect(()=>O(null),[p.page,resetKey]);
 return <section className={panel+' space-y-3'}><SectionTitle icon={icon} title={title} description={rows.length+' '+label}>{toolbar}</SectionTitle>{!rows.length&&<p className="rounded-lg bg-[#111317] p-3 text-sm text-zinc-400">{empty}</p>}{p.items.map(row=><article key={row._id} className={'ih-record-hover rounded-lg border bg-[#111317] p-3 '+(open===row._id?'border-[#FF7417]/60':'border-[#30343B]')}><div className="flex items-center gap-2"><button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={open===row._id} onClick={()=>O(open===row._id?null:row._id)}>{renderHeader(row)}<ChevronDown size={18} className={'ml-auto shrink-0 text-zinc-400 '+(open===row._id?'rotate-180':'')}/></button>{renderAction?.(row)}</div>{open===row._id&&<div className="mt-3 space-y-3 border-t border-[#30343B] pt-3">{renderDetails(row)}</div>}</article>)}<Pagination {...p} label={label}/></section>
}
