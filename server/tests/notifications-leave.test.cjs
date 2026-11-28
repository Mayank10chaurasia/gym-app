const test=require('node:test'),assert=require('node:assert/strict');
const User=require('../src/models/User'),Notification=require('../src/models/Notification'),MemberProfile=require('../src/models/MemberProfile'),Membership=require('../src/models/Membership'),Salary=require('../src/models/TrainerSalary');
const service=require('../src/services/activityNotifications'),inbox=require('../src/controllers/notificationController'),leave=require('../src/controllers/leaveGymController');
const ADMIN='111111111111111111111111',MEMBER='222222222222222222222222',TRAINER='333333333333333333333333',OTHER='444444444444444444444444',RECORD='555555555555555555555555';
const chain=v=>{const q={select:()=>q,lean:async()=>v,sort:()=>q,limit:()=>q,distinct:async()=>v,then:(a,b)=>Promise.resolve(v).then(a,b)};return q};
const call=(fn,{user={_id:MEMBER,role:'MEMBER',name:'Member'},body={},params={}}={})=>new Promise((resolve,reject)=>{const req={user,body,params};const res={statusCode:200,status(n){this.statusCode=n;return this},json(data){resolve({status:this.statusCode,data});return this}};Promise.resolve(fn(req,res,reject)).catch(reject)});
test('payment notifications are recipient-scoped and deduplicated by record id',async t=>{
 t.mock.method(User,'find',()=>chain([{_id:ADMIN}]));
 const batches=[];t.mock.method(Notification,'bulkWrite',async rows=>{batches.push(rows)});
 const req={user:{_id:ADMIN,role:'ADMIN',name:'Administrator'},body:{memberId:MEMBER},params:{}};
 for(let i=0;i<2;i++)await service.eventFor(req,'PAYMENT',{data:{_id:RECORD,member:MEMBER}});
 const rows=batches[0];assert.equal(rows.length,2);assert.deepEqual(new Set(rows.map(x=>x.updateOne.filter.recipient)),new Set([ADMIN,MEMBER]));assert.equal(batches[0][0].updateOne.filter.requestId,batches[1][0].updateOne.filter.requestId);assert.equal(rows[0].updateOne.update.$setOnInsert.link,'/member/payments');
 assert.ok(rows.every(r=>r.updateOne.update.$setOnInsert.origin==='SYSTEM'));
});
test('an assignment change notifies only the affected member and administrator; no-op emits nothing',async t=>{
 t.mock.method(User,'find',()=>chain([{_id:ADMIN}]));
 t.mock.method(MemberProfile,'findOne',()=>chain(null));
 const result=[];t.mock.method(Notification,'bulkWrite',async rows=>result.push(rows));
 const req={user:{_id:TRAINER,role:'TRAINER',name:'Trainer'},body:{memberIds:[MEMBER,OTHER]},params:{}};
 await service.eventFor(req,'WORKOUT_ASSIGN',{data:{activityChanges:{added:[MEMBER],removed:[]}}});
 assert.equal(result.length,1);assert.deepEqual(new Set(result[0].map(r=>r.updateOne.filter.recipient)),new Set([ADMIN,MEMBER]));
 await service.eventFor(req,'WORKOUT_ASSIGN',{data:{activityChanges:{added:[],removed:[]}}});assert.equal(result.length,1);
});
test('read operations can modify only the signed-in recipient records',async t=>{
 t.mock.method(Notification,'updateOne',async q=>{assert.equal(q.recipient,MEMBER);assert.equal(q._id,RECORD);return {matchedCount:0}});
 assert.equal((await call(inbox.markRead,{params:{id:RECORD}})).status,404);
 t.mock.method(Notification,'updateMany',async(q,u)=>{assert.equal(q.recipient,MEMBER);assert.equal(u.$set.read,true);return {modifiedCount:2}});
 assert.equal((await call(inbox.markAllRead)).status,200);
});
test('leave gym requires explicit confirmation and forbids admins, archives own account, message stays admin-only',async t=>{
 assert.equal((await call(leave.leave,{user:{_id:ADMIN,role:'ADMIN'},body:{confirm:true}})).status,403);
 assert.equal((await call(leave.leave,{body:{message:'private'}})).status,400);
 t.mock.method(User,'findOneAndUpdate',(q,u)=>{assert.equal(q._id,MEMBER);assert.equal(q.role,'MEMBER');assert.equal(u.$set.active,false);assert.equal(u.$set.archiveSource,'SELF');assert.equal(u.$set.archivedReason,'Personal reason');assert.deepEqual(u.$set.refreshTokens,[]);return chain({_id:MEMBER,role:'MEMBER'})});
 t.mock.method(MemberProfile,'findOne',()=>chain({trainer:TRAINER}));t.mock.method(User,'find',()=>chain([{_id:ADMIN}]));
 t.mock.method(Notification,'bulkWrite',async rows=>{const admin=rows.find(x=>x.updateOne.filter.recipient===ADMIN),trainer=rows.find(x=>x.updateOne.filter.recipient===TRAINER);assert.match(admin.updateOne.update.$setOnInsert.message,/Personal reason/);assert.doesNotMatch(trainer.updateOne.update.$setOnInsert.message,/Personal reason/)});
 assert.equal((await call(leave.leave,{body:{confirm:true,message:'Personal reason',userId:OTHER}})).status,200);
});
test('trainer leaving preserves records, notifies administrator and assigned members',async t=>{
 t.mock.method(User,'findOneAndUpdate',(q,u)=>{assert.equal(q.role,'TRAINER');assert.equal(q._id,TRAINER);assert.equal(u.$set.active,false);return chain({_id:TRAINER,role:'TRAINER'})});
 t.mock.method(MemberProfile,'find',()=>chain([MEMBER]));t.mock.method(User,'find',()=>chain([{_id:ADMIN}]));
 t.mock.method(Notification,'bulkWrite',async rows=>assert.deepEqual(new Set(rows.map(x=>x.updateOne.filter.recipient)),new Set([ADMIN,MEMBER])));
 assert.equal((await call(leave.leave,{user:{_id:TRAINER,role:'TRAINER',name:'Trainer'},body:{confirm:true}})).status,200);
});
test('activity middleware ignores failed responses',async t=>{
 let called=0;t.mock.method(Notification,'bulkWrite',async()=>called++);
 const res={statusCode:400,json(body){assert.equal(body.success,false)}};
 service.activity('PAYMENT')({user:{_id:ADMIN}},res,()=>res.json({success:false}));
 assert.equal(called,0);
});
