import React,{useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {Clock,CheckCircle2} from 'lucide-react';
import {readVerification,useVerificationStatus} from '../../hooks/useVerificationStatus';
import {VerificationCard,VerifiedOutcome,LoginLink} from '../../components/ui/VerificationCard';
export default function PendingApproval(){
 const saved=readVerification(),{status,error}=useVerificationStatus(saved?.email),navigate=useNavigate();
 useEffect(()=>{if(status==='UNVERIFIED')navigate('/verify-email',{replace:true,state:{email:saved?.email}});if(status==='APPROVED'){const t=setTimeout(()=>navigate('/login',{replace:true}),1500);return()=>clearTimeout(t)}},[status,navigate,saved?.email]);
 if(['APPROVED','ON_HOLD','UNAVAILABLE'].includes(status))return <VerifiedOutcome status={status} redirecting={status==='APPROVED'}/>;
 return <VerificationCard icon={Clock} title="Pending approval" description="Once the administrator approves your verified account, you can sign in to your dashboard.">
 {status==='PENDING_APPROVAL'&&<p className="flex items-center justify-center gap-2 text-sm font-medium text-green-400"><CheckCircle2 size={17}/> Email verified</p>}
 <p role="status" className="text-center text-xs text-zinc-400">{error||(saved?'Checking your approval status automatically.':'Sign in to check your registration status.')}</p><LoginLink primary label="Go to Login"/>
 </VerificationCard>
}
