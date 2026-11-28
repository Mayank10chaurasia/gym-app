import {useEffect,useState} from 'react';
import api from '../services/api';
const KEY='ironhouse:verification-session';
const EVENT='ironhouse:verification-changed';
const normalized=email=>String(email||'').trim().toLowerCase();
export function readVerification(){
 try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{return null}
}
export function saveVerification(data,{broadcast=false}={}){
 if(!data?.email||!data?.statusToken)return;
 const entry={email:normalized(data.email),statusToken:data.statusToken};
 try{sessionStorage.setItem(KEY,JSON.stringify(entry))}catch{}
 window.dispatchEvent(new CustomEvent(EVENT,{detail:entry}));
 if(broadcast){
  // Signal another tab without leaving the read-only status credential in persistent storage.
  try{localStorage.setItem(EVENT,JSON.stringify({...entry,at:Date.now()}));localStorage.removeItem(EVENT)}catch{}
 }
}
export function clearVerification(){try{sessionStorage.removeItem(KEY)}catch{}}
export function useVerificationStatus(email){
 const [snapshot,S]=useState({status:null,error:''});
 const target=normalized(email);
 useEffect(()=>{
  let alive=true,sequence=0;
  const read=()=>{const entry=readVerification();return entry&&(!target||entry.email===target)?entry:null};
  const poll=async()=>{
   const entry=read();if(!entry)return;
   const id=++sequence;
   try{
    const r=await api.post('/auth/verification-status',{statusToken:entry.statusToken},{skipAuthRefresh:true});
    if(alive&&id===sequence)S({status:r.data.data.status,error:''});
   }catch(e){if(alive&&id===sequence)S(old=>({...old,error:e.response?.status===400?'Your status session expired. Sign in to check your account.':'Unable to check status. Retrying…'}))}
  };
  const shared=event=>{
   let entry;
   try{entry=event.type==='storage'?(event.key===EVENT&&event.newValue?JSON.parse(event.newValue):null):event.detail}catch{return}
   // Only accept a signal for the account already open in this tab.
   const current=target||read()?.email;
   if(!entry||!current||normalized(entry.email)!==current)return;
   try{sessionStorage.setItem(KEY,JSON.stringify({email:current,statusToken:entry.statusToken}))}catch{}
   poll();
  };
  poll();const interval=setInterval(poll,5000);
  window.addEventListener('focus',poll);document.addEventListener('visibilitychange',poll);
  window.addEventListener('storage',shared);window.addEventListener(EVENT,shared);
  return()=>{alive=false;clearInterval(interval);window.removeEventListener('focus',poll);document.removeEventListener('visibilitychange',poll);window.removeEventListener('storage',shared);window.removeEventListener(EVENT,shared)};
 },[target]);
 return snapshot;
}
