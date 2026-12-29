'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
delete process.env.DATABASE_URL;delete process.env.RENDER;process.env.NODE_ENV='test';
process.argv.push('--local156','--ephemeral156');
const src=fs.readFileSync(__dirname+'/server.js','utf8').split('const port=Number(')[0];
const {api,rooms}=Function('require','__dirname',src+';return {api:server.listeners("request")[0],rooms}')(require,__dirname);
function user(username){
 let cookie='',member={};
 async function post(url,b,status=200){
  const req={method:'POST',url:'/api/'+url,headers:{cookie,'content-type':'application/json'},socket:{remoteAddress:'::1'},async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify({version:98,...b}))}};
  let code,data;await api(req,{writeHead(s){code=s},setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},end(raw){data=JSON.parse(raw)}});
  assert.equal(code,status,url+' '+b.op+' '+data.error);return data
 }
 const call=async(op='list',target,extra={},status)=>post('account/social',{op,username,target,player:member.id,key:member.key,...extra},status);
 return {call,post,reg:()=>post('account/register',{username,password:crypto.randomUUID()}),set:m=>member=m}
}
async function main(){
 const a=user('Ana'),b=user('Beto'),c=user('Cam');
 await a.call('list',null,{},401);
 for(const u of [a,b,c])await u.reg();
 await a.call('request','Ana',{},400);
 await a.call('request','bETO');await a.call('accept','Beto',{},403);
 assert.deepEqual((await b.call()).incoming,['Ana']);
 await b.call('accept','Ana');
 const home=await a.post('create',{account:true,track:0});a.set(home);
 assert.match(home.pass201,/^[0-9a-f]{16}$/);
 await c.post('join',{account:true,code:home.code,pass201:'incorrecto'},404);
 const temp=user('Invitado');
 const scan=await temp.post('join',{code:home.code,pass201:home.pass201,name:'Invitado'});
 assert.equal(scan.code,home.code);assert.notEqual(scan.key,home.key);
 await temp.post('leave',{id:scan.id,key:scan.key});
 await a.call('invite','Cam',{},403);
 await a.call('invite','Beto');
 const {token}=(await b.call()).inbox[0];
 await c.call('redeem',null,{token},409);
 const guest=await b.call('redeem',null,{token});b.set(guest);
 assert.equal(guest.code,home.code);
 await b.call('redeem',null,{token},409);
 c.set(await c.post('join',{account:true,code:home.code,pass201:home.pass201}));
 const say={channel:'whisper',phrase:1};
 await a.call('say','Beto',say,403);
 await a.call('whispers',null,{enabled:true});await a.call('say','Beto',say,403);
 await b.call('whispers',null,{enabled:true});
 await a.call('say','Cam',say,403);
 await a.call('say','Beto',{...say,phrase:'texto'},400);
 await a.call('say','Beto',say);
 assert.equal((await b.call()).messages[0].whisper,true);
 assert.equal((await c.call()).messages.length,0);
 await b.call('whispers',null,{enabled:false});
 assert.equal((await b.call('whispers',null,{enabled:true})).messages.length,0);
 await c.call('say',null,{channel:'group',phrase:0});
 assert.equal((await a.call()).messages.length,1);
 assert.equal((await b.call('block','Ana')).messages.length,1);
 assert.deepEqual((await a.call()).friends,[]);
 await a.call('request','Beto',{},403);
 await b.call('unblock','Ana');await a.call('request','Beto');await b.call('decline','Ana');
 await a.call('request','Beto');await a.call('cancel','Beto');
 assert.deepEqual((await b.call()).incoming,[]);
 const publicUser=user('Publico');await publicUser.reg();
 publicUser.set(await publicUser.post('casual',{account:true}));
 await publicUser.call('say',null,{channel:'group',phrase:0},403);
 const oldNow=Date.now;
 try{
  Date.now=()=>oldNow()+5000;
  await a.call('request','Publico');await publicUser.call('accept','Ana');
  await a.call('invite','Publico');
  const invite=(await publicUser.call()).inbox[0];
  Date.now=()=>oldNow()+126000;
  await publicUser.call('redeem',null,{token:invite.token},409);
 }finally{Date.now=oldNow}
 await a.post('start',{id:home.id,key:home.key});
 assert.equal(rooms.get(home.code).chat200.length,0);
 await temp.post('join',{code:home.code,pass201:home.pass201,name:'Late'},400);
 console.log('OK · QR válido, vencido, invitado, cuenta y carrera iniciada');
 await b.call('say',null,{channel:'group',phrase:0},403);
 assert.equal((await a.call()).messages.length,0);
 console.log('OK · Invitaciones, sesión, grupo, susurros, bloqueo y cierre al largar')
}
main().catch(e=>{console.error(e);process.exitCode=1});
