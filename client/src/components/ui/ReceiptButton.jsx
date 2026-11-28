import React,{useState} from 'react';
import {Download} from 'lucide-react';
import api from '../../services/api';
export default function ReceiptButton({id,role}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function download(){setBusy(true);setError('');try{const r=await api.get(`/${role}/payments/${id}/receipt`,{responseType:'blob'});const url=URL.createObjectURL(r.data);const a=document.createElement('a');a.href=url;a.download=`IH-${id.toUpperCase()}.pdf`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{setError('Receipt unavailable. Please retry.');}finally{setBusy(false);}}
 return <div><button data-compact-action type="button" disabled={busy} onClick={download} className="inline-flex items-center gap-2 rounded-lg bg-[#FF7417] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Download size={16}/>{busy?'Downloading…':'Receipt'}</button>{error&&<p role="alert" className="text-xs text-red-400">{error}</p>}</div>;
}
