const test=require('node:test'),assert=require('node:assert/strict');
test('full Express app mounts without missing modules and serves protected route responses (without DB connection)',async t=>{
 const app=require('../src/app');
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port+'/api/v1';
 for(const route of ['/admin/payments','/admin/messages','/admin/trainers','/trainer/salary','/member/memberships','/enquiries/notifications/unread']){
  const response=await fetch(base+route);assert.equal(response.status,401,route);
 }
 const response=await fetch(base+'/auth/verification-status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'sample@example.test'})});
 assert.equal(response.status,400);
});
