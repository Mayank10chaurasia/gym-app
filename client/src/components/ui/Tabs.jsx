import React from 'react';
export default function Tabs({items,value,onChange,label='Sections'}){
 return <div role="tablist" aria-label={label} className="flex flex-wrap gap-2 border-b border-[#30343B] pb-3">
 {items.map(([id,text])=><button type="button" key={id} role="tab" aria-selected={value===id} onClick={()=>onChange(id)} className={'rounded-lg px-4 py-2.5 text-sm font-semibold '+(value===id?'bg-[#FF7417] text-white':'bg-[#25282D] text-zinc-300')}>{text}</button>)}
 </div>;
}
