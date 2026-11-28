import {useCallback,useEffect,useRef,useState} from 'react';
import api from '../services/api';
export function usePortal(path){
 const [snapshot,S]=useState({path:null,data:null,error:'',busy:!!path}),seq=useRef(0);
 const load=useCallback(async()=>{const n=++seq.current;if(!path){S({path,data:null,error:'',busy:false});return false;}S(old=>({path,data:old.path===path?old.data:null,error:'',busy:true}));try{const r=await api.get(path);if(n!==seq.current)return false;S({path,data:r.data.data,error:'',busy:false});return true;}catch(e){if(n===seq.current)S({path,data:null,error:e.response?.data?.message||e.message,busy:false});return false}},[path]);
 useEffect(()=>{load();return()=>{seq.current++}},[load]);
 const setData=useCallback(update=>S(old=>old.path===path?{...old,data:typeof update==='function'?update(old.data):update}:old),[path]);
 const setError=useCallback(error=>S(old=>old.path===path?{...old,error}:old),[path]);
 return {data:snapshot.path===path?snapshot.data:null,error:snapshot.path===path?snapshot.error:'',busy:snapshot.path===path?snapshot.busy:!!path,load,setError,setData};
}

export async function downloadPdf(path,name){const {data}=await api.get(path,{responseType:'blob'});const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
