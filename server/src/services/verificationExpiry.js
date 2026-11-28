import User from "../models/User.js";
let __ihExport;

const DAY=86400000;
const deadline=u=>new Date(new Date(u.createdAt).getTime()+DAY);
const expiredFilter=(now=new Date())=>({role:{$in:['MEMBER','TRAINER']},approvalStatus:'PENDING',emailVerified:false,createdAt:{$lte:new Date(now.getTime()-DAY)}});
const cleanup=()=>User.deleteMany(expiredFilter());
__ihExport={deadline,expiredFilter,cleanup};

export default __ihExport;
export { __ihExport as "module.exports" };
