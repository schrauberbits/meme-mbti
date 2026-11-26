// ===== Gemeinsame Rechnung (wird in die Seite eingebettet und von sim.js getestet) =====
const MERKMALE=['O','C','E','A','N'];
function mischen(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// 10 Runden à 4: jedes Meme genau zweimal, kein Paar zweimal in einer Gruppe, kein Meme in zwei Runden hintereinander
function rundenPlan(idx){
  const n=idx.length,G=n/4;
  for(let t=0;t<20000;t++){
    const a=mischen(idx),b=mischen(idx),g=[];
    for(let k=0;k<G;k++)g.push(a.slice(k*4,k*4+4));
    for(let k=0;k<G;k++)g.push(b.slice(k*4,k*4+4));
    const paare=new Set();let ok=true;
    for(const r of g){for(let x=0;x<4&&ok;x++)for(let y=x+1;y<4;y++){const k=Math.min(r[x],r[y])+'-'+Math.max(r[x],r[y]);if(paare.has(k)){ok=false;break;}paare.add(k);}if(!ok)break;}
    if(!ok)continue;
    for(let s=0;s<200;s++){const o=mischen(g);let gut=true;for(let k=1;k<o.length;k++)if(o[k].some(i=>o[k-1].includes(i))){gut=false;break;}if(gut)return o;}
  }
  throw new Error('kein Rundenplan');
}
// Hauptrichtung eines Memes, z. B. "E+"
function pol(m){let k='O',v=0;for(const [a,b] of Object.entries(m.w))if(Math.abs(b)>Math.abs(v)){k=a;v=b;}return k+(v>0?'+':'-');}
// Aus dem Pool je Richtung 2 Memes ziehen (10 Richtungen × 2 = 20)
function ziehen(D){
  const nach={};D.memes.forEach((m,i)=>{(nach[pol(m)]=nach[pol(m)]||[]).push(i);});
  return Object.keys(nach).sort().flatMap(k=>mischen(nach[k]).slice(0,2));
}
// p[i] = Summe der zwei Platzpunkte (0–6), null = in diesem Test nicht gezeigt. z je Merkmal zwischen −1,5 und +1,5
function zWerte(D,p){
  const z={},nur=D.nurHaupt;
  MERKMALE.forEach(k=>{let s=0,w=0;D.memes.forEach((m,i)=>{if(p[i]===null||p[i]===undefined)return;let g=m.w[k]||0;if(nur&&pol(m)[0]!==k)g=0;s+=g*(p[i]/2-1.5);w+=Math.abs(g);});z[k]=w?s/w:0;});
  return z;
}
const begrenzt=x=>Math.max(-1,Math.min(1,x));
const prozentVon=(z,S)=>Math.round(50+50*begrenzt(z/(S||1)));
function enneaWerte(D,z){const f=D.faktor||{};return D.typen.map(t=>{const v=MERKMALE.map(k=>t.p[k]||0);const n=Math.hypot(...v)||1;return {t,s:MERKMALE.reduce((s,k,i)=>s+z[k]*v[i],0)/n*(f[t.id]||1)};}).sort((a,b)=>b.s-a.s);}
function typVon(D,z,p){
  const f=D.faktor||{};
  if(D.system==='bigfive'){
    let best=null,bw=-1;
    D.achsen.forEach(a=>{const v=Math.abs(z[a.id])*(f[a.id]||1);if(v>bw+1e-12){bw=v;best=a.id+(z[a.id]>0||(z[a.id]===0&&gleichstand(p,a.id))?'+':'-');}});
    return D.typen.find(t=>t.id===best);
  }
  if(D.system==='mbti'){
    const id=D.achsen.map(a=>{const v=z[a.quelle];return v>0||(v===0&&gleichstand(p,a.id))?a.hi:a.lo;}).join('');
    return D.typen.find(t=>t.id===id);
  }
  return enneaWerte(D,z)[0].t;
}
// Gleichstand: aus dem Ergebnis selbst entschieden (gleiches Ergebnis → gleicher Typ), ohne Seite zu bevorzugen
function gleichstand(p,key){let h=key.charCodeAt(0);for(let i=0;i<p.length;i++)h=(h*31+(p[i]===null?9:p[i])*7+i)%1000003;return h%2===0;}
// Richtung des Typs je Merkmal (für „Darauf beruht dein Ergebnis“)
function typRichtung(D,ty){
  const r={O:0,C:0,E:0,A:0,N:0};
  if(D.system==='bigfive'){r[ty.id[0]]=ty.id[1]==='+'?1:-1;}
  else if(D.system==='mbti'){D.achsen.forEach((a,k)=>{r[a.quelle]=ty.id[k]===a.hi?1:-1;});}
  else MERKMALE.forEach(k=>r[k]=ty.p[k]||0);
  return r;
}
if(typeof module!=='undefined')module.exports={ziehen,pol,rundenPlan,zWerte,typVon,enneaWerte,prozentVon,typRichtung,mischen};
