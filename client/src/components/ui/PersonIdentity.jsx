import React from 'react';
import {UserRound} from 'lucide-react';

export function PersonAvatar({name,compact=false}){
 const initials=String(name||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase();
 return <span aria-hidden="true" className={(compact?'h-8 w-8 text-xs':'h-10 w-10 text-sm')+' inline-flex shrink-0 items-center justify-center rounded-full bg-[#FF7417] font-semibold text-white'}>{initials||<UserRound size={compact?16:20}/>}</span>;
}

export function PersonName({name,fallback='—',compact=false}){
 if(!name&&fallback==='—')return <>—</>;
 return <span className="inline-flex max-w-full items-center gap-3 whitespace-nowrap align-middle"><PersonAvatar name={name} compact={compact}/><span className="ih-person-name whitespace-nowrap">{name||fallback}</span></span>;
}
