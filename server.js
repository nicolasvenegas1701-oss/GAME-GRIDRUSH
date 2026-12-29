'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const accounts=require('./accounts'),Workshop=require('./taller');
const page=fs.readFileSync(path.join(__dirname,'GridRush_v39_Multiplayer.html'));
// Index the same closed Monaco rings used to draw and collide with the fence.
const monacoGeometry=JSON.parse(/const monacoFenceRings=(\[[^\n]+?\]);/.exec(page.toString('utf8'))[1]);
const monacoRows=new Map();
for(const ring of monacoGeometry)for(let i=1;i<ring.length;i++){
 const [x,y]=ring[i-1],[X,Y]=ring[i];
 if(y===Y)continue;
 for(let row=Math.floor(Math.min(y,Y)/64);row<=Math.floor(Math.max(y,Y)/64);row++){
  if(!monacoRows.has(row))monacoRows.set(row,[]);
  monacoRows.get(row).push({x,y,X,Y});
 }
}
function insideMonaco(px,py){
 let inside=false;
 for(const {x,y,X,Y} of monacoRows.get(Math.floor(py/64))||[]){
  if((y>py)!==(Y>py)&&px<x+(py-y)*(X-x)/(Y-y))inside=!inside;
 }
 return inside;
}
const rooms=new Map(),tokens=new Map(); const MAX=20, TTL=30000, FINISH_GRACE=90000, RESULTS=6500, AFK_MS=15000, AFK_HEARTBEAT=5000, PUBLIC_WAIT=30000;
const matchmaking={competitive:new Set(),casual:new Set()};
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
function code(){let s;do{s=String.fromCharCode(65+crypto.randomInt(26))+String(crypto.randomInt(1000000)).padStart(6,'0')}while(rooms.has(s));return s}

const CUP_DEFS={easy:{name:'Copa Fácil',tracks:[0,6,7]},medium:{name:'Copa Media',tracks:[2,4,8]},hard:{name:'Copa Difícil',tracks:[1,3,5,9]},heritage:{name:'Copa 1985',tracks:[10,11,12]}};
const POINTS=[25,18,15,12,10,8,6,4,2,1], CUP_LIMIT=20*60*1000;
const AI_NAMES=["Rafael Monteiro", "Luca Ferretti", "Viktor Adler", "Oliver Hawthorne", "Santiago Valdés", "Elias Van Doren", "Étienne Moreau", "Alejandro Ferrer", "Erik Lindström", "Kaito Takamori", "Nicolás Arancibia", "Alexander Brooks", "Jack Sullivan", "Mikael Koskinen", "Amara Ndlovu", "Marek Zielinski", "Isabel Duarte", "Jiho Park", "Noah Keller", "Mateo Quiroga"];
const cupLocked=r=>!!r.cup&&!r.cup.complete;
function cupOrder(c){return [...c.entries].sort((a,b)=>b.points-a.points||a.counts.reduce((d,n,i)=>d||b.counts[i]-n,0)||(a.lastRank??99)-(b.lastRank??99)||a.team-b.team);}
// The last race result, not the accumulated points, sets the next grid.
function raceGrid(r){
 const used=new Set(r.players.map(q=>q.team));
 const aiTeams=r.fillAI?(cupLocked(r)?r.cup.entries.filter(e=>e.ai).map(e=>e.team):Array.from({length:MAX},(_,team)=>team).filter(t=>!used.has(t))):[];
 const grid=[...r.players.map(p=>({key:p.id,team:p.team,name:p.name,ai:false})),...aiTeams.map(team=>({key:'ai:'+team,team,name:AI_NAMES[team],ai:true}))];
 if(cupLocked(r)&&r.cup.completed>0){
  const previous=new Map(r.cup.last.map((e,i)=>[e.key,{rank:e.rank??Infinity,order:i}]));
  grid.sort((a,b)=>{const x=previous.get(a.key),y=previous.get(b.key);return (x?.rank??Infinity)-(y?.rank??Infinity)||(x?.order??MAX)-(y?.order??MAX)||a.team-b.team;});
 }else if(!r.public||cupLocked(r)){
  // v98: unbiased Fisher-Yates, drawn once by the server at race start.
  // Every entrant (human or AI) has the same chance of each grid position.
  for(let i=grid.length-1;i>0;i--){const j=crypto.randomInt(i+1);[grid[i],grid[j]]=[grid[j],grid[i]];}
 }
 return grid.map((e,slot)=>({...e,slot}));
}
function cupView(r){if(!r.cup)return null;const c=r.cup;return {name:CUP_DEFS[c.level].name,level:c.level,tracks:CUP_DEFS[c.level].tracks,index:c.index,completed:c.completed,complete:c.complete,standings:cupOrder(c),last:c.last,nextGrid:r.phase==='lobby'&&cupLocked(r)&&c.completed>0?raceGrid(r):[],winner:c.complete&&c.entries.some(e=>e.finished>0)?cupOrder(c)[0]:null};}
function beginCup(r){r.cup={level:r.cupLevel,index:0,completed:0,complete:false,last:[],entries:[...r.players.map(p=>({key:p.id,name:p.name,team:p.team,ai:false})),...(r.fillAI?Array.from({length:MAX},(_,t)=>t).filter(t=>!r.players.some(p=>p.team===t)).map(team=>({key:'ai:'+team,name:AI_NAMES[team],team,ai:true})):[])].map(e=>({...e,points:0,counts:Array(MAX).fill(0),finished:0,lastRank:null}))};}
function finishOrder(r){return [...r.players.map(p=>({key:p.id,slot:p.slot,state:p.state})),...r.ai.map(b=>({key:'ai:'+b.team,slot:b.slot,state:r.botStates[b.slot]}))].filter(x=>x.state?.finish!=null).sort((a,b)=>a.state.finish-b.state.finish||a.slot-b.slot);}
function scoreCup(r){const c=r.cup;if(!c||c.complete||c.completed>c.index)return;const finishers=finishOrder(r);const results=[];for(const e of c.entries){let i=finishers.findIndex(f=>f.key===e.key);let rank=i<0?null:i+1,points=rank?(POINTS[i]||0):0;e.points+=points;e.lastRank=rank;if(rank){e.counts[i]++;e.finished++;}results.push({key:e.key,name:e.name,team:e.team,ai:e.ai,rank,points});}c.last=results.sort((a,b)=>(a.rank??99)-(b.rank??99)||a.team-b.team);c.completed++;if(c.completed===CUP_DEFS[c.level].tracks.length)c.complete=true;}

