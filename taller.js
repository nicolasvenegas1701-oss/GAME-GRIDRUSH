'use strict';
// Mismo catálogo para PostgreSQL, SQLite y navegador. No cambiar los identificadores ya vendidos.
const GR156=(()=>{
 const tabs={pilot:'Piloto',helmet:'Casco',car:'Monoplaza',tune:'Mejoras',setup:'Garaje'};
 const groups={
  setup:['setup','Garaje'],suit:['pilot','Trajes'],badge:['pilot','Títulos'],shell:['helmet','Diseños'],glass:['helmet','Viseras'],
  paint:['car','Ediciones'],rim:['car','Llantas']
 };
 const gear={
  suit:[
   ['base','Academia',0,'#254fb6','#f6faff'],
   ['ember','Escarlata',50,'#ed3046','#ffcf43'],
   ['chile','Cordillera',100,'#173884','#f63752'],
   ['reef','Marea',80,'#00aea9','#9cffe2'],
   ['bolt','Voltaje',140,'#7327c2','#d8ff25'],
   ['night','Medianoche',220,'#202338','#ffbd42']
  ],
  badge:[
   ['base','Rookie',0,'#2d60b8','#9adfff'],
   ['apex','Rey del ápice',45,'#8d30de','#ffddec'],
   ['storm','Tormenta',70,'#114e8e','#54f6ff'],
   ['chase','A la caza',95,'#b91d43','#ffe768'],
   ['ace','As del volante',125,'#007565','#82ffb9'],
   ['gold','Leyenda',250,'#3f2e6c','#ffd55e']
  ],
  shell:[
   ['base','De fábrica',0,'#1954c8','#ffffff'],
   ['sol','Sol de Atacama',50,'#ff7b15','#ffe831'],
   ['ocean','Pacífico',90,'#113291','#00f3ed'],
   ['nova','Supernova',135,'#9a24dd','#ff6194'],
   ['chile','Estrella austral',165,'#ffffff','#ee273b'],
   ['onyx','Ónix',220,'#272541','#ffc23b']
  ],
  glass:[
   ['base','De fábrica',0,'#142249','#4997fa'],
   ['ice','Hielo',40,'#073884','#3af9ff'],
   ['gold','Oro solar',75,'#752207','#ffcb32'],
   ['inferno','Fuego',95,'#700720','#ff623d'],
   ['violet','Ultravioleta',100,'#291383','#ec66ff'],
   ['emerald','Esmeralda',110,'#085357','#42f58a']
  ],
  paint:[
   ['base','Escudería',0,'#b81032','#13d9d4'],
   ['papaya','Mandarina',95,'#ff7215','#1d284f'],
   ['ice','Glaciar',130,'#1656d1','#12f2ff'],
   ['pulse','Pulso',165,'#7025d0','#ff4577'],
   ['acid','Lima ácida',190,'#95e422','#161c3b'],
   ['stealth','Carbono y oro',300,'#272941','#ffc13b']
  ],
  rim:[
   ['base','De fábrica',0,'#2a3150','#ffb90e'],
   ['frost','Platino',60,'#c9ddfc','#ffffff'],
   ['ruby','Rubí',90,'#ef2346','#ff5e4b'],
   ['cobalt','Neón',120,'#0086ef','#27fff5'],
   ['iris','Nebulosa',135,'#a743ff','#fd62d4'],
   ['sun','Forjadas',200,'#ff9f1b','#ffe44f']
  ]
 };
 // The factor applies only to the named part of the simulation, never the speed cap.
 const specs={
  launch:['Reflejos','Piloto','Respuesta del pedal','Aceleras con menos demora al pisar el pedal.',[4,8,12],'#4af0e4'],
  rain:['Control en lluvia','Piloto','Recuperación de agarre','Recuperas la dirección antes al derrapar sobre mojado.',[3,6,9],'#58bbff'],
  boost:['Motor','Monoplaza','Aceleración','Aumenta el empuje sin cambiar la velocidad máxima.',[1.5,3,4.5],'#ffb038'],
  brake:['Frenos','Monoplaza','Fuerza de frenado','Frenas con más fuerza al pisar cualquiera de los frenos.',[2,4,6],'#ff758c']
 };
 const parts={},slots=Object.keys(gear),tune=Object.keys(specs);
 for(const [slot,rows] of Object.entries(gear)){
  gear[slot]=rows.map(([key,name,price,main,accent],index)=>{
   const id=slot+'_'+key;
   return parts[id]={slot,id,name,price,main,accent,index};
  });
 }
 for(const slot of tune){
  const [name,type,stat,desc,stages,accent]=specs[slot];
  slots.push(slot);
  gear[slot]=[0,...stages].map((effect,index)=>{
   const id=slot+'_'+index;
   return parts[id]={id,slot,index,name,stat,type,desc,accent,effect,price:[0,75,165,290][index],previous:index>1?slot+'_'+(index-1):null};
  });
 }
 const garage=['setup','gearbox','discs'];
 const kits={
 setup:['Alerones',[
 ['wing','Alerón de carga',4,-4,0],['flow','Flujo libre',-4,4,0],['delta','Delta urbano',2,-1,-1],['blade','Perfil bajo',-2,1,1]]],
 gearbox:['Cajas',[
 ['box','Caja corta',0,4,-4],['long','Caja larga',0,-4,4],['sprint','Sprint',-1,3,-2],['coast','Retención',1,-3,2]]],
 discs:['Frenos',[
 ['disc','Discos sport',-4,0,4],['trail','Entrada ágil',4,0,-4],['carbon','Carbono',-1,-1,2],['light','Ultraligeros',1,1,-2]]]
 };
 for(const slot of garage){
  slots.push(slot);
  const [category,items]=kits[slot];groups[slot]=['setup',category];
  gear[slot]=[['stock','De serie',0,0,0],...items].map(([key,name,turn,pull,stop],index)=>{
   const id=index?'setup_'+key:slot+'_stock',values=[[turn,'Giro'],[pull,'Aceleración'],[stop,'Frenada']];
   const label=sign=>values.filter(([v])=>v*sign>0).map(([v,n])=>n+(v>0?' +':' −')+Math.abs(v)+' %').join(' · ');
   const plus=label(1),minus=label(-1),accent=['#b5cef4','#35f1df','#ffd456','#ff839a','#bfa3ff'][index];
   return parts[id]={id,index,slot,name,type:'Monoplaza',stat:'Ajuste',price:index?120:0,turn,pull,stop,accent,plus,minus,desc:index?plus+' · '+minus:'Ajuste original de esta categoría.'}
  })
 }
 function balance(kit){
  const sum=k=>garage.reduce((v,s)=>v+kit[s][k],0);
  return {turn:sum('turn'),pull:sum('pull'),stop:sum('stop')};
 }
 // The first ten keys preserve v157 player choices. Extra colours support
 // both curated palettes and custom sRGB values, stored as 24-bit integers.
 const swatches=['#faf6ff','#ffbf26','#ed1838','#1feafa','#86ef61','#ff6099','#8434dd','#19233b','#ff7110','#121324','#116870','#ffc416','#2c6aff','#a7b3d0','#7622b0','#1a1c30'];
 const palette={
  skin:['#ed9968','#ffd1a2','#d67b4a','#ae5c3c','#723725','#4c2822','#feb587','#c28568','#945344','#ffbf95','#ffdbc1','#f4aa82','#de9569','#ab6a51','#884831','#3f2221'],
  hair:['#502421','#171222','#c23817','#f4a32d','#8036b5','#13768e','#dad7e3','#e23650','#733a24','#341a21','#942327','#ffd485'],
  eyes:['#6e3415','#2e79ba','#178c6f','#7442bb','#516072','#db8720','#261726','#71cbed'],
  stripe:swatches
 };
 const linked={thread:'Traje de tienda',panel:'Traje de tienda',gloves:'A juego',boots:'A juego',buckle:'A juego',shellColor:'Casco de tienda',bandColor:'Casco de tienda',lens:'Visera de tienda',streak:'Sin mechas',browColor:'Como el pelo',beardColor:'Como el pelo',sole:'Grafito',ink:'Blanco'};
 for(const k of Object.keys(linked))palette[k]=[null,...swatches];
 const choices={
  cut:['Ondas','Coleta alta','Rizos','Cresta','Melena','Rapado','Puntas','Trenzas','Sin pelo','Moño alto','Degradado','Bob corto'],
  face:['Sonrisa','Desafío','Guiño','Alegría','Seriedad','Media sonrisa'],
  accessory:['Ninguno','Audífonos','Antiparras','Estrellas','Banda','Gafas de sol','Comunicador'],
  style:['Rayo','Doble V','A cuadros','Órbita','Diagonal','Regio','Liso'],
  pose:['En guardia','Saludo','Victoria','Casco en mano','Brazos cruzados','En la cintura','Firme','Pose T'],
  model:['Hombre','Mujer'],
  mouth:['Naturales','Finos','Marcados','Anchos'],
  lashes:['Sutiles','Curvas','Largas'],
  cheeks:['Suaves','Altos','Redondos'],
  eyeSize:['Pequeños','Medios','Grandes'],
  spacing:['Cerca','Normal','Separados'],
  jaw:['Definida','Cuadrada','Ovalada','Redonda'],
  lids:['Clásicos','Almendrados','Redondos','Rasgados'],
  brow:['Rectas','Gruesas','Arqueadas','Finas'],
  nose:['Recta','Corta','Ancha','Fina','Curva','Chata'],
  beard:['Sin barba','Perilla','Barba corta','Bigote','Patillas'],
  detail:['Natural','Pecas','Rubor','Cicatriz','Marcas','Lunar'],
  ears:['Sin aretes','Aros','Tachas','Aro izquierdo'],
  logo:['Ala','Bandera','Relámpago','Halcón','Corona','Estrella','Sin logo'],
  bib:['Espalda','Pecho y espalda','Sin número'],
  finish:['Satén','Mate','Metalizado'],
  cuff:['Racing','Carbono','Bicolor'],
  shoe:['Alta','Sport','Blindada'],
  helmetDesign:['De tienda','Flecha','Cuadros','Rayo','Pluma','Imperial','Liso'],
  lidFinish:['Brillante','Mate','Perlado'],
  lensFinish:['Espejo','Ahumado','Iridiscente'],
  spoiler:['Corto','Extendido','Sin alerón'],
  worn:['Descubierto','Con casco']
 };
 const legacy={skin:0,cut:0,hair:0,eyes:1,face:0,accessory:0,style:0,stripe:1,number:27,pose:0};
 const v158={...legacy,jaw:0,lids:0,brow:0,nose:0,body:0,beard:0,detail:0,ears:0,logo:0,bib:1,finish:0,cuff:0,shoe:0,helmetDesign:0,lidFinish:0,lensFinish:0,spoiler:0,worn:0,...Object.fromEntries(Object.keys(linked).map(k=>[k,0]))};

 // Two rigs. Only the untouched starter traits follow a change of rig.
 const shapes=[
  {name:'Hombre',cut:0,jaw:0,lids:0,brow:0,nose:0,cheeks:1,lashes:0,mouth:0},
  {name:'Mujer',cut:1,jaw:2,lids:2,brow:2,nose:1,cheeks:0,lashes:1,mouth:2}
 ];
 const traits=['cut','jaw','lids','brow','nose','cheeks','lashes','mouth'];
 const {body:former,...kept}=v158;
 const standard={...kept,model:0,cheeks:1,eyeSize:1,spacing:1,lashes:0,mouth:0,manual:0};
 function switchModel(data,index){
  const next={...data,model:index};
  if(!data.manual&&headIndex161(data)===data.model)return {...withHead161(next,index),manual:0};
  traits.forEach((k,j)=>{if(!(next.manual&(1<<j)))next[k]=shapes[index][k]});
  return next
 }
 function lockTrait(p,k){const i=traits.indexOf(k);if(i>=0)p.manual|=1<<i}
 // Independent of the suit and the existing profile schema.
 const heads161=[
  {name:'Rush',values:{...shapes[0],hair:256+0x733326,skin:6,eyes:0,detail:0,face:0}},
  {name:'Solaris',values:{...shapes[1],hair:256+0xea5419,skin:9,eyes:0,detail:1,face:0}}
 ].map(({name,values:{name:body,...traits}})=>({name,values:{...traits,eyeSize:1,spacing:1,ears:0,beard:0,streak:0,accessory:0,browColor:0,beardColor:0}}));
 function headIndex161(p){
  return heads161.findIndex(({values})=>Object.keys(values).every(k=>values[k]===p[k]))
 }
 function withHead161(p,i){
  return {...p,...heads161[i].values,manual:255}
 }
 const starter161={...withHead161(standard,0),manual:0};
 const bases=shapes.map(({name},i)=>({name,values:switchModel(standard,i)}));
 const limits={...Object.fromEntries(Object.keys(standard).map(k=>[k,(palette[k]||choices[k])?.length||100])),manual:256,body:4};
 function checkProfile(data,defaults){
  return !!data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).length===Object.keys(defaults).length&&Object.keys(defaults).every(k=>{
   const n=data[k];
   return Object.hasOwn(data,k)&&Number.isInteger(n)&&n>=0&&(n<limits[k]||(palette[k]&&n>=256&&n<16777216+256))
  })
 }
 const validPilot=data=>checkProfile(data,standard);
 function pilot(data){
  if(validPilot(data))return {...standard,...data};
  const old=checkProfile(data,v158),first=checkProfile(data,legacy);
  if(old||first){
   const {body,...rest}=data;
   const out={...switchModel(standard,old&&body===3?1:0),...rest};
   for(const k of Object.keys(rest))lockTrait(out,k);
   return out
  }
  return {...starter161}
 }
 const tone=(p,k,link)=>p[k]>=256?'#'+(p[k]-256).toString(16).padStart(6,'0'):palette[k][p[k]]||link;

 const pairs={suit:['thread','panel'],shell:['shellColor','bandColor','helmetDesign'],glass:['lens']};
 const customGear=(p,slot)=>!!pairs[slot]?.some(k=>p[k]);
 function matchGear(p,slot){
  if(!customGear(p,slot))return p;
  const data={...p};for(const k of pairs[slot])data[k]=0;
  return data
 }
 const editions=[
  ['Escudería','Motor de serie','Diseño original de tu equipo.','#f4f8ff','#27334c'],
  ['Fénix','V8 volcánico','Alas de fuego que se abren al acelerar.','#fff16a','#9e1434'],
  ['Boreal','Turbina polar','Cristales de hielo y estela de nieve.','#d6ffff','#0a357c'],
  ['Púlsar','Impulsor de plasma','Turbinas orbitales y pulsos de neón.','#4fffff','#361781'],
  ['Cobra','Bóxer de competición','Escamas vivas y chispas de veneno.','#ddff27','#11264b'],
  ['Anubis','V12 del desierto','Corona solar y destellos de oro.','#fff091','#111932']
 ];
 for(const [i,p] of gear.paint.entries()){
  const [name,motor,theme,glow,shade]=editions[i];
  Object.assign(p,{name,motor,theme,glow,shade});
 }
 Object.assign(gear.paint[1],{main:'#fc3923',accent:'#ff9217'});
 Object.assign(gear.paint[2],{main:'#1564d4',accent:'#15e7f4'});
 Object.assign(gear.paint[3],{main:'#681ed5',accent:'#fe3487'});
 Object.assign(gear.paint[4],{main:'#12bd77',accent:'#b9ff19'});
 Object.assign(gear.paint[5],{main:'#262245',accent:'#ffaf13'});

 function find(id){return typeof id==='string'&&Object.hasOwn(parts,id)?parts[id]:null}
 function look(ids){
  const out={};
  for(const slot of slots)out[slot]=gear[slot][0];
  for(const id of ids||[]){const p=find(id);if(p)out[p.slot]=p}
  return out
 }
 function equipped(ids,allow){
  return Object.values(look(ids)).filter(p=>p.index&&(allow||!p.stat)).map(p=>p.id);
 }
 return {garage,balance,gear,tabs,groups,slots,tune,parts,find,look,equipped,standard,starter161,heads161,withHead161,headIndex161,validPilot,pilot,choices,palette,linked,tone,bases,switchModel,lockTrait,matchGear,customGear};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GR156;
