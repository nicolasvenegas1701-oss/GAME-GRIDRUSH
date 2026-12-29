'use strict';
// Uses a disposable in-memory local DB only. Does not contact a running game.
const assert=require('node:assert/strict'), crypto=require('node:crypto');
delete process.env.DATABASE_URL;delete process.env.RENDER;
process.env.NODE_ENV='test';process.argv.push('--local156','--ephemeral156');
const A=require('./accounts'),W=require('./taller');
function client(username){
 const req={headers:{'content-type':'application/json'},socket:{remoteAddress:'127.0.0.1'}};
 const res={setHeader(k,v){if(k==='Set-Cookie')req.headers.cookie=v.split(';')[0]}};
 const password=crypto.randomUUID();
 const op=(action,data={})=>A.auth(req,res,action,{username,...data});
 return {username,op,register:()=>op('register',{password}),login:()=>op('login',{password}),
  who:()=>A.identity(req,{account:true}),buy:item=>op('purchase',{item,quote:W.find(item)?.price}),equip:item=>op('equip',{item})};
}
async function main(){
 const a=client('MisionNico'),b=client('Otros');
 await assert.rejects(()=>a.op('missions'),{status:401});
 await a.register();await b.register();
 const u=await a.who(),day=86400000,real=Date.now;
 let ts=Math.floor((real()+3*day)/(7*day))*7*day-3*day+day*2+3600000;
 Date.now=()=>ts;
 const load=claim=>a.op('missions',{claim,gd:99999,xp:99999});
 try{
 const initial=await load();assert.deepEqual(initial.groups.map(g=>g.items.length),[4,6]);assert.equal(initial.pending,0);
 assert.equal((await load('all')).award.gd,0);
 const result={userId:u.accountId,startedAt:new Date(ts).toISOString(),season:new Date(ts).toISOString().slice(0,7),track:0,publicRace:true,ranked:false,grid:5,position:1,finish:500,points:0,xp:100,cupWin:false};
 await A.recordRace([{...result,raceId:crypto.randomUUID(),position:null,finish:null,xp:0}]);assert.equal((await load()).pending,0);
 const line=JSON.parse(require('fs').readFileSync(__dirname+'/accounts.js','utf8').match(/const routes198=(.*);/)[1]);
 for(let j=0;j<7;j++){
  const track=j%4,m=line[track][1];
  if(j<6)await A.recordRace([{...result,raceId:crypto.randomUUID(),track}]);
  const trace=Array.from({length:601},(_,k)=>[180*k,m[k%600*4],m[k%600*4+1]]);
  const {token}=await a.op('trial',{op:'start',track});ts+=110000;
  await a.op('trial',{op:'save',track,token,trace})
 }
 const full=await load();assert.equal(full.pending,10);assert.equal((await b.op('missions')).pending,0);
 const wallet=(await a.op('garage')).balance,first=full.groups[0].items[0].id;
 const twin=await Promise.all([load(first),load(first)]);
 assert.equal(twin[0].award.gd+twin[1].award.gd,10);
 ts+=day;const next=await load();assert.equal(next.previous.length,3);assert.equal(next.pending,9);assert.equal(next.groups[0].items[0].value,0);
 const end=await load('all');assert.equal(end.pending,0);assert.deepEqual(end.award,{gd:350,xp:720});
 assert.deepEqual((await load('all')).award,{gd:0,xp:0});
 const profile=await a.op('profile');assert.equal(profile.stats.xp,1345);assert.equal(profile.level,3);
 assert.equal(profile.stats.grid_dollars,wallet+360);assert.equal((await a.op('garage')).balance,wallet+360);
 ts=full.groups[1].end;assert.equal((await load()).pending,0);assert.equal((await load()).groups[1].items[0].value,0);
 console.log('OK · 3+5, bonos, UTC, DNF, cuenta, doble cobro simultáneo, saldo y XP')
 }finally{Date.now=real}
}
main().catch(e=>{console.error(e);process.exitCode=1})
