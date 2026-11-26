const L=require('./logik.js');const fs=require('fs');
const memes=JSON.parse(fs.readFileSync('memes.json')).memes;
const sysName=process.argv[2];const S=JSON.parse(fs.readFileSync('systeme/'+sysName+'.json'));
const D={system:sysName,memes,achsen:S.achsen,typen:S.typen,faktor:{},nurHaupt:sysName==='mbti'};
// feste Stichprobe zufälliger Ergebnisse
const Z=[];for(let r=0;r<8000;r++){const gez=L.ziehen(D);const plan=L.rundenPlan(gez);const p=new Array(memes.length).fill(null);gez.forEach(i=>p[i]=0);for(const g of plan)L.mischen(g).forEach((i,pos)=>p[i]+=3-pos);Z.push([L.zWerte(D,p),p]);}
const ids=sysName==='bigfive'?S.achsen.map(a=>a.id):S.typen.map(t=>t.id);
function vert(){const c={};S.typen.forEach(t=>c[t.id]=0);for(const [z,p] of Z)c[L.typVon(D,z,p).id]++;return c;}
const ziel=Z.length/S.typen.length;
for(let it=0;it<25;it++){const c=vert();
  if(sysName==='bigfive'){S.achsen.forEach(a=>{const n=(c[a.id+'+']+c[a.id+'-'])/2;D.faktor[a.id]=(D.faktor[a.id]||1)*Math.pow(ziel/n,0.25);});}
  else S.typen.forEach(t=>{D.faktor[t.id]=(D.faktor[t.id]||1)*Math.pow(ziel/Math.max(1,c[t.id]),0.25);});}
const c=vert();const f={};for(const k in D.faktor)f[k]=+D.faktor[k].toFixed(3);
console.log(JSON.stringify(f));console.log(Object.entries(c).map(([k,v])=>k+':'+(v/Z.length*100).toFixed(1)).join(' '));
