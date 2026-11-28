import React,{useContext,useEffect,useRef,useState} from 'react';
import {useParams,useNavigate} from 'react-router-dom';
import {Loader2,AlertCircle} from 'lucide-react';
import {AuthContext} from '../../context/AuthContext';
import {VerificationCard,VerifiedOutcome,LoginLink} from '../../components/ui/VerificationCard';
export default function VerifyEmailConfirm(){
 const {token}=useParams(),{confirmVerification}=useContext(AuthContext),navigate=useNavigate();
 const [result,R]=useState({phase:'loading'}),request=useRef(null);
 useEffect(()=>{
  let active=true;R({phase:'loading'});
  // Share a request across React StrictMode effect replays.
  if(request.current?.token!==token)request.current={token,promise:confirmVerification(token)};
  request.current.promise.then(r=>{if(active)R(r.success?{phase:'success',status:r.data?.status||'PENDING_APPROVAL'}:{phase:'error',message:r.message})}).catch(e=>{if(active)R({phase:'error',message:e.response?.data?.message||'Unable to verify your email. Try signing in to resume.'})});
  return()=>{active=false};
 },[token]);
 useEffect(()=>{if(result.phase!=='success'||['UNAVAILABLE','ON_HOLD'].includes(result.status))return;const timer=setTimeout(()=>navigate(result.status==='APPROVED'?'/login':'/pending-approval',{replace:true}),1100);return()=>clearTimeout(timer)},[result,navigate]);
 if(result.phase==='success')return <VerifiedOutcome status={result.status} redirecting={!['UNAVAILABLE','ON_HOLD'].includes(result.status)}/>;
 return <VerificationCard icon={result.phase==='loading'?Loader2:AlertCircle} tone={result.phase==='error'?'red':'orange'} title={result.phase==='loading'?'Confirming your email':'Verification unsuccessful'} description={result.phase==='loading'?'Please wait while we securely verify your email address.':result.message}>{result.phase==='loading'?<p role="status" className="flex justify-center gap-2 text-sm text-zinc-400"><Loader2 size={16} className="animate-spin"/> Verifying…</p>:<LoginLink primary/>}</VerificationCard>
}