const validTeam=t=>Number.isInteger(t)&&t>=0&&t<MAX;
const validTrack=t=>Number.isInteger(t)&&t>=0&&t<13;
function add(r,b){if(r.players.length>=MAX)throw fail('Sala llena');if(b.accountId&&r.players.some(q=>q.accountId===b.accountId))throw fail('Tu cuenta ya está en esta sala.');const p={entered200:Date.now(),rating:b.registered?b.rating:0,pilot:b.registered?b.pilot:null,kit:b.registered?Workshop.equipped(b.kit,!r.public&&!r.queue):[],registered:!!b.registered,accountId:b.accountId||null,name:String(b.name||'Player').trim().slice(0,14)||'Player',team:null,id:crypto.randomUUID(),roomKey:crypto.randomBytes(32).toString('hex'),last:Date.now(),state:null,connected:true};r.players.push(p);tokens.set(p.id,r);return p}
function remove(r,p){if(r.phase==='race'){p.connected=false;return;}r.players=r.players.filter(q=>q!==p);tokens.delete(p.id);if(!r.players.length)dropRoom(r);else if(r.host===p.id)r.host=r.players[0].id;}
function dropRoom(r){
 rooms.delete(r.code);
 if(r.queue)matchmaking[r.queue].delete(r);
 for(const p of r.players)tokens.delete(p.id);
}
function pruneQueue(r,now){
 for(const p of [...r.players])if(now-p.last>TTL)remove(r,p);
 if(r.players.length<2)r.publicAt=null;
}
// v97: common authoritative race timeline. No speculative advancement across
// finish/sector boundaries and no ordering by delayed visual coordinates.
const timingHistory=new WeakMap();
// Lengths of the identical smoothed centerlines in this release (world units).
const timingLengths=[12993.40873007842,8674.0774624845,13175.26429571701,15639.86638034982,9623.658758088679,13013.657703355955,9647.599873813719,12149.017011371492,9774.584140674231,12344.375539520524,12644.3364237761,12027.43761762355,14091.998609161334];
function gridProgress(r,slot){return -24-Math.floor(slot/2)*(r.track===1?42:36)-(slot%2)*9;}
// Shared by the server and offline race. Avoid a non-transitive epsilon comparator:
// first sort exactly, then keep the previous order inside disjoint photo groups.
function gr148Sorted(rows,previous=[]){
 const prior=new Map(previous.map((slot,i)=>[slot,i]));
 rows.sort((a,b)=>a.finish!=null&&b.finish!=null?a.finish-b.finish||a.slot-b.slot:a.finish!=null?-1:b.finish!=null?1:a.out!==b.out?(a.out?1:-1):b.progress-a.progress||a.slot-b.slot);
 for(let i=0;i<rows.length;){
  if(rows[i].finish!=null||rows[i].out){i++;continue}
  let j=i+1;
  while(j<rows.length&&!rows[j].out&&rows[i].progress-rows[j].progress<=.68)j++;
  if(j>i+1&&prior.size){
   const band=rows.slice(i,j).sort((a,b)=>(prior.get(a.slot)??100+a.slot)-(prior.get(b.slot)??100+b.slot));
   rows.splice(i,j-i,...band);
  }
  i=j;
 }
 return rows;
}
// A single playback time for progress AND completed laps, independent of
// request arrival order. Never extrapolate a car across a timing line.
function timingAt(state,at,fallback,startAt,len){
 const grid={progress:fallback,laps:0,sampleAt:startAt};
 if(!state)return grid;
 const h=timingHistory.get(state)||[state];
 let a=grid;
 if(at<h[0].sampleAt&&(h[0].sampleAt-startAt>800||h[0].sampleAt<=startAt))return h[0];
 for(const b of h){
  if(at===b.sampleAt)return b;
  if(at<b.sampleAt){
   const f=Math.max(0,Math.min(1,(at-a.sampleAt)/Math.max(1,b.sampleAt-a.sampleAt)));
   const progress=a.progress+(b.progress-a.progress)*f;
   const laps=b.laps>a.laps?Math.max(a.laps,Math.min(b.laps,Math.floor(progress/len))):a.laps;
   return {progress,laps};
  }
  a=b;
 }
 return state;
}
function liveRaceOrder(r,now){
 if(r.phase!=='race')return [];
 const entries=[...r.players.map(p=>({slot:p.slot,state:p.state,out:!!p.retired||p.connected===false})),...r.ai.map(b=>({slot:b.slot,state:r.botStates[b.slot],out:false}))];
 let at=now-145;
 for(const e of entries){
  if(!e.out&&e.state&&e.state.finish==null&&e.state.sampleAt>=now-270)at=Math.min(at,e.state.sampleAt);
 }
 at=Math.max(r.rankTime??r.startAt,at);
 r.rankTime=at;
 const rows=entries.map(({slot,state,out})=>{
  const instant=state&&(state.finish!=null||out)?state:timingAt(state,at,gridProgress(r,slot),r.startAt,timingLengths[r.track]);
  return {slot,finish:state?.finish??null,out,laps:instant.laps,progress:instant.progress};
 });
 gr148Sorted(rows,r.rankSlots||[]);
 r.rankSlots=rows.map(e=>e.slot);
 return rows.map(({slot,progress,laps})=>({slot,progress,laps}));
}
function playerSpeedFactor(room,pilot){
 return !pilot.registered&&(room.queue==='casual'||!room.public) ? .9 : 1;
}
function snapshot(r,p){return {version:98,pass201:!r.public&&!r.queue&&r.phase==='lobby'?r.pass201:undefined,reward156:p.reward156||0,league:p.league||null,speedFactor:playerSpeedFactor(r,p),queue:r.queue||null,raceOrder:liveRaceOrder(r,Date.now()),weatherMode:r.weatherMode,public:!!r.public,publicAt:r.publicAt||null,afkMs:AFK_MS,finishOrder:finishOrder(r).map(x=>({slot:x.slot,finish:x.state.finish})),cupLevel:r.cupLevel||"single",cup:cupView(r),fillAI:r.fillAI,code:r.code,id:p.id,key:p.roomKey,host:r.host,track:r.track,phase:r.phase,round:r.round,startAt:r.startAt,wet:r.wet,light168:r.light168,now:Date.now(),returnAt:r.returnAt||null,firstFinishAt:r.firstFinishAt||null,players:r.players.map(q=>({id:q.id,name:q.name,registered:q.registered,kit:q.kit,pilot:r.phase==='lobby'?q.pilot:undefined,team:q.team,slot:q.slot,connected:q.connected!==false,retired:q.retired||null,idleSince:q.lastInputAt||null,state:q.state})),ai:r.ai,botStates:r.botStates,reason:r.reason||''}}
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
function state(v,now,previous,track,speedFactor=1){if(!v||!finite(v.x,-100,30000)||!finite(v.y,-100,30000)||!finite(v.a,-1e7,1e7)||!finite(v.speed,-100,350)||!finite(v.progress,-200000,200000)||!finite(v.lane,-30000,30000))return null;
 if(speedFactor<1&&v.speed>312*1.10*speedFactor+.001)return null;
 if(track===1&&!insideMonaco(v.x,v.y))return null;
 if(!Number.isInteger(v.laps)||v.laps<0||v.laps>7||previous&&v.laps<previous.laps)return null;
 const len=timingLengths[track];
 if(!len||v.progress<(v.laps-1)*len-1||v.progress>Math.min(7,v.laps+1)*len+1)return null;
 if(v.laps===7&&(v.progress<7*len-1||!finite(v.finish,0,86400)))return null;
 let sampleAt=finite(v.sampleAt,now-1000,now+100)?Math.min(now,v.sampleAt):now;
 if(previous&&sampleAt<previous.sampleAt-50)return null;
 if(previous)sampleAt=Math.max(previous.sampleAt+1,sampleAt);
 const next={x:v.x,y:v.y,a:v.a,speed:v.speed,progress:v.progress,laps:v.laps,lane:v.lane,finish:v.laps===7&&finite(v.finish,0,86400)?v.finish:null,t:now,sampleAt};
 const hist=previous?(timingHistory.get(previous)||[previous]):[];
 timingHistory.set(next,[...hist.filter(x=>x.sampleAt>=sampleAt-2500).slice(-39),next]);
 return next;
}
// Forced weather is intentional; automatic weather never repeats a wet race in the same room.
function chooseWeather(r){const mode=r.public?'random':r.weatherMode;const rain=mode==='wet'||(mode!=='dry'&&!r.lastWet&&crypto.randomInt(10)===0);r.lastWet=rain;return rain;}

