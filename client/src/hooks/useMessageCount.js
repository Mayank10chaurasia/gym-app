import {useEffect,useState} from 'react';
import api from '../services/api';
export function useMessageCount(role){
 const [count,C]=useState(0);
 useEffect(()=>{C(0);if(!['ADMIN','TRAINER','MEMBER'].includes(role))return;let live=true,running=false;async function load(){if(running)return;running=true;try{const r=await api.get('/'+role.toLowerCase()+'/messages/unread');if(live)C(Number(r.data.data?.count)||0)}catch{}finally{running=false}}load();const timer=setInterval(load,30000);window.addEventListener('focus',load);window.addEventListener('ironhouse:messages-changed',load);return()=>{live=false;clearInterval(timer);window.removeEventListener('focus',load);window.removeEventListener('ironhouse:messages-changed',load)}},[role]);
 return count;
}
