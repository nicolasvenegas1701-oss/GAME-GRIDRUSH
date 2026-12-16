'use strict';
// Mismo catálogo para PostgreSQL, SQLite y navegador. No cambiar los identificadores ya vendidos.
const GR156=(()=>{
 const tabs={pilot:'Piloto',helmet:'Casco',car:'Monoplaza',tune:'Mejoras'};
 const groups={
  suit:['pilot','Trajes'],badge:['pilot','Títulos'],shell:['helmet','Diseños'],glass:['helmet','Viseras'],
  paint:['car','Pinturas'],rim:['car','Llantas']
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
 return {gear,tabs,groups,slots,tune,parts,find,look,equipped};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GR156;
