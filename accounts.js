'use strict';
// Remote accounts persist in PostgreSQL. Local tests use a separate SQLite database.
const crypto=require('node:crypto'), {promisify}=require('node:util');
const scrypt=promisify(crypto.scrypt);
const localOnly=process.argv.includes('--local156')&&!process.env.RENDER&&process.env.NODE_ENV!=='production';
const configured=localOnly||!!process.env.DATABASE_URL;
// Diagnostic output: never log URLs, credentials, request bodies, or raw exceptions.
function accountDiagnostic(stage,e){
 const code=String(e?.code||'UNKNOWN');
 const safe=/^(?:[0-9A-Z_]{3,55})$/.test(code)?code:'UNKNOWN';
 console.warn('[GRIDRUSH ACCOUNTS] '+stage+' code='+safe);
}
console.info('[GRIDRUSH ACCOUNTS] '+(localOnly?'SQLite local':configured?'DATABASE_URL configured':'DATABASE_URL missing'));
if(!localOnly&&configured&&!/^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL))console.warn('[GRIDRUSH ACCOUNTS] Invalid connection string format (expected postgresql://)');
const COOKIE='gridrush_session', DAYS=30, SESSION_SECONDS=DAYS*86400;
const error=(message,status=400)=>Object.assign(new Error(message),{status});
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const random=()=>crypto.randomBytes(32).toString('hex');
let pool,initPromise,activeHashes=0;
const attempts=new Map();
const schema=`CREATE TABLE IF NOT EXISTS gr_users (
  id uuid PRIMARY KEY, username varchar(14) NOT NULL, username_key varchar(14) UNIQUE NOT NULL,
  password_hash text NOT NULL, recovery_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS gr_sessions (
  token_hash char(64) PRIMARY KEY, user_id uuid NOT NULL REFERENCES gr_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS gr_sessions_expiry ON gr_sessions(expires_at);`;
async function db(){
 if(!configured)throw error('Las cuentas aún no están habilitadas. Puedes jugar como invitado.',503);
 if(!initPromise){initPromise=(async()=>{if(!pool&&localOnly)pool=require('./local-sqlite')(process.argv.includes('--ephemeral156')?':memory:':null);if(!pool){const {Pool}=require('pg');pool=new Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:10000,idleTimeoutMillis:30000,query_timeout:12000});pool.on('error',()=>{});}await pool.query(schema);console.info('[GRIDRUSH ACCOUNTS] Database schema ready');return pool;})().catch(e=>{accountDiagnostic('Database initialization failed',e);initPromise=null;throw error('Las cuentas no están disponibles temporalmente. Puedes jugar como invitado.',503);});}
 return initPromise;
}
function rate(req,kind,key=''){
 const now=Date.now();const ip=String(process.env.RENDER?req.headers['x-forwarded-for']?.split(',').pop()?.trim()||req.socket.remoteAddress:req.socket.remoteAddress).slice(0,100);
 for(const [id,v] of attempts)if(v.until<=now)attempts.delete(id);
 const rules=[[`${kind}:ip:${ip}`,kind==='register'?6:(['profile','leaderboard','garage','equip','purchase','pilot'].includes(kind)?180:20)]];
 if(key&&kind!=='register')rules.push([`${kind}:user:${key}`,10]);
 if(attempts.size>10000)throw error('Demasiadas solicitudes. Inténtalo más tarde.',429);
 for(const [id,max] of rules){const v=attempts.get(id);if(v&&v.n>=max)throw error('Demasiados intentos. Espera unos minutos.',429);}
 for(const [id] of rules){let v=attempts.get(id);if(!v){v={n:0,until:now+600000};attempts.set(id,v);}v.n++;}
}
function username(v){if(typeof v!=='string'||!(/^[A-Za-z0-9_-]{3,14}$/).test(v.trim()))throw error('El usuario debe tener 3–14 caracteres: letras sin tildes, números, _ o -.');return v.trim();}
function password(v){if(typeof v!=='string'||v.length<8||v.length>128||Buffer.byteLength(v)>512)throw error('La contraseña debe tener entre 8 y 128 caracteres.');return v;}
async function derive(pass,salt){if(activeHashes>=2)throw error('Servidor ocupado. Intenta nuevamente.',429);activeHashes++;try{return await scrypt(pass,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});}finally{activeHashes--;}}
async function hash(pass){const salt=crypto.randomBytes(16).toString('hex');return salt+':'+(await derive(pass,salt)).toString('hex');}
async function matches(pass,encoded){const [salt,h]=encoded.split(':');const expected=Buffer.from(h,'hex');const actual=await derive(pass,salt);return expected.length===actual.length&&crypto.timingSafeEqual(expected,actual);}
function token(req){const m=String(req.headers.cookie||'').match(/(?:^|;\s*)gridrush_session=([0-9a-f]{64})(?:;|$)/);return m?digest(m[1]):null;}
function cookie(req,res,value,maxAge){const secure=!!process.env.RENDER||process.env.NODE_ENV==='production'||req.socket.encrypted;res.setHeader('Set-Cookie',`${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure?'; Secure':''}`);}
function sameOrigin(req){const origin=req.headers.origin;if(origin){let u;try{u=new URL(origin)}catch{throw error('Origen no permitido',403)}if(u.host!==req.headers.host||!['http:','https:'].includes(u.protocol))throw error('Origen no permitido',403);}if(req.headers['sec-fetch-site']==='cross-site')throw error('Origen no permitido',403);if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))throw error('Formato inválido',415);}
async function current(req){const t=token(req);if(!t)return null;const p=await db();const {rows}=await p.query('SELECT u.id,u.username FROM gr_sessions s JOIN gr_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()',[t]);return rows[0]||null;}
async function newSession(q,req,userId){const raw=random(),previous=token(req);if(previous)await q.query('DELETE FROM gr_sessions WHERE token_hash=$1',[previous]);await q.query('DELETE FROM gr_sessions WHERE expires_at<=now()');await q.query("INSERT INTO gr_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '30 days')",[digest(raw),userId]);return raw;}
async function tx(p,fn){const c=await p.connect();try{await c.query('BEGIN');const out=await fn(c);await c.query('COMMIT');return out;}catch(e){await c.query('ROLLBACK').catch(()=>{});throw e;}finally{c.release();}}

