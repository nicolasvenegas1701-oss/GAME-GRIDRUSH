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
 const a=client('PilotoUno'),b=client('PilotoDos');
 assert.equal(Object.keys(W.parts).length,52);
 await assert.rejects(()=>a.buy('suit_ember'),{status:401});
 const spoof=await A.identity({}, {kit:['boost_3'],accountId:'abc',registered:true});
 assert.ok(!spoof.kit&&!spoof.accountId&&!spoof.registered);
 await a.register();await b.register();
 assert.equal((await a.op('garage')).balance,150);
 await assert.rejects(()=>a.op('purchase',{item:'rim_frost',quote:1}),{status:409});
 await assert.rejects(()=>a.op('purchase',{username:b.username,item:'rim_frost',quote:60}),{status:409});
 await assert.rejects(()=>a.buy('__proto__'),{status:400});
 await assert.rejects(()=>a.buy('boost_2'),{status:409});
 await assert.rejects(()=>a.buy('rim_sun'),{status:409});
 await assert.rejects(()=>a.equip('boost_3'),{status:403});
 const res=await Promise.all(Array.from({length:6},()=>a.buy('suit_ember')));
 assert.equal(res.filter(r=>r.duplicate).length,5);
 assert.deepEqual((await a.who()).kit,['suit_ember']);
 const two=await Promise.allSettled([a.buy('boost_1'),a.buy('rain_1')]);
 assert.equal(two.filter(s=>s.status==='fulfilled').length,1);
 const wallet=await a.op('garage');assert.equal(wallet.balance,25);
 assert.equal(wallet.spent,125);assert.equal(wallet.history.length,2);
 assert.equal((await b.op('garage')).balance,150);
 assert.equal(Number((await a.op('profile')).stats.grid_dollars),25);
 await a.op('logout');await assert.rejects(()=>a.op('garage'),{status:401});
 await a.login();assert.deepEqual(await a.op('garage'),wallet);
 assert.ok(!(await a.equip('suit_base')).equipped.includes('suit_ember'));
 assert.equal((await a.equip('suit_ember')).balance,25);
 const u=await a.who(),v=await b.who();
 const result={raceId:crypto.randomUUID(),startedAt:new Date().toISOString(),season:new Date().toISOString().slice(0,7),track:1,publicRace:true,ranked:true,grid:2,position:1,finish:332,points:25,xp:150,cupWin:false,userId:u.accountId};
 const rows=[result,{...result,userId:v.accountId,grid:1,position:null,finish:null,points:0,xp:0}];
 await A.recordRace(rows);await A.recordRace(rows);
 assert.equal((await a.op('garage')).balance,145);
 assert.equal((await b.op('garage')).balance,150);
 assert.equal((await a.op('leaderboard')).rows.length,2);
 assert.equal((await a.op('profile')).recent.length,1);
 for(let i=0;i<65;i++)await A.recordRace([{...result,raceId:crypto.randomUUID()}]);
 for(const p of Object.values(W.parts))if(p.price)await a.buy(p.id);
 const stash=await a.op('garage');
 assert.equal(stash.owned.length,42);assert.equal(stash.equipped.length,10);
 assert.equal(stash.balance,150+120*66-Object.values(W.parts).reduce((s,p)=>s+p.price,0));
 assert.equal(W.equipped(stash.equipped,false).length,6);
 assert.equal(W.equipped(stash.equipped,true).length,10);
 for(const k of W.slots)await a.equip(W.gear[k][0].id);
 assert.equal((await a.who()).kit.length,0);
 assert.equal((await a.op('garage')).balance,stash.balance);
 console.log('OK · 2 cuentas, 42 compras únicas, 10 espacios, 66 premios, DNF, duplicados, saldo, sesión y niveles.');
}
main().catch(err=>{console.error(err.message,err.stack);process.exitCode=1});
