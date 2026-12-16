'use strict';
// Explicit local-only profile for testing with Node 22.13+ or 24. No network database.
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
function localPool(filename){
 if(filename!==':memory:'){
  const dir=path.join(os.homedir(),'.gridrush');
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  filename=path.join(dir,'local-156.db');
 }
 const db=new DatabaseSync(filename);
 if(filename!==':memory:')fs.chmodSync(filename,0o600);
 db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
 const run=async (sql,params=[])=>{
  if(sql.startsWith('CREATE TABLE')){
   // This local database is created with the full schema including the reward column.
   const create=sql.replaceAll('now()','CURRENT_TIMESTAMP').replace('xp integer NOT NULL CHECK(xp>=0),','xp integer NOT NULL CHECK(xp>=0), grid_dollars smallint NOT NULL DEFAULT 0 CHECK(grid_dollars >= 0),')
    .replace(/ALTER TABLE gr_race_results ADD COLUMN IF NOT EXISTS [^;]+;/g,'');
   db.exec(create);return {rows:[],rowCount:0};
  }
  const sqlLocal=sql.replace(/::int/g,'').replace(/ FOR UPDATE/g,'')
   .replace("now()+interval '30 days'","datetime('now','+30 days')").replaceAll('now()','CURRENT_TIMESTAMP')
   .replace(/^BEGIN$/,'BEGIN IMMEDIATE');
  const stmt=db.prepare(sqlLocal);
  const args=Object.fromEntries(params.map((x,i)=>['$'+(i+1),typeof x==='boolean'?Number(x):x]));
  try{
   if(/^\s*(SELECT|WITH)\b|\bRETURNING\b/i.test(sqlLocal)){const rows=stmt.all(args);return {rows,rowCount:rows.length}}
   return {rowCount:stmt.run(args).changes,rows:[]};
  }catch(e){
   if(e.errcode===2067||e.errcode===1555)e.code='23505';
   throw e;
  }
 };
 let idle=Promise.resolve();
 async function connect(){
  const prior=idle;let release;
  idle=new Promise(done=>{release=done});
  await prior;
  return {query:run,release};
 }
 return {connect,async query(...args){const c=await connect();try{return await c.query(...args)}finally{c.release()}},on(){}};
}
module.exports=localPool;
