import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,CheckCircle2,MailCheck,Clock,AlertCircle,LogIn,Loader2} from 'lucide-react';
export const verificationButton='inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E9650C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7417] disabled:cursor-not-allowed disabled:opacity-50';
export function VerificationCard({icon:Icon=MailCheck,tone='orange',title,description,children}){
 const color=tone==='green'?'text-green-400':tone==='red'?'text-red-400':'text-[#FF7417]';
 return <main className="flex min-h-screen items-center justify-center bg-[#111317] px-4 py-8 font-body text-white">
  <section className="w-full max-w-[420px] rounded-xl border border-[#30343B] bg-[#1C1F24] px-6 py-7 shadow-xl sm:px-8">
   <div className="text-center">
    <img src="/images/favicon.png" alt="IRON HOUSE" className="mx-auto mb-4 h-14 w-14 object-contain"/>
    <div className={'mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 '+color}><Icon size={25}/></div>
    <h1 className="font-heading text-2xl font-semibold tracking-tight text-white">{title}</h1>
    {description&&<p className="mt-2 break-words text-sm leading-6 text-zinc-400">{description}</p>}
   </div>
   <div className="mt-6 space-y-4">{children}</div>
  </section>
 </main>
}
export function LoginLink({primary=false,label='Back to Login'}){return <Link to="/login" className={primary?verificationButton:'flex items-center justify-center gap-2 text-sm font-medium text-zinc-300 hover:text-[#FF7417]'}>{primary?<LogIn size={16}/>:<ArrowLeft size={15}/>} {label}</Link>}
export function VerifiedOutcome({status,redirecting=false}){
 const approved=status==='APPROVED',unavailable=status==='UNAVAILABLE',hold=status==='ON_HOLD';
 return <VerificationCard icon={unavailable||hold?AlertCircle:CheckCircle2} tone={unavailable||hold?'red':'green'} title={approved?'Account approved':unavailable?'Registration unavailable':hold?'Account on hold':'Email verified'} description={approved?'Your account is ready. Sign in to access your dashboard.':unavailable?'This registration is no longer available. Sign in or contact the gym for assistance.':hold?'Your email is verified, but your account is on hold. Contact the gym administration.':'Your email has been verified. Your registration is awaiting administrator approval.'}>
 {redirecting?<p role="status" className="flex items-center justify-center gap-2 text-sm text-zinc-400"><Loader2 size={15} className="animate-spin"/> {approved?'Redirecting to login…':'Redirecting to approval status…'}</p>:<LoginLink primary label="Go to Login"/>}
 </VerificationCard>
}
