const L=require('./logik.js');const fs=require('fs');
const memes=JSON.parse(fs.readFileSync('memes.json')).memes;
const sysName=process.argv[2], faktor=JSON.parse(process.argv[3]||'{}'), modus=process.argv[4]||'zufall';
const S=JSON.parse(fs.readFileSync('systeme/'+sysName+'.json'));
const D={system:sysName,memes,achsen:S.achsen,typen:S.typen,faktor,nurHaupt:process.argv[5]==='haupt'};
const K=['O','C','E','A','N'];const cnt={};let treffer=0;const RUNS=+process.env.RUNS||6000;
function randn(){return Math.sqrt(-2*Math.log(Math.random()))*Math.cos(2*Math.PI*Math.random());}
for(let r=0;r<RUNS;r++){
  const gez=L.ziehen(D);const plan=L.rundenPlan(gez);const p=new Array(memes.length).fill(null);gez.forEach(i=>p[i]=0);
  const lat={};K.forEach(k=>lat[k]=randn());
  for(const g of plan){let o;
    if(modus==='zufall')o=L.mischen(g);
    else o=g.slice().sort((a,b)=>u(b)-u(a));
    o.forEach((i,pos)=>p[i]+=3-pos);}
  function u(i){return K.reduce((s,k)=>s+(memes[i].w[k]||0)*lat[k],0)+randn()*0.8;}
  const z=L.zWerte(D,p);const ty=L.typVon(D,z,p);cnt[ty.id]=(cnt[ty.id]||0)+1;
  if(sysName==='bigfive'&&modus!=='zufall'){let b=K.reduce((a,k)=>Math.abs(lat[k])>Math.abs(lat[a])?k:a,'O');if(ty.id===b+(lat[b]>0?'+':'-'))treffer++;}
  if(sysName==='mbti'&&modus!=='zufall'){const id=S.achsen.map(a=>lat[a.quelle]>0?a.hi:a.lo).join('');if(ty.id===id)treffer++;}
}
const out=Object.entries(cnt).sort().map(([k,v])=>k+':'+(v/RUNS*100).toFixed(1));
console.log(modus,out.join(' '),treffer?('treffer '+(treffer/RUNS*100).toFixed(1)+'%'):'');
