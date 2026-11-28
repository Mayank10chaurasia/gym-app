const test=require('node:test'),assert=require('node:assert/strict');
const express=require('express');
require('express-async-errors');
const mongoose=require('mongoose');
const User=require('../src/models/User');
const MemberProfile=require('../src/models/MemberProfile');
const Progress=require('../src/models/Progress');
const WorkoutAssignment=require('../src/models/WorkoutAssignment');
const WorkoutCompletion=require('../src/models/WorkoutCompletion');
const Salary=require('../src/models/TrainerSalary');
const Payment=require('../src/models/Payment');
const Attendance=require('../src/models/Attendance');
const Workout=require('../src/models/Workout');
const trainer=require('../src/controllers/trainerController');
const member=require('../src/controllers/memberController');
const receipt=require('../src/controllers/paymentReceiptController');
const {authorize}=require('../src/middlewares/roleMiddleware');
const {today}=require('../src/controllers/portalUtilities');
const TRAINER='111111111111111111111111', MEMBER='222222222222222222222222', OTHER='333333333333333333333333', PLAN='444444444444444444444444', EX='555555555555555555555555';
function chain(value){const p={distinct:async()=>value,select:()=>p,sort:()=>p,populate:()=>p,limit:()=>p,lean:async()=>value,then:(resolve,reject)=>Promise.resolve(value).then(resolve,reject)};return p}
function call(handler,{role='TRAINER',body={},query={},params={},uid=TRAINER}={}){
 let resolve,reject;const pending=new Promise((a,b)=>{resolve=a;reject=b});
 const req={user:{_id:uid,role},body,query,params};const res={statusCode:200,status(n){this.statusCode=n;return this},json(data){resolve({status:this.statusCode,data});return this},set(){return this},send(data){resolve({status:this.statusCode,data});return this}};
 Promise.resolve(handler(req,res,e=>e?reject(e):resolve({status:res.statusCode}))).catch(reject);return pending;
}
test('server portal ownership and financial privacy',async t=>{
 t.mock.method(MemberProfile,'find',q=>{assert.equal(q.trainer,TRAINER);return chain([MEMBER])});
 t.mock.method(User,'find',q=>{assert.deepEqual(q._id,{$in:[MEMBER]});return chain([MEMBER])});
 t.mock.method(Progress,'find',q=>{assert.equal(q.member,MEMBER);return chain([])});
 const response=await call(trainer.getProgress,{query:{memberId:OTHER}});
 assert.equal(response.status,403);
 assert.equal((await call(trainer.getProgress,{query:{memberId:MEMBER}})).status,200);
 assert.equal((await call(trainer.addProgress,{body:{memberId:OTHER,weight:70}})).status,403);
 assert.equal((await call(trainer.markAttendance,{body:{memberId:OTHER,date:today(),status:'PRESENT'}})).status,403);
 assert.equal((await call(trainer.getMemberDetail,{params:{id:OTHER}})).status,403);
 t.mock.method(Workout,'findOne',q=>{assert.equal(q.createdBy,TRAINER);return chain({_id:PLAN,name:'Existing workout'})});
 assert.equal((await call(trainer.assignWorkout,{body:{workoutId:PLAN,memberIds:[OTHER],previousMemberIds:[]}})).status,403);
 t.mock.method(Salary,'findOne',q=>{assert.deepEqual(q,{_id:PLAN,trainer:TRAINER});return chain(null)});
 assert.equal((await call(trainer.salaryPdf,{params:{id:PLAN}})).status,404);
 t.mock.method(Payment,'findOne',q=>{assert.equal(q.member,MEMBER);return chain(null)});
 assert.equal((await call(receipt.download,{role:'MEMBER',uid:MEMBER,params:{id:PLAN}})).status,404);
 t.mock.method(Attendance,'find',q=>{assert.equal(q.member,MEMBER);return chain([])});
 assert.equal((await call(member.getAttendance,{role:'MEMBER',uid:MEMBER,query:{memberId:OTHER,month:'2026-11'}})).status,200);
 t.mock.method(WorkoutAssignment,'findOne',q=>{assert.equal(q.member,MEMBER);assert.equal(q.status,'ACTIVE');return chain(null)});
 assert.equal((await call(member.completeExercise,{role:'MEMBER',uid:MEMBER,body:{assignmentId:PLAN,exerciseId:EX,date:today(),completed:true}})).status,404);
 assert.equal((await call(member.completeExercise,{role:'MEMBER',uid:MEMBER,body:{assignmentId:PLAN,exerciseId:EX,date:'2099-01-01',completed:true}})).status,400);
});
test('role guard blocks cross-role access',()=>{
 let result,called=false;const res={status(n){result=n;return this}};
 authorize(['TRAINER'])({user:{role:'MEMBER'}},res,err=>{assert.ok(err);called=true});
 assert.equal(result,403);assert.equal(called,true);
});
test('every registered route has handlers',()=>{
 for(const name of ['admin','member','trainer','enquiry','auth']){
  const router=require('../src/routes/'+name+'Routes');
  for(const layer of router.stack.filter(x=>x.route))for(const handler of layer.route.stack)assert.equal(typeof handler.handle,'function');
 }
});
