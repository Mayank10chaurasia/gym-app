// Controller/route tests with stubbed database methods. No live database or email required.
const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
require('express-async-errors');
const {today}=require('../src/controllers/portalUtilities');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const MemberProfile = require('../src/models/MemberProfile');
const Progress = require('../src/models/Progress');
const Salary = require('../src/models/TrainerSalary');
const Workout = require('../src/models/Workout');
const WorkoutAssignment = require('../src/models/WorkoutAssignment');
const WorkoutCompletion = require('../src/models/WorkoutCompletion');
const Payment = require('../src/models/Payment');
const Notification = require('../src/models/Notification');
const DietPlan = require('../src/models/DietPlan');
const DietAssignment = require('../src/models/DietAssignment');
const {
  errorHandler
} = require('../src/middlewares/errorMiddleware');
const trainer = '507f1f77bcf86cd799439011',
  member = '507f1f77bcf86cd799439012',
  other = '507f1f77bcf86cd799439013',
  plan = '507f1f77bcf86cd799439014';
const oid = id => new mongoose.Types.ObjectId(id);
const chain = value => ({
  distinct() { return Promise.resolve(value); },
  select() {
    return this;
  },
  populate() {
    return this;
  },
  sort() {
    return this;
  },
  limit() {
    return this;
  },
  lean() {
    return Promise.resolve(value);
  },
  then(resolve, reject) {
    return Promise.resolve(value).then(resolve, reject);
  }
});
test('role and ownership enforcement through Express routes (mock database)', async t => {
  process.env.ACCESS_TOKEN_SECRET = 'local-test-only-secret';
  const people = {
    [trainer]: 'TRAINER',
    [member]: 'MEMBER',
    [other]: 'MEMBER'
  };
  t.mock.method(User, 'findById', id => chain({
    _id: oid(id),
    id: String(id),
    role: people[id],
    approvalStatus: 'APPROVED',
    emailVerified: true,
    active: true
  }));
  t.mock.method(MemberProfile, 'exists', q => Promise.resolve(String(q.trainer) === trainer && String(q.user) === member ? {
    _id: oid(member)
  } : null));
  t.mock.method(MemberProfile, 'find', () => chain([oid(member)]));
  t.mock.method(MemberProfile, 'findOne', () => chain(null));
  t.mock.method(User, 'find', q => chain(q.role==='ADMIN'?[]:[oid(member)]));
  t.mock.method(Notification, 'bulkWrite', async()=>({}));
  t.mock.method(User, 'exists', () => Promise.resolve({
    _id: oid(member)
  }));
  let progressFilter, salaryFilter, receiptFilter, notificationFilter, workoutFilter, completionFilter, progressWrite, assignmentWrite, completionWrite;
  t.mock.method(Progress, 'create', body => {
    progressWrite = body;
    return Promise.resolve(body);
  });
  t.mock.method(DietPlan, 'findOne', q => chain(String(q.createdBy) === trainer ? {
    _id: oid(plan),name:'Existing diet plan'
  } : null));
  t.mock.method(DietAssignment, 'updateOne', (q, body, options) => {
    assignmentWrite = {
      q,
      body,
      options
    };
    return Promise.resolve({
      upsertedCount: 1
    });
  });
  t.mock.method(WorkoutCompletion, 'updateOne', (q, body, options) => {
    completionWrite = {
      q,
      body,
      options
    };
    return Promise.resolve({
      upsertedCount: 1
    });
  });
  t.mock.method(Progress, 'find', q => {
    progressFilter = q;
    return chain([]);
  });
  t.mock.method(Salary, 'find', q => {
    salaryFilter = q;
    return chain([]);
  });
  t.mock.method(Salary, 'findOne', q => {
    salaryFilter = q;
    return chain(null);
  });
  t.mock.method(Payment, 'findOne', q => {
    receiptFilter = q;
    return chain(null);
  });
  t.mock.method(Notification, 'updateOne', q => {
    notificationFilter = q;
    return Promise.resolve({matchedCount:0});
  });
  t.mock.method(Workout, 'findOne', q => {
    workoutFilter = q;
    return chain(null);
  });
  let allowCompletion = false;
  t.mock.method(WorkoutAssignment, 'findOne', q => {
    completionFilter = q;
    return chain(allowCompletion ? {
      _id: oid(plan),
      workout: {
        restDays: [],
        exercises: {id:()=>({name:'Test exercise'})}
      }
    } : null);
  });
  const app = express();
  app.use(express.json());
  app.use('/trainer', require('../src/routes/trainerRoutes'));
  app.use('/member', require('../src/routes/memberRoutes'));
  app.use('/enquiries', require('../src/routes/enquiryRoutes'));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, id, method = 'GET', body) => {
    const token = id ? jwt.sign({
      id,
      role: people[id]
    }, process.env.ACCESS_TOKEN_SECRET) : null;
    return fetch(base + path, {
      method,
      headers: {
        ...(token ? {
          Authorization: `Bearer ${token}`
        } : {}),
        'Content-Type': 'application/json'
      },
      ...(body ? {
        body: JSON.stringify(body)
      } : {})
    });
  };
  assert.equal((await call('/trainer/progress')).status, 401);
  assert.equal((await call('/trainer/progress', member)).status, 403);
  assert.equal((await call('/member/progress', trainer)).status, 403);
  assert.equal((await call(`/trainer/progress?memberId=${other}`, trainer)).status, 403);
  assert.equal((await call(`/trainer/members/${other}`, trainer)).status, 403);
  assert.equal((await call('/trainer/progress', trainer, 'POST', {
    memberId: other,
    weight: 70
  })).status, 403);
  assert.equal((await call('/trainer/attendance', trainer, 'POST', {
    memberId: other,
    date: today(),
    status: 'PRESENT'
  })).status, 403);
  assert.equal((await call(`/trainer/progress?memberId=${member}`, trainer)).status, 200);
  assert.equal(progressFilter.member, member);
  assert.equal((await call('/member/progress?memberId=' + other, member)).status, 200);
  assert.equal(String(progressFilter.member), member);
  assert.equal((await call('/trainer/salary', trainer)).status, 200);
  assert.equal(String(salaryFilter.trainer), trainer);
  assert.equal((await call(`/trainer/salary/${plan}/pdf`, trainer)).status, 404);
  assert.equal(String(salaryFilter.trainer), trainer);
  assert.equal((await call(`/member/payments/${plan}/receipt`, member)).status, 404);
  assert.equal(String(receiptFilter.member), member);
  assert.equal((await call(`/trainer/workouts/${plan}`, trainer, 'PATCH', {
    createdBy: other
  })).status, 404);
  assert.equal(String(workoutFilter.createdBy), trainer);
  assert.equal((await call('/member/workouts/completion', member, 'POST', {
    assignmentId:plan, exerciseId:other, date:today(), completed: true
  })).status, 404);
  assert.equal(String(completionFilter.member), member);
  assert.equal(completionFilter.status, 'ACTIVE');
  assert.equal((await call(`/enquiries/notifications/${plan}/read`, member, 'PATCH', {})).status, 404);
  assert.equal(String(notificationFilter.recipient), member);
  assert.equal((await call('/trainer/progress', trainer, 'POST', {
    memberId: member,
    weight: -1
  })).status, 400);
  assert.equal((await call('/trainer/notifications', trainer, 'POST', {
    title: 'broadcast'
  })).status, 404);
  assert.equal((await call('/trainer/progress', trainer, 'POST', {
    memberId: member,
    weight: 72,
    measurements: {
      waist: 80
    },
    notes: 'Test'
  })).status, 201);
  assert.equal(progressWrite.member, member);
  assert.equal(String(progressWrite.recordedBy), trainer);
  assert.equal((await call('/trainer/assign-diet', trainer, 'POST', {
    memberId: member,
    dietPlanId: plan
  })).status, 200);
  assert.equal(assignmentWrite.q.member, member);
  assert.equal(assignmentWrite.q.status, 'ACTIVE');
  assert.equal(String(assignmentWrite.body.$setOnInsert.assignedBy), trainer);
  allowCompletion = true;
  assert.equal((await call('/member/workouts/completion', member, 'POST', {
    assignmentId:plan, exerciseId:other, date:today(), completed: true
  })).status, 200);
  assert.equal(String(completionWrite.q.member), member);
  assert.equal(String(completionWrite.q.assignment), plan);
  assert.equal(completionWrite.options.upsert, true);
});