// V103: additive, lazy migration. Existing accounts and sessions are never rewritten.
const progressionSchema=`CREATE TABLE IF NOT EXISTS gr_race_results (
 race_id uuid NOT NULL, user_id uuid NOT NULL REFERENCES gr_users(id),
 started_at timestamptz NOT NULL, season varchar(7) NOT NULL,
 track smallint NOT NULL CHECK(track BETWEEN 0 AND 12),
 public_race boolean NOT NULL, ranked boolean NOT NULL,
 grid_position smallint NOT NULL CHECK(grid_position BETWEEN 1 AND 20),
 position smallint CHECK(position BETWEEN 1 AND 20),
 finish_seconds double precision CHECK(finish_seconds>=0),
 season_points smallint NOT NULL CHECK(season_points BETWEEN 0 AND 25),
 xp integer NOT NULL CHECK(xp>=0), cup_win boolean NOT NULL DEFAULT false,
 PRIMARY KEY(race_id,user_id),
 CHECK ((position IS NULL)=(finish_seconds IS NULL))
);
ALTER TABLE gr_race_results ADD COLUMN IF NOT EXISTS grid_dollars smallint NOT NULL DEFAULT 0 CHECK(grid_dollars >= 0);
CREATE INDEX IF NOT EXISTS gr_results_user_date ON gr_race_results(user_id,started_at DESC);
CREATE INDEX IF NOT EXISTS gr_results_ranked_season ON gr_race_results(season,user_id) WHERE ranked;`;
// The purchase ledger is immutable. Initial credit is a single constant per account.
// Existing race rewards stay untouched. Spending is calculated from the paid amounts.
const Workshop=require('./taller');
const WELCOME=150;
const storeSchema=`CREATE TABLE IF NOT EXISTS gr_pilots157 (
 user_id uuid PRIMARY KEY REFERENCES gr_users(id) ON DELETE CASCADE,
 appearance text NOT NULL,
 changed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS gr_items156 (
 user_id uuid NOT NULL REFERENCES gr_users(id) ON DELETE CASCADE,
 item varchar(48) NOT NULL,
 price integer NOT NULL CHECK(price>0),
 bought_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,item)
);
CREATE TABLE IF NOT EXISTS gr_equipped156 (
 user_id uuid NOT NULL,
 slot varchar(32) NOT NULL,
 item varchar(48) NOT NULL,
 PRIMARY KEY(user_id,slot),
 FOREIGN KEY(user_id,item) REFERENCES gr_items156(user_id,item) ON DELETE CASCADE
);`;
async function kit(q,user){
 const {rows}=await q.query('SELECT item,slot FROM gr_equipped156 WHERE user_id=$1 ORDER BY slot',[user]);
 return rows.filter(r=>Workshop.find(r.item)?.slot===r.slot).map(r=>r.item);
}
async function pilot157(q,user){
 const {rows}=await q.query('SELECT appearance FROM gr_pilots157 WHERE user_id=$1',[user]);
 if(!rows.length)return null;
 try{return Workshop.pilot(JSON.parse(rows[0].appearance))}catch{return null}
}
async function inventory(q,u){
 const income=await q.query('SELECT coalesce(sum(grid_dollars),0) AS earned FROM gr_race_results WHERE user_id=$1',[u.id]);
 const {rows}=await q.query('SELECT item,price,bought_at FROM gr_items156 WHERE user_id=$1 ORDER BY bought_at DESC,item',[u.id]);
 const earned=Number(income.rows[0].earned),spent=rows.reduce((s,r)=>s+r.price,0);
 return {username:u.username,pilot:await pilot157(q,u.id),welcome:WELCOME,earned,spent,balance:WELCOME+earned-spent,owned:rows.map(r=>r.item),history:rows,equipped:await kit(q,u.id)};
}
async function garage(p,u,action,b){
 return tx(p,async q=>{
  // All requests for one user see previous commits before checking the balance.
  const locked=await q.query('SELECT id FROM gr_users WHERE id=$1 FOR UPDATE',[u.id]);
  if(!locked.rowCount)throw error('Inicia sesión de nuevo.',401);
  const wallet=await inventory(q,u);
  if(action==='garage')return wallet;
  if(b.username!==u.username)throw error('La sesión cambió. Vuelve a entrar con tu cuenta.',409);
  if(action==='pilot'){
   if(!Workshop.validPilot(b.pilot))throw error('Opciones de piloto inválidas.');
   await q.query('INSERT INTO gr_pilots157 (user_id,appearance) VALUES ($1,$2) ON CONFLICT(user_id) DO UPDATE SET appearance=excluded.appearance,changed_at=CURRENT_TIMESTAMP',[u.id,JSON.stringify(b.pilot)]);
   return {...wallet,pilot:b.pilot};
  }
  const item=Workshop.find(b.item);
  if(!item)throw error('Artículo desconocido.');
  if(action==='purchase'){
   if(!item.price)throw error('El equipo de serie ya está incluido.');
   if(wallet.owned.includes(item.id))return {...wallet,duplicate:true};
   if(item.price!==b.quote)throw error('El precio cambió. Recarga la tienda y vuelve a confirmar.',409);
   if(item.previous&&!wallet.owned.includes(item.previous))throw error('Consigue primero el nivel anterior.',409);
   if(wallet.balance<item.price)throw error('Saldo insuficiente. Completa carreras online para ganar Grid Dollars.',409);
   await q.query('INSERT INTO gr_items156 (user_id,item,price) VALUES ($1,$2,$3)',[u.id,item.id,item.price]);
  }else if(item.price&&!wallet.owned.includes(item.id))throw error('El artículo todavía no está en tu colección.',403);
  if(item.index)await q.query('INSERT INTO gr_equipped156 (user_id,slot,item) VALUES ($1,$2,$3) ON CONFLICT(user_id,slot) DO UPDATE SET item=excluded.item',[u.id,item.slot,item.id]);
  else await q.query('DELETE FROM gr_equipped156 WHERE user_id=$1 AND slot=$2',[u.id,item.slot]);
  if(wallet.pilot&&Workshop.customGear(wallet.pilot,item.slot)){
   const next=Workshop.matchGear(wallet.pilot,item.slot);
   await q.query('INSERT INTO gr_pilots157 (user_id,appearance) VALUES ($1,$2) ON CONFLICT(user_id) DO UPDATE SET appearance=excluded.appearance,changed_at=CURRENT_TIMESTAMP',[u.id,JSON.stringify(next)]);
  }
  return inventory(q,u);
 });
}


