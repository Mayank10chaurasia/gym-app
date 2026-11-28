import DashboardAnnouncements from '../../components/ui/DashboardAnnouncements';
import ImageCard from "../../components/ui/DashboardCard";
import React,{useContext} from 'react';
import {Dumbbell,Utensils,CalendarCheck,Wallet,CalendarClock,UserCheck} from 'lucide-react';
import {AuthContext} from '../../context/AuthContext';
import {usePortal} from '../../hooks/usePortal';
import {Banner,Stat,Page} from '../../components/ui/PortalUI';
import {money} from '../../utils/format';
export default function Dashboard(){
 const {user}=useContext(AuthContext),s=usePortal('/member/dashboard'),d=s.data;
 const stats=[['Assigned Workouts',d?.workouts,Dumbbell,'workouts'],['Assigned Diet Plans',d?.dietPlans,Utensils,'diet-plans'],['Present This Month',d?.attendance,CalendarCheck,'attendance'],['Membership',d?(d.membership?.planName||d.membership?.plan?.name||'Not active'):null,CalendarClock,'memberships'],['Payment Records',d?.payments,Wallet,'payments'],['Outstanding Balance',d?money(d.outstanding):null,Wallet,'payments']];
 const cards=[['My Workouts','View your day-wise workout schedule.','workout','workouts'],['My Diet Plan','Review the nutrition information assigned to you.','nutrition','diet-plans'],['My Trainer','Meet your assigned trainer.','trainers','trainer'],['My Membership','Check your membership dates and benefits.','memberships','memberships'],['My Attendance','Review your training attendance.','attendance','attendance'],['Payments & Receipts','View recorded payments and download receipts.','finance','payments'],['My Progress','Track your measurements, strength and fitness progress.','progress','progress'],['Fitness Calculators','Calculate your nutritional needs and fitness metrics.','calculators','calculators']];
 return <Page title="Member Dashboard" description="Your training, membership and activity in one place." state={s}><Banner name={user?.name} role="Member" description="Stay connected with IRON HOUSE and review your personal gym records."/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stats.map(([label,value,icon,to])=><Stat key={label} {...{label,value,icon}} compact={label==='Membership'} to={'/member/'+to}/>)}</div>{d?.unlinkedPayments>0&&<p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">Some older payments are not linked to a membership. Ask the gym to verify your balance.</p>}<DashboardAnnouncements/><h2 className="font-heading text-xl font-semibold">Your Gym Management</h2><div className="grid gap-4 lg:grid-cols-2">{cards.map(([title,description,image,to])=><ImageCard key={title} {...{title,description,imageKey:image}} to={'/member/'+to}/>)}</div></Page>
}
