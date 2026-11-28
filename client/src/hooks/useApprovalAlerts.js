import {useEffect,useState} from 'react';
import api from '../services/api';
export function useApprovalAlerts(enabled=true){
 const [data,setData]=useState(null),[error,setError]=useState('');
 useEffect(()=>{if(!enabled){setData(null);return}let live=true,loading=false;async function load(){if(loading)return;loading=true;try{const r=await api.get('/admin/approval-alerts');if(live){setData(r.data.data);setError('')}}catch(e){if(live)setError('Unable to refresh approval alerts.')}finally{loading=false}}load();const timer=setInterval(load,30000);window.addEventListener('focus',load);window.addEventListener('ironhouse:approvals-changed',load);return()=>{live=false;clearInterval(timer);window.removeEventListener('focus',load);window.removeEventListener('ironhouse:approvals-changed',load)}},[enabled]);
 return {data,error};
}