// V103: server-side result projection. The game still uses its original timing and results.
// Plausibility is only a basic guard for persistent stats; the client is not fully authoritative-proof.
function progressionRows(r){
 if(!r.statsRaceId||!r.startAt)return [];
 const entries=finishOrder(r),rankByKey=new Map(entries.map((e,i)=>[e.key,i+1]));
 const plausible=p=>{const v=p.state,finish=v?.finish;if(finish==null)return false;
  const observed=(v.t-r.startAt)/1000,min=7*timingLengths[r.track]/350;
  return Number.isFinite(observed)&&finish>=min&&observed>=min-1&&finish<=observed+5&&finish>=observed-25;
 };
 const signed=r.players.filter(p=>p.registered&&p.accountId);
 if(r.queue==='competitive'){
  const valid=entries.filter(e=>signed.some(p=>p.id===e.key&&plausible(p)));
  rankByKey.clear();valid.forEach((e,i)=>rankByKey.set(e.key,i+1))
 }
 const ranked=r.queue==='competitive'&&r.cupLevel==='single'&&signed.filter(plausible).length>=2&&signed.every(p=>p.state?.finish==null||plausible(p));
 const winner=r.cup?.complete&&r.cup.entries.some(e=>e.finished>0)?cupOrder(r.cup)[0]?.key:null;
 return signed.map(p=>{const position=plausible(p)?rankByKey.get(p.id)??null:null,grid=p.slot+1,finished=position!==null;
  return {raceId:r.statsRaceId,league:r.queue==='competitive'&&signed.length>=2&&signed.length===r.players.length,userId:p.accountId,startedAt:new Date(r.startAt).toISOString(),season:new Date(r.startAt).toISOString().slice(0,7),track:r.track,publicRace:!!r.public,ranked:!!ranked,grid,position,finish:finished?p.state.finish:null,points:ranked&&finished?(POINTS[position-1]||0):0,xp:finished?100+(position===1?50:position<=3?25:0)+(grid===1?10:0):0,cupWin:finished&&winner===p.id};
 });
}
function saveProgression(r){
 if(r.statsQueued)return;r.statsQueued=true;
 const rows=progressionRows(r);if(!rows.length)return;
 // Capture immutable results before the room resets; no DB wait in the race loop.
 function attempt(n){accounts.recordRace(rows).then(changes=>{
  // Send the result only to its owner, after the transaction has committed.
  if(r.statsRaceId!==rows[0].raceId)return;
  for(const p of r.players){
   const row=rows.find(x=>x.userId===p.accountId);
   if(row)p.reward156=accounts.raceGridDollars(row.position);if(changes?.[p.accountId]){p.league=changes[p.accountId];p.rating=p.league.score}
  }
 }).catch(e=>{if(n<3){const t=setTimeout(()=>attempt(n+1),1000*2**(n-1));t.unref();}else console.warn('[GRIDRUSH PROGRESSION] Race result not persisted after retries');});}
 attempt(1);
}

