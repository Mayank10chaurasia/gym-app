const test=require('node:test'),assert=require('node:assert/strict');
const models=Object.fromEntries(['User','MemberProfile','Membership','Payment','TrainerSalary','Attendance','WorkoutAssignment','DietAssignment','Progress','Enquiry'].map(k=>[k,require('../src/models/'+k)]));
const {User,MemberProfile,Membership,Payment,TrainerSalary,Attendance,WorkoutAssignment,DietAssignment,Progress,Enquiry}=models;
const mail=require('../src/services/emailService');mail.sendMail=async()=>({accepted:['test@example.test'],rejected:[],messageId:'mock'});
const admin=require('../src/controllers/adminController'),history=require('../src/controllers/adminAccountHistoryController'),attendance=require('../src/controllers/attendanceAdminController');
const MEMBER='111111111111111111111111',TRAINER='222222222222222222222222',ORPHAN='333333333333333333333333',UNKNOWN='444444444444444444444444',ADMIN='555555555555555555555555';
const chain=v=>{const q={select:()=>q,sort:()=>q,populate:()=>q,limit:()=>q,lean:async()=>v,distinct:async()=>v,then:(a,b)=>Promise.resolve(v).then(a,b)};return q};
const call=(fn,{id=MEMBER,query={},body={}}={})=>new Promise((resolve,reject)=>{const req={user:{_id:ADMIN,name:'Admin',role:'ADMIN'},params:{id},query,body};const res={statusCode:200,status(n){this.statusCode=n;return this},json(data){resolve({status:this.statusCode,data});return this}};Promise.resolve(fn(req,res,reject)).catch(reject)});
test('archiving existing members and trainers disables login without deleting any documents',async t=>{
 const updates=[];
 t.mock.method(User,'findOneAndUpdate',async(q,u)=>{updates.push([q,u]);return {_id:q._id,role:q.role,email:'test@example.test',name:'Mock person'}});
 for(const M of Object.values(models))for(const method of ['deleteOne','deleteMany','findOneAndDelete','findByIdAndDelete'])t.mock.method(M,method,()=>{throw Error('Unexpected destructive action')});
 for(const [fn,id,role] of [[admin.deleteMember,MEMBER,'MEMBER'],[admin.deleteTrainer,TRAINER,'TRAINER']]){
  const result=await call(fn,{id,body:{reason:'Left gym'}});assert.equal(result.status,200);const [q,u]=updates.at(-1);assert.equal(q.role,role);assert.equal(q.deletedAt,null);assert.ok(u.$set.deletedAt instanceof Date);assert.equal(u.$set.active,false);assert.deepEqual(u.$set.refreshTokens,[]);assert.equal(u.$set.archivedReason,'Left gym');
 }
});
test('legacy references recover available identity, distinguish unknown role, keep original id and exclude existing users',async t=>{
 for(const M of [Payment,Membership,WorkoutAssignment,DietAssignment,Progress,MemberProfile,TrainerSalary])t.mock.method(M,'distinct',async field=>M===Payment?[ORPHAN,MEMBER]:M===TrainerSalary?[TRAINER]:[]);
 t.mock.method(Attendance,'aggregate',async()=>[{_id:UNKNOWN},{_id:ORPHAN,name:'Snapshot name',role:'MEMBER'}]);
 t.mock.method(User,'find',()=>chain([MEMBER]));
 t.mock.method(Payment,'find',()=>chain([{member:ORPHAN,memberName:'Recovered Member',memberEmail:'old@example.test'}]));
 const rows=await history.orphanAccounts();assert.equal(rows.length,3);assert.equal(rows.find(x=>x._id===ORPHAN).name,'Recovered Member');assert.equal(rows.find(x=>x._id===UNKNOWN).role,'UNKNOWN');assert.equal(rows.find(x=>x._id===TRAINER).role,'TRAINER');assert.ok(rows.every(x=>x.active===false&&x.historicalOnly));
});
test('attendance list preserves historical member and original id',async t=>{
 t.mock.method(Attendance,'find',()=>chain([{_id:'row',member:ORPHAN,date:new Date(),status:'PRESENT'}]));
 t.mock.method(User,'find',()=>chain([]));
 t.mock.method(history,'orphanAccounts',async()=>[{_id:ORPHAN,name:'Former Member',role:'MEMBER',historicalOnly:true}]);
 const r=await call(attendance.list);assert.equal(r.data.data[0].member.name,'Former Member');assert.equal(r.data.data[0].personId,ORPHAN);
});
test('new attendance forbids unavailable former accounts and saves historical snapshots',async t=>{
 t.mock.method(User,'findOne',q=>{assert.equal(q.deletedAt,null);assert.equal(q.emailVerified,true);return chain(null)});
 const body={memberId:MEMBER,date:'2020-01-01',status:'PRESENT'};assert.equal((await call(attendance.mark,{body})).status,400);
 t.mock.method(User,'findOne',()=>chain({name:'Snapshot',email:'test@example.test',role:'MEMBER'}));
 t.mock.method(Attendance,'exists',async()=>false);t.mock.method(Attendance,'create',async r=>{assert.equal(r.personName,'Snapshot');assert.equal(r.markedByName,'Admin');return r});
 assert.equal((await call(attendance.mark,{body})).status,201);
});
test('approval alert counts verified pending registrations only',async t=>{
 t.mock.method(User,'countDocuments',async q=>{assert.equal(q.approvalStatus,'PENDING');assert.equal(q.emailVerified,true);assert.equal(q.deletedAt,null);return q.role==='MEMBER'?2:1});
 t.mock.method(User,'find',q=>{assert.equal(q.approvalStatus,'PENDING');assert.equal(q.emailVerified,true);return chain([{name:'New applicant',role:'MEMBER'}])});
 const r=await call(history.approvalAlerts);assert.equal(r.data.data.count,3);assert.equal(r.data.data.memberCount,2);assert.equal(r.data.data.trainerCount,1);
});
test('full historical detail calculates balances from completed payments and keeps salary in original minor units',async t=>{
 t.mock.method(User,'findById',()=>chain({_id:MEMBER,name:'Former account',email:'test@example.test',role:'MEMBER',deletedAt:new Date(),active:false}));
 t.mock.method(MemberProfile,'findOne',()=>chain({gender:'Other'}));t.mock.method(MemberProfile,'find',()=>chain([]));t.mock.method(User,'find',()=>chain([]));
 t.mock.method(Membership,'find',()=>chain([{_id:ORPHAN,amount:1000,startDate:new Date('2020-01-01'),expiryDate:new Date('2020-02-01'),status:'EXPIRED'}]));
 t.mock.method(Payment,'find',()=>chain([{membership:ORPHAN,amount:400,status:'COMPLETED'},{membership:ORPHAN,amount:500,status:'FAILED'}]));
 for(const M of [TrainerSalary,Attendance,WorkoutAssignment,DietAssignment,Progress,Enquiry])t.mock.method(M,'find',()=>chain([]));
 const r=await call(history.get);assert.equal(r.status,200);assert.equal(r.data.data.displayStatus,'Former Member');assert.equal(r.data.data.membershipHistory[0].outstandingBalance,600);assert.equal(r.data.data.payments.length,2);
});
