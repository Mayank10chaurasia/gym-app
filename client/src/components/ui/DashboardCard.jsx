import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {motion} from 'framer-motion';

const DIR='/images/dashboard/';
export const dashboardImages={
 workout:{file:'workout-card.png'},nutrition:{file:'nutrition-card.png'},
 memberships:{file:'member-management.png',fallback:'dashboard-memberships.webp',top:true},
 trainers:{file:'trainer-management.png',fallback:'dashboard-trainers.webp',top:true},
 attendance:{file:'dashboard-attendance.png',top:true},
 finance:{file:'finance.png',top:true},
 members:{file:'my-members.png'},
 progress:{file:'progress.png'},
 calculators:{file:'fitness-calculators.png'},
};
export default function DashboardCard({title,description,imageKey,to,buttonText='Open'}){
 const image=dashboardImages[imageKey]||dashboardImages.members;
 const [source,setSource]=useState(image.file),[failed,setFailed]=useState(false);
 return <motion.article whileHover={{y:-2}} transition={{duration:.2}} className="group relative flex h-[270px] sm:h-[285px] flex-col justify-center overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24]">
 {!failed&&<img src={DIR+source} alt="" loading="lazy" onError={()=>image.fallback&&source!==image.fallback?setSource(image.fallback):setFailed(true)} className={'absolute inset-0 h-full w-full object-cover '+(image.top?'object-top origin-top':'object-center')+' brightness-[1.14] contrast-[1.04] saturate-[1.06] transition-transform duration-700 '+(title==='Payments & Receipts'?'':'group-hover:scale-[1.035]')}/>}
 <div className={"absolute inset-0 bg-gradient-to-r "+(["members","progress","calculators"].includes(imageKey)?"from-black/75 via-black/35 to-transparent":"from-black/90 via-black/65 to-black/10")}/><div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"/>
 <div className="relative z-10 w-full px-6 py-7 sm:px-8"><div className="max-w-[310px]"><h2 className="font-heading text-xl font-semibold leading-tight tracking-tight text-white sm:text-[22px]">{title}</h2><p className="mt-3 max-w-[290px] font-body text-sm leading-6 text-white/85">{description}</p><Link to={to} className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#E8650F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7417]">{buttonText}<ArrowUpRight size={16}/></Link></div></div>
 </motion.article>;
}
