const test=require('node:test'),assert=require('node:assert/strict'),mongoose=require('mongoose');
const Profile=require('../src/models/MemberProfile'),User=require('../src/models/User'),Message=require('../src/models/DirectMessage');
const history=require('../src/services/planHistory'),messages=require('../src/controllers/messageController');
const id=n=>new mongoose.Types.ObjectId(n.toString(16).padStart(24,'0'));
const member=id(1),coach=id(2),former=id(3),admin=id(4),str=String;
const chain=v=>({select(){return this},sort(){return this},limit(){return this},lean:async()=>v,distinct:async()=>v});
const person=(uid,role)=>({_id:uid,role,email:role.toLowerCase()+'@example.test',name:role,active:true,emailVerified:true,approvalStatus:'APPROVED'});
async function run(handler,req){let body,status=200,error;await handler(req,{status(n){status=n;return this},json(v){body=v;return this}},e=>{error=e});return {status:error?.statusCode||status,body,error};}
test('assigned plan captures immutable values; archived plan does not depend on deleted template',async()=>{
 const plan={_id:'p',name:'Original plan',exercises:[{name:'Squat',instructions:'Slow controlled motion'}]};
 const prior=history.snapshot(plan);plan.exercises[0].instructions='Changed';plan.name='New plan';
 const row=history.historyView({status:'INACTIVE',planSnapshot:prior,workout:null},'workout');
 assert.equal(row.workout.name,'Original plan');assert.equal(row.workout.exercises[0].instructions,'Slow controlled motion');assert.equal(row.legacySnapshot,false);
 assert.equal(history.historyView({status:'INACTIVE',workout:null},'workout').legacySnapshot,true);
 let filter,update;await history.preserve({updateMany:async(q,u)=>{filter=q;update=u}},'workout',plan);assert.equal(filter.workout,'p');assert.equal(update.$set.snapshotOrigin,'LEGACY_LAST_AVAILABLE');assert.equal(update.$set.planSnapshot.name,'New plan');
});
test('member can message current trainer and administration; historical trainer is read-only',async t=>{
 t.mock.method(Profile,'findOne',()=>chain({trainer:coach,trainerHistory:[{trainer:former}]}));
 t.mock.method(User,'find',q=>chain(q.role==='ADMIN'?[person(admin,'ADMIN')]:[person(coach,'TRAINER'),person(former,'TRAINER')]));
 let filter; t.mock.method(Message,'find',q=>{filter=q;return chain([])});
 t.mock.method(Message,'create',async x=>x);
 const req={user:{role:'MEMBER',_id:member},params:{peer:str(former)},body:{body:'Hello'},query:{}};
 assert.equal((await run(messages.list,req)).status,200);assert.equal(filter.$or[0].recipient,str(former));
 assert.equal((await run(messages.send,req)).status,403);
 assert.equal((await run(messages.send,{...req,params:{peer:str(coach)}})).status,201);
 assert.equal((await run(messages.send,{...req,params:{peer:str(admin)}})).status,201);
 assert.equal((await run(messages.send,{...req,params:{peer:str(admin)},body:{body:'Hello',delivery:'EMAIL'}})).status,403);
});
test('administrator may list only their own pair and email-only messages never enter recipient inbox',async t=>{
 t.mock.method(User,'find',()=>chain([person(member,'MEMBER'),person(coach,'TRAINER')]));
 let filter;t.mock.method(Message,'find',q=>{filter=q;return chain([])});
 const req={user:{role:'ADMIN',_id:admin},params:{peer:str(member)},query:{}};
 assert.equal((await run(messages.list,req)).status,200);
 assert.equal(filter.$or[0].sender,admin);assert.equal(filter.$or[1].recipient,admin);assert.deepEqual(filter.$or[1].inApp,{$ne:false});
 assert.equal((await run(messages.list,{...req,params:{peer:str(former)}})).status,403);
});
