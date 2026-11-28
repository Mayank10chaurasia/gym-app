const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),jwt=require('jsonwebtoken');
const User=require('../src/models/User');
const service=require('../src/services/verificationStatus');
const controller=require('../src/controllers/authVerificationController');
const secret='only-for-local-tests';
process.env.ACCESS_TOKEN_SECRET=secret;
const id='123456789012345678901234',token='a'.repeat(64);
const hash=crypto.createHash('sha256').update(token).digest('hex');
const base={_id:id,email:'sample@example.test',role:'MEMBER',emailVerified:false,active:true,approvalStatus:'PENDING',createdAt:new Date()};
const call=(handler,req)=>new Promise((resolve,reject)=>{const res={statusCode:200,set(){return this},status(n){this.statusCode=n;return this},json(data){resolve({status:this.statusCode,data});return this}};Promise.resolve(handler(req,res,reject)).catch(reject)});
const query=v=>({select(){return this},lean:async()=>v});
test('status tickets are scoped, expire and cannot function as access tokens',async t=>{
 const signed=service.ticket(base);
 assert.throws(()=>jwt.verify(signed,secret));
 let current={...base};t.mock.method(User,'findById',idValue=>{assert.equal(idValue,id);return query(current)});
 for(const [next,expected] of [[base,'UNVERIFIED'],[{...base,emailVerified:true},'PENDING_APPROVAL'],[{...base,emailVerified:true,approvalStatus:'APPROVED'},'APPROVED'],[{...base,emailVerified:true,hold:{active:true}},'ON_HOLD'],[{...base,deletedAt:new Date()},'UNAVAILABLE'],[null,'UNAVAILABLE']]){
  current=next;const r=await call(service.check,{body:{statusToken:signed}});assert.equal(r.status,200);assert.deepEqual(r.data.data,{status:expected});
 }
 assert.equal((await call(service.check,{body:{email:base.email}})).status,400);
 assert.equal((await call(service.check,{body:{statusToken:jwt.sign({id,role:'MEMBER'},secret)}})).status,400);
 const audience='ironhouse-registration-status',expired=jwt.sign({purpose:audience},crypto.createHmac('sha256',secret).update(audience).digest(),{subject:id,audience,expiresIn:-1});
 assert.equal((await call(service.check,{body:{statusToken:expired}})).status,400);
});
test('verification link can be replayed inside original expiry without a second write',async t=>{
 const user={...base,verification:{tokenHash:hash,tokenExpires:new Date(Date.now()+100000)}};
 let consumed=false,writes=0;
 t.mock.method(User,'findOne',async q=>{
  if(q['verification.tokenHash']){assert.equal(q['verification.tokenHash'],hash);return consumed?null:user}
  assert.equal(q.verifiedLinkHash,hash);assert.ok(q.verifiedLinkExpires.$gt instanceof Date);return consumed?{...base,emailVerified:true}:null;
 });
 t.mock.method(User,'updateOne',async(q,u)=>{writes++;assert.equal(u.$set.verifiedLinkHash,hash);assert.equal(u.$set.verifiedLinkExpires,user.verification.tokenExpires);assert.equal(u.$unset.verification,1);consumed=true;return {modifiedCount:1}});
 const first=await call(controller.confirmVerification,{params:{token}}),second=await call(controller.confirmVerification,{params:{token}});
 assert.equal(first.status,200);assert.equal(second.status,200);assert.equal(first.data.data.status,'PENDING_APPROVAL');assert.equal(second.data.data.status,'PENDING_APPROVAL');assert.equal(writes,1);assert.equal(first.data.token,undefined);
});
test('invalid verification links do not expose account state',async t=>{
 t.mock.method(User,'findOne',async()=>null);
 assert.equal((await call(controller.confirmVerification,{params:{token:'invalid'}})).status,400);
 assert.equal((await call(controller.confirmVerification,{params:{token}})).status,400);
});
