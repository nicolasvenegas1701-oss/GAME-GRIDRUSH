'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/server.js','utf8').split('const port=Number(')[0];
const checks=`
const now=Date.now(), b=(name,rating)=>({registered:true,name,accountId:name,rating,kit:[]});
const join=(n,x)=>enterMatchmaking(b(n,x),now,'competitive');
assert.throws(()=>enterMatchmaking({},now,'competitive'),{status:401});
const one=join('Uno',0),two=join('Dos',950);
assert.notEqual(one.r,two.r);mergeLiga(now+16000);assert.notEqual(tokens.get(one.p.id),tokens.get(two.p.id));
one.p.last=two.p.last=now+30000;
mergeLiga(now+31000);assert.equal(tokens.get(one.p.id),tokens.get(two.p.id));
const a=one.r;assert.equal(a.players.length,2);
startRace(a,now);
assert.equal(a.ai.length,0);
const api=server.listeners('request')[0];
const post=async(route,data)=>{
 const req={url:'/api/'+route,method:'POST',headers:{},async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify({version:98,...data}))}};
 let status,reply;await api(req,{writeHead(s){status=s},end(out){reply=JSON.parse(out)}});
 assert.equal(status,200,JSON.stringify(reply));return reply
};
await post('leave',{id:one.p.id,key:one.p.roomKey});
assert.equal(a.phase,'race');assert.equal(a.host,two.p.id);
assert.throws(()=>join('Uno',0));
const t=a.startAt+470000;
two.p.state={finish:470,t,progress:7*timingLengths[a.track],laps:7};
advance(a,t);assert.ok(a.returnAt);assert.equal(received.length,2);
assert.ok(received.every(r=>r.league));assert.equal(received.find(r=>r.userId==='Uno').position,null);
assert.equal(received.find(r=>r.userId==='Dos').position,1);
const casual=enterMatchmaking({name:'Guest'},now,'casual');assert.equal(casual.r.queue,'casual');
console.log('OK · Colas, espera ampliada, acceso, transferencia al salir, abandono y carrera casual')
`;
const stub={recordRace:async rows=>{global.received=rows;return {}},raceGridDollars:()=>0};
Function('require','__dirname','assert','return (async()=>{'+src+'\n'+checks+'})()')(name=>name==='./accounts'?stub:require(name),__dirname,assert).catch(e=>{console.error(e);process.exitCode=1})