let progressionPromise;
async function progressionDb(){
 if(!progressionPromise)progressionPromise=(async()=>{const p=await db();await p.query(progressionSchema);await p.query(storeSchema);return p;})().catch(e=>{progressionPromise=null;accountDiagnostic('Progression initialization failed',e);throw error('Las estadísticas no están disponibles temporalmente.',503);});
 return progressionPromise;
}
const seasonKey=(ms=Date.now())=>new Date(ms).toISOString().slice(0,7);
// Idempotent even if a transaction is committed but the connection drops before its response.
function raceGridDollars(position){
 return Number.isInteger(position)&&position>=1&&position<=20 ? 25+5*(20-position) : 0;
}
async function recordRace(rows){
 if(!rows.length)return;
 const p=await progressionDb();
 await tx(p,async q=>{for(const r of rows)await q.query(`INSERT INTO gr_race_results
 (race_id,user_id,started_at,season,track,public_race,ranked,grid_position,position,finish_seconds,season_points,xp,cup_win,grid_dollars)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT(race_id,user_id) DO NOTHING`,
 [r.raceId,r.userId,r.startedAt,r.season,r.track,r.publicRace,r.ranked,r.grid,r.position,r.finish,r.points,r.xp,r.cupWin,raceGridDollars(r.position)]);});
}
const rankCTE=`WITH scores AS (
 SELECT r.user_id,u.username, sum(r.season_points)::int AS points,
 count(*)::int AS races, count(r.position)::int AS finishes,
 count(*) FILTER(WHERE r.position=1)::int AS wins,
 count(*) FILTER(WHERE r.position<=3)::int AS podiums
 FROM gr_race_results r JOIN gr_users u ON u.id=r.user_id
 WHERE r.ranked AND ($1='all' OR r.season=$1)
 GROUP BY r.user_id,u.username
), ranked AS (
 SELECT *, row_number() OVER(ORDER BY points DESC,wins DESC,podiums DESC,finishes DESC,lower(username),user_id)::int AS rank FROM scores
)`;
async function progression(req,action,b){
 const now=seasonKey();
 if(action==='leaderboard'){
  const selected=typeof b.season==='string'?b.season:now;
  if(selected!=='all'&&(!/^\d{4}-(0[1-9]|1[0-2])$/.test(selected)||selected>now||selected<'2026-01'))throw error('Temporada inválida.');
  const p=await progressionDb();
  const [ranking,seasons]=await Promise.all([p.query(rankCTE+' SELECT rank,username,points,races,finishes,wins,podiums FROM ranked ORDER BY rank LIMIT 50',[selected]),p.query('SELECT DISTINCT season FROM gr_race_results WHERE ranked ORDER BY season DESC LIMIT 36')]);
  return {season:selected,currentSeason:now,seasons:[...new Set([now,...seasons.rows.map(x=>x.season)])],rows:ranking.rows};
 }
 const u=await current(req);if(!u)throw error('Inicia sesión para ver tu perfil.',401);
 const p=await progressionDb();
 const [stats,rank,recent]=await Promise.all([p.query(`SELECT count(*)::int AS races, count(position)::int AS finishes,
 count(*) FILTER(WHERE position IS NULL)::int AS dnf, count(*) FILTER(WHERE position=1)::int AS wins,
 count(*) FILTER(WHERE position<=3)::int AS podiums, count(*) FILTER(WHERE grid_position=1)::int AS poles,
 count(*) FILTER(WHERE cup_win)::int AS cups, coalesce(sum(xp),0)::int AS xp,
 coalesce(sum(grid_dollars),0)+$2-(SELECT coalesce(sum(price),0) FROM gr_items156 WHERE user_id=$1) AS grid_dollars, coalesce(sum(season_points),0)::int AS points
 FROM gr_race_results WHERE user_id=$1`,[u.id,WELCOME]),p.query(rankCTE+' SELECT rank,points,races,wins FROM ranked WHERE user_id=$2',[now,u.id]),p.query(`SELECT started_at,track,public_race,ranked,grid_position,position,finish_seconds,season_points,xp,cup_win,grid_dollars FROM gr_race_results WHERE user_id=$1 ORDER BY started_at DESC,race_id DESC LIMIT 8`,[u.id])]);
 const st=stats.rows[0],xp=st.xp;
 return {username:u.username,season:now,stats:st,level:1+Math.floor(xp/500),levelXP:xp%500,nextLevelXP:500,seasonRank:rank.rows[0]||null,recent:recent.rows};
}