function startRace(r,now){r.chat200=[];
 // Preserve explicitly chosen teams; allocate remaining teams without replacement.
 const used=new Set(r.players.filter(q=>validTeam(q.team)).map(q=>q.team));
 const free=Array.from({length:MAX},(_,t)=>t).filter(t=>!used.has(t));
 for(const q of r.players)if(!validTeam(q.team)){if(!free.length)throw fail('No quedan escuderías disponibles.');q.team=free.splice(crypto.randomInt(free.length),1)[0];}
 if(r.cupLevel!=='single'){if(!cupLocked(r))beginCup(r);r.track=CUP_DEFS[r.cup.level].tracks[r.cup.index];}
 const grid=raceGrid(r),slots=new Map(grid.map(e=>[e.key,e.slot]));r.startAt=now+4500;r.statsRaceId=crypto.randomUUID();r.statsQueued=false;
 r.players.forEach(q=>{q.reward156=0;q.league=null;q.slot=slots.get(q.id);q.state=null;q.retired=null;q.lastInputAt=r.startAt;});
 if(r.queue)matchmaking[r.queue].delete(r);
 r.ai=grid.filter(e=>e.ai).map(({team,slot})=>({team,slot}));r.botStates={};r.round++;r.rankTime=null;r.rankSlots=[];r.wet=chooseWeather(r);r.light168=crypto.randomInt(3);r.phase='race';r.publicAt=null;r.publicArmed=false;r.returnAt=null;r.firstFinishAt=null;
}
function publicLobby(r,now){
 if(r.queue&&r.phase==='lobby')pruneQueue(r,now);
 if(!r.public||!r.publicArmed||r.phase!=='lobby'||cupLocked(r)||r.players.length<2){r.publicAt=null;return;}
 if(!r.publicAt)r.publicAt=now+PUBLIC_WAIT;
 if(now>=r.publicAt)startRace(r,now);
}
function matchDistance(room,score){
 return Math.max(0,...room.players.map(p=>Math.abs(p.rating-score)))
}
function rangeLiga(r,now){return 450+Math.floor((now-r.openLiga)/15000)*450}
function mergeLiga(now){
 const list=[...matchmaking.competitive].filter(r=>r.phase==='lobby'&&r.players.length===1).sort((a,b)=>a.openLiga-b.openLiga);
 for(const r of list){
  if(!matchmaking.competitive.has(r)||r.players.length!==1)continue;
  const score=r.players[0].rating;
  const other=list.filter(q=>r!==q&&matchmaking.competitive.has(q)&&q.players.length===1&&matchDistance(q,score)<=rangeLiga(r,now)).sort((a,b)=>matchDistance(a,score)-matchDistance(b,score))[0];
  if(!other)continue;
  const p=other.players.pop();dropRoom(other);
  if(p.team===r.players[0].team)p.team=null;
  tokens.set(p.id,r);r.players.push(p);r.last=now;publicLobby(r,now)
 }
}
function enterMatchmaking(b,now,mode){
 if(mode==='competitive'&&!b.accountId)throw fail('Inicia sesión para jugar en competitivo.',401);
 const queue=matchmaking[mode];
 for(const room of queue)advance(room,now);
 if(b.accountId&&[...rooms.values()].some(r=>r.queue&&r.phase!=='closed'&&r.players.some(p=>(p.connected&&now-p.last<=TTL||r.phase==='race'&&!r.returnAt)&&p.accountId===b.accountId))){
  throw fail('Tu cuenta ya está en una partida de matchmaking. Sal de esa sala antes de volver a buscar.',409);
 }
 const score=b.rating;
 let r=[...queue].filter(q=>q.players.length<MAX&&(mode!=='competitive'||matchDistance(q,score)<=rangeLiga(q,now)))
 .sort((a,b)=>(mode==='competitive'?matchDistance(a,score)-matchDistance(b,score):0)||b.players.length-a.players.length)[0];
 if(!r){
  r=makeRoom(b,now,true);
  r.queue=mode;r.openLiga=now;
  rooms.set(r.code,r);
  queue.add(r);
 }
 const p=add(r,b);
 if(!r.host)r.host=p.id;
 publicLobby(r,now);
 return {r,p};
}
function makeRoom(b,now,isPublic){if(rooms.size>=500)throw fail('Servidor lleno',503);const r={pass201:isPublic?null:crypto.randomBytes(8).toString("hex"),code:code(),public:isPublic,publicAt:null,publicArmed:isPublic,track:isPublic?crypto.randomInt(13):validTrack(b.track)?b.track:0,phase:'lobby',round:0,cupLevel:'single',cup:null,fillAI:!isPublic,weatherMode:'random',lastWet:false,players:[],ai:[],botStates:{},last:now};return r;}
function advance(r,now){if(r.phase==='lobby'){publicLobby(r,now);return;}if(r.phase!=='race')return;
 if(!r.returnAt&&now>=r.startAt)for(const p of r.players)if(p.connected&&p.state?.finish==null&&!p.retired&&now-p.last<=AFK_HEARTBEAT&&now-p.lastInputAt>=AFK_MS){p.retired='afk';}
const connected=r.players.filter(p=>p.connected);if(!connected.length){if(r.queue==='competitive')saveProgression(r);r.phase='closed';r.reason='Sala sin jugadores.';return}if(connected.some(p=>p.state?.finish!=null)&&!r.firstFinishAt)r.firstFinishAt=now;if(!r.returnAt&&((connected.every(p=>p.state?.finish!=null||p.retired)&&(!cupLocked(r)||connected.every(p=>p.retired)||r.ai.every(b=>r.botStates[b.slot]?.finish!=null)))||(r.firstFinishAt&&now-r.firstFinishAt>=FINISH_GRACE)||((cupLocked(r)||r.queue==='competitive')&&now-r.startAt>=CUP_LIMIT))){if(cupLocked(r))scoreCup(r);saveProgression(r);r.returnAt=now+RESULTS;}if(r.returnAt&&now>=r.returnAt){for(const p of r.players.filter(p=>!p.connected))tokens.delete(p.id);r.players=connected;for(const p of r.players){p.state=null;p.retired=null;p.lastInputAt=null;delete p.slot}r.phase='lobby';if(cupLocked(r)){r.cup.index=r.cup.completed;r.track=CUP_DEFS[r.cup.level].tracks[r.cup.index];}r.ai=[];r.botStates={};r.startAt=null;r.wet=false;r.returnAt=null;r.firstFinishAt=null;publicLobby(r,now);}}
function expire(){let now=Date.now();prune200(now);for(const r of rooms.values()){for(const p of [...r.players])if(now-p.last>TTL&&p.connected!==false){if(r.phase==='race'){p.connected=false;if(p.id===r.host){if(r.queue==='competitive')r.host=r.players.find(x=>x.connected)?.id;else{r.phase='closed';r.reason='El anfitrión se desconectó.'}}}else remove(r,p)}advance(r,now);if(now-r.last>120000||!r.players.length)dropRoom(r)}mergeLiga(now)}
setInterval(expire,1000).unref();
async function body(req){let a=[],size=0;for await(const x of req){size+=x.length;if(size>32000)throw fail('Solicitud demasiado grande',413);a.push(x)}try{return JSON.parse(Buffer.concat(a).toString()||'{}')}catch{throw fail('JSON inválido')}}
// Only these public game assets are served. Configuration and server code stay private.
const {gzipSync}=require('node:zlib');
function gameFile(data,type){
 const gzip=gzipSync(data,{level:5});
 const tag=crypto.createHash('sha256').update(data).digest('hex').slice(0,32);
 return {data,gzip,type,tag};
}
const gameFiles=new Map();
function registerGame(){
 const html=gameFile(page,'text/html; charset=utf-8');
 gameFiles.set('/',html);
 gameFiles.set('/GridRush_v39_Multiplayer.html',html);
 for(const filename of ['monoplazas.js','vistas.js','escenarios.js','taller.js']){
  const data=fs.readFileSync(path.join(__dirname,filename));
  gameFiles.set('/'+filename,gameFile(data,'text/javascript; charset=utf-8'));
 }
}
registerGame();
function sendGameFile(req,res,file){
 const enc=(req.headers['accept-encoding']||'').split(',').map(s=>s.trim().toLowerCase());
 const compressed=enc.some(s=>/^gzip(?:\s*;\s*q\s*=\s*(?:1(?:\.0*)?|0?\.\d*[1-9]\d*))?$/.test(s));
 const body=compressed?file.gzip:file.data;
 const tag='"'+file.tag+(compressed?'-gz':'')+'"';
 const headers={'Content-Type':file.type,'Cache-Control':'no-cache','Vary':'Accept-Encoding','ETag':tag,'X-Content-Type-Options':'nosniff'};
 if(compressed)headers['Content-Encoding']='gzip';
 if(req.headers['if-none-match']===tag){res.writeHead(304,headers);return res.end()}
 headers['Content-Length']=body.length;
 res.writeHead(200,headers);
 return res.end(req.method==='HEAD'?undefined:body);
}
const invites200=new Map(),cool200=new Map();
const phrases200=['¡Hola, equipo!','¡Buena suerte!','Estoy listo','Un momento, por favor','¿Empezamos?','Falta un piloto','Cambiemos de circuito','¿Otra carrera?','¡Buena carrera!','¡Gran adelantamiento!','Gracias','¡Hasta la próxima!'];
function valid200(v,now){
 return v.until>now&&rooms.get(v.r.code)===v.r&&v.r.phase==='lobby'&&v.round===v.r.round&&!cupLocked(v.r)&&v.r.players.some(p=>p.id===v.sender&&p.connected&&now-p.last<=TTL)
}
function prune200(now){
 for(const r of rooms.values())if(r.chat200?.length)r.chat200=r.chat200.filter(m=>now-m.at<120000);
 for(const [key,v] of invites200)if(!valid200(v,now))invites200.delete(key);
 for(const [key,time] of cool200)if(now-time>60000)cool200.delete(key)
}
async function socialRoom200(req,b){
 const {me,links,mutes,enabled}=await accounts.social200(req,b);
 const now=Date.now(),id=me.id;
 const friends=links.filter(l=>l.accepted),blocked=new Set(mutes.map(u=>u.id));
 const friend=uid=>friends.find(f=>f.id===uid&&!blocked.has(uid));
 const allowed=uid=>!!(enabled&&friend(uid)?.consent);
 const r=tokens.get(b.player),p=r?.players.find(x=>x.id===b.player&&x.accountId===id&&x.connected&&x.roomKey===b.key&&now-x.last<=TTL);
 const inside=!!(p&&!r.public&&!r.queue&&r.phase==='lobby');
 const people=inside?r.players.filter(x=>x.accountId&&x.connected&&!blocked.has(x.accountId)&&x!==p):[];
 const target=friends.find(f=>f.username===b.target);
 if(b.op==='invite'||b.op==='say'){
  if(!inside)throw fail('Solo disponible en la sala privada antes de la salida.',403);
  const key=b.op+id;
  if(now-(cool200.get(key)||0)<(b.op==='say'?1500:2000))throw fail('Espera un momento antes de repetir.',429);
  if(b.op==='invite'){
   if(!target||!friend(target.id)||cupLocked(r)||r.players.length>=MAX||people.some(x=>x.accountId===target.id))throw fail('No se puede invitar a ese piloto.',403);
   for(const [k,v] of invites200)if(v.from===id&&v.to===target.id)invites200.delete(k);
   invites200.set(crypto.randomUUID(),{r,round:r.round,sender:p.id,from:id,to:target.id,until:now+120000})
  }else{
   if(!Number.isInteger(b.phrase)||phrases200[b.phrase]===undefined||!['group','whisper'].includes(b.channel))throw fail('Elige una frase y un canal.');
   const to=b.channel==='whisper'?people.find(x=>target&&x.accountId===target.id):null;
   if(b.channel==='whisper'&&(!to||!allowed(to.accountId)))throw fail('Los dos amigos deben habilitar los susurros en esta sala.',403);
   const message={from:id,sender:p.id,to:to?.accountId,recipient:to?.id,phrase:b.phrase,at:now};
   (r.chat200??=[]).push(message);if(r.chat200.length>50)r.chat200.shift()
  }
  cool200.set(key,now)
 }
 const inbox=[];
 for(const [k,v] of invites200){
  if(v.to!==id&&v.from!==id)continue;
  const peer=friend(v.to===id?v.from:v.to);
  if(!peer||!valid200(v,now)){invites200.delete(k);continue}
  if(v.to!==id)continue;
  if(b.token===k&&b.op==='dismiss'){invites200.delete(k);continue}
  if(b.token===k&&b.op==='redeem'){
   if(v.r.players.length>=MAX)throw fail('Sala llena.');
   const identity=await accounts.identity(req,{account:true});
   if(identity.accountId!==id||invites200.get(k)!==v||!valid200(v,Date.now()))throw fail('Invitación vencida.',409);
   if([...rooms.values()].some(room=>room.phase!=='closed'&&room.players.some(x=>x.accountId===id&&x.connected)))throw fail('Sal primero de la sala actual.');
   const member=add(v.r,identity);invites200.delete(k);v.r.last=Date.now();return snapshot(v.r,member)
  }
  inbox.push({name:peer.username,token:k,track:v.r.track,seconds:Math.ceil((v.until-now)/1000)})
 }
 if(b.op==='redeem')throw fail('Invitación vencida o sala cerrada.',409);
 if(['block','remove'].includes(b.op)||b.op==='whispers'&&!enabled){
  for(const room of rooms.values())if(room.chat200?.length){
   room.chat200=room.chat200.filter(m=>!m.to||m.from!==id&&m.to!==id||b.op!=='whispers'&&!room.players.some(x=>x.name===b.target&&(x.id===m.sender||x.id===m.recipient)))
  }
 }
 const messages=[];
 if(inside){
  r.chat200=(r.chat200||[]).filter(m=>now-m.at<120000);
  for(const m of r.chat200){
   if(m.at<(p.entered200||0)||blocked.has(m.from))continue;
   const from=r.players.find(x=>x.id===m.sender&&x.connected);
   if(!from)continue;
   if(m.to){
    if(m.sender!==p.id&&m.recipient!==p.id)continue;
    const other=people.find(x=>x.id===(m.sender===p.id?m.recipient:m.sender));
    if(!other||!allowed(other.accountId))continue;
    messages.push({who:(m.sender===p.id?'Para ':'De ')+other.name,whisper:true,text:phrases200[m.phrase]})
   }else messages.push({who:from.name,text:phrases200[m.phrase]})
  }
 }
 return {inside,enabled,inbox,messages,phrases:inside?phrases200:[],
  people:people.map(x=>({name:x.name,canWhisper:allowed(x.accountId)})),
  friends:friends.map(x=>x.username),incoming:links.filter(x=>!x.accepted&&x.sender!==id).map(x=>x.username),
  outgoing:links.filter(x=>!x.accepted&&x.sender===id).map(x=>x.username),
  blocked:mutes.filter(x=>x.owner_id===id).map(x=>x.username)}
}

