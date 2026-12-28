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
 assert.equal(Object.keys(W.parts).length,80);
 await assert.rejects(()=>a.buy('suit_ember'),{status:401});
 const spoof=await A.identity({}, {kit:['boost_3'],accountId:'abc',registered:true});
 assert.ok(!spoof.kit&&!spoof.accountId&&!spoof.registered);
 for(const action of ['garage','equip','purchase'])await assert.rejects(()=>a.op(action,{item:'setup_wing',quote:120}),{status:401});
 await a.register();await b.register();
 {
 const c=client('TrialPro'),trial=data=>c.op('trial',{track:0,...data});
 await assert.rejects(()=>trial({op:'board'}),{status:401});await c.register();
 const now=Date.now,track=(await trial({op:'board'})).weekly;
 const [,line]=JSON.parse(require('fs').readFileSync('./accounts.js','utf8').match(/const routes198=(.*);/)[1])[track];
 const trace=Array.from({length:601},(_,j)=>[j*180,line[j%600*4],line[j%600*4+1]]);
 try{
 const {token}=await trial({op:'start',track}),data={token,track,trace,op:'save'};
 await assert.rejects(()=>trial(data));Date.now=()=>now()+110000;
 data.token=(await trial({op:'start',track})).token;
 Date.now=()=>now()+220000;
 const res=await trial(data);assert.equal(res.reward,40);assert.equal((await c.op('garage')).balance,190);await assert.rejects(()=>trial(data));
 assert.equal((await trial({track,op:'board'})).best.ms,108000);
 assert.deepEqual((await a.op('trial',{track,op:'start',rival:c.username})).ghost,trace);
 data.token=(await trial({op:'start',track})).token;Date.now=()=>now()+330000;
 assert.equal((await trial(data)).reward,0);
 data.token=(await trial({op:'start',track})).token;
 trace[10][1]+=200;await assert.rejects(()=>trial(data),/Trayectoria/);
 }finally{Date.now=now}
 }

 assert.equal((await a.op('garage')).balance,150);
 await assert.rejects(()=>a.op('purchase',{item:'rim_frost',quote:1}),{status:409});
 await assert.rejects(()=>a.op('purchase',{username:b.username,item:'rim_frost',quote:60}),{status:409});
 await assert.rejects(()=>a.buy('__proto__'),{status:400});
 await assert.rejects(()=>a.buy('boost_2'),{status:409});
 await assert.rejects(()=>a.buy('rim_sun'),{status:409});
 await assert.rejects(()=>a.equip('boost_3'),{status:403});
 await assert.rejects(()=>a.equip('setup_wing'),{status:403});
 await assert.rejects(()=>a.op('purchase',{item:'setup_wing',quote:1}),{status:409});
 const res=await Promise.all(Array.from({length:6},()=>a.buy('suit_ember')));
 assert.equal(res.filter(r=>r.duplicate).length,5);
 assert.deepEqual((await a.who()).kit,['suit_ember']);
 const two=await Promise.allSettled([a.buy('boost_1'),a.buy('rain_1')]);
 assert.equal(two.filter(s=>s.status==='fulfilled').length,1);
 const skin={...W.standard,number:88,skin:3,face:2,cut:1,pose:2,accessory:4};
 assert.equal((await a.op('garage')).pilot,null);
 for(const model of [0,1]){
  const pilot={...W.bases[model].values,pose:7};
  assert.deepEqual((await a.op('pilot',{pilot})).pilot,pilot);
  assert.deepEqual((await a.op('garage')).pilot,pilot);
 }
 for(const wrong of [null,[],{...skin,pose:8},{...skin,pose:-1},{...skin,neutral160:true},{...skin,kit:['boost_3']},{...skin,number:100},{...skin,face:3.5},{...skin,cut:-1},{...skin,hair:'3'},{...skin,eyes:12}]){
  await assert.rejects(()=>a.op('pilot',{pilot:wrong}),{status:400});
 }
 await assert.rejects(()=>a.op('pilot',{pilot:skin,username:b.username}),{status:409});
 assert.deepEqual((await a.op('pilot',{pilot:skin})).pilot,skin);
 assert.equal((await b.op('garage')).pilot,null);
 assert.deepEqual((await a.who()).pilot,skin);
 assert.equal(Object.keys(W.standard).length,47);
 assert.equal(W.headIndex161(W.pilot()),0);
 assert.equal(W.headIndex161(W.switchModel(W.pilot(),1)),1);
 for(const model of [0,1])for(const head of [0,1]){
  const prev={...W.bases[model].values,thread:8,number:32,pose:7,worn:1,helmetDesign:4,gloves:5};
  const p=W.withHead161(prev,head);
  for(const k of ['model','thread','number','pose','worn','helmetDesign','gloves'])assert.equal(p[k],prev[k]);
  assert.equal(W.headIndex161(p),head);
  assert.equal(W.headIndex161(W.switchModel(p,1-model)),head);
  assert.deepEqual((await a.op('pilot',{pilot:p})).pilot,p);
  assert.deepEqual((await a.who()).pilot,p);
  assert.equal(W.headIndex161({...p,eyes:3}),-1)
 }
 const legacy={skin:3,cut:1,hair:0,eyes:1,face:2,accessory:4,style:0,stripe:1,number:88,pose:2};
 assert.deepEqual(W.pilot(legacy),{...skin,manual:1});
 assert.deepEqual(W.bases.map(x=>x.name),['Hombre','Mujer']);
 const {model,manual,cheeks,eyeSize,spacing,lashes,mouth,...prev}=skin;
 for(let body=0;body<4;body++){
  const v=W.pilot({...prev,body});
  assert.deepEqual(v,{...W.bases[+(body===3)].values,...prev,manual:31});
  assert.ok(W.validPilot(v));
  assert.deepEqual(W.pilot(v),v)
 }
 const current={...skin,skin:15,cut:11,thread:4,gloves:10,nose:5,mouth:3,eyeSize:2};
 for(const k of ['cut','mouth','nose','jaw'])W.lockTrait(current,k);
 const other=W.switchModel(current,1);
 assert.deepEqual(other,{...current,model:1,cheeks:0,lids:2,brow:2,lashes:1});
 assert.deepEqual(W.switchModel(other,0),current);
 assert.deepEqual((await a.op('pilot',{pilot:other})).pilot,other);
 assert.deepEqual((await a.who()).pilot,other);
 for(const {values} of W.bases){
  assert.ok(W.validPilot(values));
  const edited={...values,eyes:256+0x173ca0,hair:256,skin:256+0xffffff,number:0};
  assert.equal(W.tone(edited,'eyes'),'#173ca0');
  assert.deepEqual((await a.op('pilot',{pilot:edited})).pilot,edited);
  assert.deepEqual((await a.who()).pilot,edited);
  const suit=await a.equip('suit_ember');
  assert.deepEqual(suit.pilot,{...edited,thread:0,panel:0});
  assert.deepEqual((await a.equip('shell_base')).pilot,{...suit.pilot,shellColor:0,bandColor:0,helmetDesign:0});
  assert.equal((await a.equip('glass_base')).pilot.lens,0)
 }
 for(const bad of [{skin:16777472},{style:256},{worn:2},{lens:NaN},{logo:7},{jaw:19},{cuff:3},{model:2},{model:-1},{manual:256},{body:1},{cut:12},{mouth:4},{cheeks:3},{spacing:3},{skin:16},{lashes:3}])
  await assert.rejects(()=>a.op('pilot',{pilot:{...skin,...bad}}),{status:400});
 await a.op('pilot',{pilot:skin});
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
 assert.deepEqual(stash.pilot,skin);assert.equal(stash.owned.length,54);assert.equal(stash.equipped.length,13);
 assert.equal(stash.balance,150+120*66-Object.values(W.parts).reduce((s,p)=>s+p.price,0));
 assert.equal(W.equipped(stash.equipped,false).length,6);
 assert.equal(W.equipped(stash.equipped,true).length,13);
 for(const slot of W.garage)for(const part of W.gear[slot]){
  const eq=await a.equip(part.id);
  assert.equal(eq.balance,stash.balance);
  assert.equal(W.look((await a.who()).kit)[slot].id,part.id);
  assert.equal(W.look(W.equipped(eq.equipped,false))[slot].index,0);
  assert.equal(W.look((await b.who()).kit)[slot].index,0);
  assert.equal(part.turn+part.pull+part.stop,0);
 }
 for(const x of W.gear.setup)for(const y of W.gear.gearbox)for(const z of W.gear.discs){
  const ids=[x.id,y.id,z.id],b=W.balance(W.look(ids));
  assert.equal(b.turn+b.pull+b.stop,0);
  assert.ok(Object.values(b).every(n=>Math.abs(n)<=9));
  assert.deepEqual(W.equipped(ids,false),[]);
 }
 for(const k of W.slots)await a.equip(W.gear[k][0].id);
 assert.equal((await a.who()).kit.length,0);
 assert.equal((await a.op('garage')).balance,stash.balance);
 {
 const duo=[a,b],ids=[u.accountId,v.accountId],play=async (winner,key=result.season)=>{
 const raceId=crypto.randomUUID();
 const list=ids.map((id,i)=>({...result,league:true,finish:winner<0?null:332,raceId,userId:id,season:key,position:i===winner?1:winner<0?null:2}));
 const r=await A.recordRace(list);await A.recordRace(list);return r
 };
 await assert.rejects(()=>a.equip('liga1_shell'),{status:403});
 await assert.rejects(()=>a.buy('liga0_badge'),{status:403});
 await assert.rejects(()=>a.op('flag',{country:'xx'}));await a.op('flag',{country:'CL'});
 let i=0,r;
 do{r=(await play(0))[ids[0]];i++}while(r.score<500&&i<60);
 assert.equal(r.shield,2);assert.equal(r.up,true);
 const loser=(await play(1))[ids[0]];assert.ok(loser.score>=500);assert.equal(loser.shield,1);
 assert.equal((await a.op('leaderboard',{country:'CL'})).league.rows.length,1);
 const l=(await a.op('profile')).league;assert.equal(l.races,i+1);assert.equal(l.country,'CL');
 assert.ok((await a.equip('liga1_shell')).equipped.includes('liga1_shell'));
 assert.ok(!(await a.equip('shell_base')).equipped.includes('liga1_shell'));
 const dnf=await play(-1);assert.equal(dnf[ids[0]].delta,-45);
 const nxt=await play(-1,'2099-01');assert.equal(nxt[ids[0]].score,Math.floor(dnf[ids[0]].score*.65)-45);
 console.log('OK · Liga, país, premios, ascenso, escudo, DNF, duplicados, reinicio mensual')
 }
 console.log('OK · Dos modelos, migración v157/v158, 5 ediciones, 2 cuentas, 54 compras únicas, 13 espacios, 66 premios, DNF, duplicados, saldo, sesión y niveles.');
}
main().catch(err=>{console.error(err.message,err.stack);process.exitCode=1});