async function auth(req,res,action,b){
 sameOrigin(req);
 if(['garage','purchase','equip','pilot'].includes(action)){
  const u=await current(req);if(!u)throw error('Vuelve a iniciar sesión para abrir tu colección.',401);
  rate(req,action);
  return garage(await progressionDb(),u,action,b);
 }
 if(action==='profile'||action==='leaderboard'){rate(req,action);return progression(req,action,b);}
 if(action==='status'){if(!configured)return {available:false,user:null};try{await db();const u=await current(req);return {available:true,user:u?.username||null};}catch(e){if(e?.status!==503)accountDiagnostic('Account status failed',e);return {available:false,user:null};}}
 if(action==='logout'){const t=token(req);if(t&&configured){const p=await db();await p.query('DELETE FROM gr_sessions WHERE token_hash=$1',[t]);}cookie(req,res,'',0);return {ok:true};}
 if(!['register','login','recover'].includes(action))throw error('No encontrado',404);
 const name=username(b.username),key=name.toLowerCase(),pass=password(b.password);rate(req,action,key);const p=await db();
 if(action==='register'){
  const recovery=random(),id=crypto.randomUUID(),encoded=await hash(pass);let raw;
  try{raw=await tx(p,async q=>{await q.query('INSERT INTO gr_users(id,username,username_key,password_hash,recovery_hash) VALUES($1,$2,$3,$4,$5)',[id,name,key,encoded,digest(recovery)]);return newSession(q,req,id);});}catch(e){if(e.code==='23505')throw error('Ese nombre de usuario ya está registrado.',409);throw e;}
  cookie(req,res,raw,SESSION_SECONDS);return {user:name,recovery};
 }
 if(action==='login'){
  const {rows}=await p.query('SELECT id,username,password_hash FROM gr_users WHERE username_key=$1',[key]);const u=rows[0];
  // Perform equivalent work for unknown users.
  const good=await matches(pass,u?.password_hash||'00000000000000000000000000000000:'+ '0'.repeat(128));
  if(!u||!good)throw error('Usuario o contraseña incorrectos.',401);
  const raw=await tx(p,q=>newSession(q,req,u.id));cookie(req,res,raw,SESSION_SECONDS);return {user:u.username};
 }
 const recovery=typeof b.recovery==='string'?b.recovery.trim().toLowerCase():'';
 if(!/^[0-9a-f]{64}$/.test(recovery))throw error('Código de recuperación inválido.',401);
 const {rows}=await p.query('SELECT id,username FROM gr_users WHERE username_key=$1 AND recovery_hash=$2',[key,digest(recovery)]);if(!rows[0])throw error('Usuario o código de recuperación incorrectos.',401);
 const encoded=await hash(pass),next=random(),u=rows[0];
 const raw=await tx(p,async q=>{const r=await q.query('UPDATE gr_users SET password_hash=$1,recovery_hash=$2 WHERE id=$3 AND recovery_hash=$4 RETURNING id',[encoded,digest(next),u.id,digest(recovery)]);if(!r.rowCount)throw error('Código de recuperación inválido.',401);await q.query('DELETE FROM gr_sessions WHERE user_id=$1',[u.id]);return newSession(q,req,u.id);});
 cookie(req,res,raw,SESSION_SECONDS);return {user:u.username,recovery:next};
}
async function identity(req,b){
 delete b.pilot;delete b.kit;delete b.registered;delete b.accountId;
 if(b.account!==true)return b;sameOrigin(req);const u=await current(req);if(!u)throw error('Tu sesión expiró. Inicia sesión o juega como invitado.',401);const db157=await progressionDb();
 const [gear,appearance]=await Promise.all([kit(db157,u.id),pilot157(db157,u.id)]);
 return {...b,name:u.username,registered:true,accountId:u.id,kit:gear,pilot:appearance};}
module.exports={auth,identity,recordRace,raceGridDollars};
