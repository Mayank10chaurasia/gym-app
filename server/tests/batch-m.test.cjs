const test=require('node:test'),assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {calculate}=require('../src/utils/fitnessCalculations');
const {validPhone}=require('../src/utils/accounts');
const {dayRange,monthRange}=require('../src/utils/dates');
const Message=require('../src/models/DirectMessage');
const Result=require('../src/models/CalculatorResult');
const Profile=require('../src/models/MemberProfile');
const User=require('../src/models/User');
const Attendance=require('../src/models/Attendance');
const messages=require('../src/controllers/messageController');
const calculators=require('../src/controllers/calculatorController');
const personal=require('../src/controllers/personalAttendanceController');
const objectId=n=>new mongoose.Types.ObjectId(n.toString(16).padStart(24,'0'));
const user=objectId(1),coach=objectId(2),other=objectId(3);
const chain=value=>({select(){return this},sort(){return this},limit(){return this},lean(){return Promise.resolve(value)},distinct(){return Promise.resolve(value)}});
async function call(handler,req){
 let payload,status=200,error;
 await handler(req,{status(n){status=n;return this},json(v){payload=v;return this}},e=>{error=e});
 return {status:error?.statusCode||status,body:payload,error};
}
test('fitness calculation validation, maintenance minimums, and estimation',()=>{
 assert.equal(calculate('oneRepMax',{load:60,reps:5}).results.estimatedMaxKg,70);
 assert.equal(calculate('oneRepMax',{load:60,reps:1}).results.estimatedMaxKg,60);
 assert.throws(()=>calculate('oneRepMax',{load:60,reps:11}),/valid/);
 assert.throws(()=>calculate('maintenance',{age:16}),/valid/);
 assert.throws(()=>calculate('bmi',null),/valid/);
 assert.ok(calculate('maintenance',{age:100,sex:'female',height:120,weight:35,activity:'sedentary'}).results.maintenanceKcal>=1200);
 assert.ok(calculate('maintenance',{age:100,sex:'male',height:120,weight:35,activity:'sedentary'}).results.maintenanceKcal>=1500);
 assert.ok(validPhone('+91 9876543210'));assert.equal(validPhone('123'),false);
 assert.equal(dayRange('2026-02-30'),null);assert.equal(monthRange('2026-13'),null);
});
test('member messaging permits the live assigned trainer and remains in-app by default',async t=>{
 t.mock.method(Profile,'findOne',()=>chain({trainer:coach}));
 t.mock.method(User,'find',q=>chain(q.role==='TRAINER'?[{_id:coach,name:'Coach',role:'TRAINER',active:true,emailVerified:true,approvalStatus:'APPROVED'}]:[]));
 let created;
 t.mock.method(Message,'create',async data=>{created=data;return data});
 const req={user:{role:'MEMBER',_id:user},params:{peer:String(coach)},body:{body:'Hello'}};
 assert.equal((await call(messages.send,req)).status,201);
 assert.equal(created.inApp,true);assert.equal(created.emailStatus,'NOT_REQUESTED');assert.equal(created.sender,user);assert.equal(created.recipient,String(coach));
 assert.equal((await call(messages.send,{...req,params:{peer:String(other)}})).status,403);
 assert.equal((await call(messages.send,{...req,body:{body:'unsafe link',kind:'FORM_CHECK',videoUrl:'javascript:alert(1)'}})).status,400);
 assert.equal((await call(messages.send,{...req,body:{body:'reminder',kind:'WORKOUT_REMINDER'}})).status,403);
});
test('saved personal results are calculated server-side, member cannot request another history',async t=>{
 let stored;
 t.mock.method(Result,'create',async data=>{stored=data;return data});
 const req={user:{role:'MEMBER',_id:user},body:{calculator:'oneRepMax',inputs:{load:60,reps:5},results:{estimatedMaxKg:999}}};
 assert.equal((await call(calculators.save,req)).status,201);
 assert.equal(stored.user,user);assert.equal(stored.results.estimatedMaxKg,70);
 assert.equal((await call(calculators.history,{user:req.user,query:{memberId:String(other)}})).status,403);
});
test('personal trainer attendance is scoped to own user and validated date',async t=>{
 let filter;
 t.mock.method(Attendance,'find',q=>{filter=q;return chain([])});
 const req={user:{role:'TRAINER',_id:coach},query:{month:'2026-11'}};
 const result=await call(personal.list,req);assert.equal(result.body.success,true);assert.equal(filter.member,coach);
 assert.equal((await call(personal.list,{...req,query:{date:'2026-11-31'}})).status,400);
});
test('salary reminders are only generated for administrators and eligible unpaid trainers',async t=>{
 const Salary=require('../src/models/TrainerSalary'),Membership=require('../src/models/Membership'),Notification=require('../src/models/Notification');
 const service=require('../src/services/activityNotifications');
 t.mock.method(Membership,'find',()=>chain([]));
 const rows=[{_id:objectId(8),trainer:coach,dueDate:'2020-01-01',base:100,paid:0},{_id:objectId(9),trainer:other,dueDate:'2020-01-01',base:100,paid:0},{_id:objectId(10),trainer:coach,dueDate:'2020-01-01',base:100,paid:100}];
 t.mock.method(Salary,'find',()=>chain(rows));t.mock.method(User,'find',()=>chain([{_id:coach,name:'Active coach'}]));
 let updates=[],notices=[];
 t.mock.method(Notification,'updateMany',async(q,u)=>{updates.push({q,u});return {}});
 t.mock.method(Notification,'bulkWrite',async rows=>{notices.push(...rows);return {}});
 await service.reminders({role:'ADMIN',_id:user});
 assert.equal(notices.length,1);assert.equal(notices[0].updateOne.update.$setOnInsert.category,'SALARY');assert.match(notices[0].updateOne.update.$setOnInsert.message,/Active coach/);
 await service.reminders({role:'TRAINER',_id:coach});assert.equal(notices.length,1);
 assert.ok(updates.some(x=>String(x.q.recipient)===String(coach)&&x.u.$set.inApp===false));
});
