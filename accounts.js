'use strict';
// Accounts are optional. No credentials or sessions are stored on the game server's disk.
const crypto=require('node:crypto'), {promisify}=require('node:util');
const scrypt=promisify(crypto.scrypt);
const configured=!!process.env.DATABASE_URL;
// Diagnostic output: never log URLs, credentials, request bodies, or raw exceptions.
function accountDiagnostic(stage,e){
 const code=String(e?.code||'UNKNOWN');
 const safe=/^(?:[0-9A-Z_]{3,55})$/.test(code)?code:'UNKNOWN';
 console.warn('[GRIDRUSH ACCOUNTS] '+stage+' code='+safe);
}
console.info('[GRIDRUSH ACCOUNTS] DATABASE_URL '+(configured?'configured':'missing'));
if(configured&&!/^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL))console.warn('[GRIDRUSH ACCOUNTS] Invalid connection string format (expected postgresql://)');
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
 if(!initPromise){initPromise=(async()=>{if(!pool){const {Pool}=require('pg');pool=new Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:10000,idleTimeoutMillis:30000,query_timeout:12000});pool.on('error',()=>{});}await pool.query(schema);console.info('[GRIDRUSH ACCOUNTS] Database schema ready');return pool;})().catch(e=>{accountDiagnostic('Database initialization failed',e);initPromise=null;throw error('Las cuentas no están disponibles temporalmente. Puedes jugar como invitado.',503);});}
 return initPromise;
}
function rate(req,kind,key=''){
 const now=Date.now();const ip=String(process.env.RENDER?req.headers['x-forwarded-for']?.split(',').pop()?.trim()||req.socket.remoteAddress:req.socket.remoteAddress).slice(0,100);
 for(const [id,v] of attempts)if(v.until<=now)attempts.delete(id);
 const rules=[[`${kind}:ip:${ip}`,kind==='register'?6:20]];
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
async function auth(req,res,action,b){
 sameOrigin(req);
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
async function identity(req,b){if(b.account!==true)return b;sameOrigin(req);const u=await current(req);if(!u)throw error('Tu sesión expiró. Inicia sesión o juega como invitado.',401);return {...b,name:u.username,registered:true,accountId:u.id};}
module.exports={auth,identity};
