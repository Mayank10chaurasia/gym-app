import React,{useContext,useEffect,useRef,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {MailCheck,Clock,RefreshCw,Loader2} from 'lucide-react';
import {AuthContext} from '../../context/AuthContext';
import {readVerification,useVerificationStatus} from '../../hooks/useVerificationStatus';
import {VerificationCard,VerifiedOutcome,LoginLink,verificationButton} from '../../components/ui/VerificationCard';
export default function VerifyEmail(){
 const {pendingEmail,verifyOTP,resendVerification}=useContext(AuthContext),location=useLocation(),navigate=useNavigate();
 const email=location.state?.email||pendingEmail||readVerification()?.email||'';
 const [digits,D]=useState(Array(6).fill('')),[feedback,F]=useState(null),[busy,B]=useState(''),[completed,C]=useState(null);
 const [now,N]=useState(Date.now()),[until,U]=useState(()=>Number(sessionStorage.getItem('verifyCooldown:'+email.toLowerCase())||0));
 const refs=useRef([]),inFlight=useRef(false);
 const {status,error:statusError}=useVerificationStatus(email);
 const outcome=status&&status!=='UNVERIFIED'?status:completed;
 const remaining=Math.max(0,Math.ceil((until-now)/1000));
 useEffect(()=>{const tick=setInterval(()=>N(Date.now()),1000);return()=>clearInterval(tick)},[]);
 useEffect(()=>{if(!outcome||['UNAVAILABLE','ON_HOLD'].includes(outcome))return;const timer=setTimeout(()=>navigate(outcome==='APPROVED'?'/login':'/pending-approval',{replace:true}),1100);return()=>clearTimeout(timer)},[outcome,navigate]);
 const fill=(value,index=0)=>{const v=value.replace(/\D/g,'').slice(0,6-index);D(old=>old.map((d,i)=>i>=index&&i<index+v.length?v[i-index]:i===index&&!v?'':d));if(v)refs.current[Math.min(index+v.length,5)]?.focus()};
 async function verify(e){
  e.preventDefault();if(inFlight.current||!email||digits.join('').length!==6)return;
  inFlight.current=true;B('verify');F(null);
  try{const result=await verifyOTP(email,digits.join(''));if(!result.success)throw new Error(result.message);C(result.data?.status||'PENDING_APPROVAL')}
  catch(e){F({type:'error',text:e.response?.data?.message||e.message||'Unable to verify email.'})}
  finally{inFlight.current=false;B('')}
 }
 async function resend(){
  if(inFlight.current||remaining||!email)return;inFlight.current=true;B('resend');F(null);
  try{const r=await resendVerification(email);if(!r.success)throw new Error(r.message);const next=Date.now()+60000;U(next);sessionStorage.setItem('verifyCooldown:'+email.toLowerCase(),String(next));F({type:'success',text:r.message||'Verification email requested.'})}
  catch(e){F({type:'error',text:e.response?.data?.message||e.message||'Unable to resend verification.'})}
  finally{inFlight.current=false;B('')}
 }
 if(outcome)return <VerifiedOutcome status={outcome} redirecting={!['UNAVAILABLE','ON_HOLD'].includes(outcome)}/>;
 return <VerificationCard title="Verify your email" description={email?<>Enter the six-digit code sent to <span className="font-medium text-[#FF7417]">{email}</span>.</>:'Sign in to resume the verification process.'}>
 {email&&<><form onSubmit={verify} className="space-y-4"><div><label className="mb-2 block text-sm font-medium">Verification code</label><div className="grid grid-cols-6 gap-2" onPaste={e=>{e.preventDefault();fill(e.clipboardData.getData('text'))}}>{digits.map((d,i)=><input key={i} ref={el=>refs.current[i]=el} autoFocus={i===0} aria-label={'OTP digit '+(i+1)} inputMode="numeric" autoComplete={i===0?'one-time-code':'off'} value={d} onChange={e=>fill(e.target.value,i)} onKeyDown={e=>{if(e.key==='Backspace'&&!d&&i>0)refs.current[i-1]?.focus()}} className="h-11 min-w-0 rounded-lg border border-[#30343B] bg-[#111317] text-center text-lg font-semibold text-white focus:border-[#FF7417] focus:outline-none"/>)}</div></div><p className="flex items-start gap-2 text-xs leading-5 text-zinc-400"><Clock size={15} className="mt-0.5 shrink-0 text-[#FF7417]"/>Code expires in 10 minutes. Verify within 24 hours of registration.</p>
 {feedback&&<p role={feedback.type==='error'?'alert':'status'} className={'text-sm '+(feedback.type==='error'?'text-red-400':'text-green-400')}>{feedback.text}</p>}
 <button className={verificationButton} disabled={!!busy||digits.join('').length!==6}>{busy==='verify'?<Loader2 className="animate-spin" size={16}/>:<MailCheck size={16}/>} {busy==='verify'?'Verifying…':'Verify Email'}</button></form>
 <div className="text-center"><button type="button" onClick={resend} disabled={!!busy||remaining>0} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FF7417] hover:text-orange-300 disabled:cursor-not-allowed disabled:text-zinc-500"><RefreshCw size={15} className={busy==='resend'?'animate-spin':''}/>{busy==='resend'?'Resending…':remaining?'Resend code ('+remaining+'s)':'Resend code'}</button></div></>}
 {statusError&&!feedback&&<p className="text-center text-xs text-zinc-400">{statusError}</p>}
 <LoginLink/>
 </VerificationCard>
}