const server=http.createServer(async(req,res)=>{try{let u=new URL(req.url,'http://localhost');const file=gameFiles.get(u.pathname);
 if(file&&(req.method==='GET'||req.method==='HEAD'))return sendGameFile(req,res,file);
 if(req.method!=='POST'||!u.pathname.startsWith('/api/'))throw fail('No encontrado',404);let b=await body(req);if(!b||typeof b!=='object'||Array.isArray(b))throw fail('JSON inválido');if(u.pathname==='/api/account/social')return json(res,await socialRoom200(req,b));if(u.pathname.startsWith('/api/account/'))return json(res,await accounts.auth(req,res,u.pathname.slice('/api/account/'.length),b));if(b.version!==98)throw fail('Versión antigua del juego. Recarga la página para actualizar el juego.',409);if(u.pathname==='/api/create'||u.pathname==='/api/join'||u.pathname==='/api/public'||u.pathname==='/api/competitive'||u.pathname==='/api/casual'){delete b.registered;delete b.accountId;b=await accounts.identity(req,b);}let r,p,now=Date.now();switch(u.pathname){case '/api/create':{r=makeRoom(b,now,false);p=add(r,b);r.host=p.id;rooms.set(r.code,r);break;}case '/api/competitive':({r,p}=enterMatchmaking(b,now,'competitive'));break;case '/api/casual':({r,p}=enterMatchmaking(b,now,'casual'));break;case '/api/public':{for(const candidate of rooms.values())if(candidate.public&&!candidate.queue)advance(candidate,now);r=[...rooms.values()].filter(q=>q.public&&!q.queue&&q.phase==='lobby'&&!cupLocked(q)&&q.players.length<MAX).sort((a,b)=>b.players.length-a.players.length)[0];if(!r){r=makeRoom(b,now,true);p=add(r,b);r.host=p.id;rooms.set(r.code,r);}else p=add(r,b);r.publicArmed=true;publicLobby(r,now);break;}case '/api/join':{r=rooms.get(String(b.code||'').trim().toUpperCase());if(!r||r.queue||b.pass201!==undefined&&(r.public||b.pass201!==r.pass201))throw fail('Sala no encontrada o invitación vencida.',404);advance(r,now);if(r.phase!=='lobby')throw fail('La carrera ya comenzó');if(cupLocked(r))throw fail('Copa en curso. Espera a que termine.');p=add(r,b);if(r.public)r.publicArmed=true;publicLobby(r,now);break;}default:{r=tokens.get(b.id);p=r?.players.find(q=>q.id===b.id);if(!r||!p||p.connected===false||b.key!==p.roomKey)throw fail('La conexión con la sala expiró. Recarga el juego.',404);// Record authenticated input before the AFK sweep, even if the position packet is unusable.
if(u.pathname==='/api/tick'&&r.phase==='race'&&b.round===r.round&&now>=r.startAt&&!r.returnAt&&!p.retired&&p.state?.finish==null){
 if(b.active===true||now-p.last>AFK_HEARTBEAT)p.lastInputAt=now;
 p.last=r.last=now;
}
if(u.pathname==='/api/leave'){if(!r.queue)advance(r,now);if(r.phase==='race'&&r.host===p.id){if(r.queue==='competitive')r.host=r.players.find(x=>x!==p&&x.connected)?.id;else{r.phase='closed';r.reason='El anfitrión salió de la carrera.';}}remove(r,p);if(r.queue==='competitive')advance(r,now);if(r.queue&&r.phase==='lobby'&&r.players.length<2)r.publicAt=null;
 return json(res,{ok:true});}
 advance(r,now);
 if(r.queue&&['/api/track','/api/fillAI','/api/cup','/api/cancelCup','/api/start'].includes(u.pathname))throw fail('La configuración y el inicio de esta carrera son automáticos.');
 if(u.pathname==='/api/team'){if(cupLocked(r)||r.phase!=='lobby'||!validTeam(b.team))throw fail('Escudería inválida o carrera en curso');if(r.players.some(q=>q!==p&&q.team===b.team))throw fail('Esa escudería ya está ocupada.');p.team=b.team;}else if(u.pathname==='/api/track'){if(r.cupLevel!=='single'||r.phase!=='lobby'||r.host!==p.id||!validTrack(b.track))throw fail('Solo el anfitrión puede elegir el circuito en la sala.');r.track=b.track;}else if(u.pathname==='/api/fillAI'){if(r.public)throw fail('Las carreras públicas son solo para jugadores reales.');if(cupLocked(r)||r.phase!=='lobby'||r.host!==p.id||typeof b.enabled!=='boolean')throw fail('Solo el anfitrión puede cambiar la IA en la sala.');r.fillAI=b.enabled;}else if(u.pathname==='/api/weather'){if(r.public||r.phase!=='lobby'||r.host!==p.id||!['random','dry','wet'].includes(b.mode))throw fail('Solo el anfitrión de una sala privada puede elegir el clima antes de la carrera.');r.weatherMode=b.mode;}else if(u.pathname==='/api/cup'){if(r.phase!=='lobby'||r.host!==p.id||cupLocked(r)||!(b.level==='single'||Object.hasOwn(CUP_DEFS,b.level)))throw fail('Solo el anfitrión puede elegir una copa antes de empezar.');r.cupLevel=b.level;r.cup=null;if(b.level!=='single')r.track=CUP_DEFS[b.level].tracks[0];}else if(u.pathname==='/api/cancelCup'){if(r.phase!=='lobby'||r.host!==p.id||!r.cup)throw fail('Solo el anfitrión puede cancelar la copa en la sala.');r.cup=null;r.cupLevel='single';}else if(u.pathname==='/api/start'){if(r.host!==p.id||r.phase!=='lobby')throw fail('Solo el anfitrión puede iniciar');startRace(r,now);}else if(u.pathname==='/api/tick'){if(r.phase==='race'&&b.round===r.round&&now>=r.startAt&&!r.returnAt){const s=state(b.state,now,p.state,r.track,playerSpeedFactor(r,p));if(s&&!p.retired&&p.state?.finish==null){p.state=s;}if(r.host===p.id&&b.bots&&typeof b.bots==='object')for(const bot of r.ai){const s=state(b.bots[bot.slot],now,r.botStates[bot.slot],r.track);if(s&&r.botStates[bot.slot]?.finish==null)r.botStates[bot.slot]=s;}advance(r,now);}}else throw fail('No encontrado',404);}}
 p.last=r.last=now;return json(res,snapshot(r,p));}catch(e){json(res,{error:e.status?e.message:'Error del servidor'},e.status||500)}});
function json(res,data,status=200){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
const port=Number(process.env.PORT||8080);server.listen(port,process.argv.includes('--local156')?'127.0.0.1':'0.0.0.0',()=>console.log(`GRID RUSH.IO v200.2 — http://127.0.0.1:${port}`));
