// ================= Texte =================
const U=D.ui;
const T={
 de:{facts:["Ohne Anmeldung","Kostenlos","Etwa 4 Minuten","Deine Auswahl bleibt auf deinem Gerät"],
  howE:"Ablauf",howT:"So funktioniert der Test",how:["In jeder der 10 Runden siehst du links 4 bekannte Memes.","Ordne sie rechts danach, wie gut sie dich beschreiben – Platz 1 passt am besten.",U.de.how3],
  typenE:"Ergebnisse",seite:(n)=>"Runde "+n+" von 10",hint:"Antippen oder nach rechts ziehen",
  pool:"Memes",ziel:"Beschreibt mich",platz:["Am besten","Platz 2","Platz 3","Am wenigsten"],weiter:"Weiter",fertig:"Ergebnis anzeigen",reset:"Zurücksetzen",
  warum:"Darauf beruht dein Ergebnis",plus:"Stärke",acht:"Vorsicht",story:"Story-Bild teilen",vs:"Freunde vergleichen lassen",kopier:"Link kopieren",rang:"Deine vollständige Rangfolge",nochmal:"Test neu starten",
  vsBanner:(n)=>"Jemand hat dir sein Ergebnis geschickt: <strong>"+n+"</strong>. Mach den Test und sieh, wie ähnlich ihr euch seid.",
  vsT:"So ähnlich seid ihr euch",vsBeide:"Beschreibt euch beide:",vsStreit:"Hier seid ihr verschieden:",vsFreund:"Dein Gegenüber ist",
  shareText:(n)=>"Ich bin "+n+". Und du?",vsText:(n)=>"Ich bin "+n+". Mach den Meme-Test – wie ähnlich sind wir uns?",
  kopiert:"Link kopiert.",kopierFehl:"Kopieren nicht möglich – Link gedrückt halten:",geladen:"Bild gespeichert – jetzt in deiner Story posten.",
  storyFuss:"Welcher Typ bist du?",lang:"English",gewinner:"zweimal weit oben",modellHinweis:"Ein Spaßtest mit Memes, kein wissenschaftlich geprüfter Persönlichkeitstest. ",
  favs:"MEMES, DIE MICH BESCHREIBEN"},
 en:{facts:["No sign-up","Free","About 4 minutes","Your choices stay on your device"],
  howE:"How it works",howT:"How the test works",how:["In each of the 10 rounds you see 4 well-known memes on the left.","Rank them on the right by how well they describe you – spot 1 fits best.",U.en.how3],
  typenE:"Results",seite:(n)=>"Round "+n+" of 10",hint:"Tap or drag to the right",
  pool:"Memes",ziel:"Describes me",platz:["Best","Spot 2","Spot 3","Least"],weiter:"Next",fertig:"Show result",reset:"Reset",
  warum:"What your result is based on",plus:"Strength",acht:"Careful",story:"Share story picture",vs:"Let friends compare",kopier:"Copy link",rang:"Your full ranking",nochmal:"Restart test",
  vsBanner:(n)=>"Someone sent you their result: <strong>"+n+"</strong>. Take the test and see how similar you are.",
  vsT:"How similar you are",vsBeide:"Describes you both:",vsStreit:"Where you differ:",vsFreund:"Your friend is",
  shareText:(n)=>"I'm "+n+". What about you?",vsText:(n)=>"I'm "+n+". Take the meme test – how similar are we?",
  kopiert:"Link copied.",kopierFehl:"Copy failed – long-press the link:",geladen:"Picture saved – now post it to your story.",
  storyFuss:"Which type are you?",lang:"Deutsch",gewinner:"ranked high twice",modellHinweis:"A fun test with memes, not a scientifically validated personality test. ",
  favs:"MEMES THAT DESCRIBE ME"}
};
// ================= Grundlagen =================
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let L=START_LANG;
try{const pl=new URLSearchParams(location.search).get('lang');if(pl==='de'||pl==='en')L=pl;}catch(e){}
const t=()=>T[L];
const M=D.memes, N=M.length;
const memeIdx={};M.forEach((m,i)=>memeIdx[m.id]=i);
const S_PROZENT=0.8;
const typTitel=ty=>D.system==='mbti'?ty.id+' · '+ty[L].name:ty[L].name;
// ================= Kennung (ref) und Zählung =================
const params=new URLSearchParams(location.search);
const REF=(params.get('ref')||'direkt').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,40)||'direkt';
const REF_W=REF.endsWith('-w')?REF:REF+'-w';
const gezaehlt={};
let warteschlange=[],sendetGerade=false;
function senden(path,title){warteschlange.push([path,title]);if(!sendetGerade)abarbeiten(0);}
function abarbeiten(versuch){
  sendetGerade=true;
  if(!warteschlange.length){sendetGerade=false;return;}
  let ok=false;try{ok=!!(window.goatcounter&&window.goatcounter.count);}catch(e){}
  if(!ok){if(versuch<40)setTimeout(()=>abarbeiten(versuch+1),250);else{warteschlange=[];sendetGerade=false;}return;}
  const [path,title]=warteschlange.shift();
  try{window.goatcounter.count({path,title,event:true});}catch(e){}
  setTimeout(()=>abarbeiten(0),60);
}
function zaehle(art,einmal=true){const key=D.system+'-'+art+'--'+REF;if(einmal&&gezaehlt[key])return;gezaehlt[key]=1;senden(key,D.system+': '+art+' ('+REF+')');}
// Turnier der Memes: je gezeigtem Meme „gezeigt“ beim Start und „fertig“ am Ende
function turnier(art){const key='t-'+art;if(gezaehlt[key])return;gezaehlt[key]=1;gezogen.forEach(i=>senden('turnier-'+D.system+'-'+art+'-'+M[i].id,'Turnier '+art+': '+M[i].name));}
// ================= Zustand =================
let gezogen=[], seiten=[], seite=0, reihe=[null,null,null,null], punkte=new Array(N).fill(null), vsCode=null;
const gueltig=c=>typeof c==='string'&&/^[0-6x]{10,120}$/.test(c)&&(c.match(/[0-6]/g)||[]).length>=12;
const code=p=>p.map(v=>v===null?'x':String(v)).join('');
const vonCode=c=>{const a=new Array(N).fill(null);for(let i=0;i<N&&i<c.length;i++)a[i]=c[i]==='x'?null:Number(c[i]);return a;};
function hashWerte(){const h=new URLSearchParams(location.hash.slice(1));return {vs:h.get('vs'),r:h.get('r')};}
function auswertung(p){const z=zWerte(D,p);return {z,ty:typVon(D,z,p)};}
// Balken je System: [{l: links, r: rechts, v: Prozent für links}]
function balken(z){
  if(D.system==='bigfive')return D.achsen.map(a=>{const v=prozentVon(z[a.id],S_PROZENT);return {titel:a[L],l:a[L+'_hi'],r:a[L+'_lo'],v};});
  if(D.system==='mbti')return D.achsen.map(a=>{const v=prozentVon(z[a.quelle],S_PROZENT);return {titel:a.hi+' / '+a.lo,l:a.hi+' · '+a[L+'_hi'],r:a.lo+' · '+a[L+'_lo'],v};});
  return enneaWerte(D,z).slice(0,3).map(x=>({titel:x.t[L].name,v:prozentVon(x.s,S_PROZENT),einfach:true}));
}
// ================= Darstellung =================
// Bild: erst die hochgeladene Datei im gemeinsamen Ordner, dann (falls frei) imgflip, sonst neutrale Karte
function ersatzHtml(m){return '<div class=ersatz><b>'+esc(m.name)+'</b><span>'+esc(m[L])+'</span></div>';}
function bildHtml(m,cover){
  const quellen=[D.bilder_basis+m.datei];if(m.img)quellen.push(m.img);
  return '<img src="'+esc(quellen[0])+'" data-q="'+esc(quellen.slice(1).join('|'))+'" data-m="'+esc(m.id)+'" alt="'+esc(m.name)+'" referrerpolicy="no-referrer" decoding="async"'+(cover?' style="object-fit:cover"':'')+' onerror="bildFehler(this)">';
}
function bildFehler(img){const q=(img.dataset.q||'').split('|').filter(Boolean);if(q.length){img.dataset.q=q.slice(1).join('|');img.src=q[0];return;}const m=M[memeIdx[img.dataset.m]];img.outerHTML=ersatzHtml(m);}
function memeHtml(i){const m=M[i];return '<div class="meme" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(m.name)+'"><div class="bild">'+bildHtml(m)+'</div><div class="nm">'+esc(m.name)+'</div></div>';}
function typUrl(ty){return D.basis+(L==='de'?'typ/'+ty.slug_de+'/':'en/type/'+ty.slug_en+'/');}
// ================= Sprache =================
function texte(){
  const x=t(),u=U[L];
  document.documentElement.lang=L;
  $('t-eyebrow').textContent=u.eyebrow;$('t-h1').textContent=u.h1;$('t-sub').textContent=u.sub;
  $('t-facts').innerHTML=x.facts.map(s=>'<span>'+esc(s)+'</span>').join('');
  $('t-howE').textContent=x.howE;$('t-howT').textContent=x.howT;$('t-how').innerHTML=x.how.map((s,k)=>'<div class="step"><b>'+(k+1)+'</b><p>'+esc(s)+'</p></div>').join('');
  $('t-typenE').textContent=x.typenE;$('t-typenT').textContent=u.typenT;
  $('t-typen').innerHTML=D.typen.map(ty=>{const m=M[memeIdx[ty.meme]];return '<a class="tcard" href="'+esc(typUrl(ty))+'"><div class="th">'+bildHtml(m,true)+'</div><div class="t">'+esc(typTitel(ty))+'<small>'+esc(m.name)+'</small></div></a>';}).join('');
  $('t-hint').textContent=x.hint;$('t-pool').textContent=x.pool;$('t-ziel').textContent=x.ziel;$('resetBtn').textContent=x.reset;
  $('t-dein').textContent=u.dein;$('t-achsen').textContent=u.achsenT;$('t-warum').textContent=x.warum;$('t-plus').textContent=x.plus;$('t-acht').textContent=x.acht;
  $('storyBtn').textContent=x.story;$('vsBtn').textContent=x.vs;$('kopierBtn').textContent=x.kopier;$('t-rang').textContent=x.rang;$('nochmalBtn').textContent=x.nochmal;
  $('langBtn').textContent=x.lang;
  if(vsCode){const ty=auswertung(vonCode(vsCode)).ty;$('vsBanner').innerHTML=x.vsBanner(esc(typTitel(ty)));$('vsBanner').classList.remove('hide');}
  $('fuss').innerHTML=L==='de'?FUSS_DE:FUSS_EN;
  if(!$('s-sort').classList.contains('hide'))zeichnen();
  if(!$('s-erg').classList.contains('hide'))ergebnisZeigen();
}
$('langBtn').onclick=()=>{L=L==='de'?'en':'de';texte();};
// ================= Ablauf =================
function zeige(id){['s-sort','s-erg'].forEach(s=>$(s).classList.toggle('hide',s!==id));$('info').classList.toggle('hide',id==='s-erg');}
function neu(){
  gezogen=ziehen(D);seiten=rundenPlan(gezogen);
  seite=0;punkte=new Array(N).fill(null);gezogen.forEach(i=>punkte[i]=0);reihe=[null,null,null,null];
  delete gezaehlt['t-gezeigt'];delete gezaehlt['t-fertig'];
  zeige('s-sort');zeichnen();
}
function zeichnen(){
  const x=t(),R=seiten.length;
  $('seiteTxt').textContent=x.seite(seite+1);
  $('prog').style.width=((seite+(reihe.filter(v=>v!==null).length/4))/R*100)+'%';
  $('poolListe').innerHTML=seiten[seite].map(i=>reihe.includes(i)?'<div class="feld leer"></div>':'<div class="feld">'+memeHtml(i)+'</div>').join('');
  $('zielListe').innerHTML=reihe.map((i,pos)=>i===null?'<div class="feld" data-pos="'+pos+'"><div class="platzlabel"><b>'+(pos+1)+'</b>'+esc(x.platz[pos])+'</div></div>':'<div class="feld voll" data-pos="'+pos+'"><span class="nr">'+(pos+1)+'</span>'+memeHtml(i)+'</div>').join('');
  const voll=reihe.every(v=>v!==null);
  $('weiterBtn').textContent=seite<R-1?x.weiter:x.fertig;$('weiterBtn').disabled=!voll;
  const leer=reihe.every(v=>v===null);
  $('resetBtn').classList.toggle('hide',leer);$('t-hint').classList.toggle('hide',!leer);
}
function ablegen(i,pos){
  const von=reihe.indexOf(i);const alt=reihe[pos];
  if(von===pos)return;
  if(von>=0)reihe[von]=alt;
  reihe[pos]=i;
  zaehle('start');zaehle('nutzung');turnier('gezeigt');zeichnen();
}
function zurueck(i){const von=reihe.indexOf(i);if(von<0)return;reihe[von]=null;zeichnen();}
function seiteFertig(){
  if(!reihe.every(v=>v!==null))return;
  reihe.forEach((i,pos)=>{punkte[i]+=3-pos;});
  if(seite<seiten.length-1){seite++;reihe=[null,null,null,null];zeichnen();const top=$('seiteTxt').getBoundingClientRect().top+window.scrollY-80;if(window.scrollY>top)window.scrollTo({top,behavior:'smooth'});}
  else{const c=code(punkte);try{history.replaceState(null,'',location.pathname+location.search+'#r='+c+(vsCode?'&vs='+vsCode:''));}catch(e){}zaehle('fertig');turnier('fertig');if(vsCode)zaehle('vergleich');zeige('s-erg');ergebnisZeigen();window.scrollTo(0,0);}
}
$('weiterBtn').onclick=seiteFertig;
$('resetBtn').onclick=()=>{reihe=[null,null,null,null];zeichnen();};
$('nochmalBtn').onclick=()=>{try{history.replaceState(null,'',location.pathname+location.search+(vsCode?'#vs='+vsCode:''));}catch(e){}neu();window.scrollTo(0,0);};
// ================= Ziehen und Tippen =================
let zug=null;
const board=document.querySelector('.board');
board.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.meme');if(!el)return;
  const r=el.getBoundingClientRect();
  zug={el,i:+el.dataset.i,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,h:r.height,aktiv:false,id:e.pointerId,ziel:null};
  try{el.setPointerCapture(e.pointerId);}catch(_){}
});
board.addEventListener('pointermove',e=>{
  if(!zug||e.pointerId!==zug.id)return;
  if(!zug.aktiv){if(Math.hypot(e.clientX-zug.x0,e.clientY-zug.y0)<8)return;zug.aktiv=true;
    zug.el.classList.add('ziehen');zug.el.style.width=zug.w+'px';zug.el.style.height=zug.h+'px';}
  zug.el.style.left=(e.clientX-zug.dx)+'px';zug.el.style.top=(e.clientY-zug.dy)+'px';
  const unter=document.elementFromPoint(e.clientX,e.clientY);
  const feld=unter&&unter.closest?unter.closest('#zielListe .feld'):null;
  const pool=unter&&unter.closest?unter.closest('#pool'):null;
  document.querySelectorAll('#zielListe .feld').forEach(f=>f.classList.toggle('drop',f===feld));
  $('pool').classList.toggle('drop',!!pool&&reihe.includes(zug.i));
  zug.ziel=feld?{pos:+feld.dataset.pos}:(pool?{pool:true}:null);
  e.preventDefault();
});
function zugEnde(e,abbruch){
  if(!zug||(e&&e.pointerId!==zug.id))return;
  const z=zug;zug=null;
  document.querySelectorAll('#zielListe .feld').forEach(f=>f.classList.remove('drop'));$('pool').classList.remove('drop');
  if(z.aktiv){
    z.el.classList.remove('ziehen');z.el.style.cssText='';
    if(!abbruch&&z.ziel&&z.ziel.pos!==undefined)ablegen(z.i,z.ziel.pos);
    else if(!abbruch&&z.ziel&&z.ziel.pool)zurueck(z.i);
    else zeichnen();
  }else tippen(z.i);
}
board.addEventListener('pointerup',e=>zugEnde(e,false));
board.addEventListener('pointercancel',e=>zugEnde(e,true));
function tippen(i){
  if(reihe.includes(i)){zurueck(i);return;}
  const frei=reihe.indexOf(null);if(frei>=0)ablegen(i,frei);
}
board.addEventListener('click',e=>{if(e.detail===0){const m=e.target.closest('.meme');if(m)tippen(+m.dataset.i);}});
board.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const m=e.target.closest('.meme');if(m){e.preventDefault();tippen(+m.dataset.i);}}});
// ================= Ergebnis =================
function aktuellerCode(){const h=hashWerte();return gueltig(h.r)?h.r:code(punkte);}
// Memes, die das Ergebnis tragen: weit oben eingeordnet und in Richtung des Typs
function top3(p,ty){const r=typRichtung(D,ty);const v=i=>MERKMALE.reduce((s,k)=>s+(M[i].w[k]||0)*r[k],0);return M.map((m,i)=>i).filter(i=>p[i]!==null&&v(i)>0).sort((a,b)=>(p[b]-p[a])||(v(b)-v(a))).slice(0,3);}
function balkenHtml(b){
  if(b.einfach)return '<div class="ax"><div class="l"><b>'+esc(b.titel)+'</b><span>'+b.v+' %</span></div><div class="b"><i style="width:'+b.v+'%"></i></div></div>';
  return '<div class="ax"><div class="l"><b>'+esc(b.titel)+'</b><span>'+(b.v>=50?esc(b.l)+' '+b.v:esc(b.r)+' '+(100-b.v))+' %</span></div><div class="b"><i style="width:'+b.v+'%"></i></div><div class="zwei"><span>'+esc(b.l)+'</span><span>'+esc(b.r)+'</span></div></div>';
}
function ergebnisZeigen(){
  const x=t();const p=vonCode(aktuellerCode());const {z,ty}=auswertung(p);const mm=M[memeIdx[ty.meme]];
  $('ergName').textContent=typTitel(ty);$('ergText').textContent=ty[L].text;
  $('ergMeme').innerHTML=bildHtml(mm);
  $('ergPlus').textContent=ty[L].plus;$('ergAcht').textContent=ty[L].achtung;
  $('achsen').innerHTML=balken(z).map(balkenHtml).join('');
  $('warum').innerHTML=top3(p,ty).map(i=>{const m=M[i];return '<li><div class="th">'+bildHtml(m,true)+'</div><div><strong>'+esc(m.name)+'</strong><small>'+esc(m[L])+'</small></div></li>';}).join('');
  const order=M.map((m,i)=>i).filter(i=>p[i]!==null).sort((a,b)=>p[b]-p[a]||a-b);
  $('rangliste').innerHTML=order.map(i=>'<li>'+esc(M[i].name)+' <span class="muted">('+p[i]+'/6)</span></li>').join('');
  if(vsCode){
    const q=vonCode(vsCode);const zq=zWerte(D,q);const tq=typVon(D,zq,q);
    const axDiff=MERKMALE.reduce((s,k)=>s+Math.abs(z[k]-zq[k]),0)/MERKMALE.length;
    const wert=Math.max(0,Math.min(100,Math.round(100*(1-axDiff/0.8))));
    const beide=M.filter((m,i)=>p[i]!==null&&q[i]!==null&&p[i]>=5&&q[i]>=5).map(m=>m.name);
    const streit=M.filter((m,i)=>p[i]!==null&&q[i]!==null&&Math.abs(p[i]-q[i])>=4).map(m=>m.name);
    $('vergleich').innerHTML='<div class="eyebrow">'+esc(x.vsT)+'</div><div class="zahl">'+wert+' %</div><p class="muted">'+esc(x.vsFreund)+' <strong>'+esc(typTitel(tq))+'</strong></p>'+(beide.length?'<p><strong>'+esc(x.vsBeide)+'</strong> '+esc(beide.join(', '))+'</p>':'')+(streit.length?'<p><strong>'+esc(x.vsStreit)+'</strong> '+esc(streit.join(', '))+'</p>':'');
    $('vergleich').classList.remove('hide');
  }else $('vergleich').classList.add('hide');
}
function teilenUrl(){
  const c=aktuellerCode();const ty=auswertung(vonCode(c)).ty;
  return typUrl(ty)+'?ref='+encodeURIComponent(REF_W)+'#vs='+c;
}
function meldung(s){$('msg').textContent=s;}
async function kopieren(text){
  try{await navigator.clipboard.writeText(text);meldung(t().kopiert);return true;}catch(e){}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();if(ok){meldung(t().kopiert);return true;}}catch(e){}
  $('msg').innerHTML=esc(t().kopierFehl)+'<br><span style="user-select:all;word-break:break-all">'+esc(text)+'</span>';return false;
}
$('vsBtn').onclick=async()=>{
  const ty=auswertung(vonCode(aktuellerCode())).ty;const url=teilenUrl();zaehle('teilen',false);
  if(navigator.share){try{await navigator.share({title:U[L].marke,text:t().vsText(typTitel(ty)),url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  kopieren(t().vsText(typTitel(ty))+' '+url);
};
$('kopierBtn').onclick=()=>{zaehle('teilen',false);kopieren(teilenUrl());};
// ================= Story-Bild (nur eigene Grafik, keine fremden Bilder) =================
function storyCanvas(){
  const x=t();const p=vonCode(aktuellerCode());const {z,ty}=auswertung(p);
  const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const F='Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  g.fillStyle='#f6f6f4';g.fillRect(0,0,W,H);
  g.fillStyle='#111318';g.fillRect(0,0,W,620);
  g.fillStyle='#e4472b';g.fillRect(90,170,90,10);
  g.textAlign='left';g.fillStyle='#ffffff';g.font='600 40px '+F;g.fillText(U[L].storyKopf,90,250);
  g.font='800 '+(typTitel(ty).length>22?84:100)+'px '+F;wrap(g,typTitel(ty),90,380,W-180,108);
  const bs=balken(z);const hoch=150+bs.length*112;
  g.fillStyle='#ffffff';rund(g,70,680,W-140,hoch,28);g.fill();g.strokeStyle='#e4e4e0';g.lineWidth=2;g.stroke();
  g.fillStyle='#6b7079';g.font='600 34px '+F;g.fillText(U[L].achsenT.toUpperCase(),130,760);
  bs.forEach((b,k)=>{const y=860+k*112;const txt=b.einfach?b.titel:(b.v>=50?b.l:b.r);const v=b.einfach?b.v:Math.max(b.v,100-b.v);
    g.textAlign='left';g.fillStyle='#111318';g.font='600 42px '+F;g.fillText(txt,130,y);
    g.textAlign='right';g.fillText(v+' %',W-130,y);g.fillStyle='#ececE8';rund(g,130,y+24,W-260,18,9);g.fill();g.fillStyle='#e4472b';rund(g,130,y+24,Math.max(18,(W-260)*(b.einfach?b.v:b.v)/100),18,9);g.fill();});
  const y0=680+hoch+90;
  g.textAlign='left';g.fillStyle='#6b7079';g.font='600 34px '+F;g.fillText(x.favs,90,y0);
  g.fillStyle='#111318';g.font='600 44px '+F;top3(p,ty).forEach((i,k)=>g.fillText((k+1)+'.  '+M[i].name,90,y0+80+k*70));
  g.fillStyle='#111318';g.fillRect(0,H-200,W,200);
  g.fillStyle='#ffffff';g.font='700 50px '+F;g.fillText(x.storyFuss,90,H-115);
  g.fillStyle='#bfc2c8';g.font='500 38px '+F;g.fillText(D.basis.replace(/^https?:\/\//,'').replace(/\/$/,''),90,H-60);
  return c;
}
function rund(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function wrap(g,text,x,y,max,lh){const w=text.split(' ');let line='',yy=y;w.forEach(wd=>{const test=line?line+' '+wd:wd;if(g.measureText(test).width>max&&line){g.fillText(line,x,yy);line=wd;yy+=lh;}else line=test;});g.fillText(line,x,yy);}
$('storyBtn').onclick=async()=>{
  zaehle('teilen',false);
  const ty=auswertung(vonCode(aktuellerCode())).ty;
  const blob=await new Promise(r=>storyCanvas().toBlob(r,'image/png'));
  if(!blob){meldung('PNG?');return;}
  const datei=new File([blob],D.system+'-typ.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[datei]})){try{await navigator.share({files:[datei],text:t().shareText(typTitel(ty))+' '+teilenUrl()});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=D.system+'-typ.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);meldung(t().geladen);
};
// ================= Start: der Test beginnt direkt auf der Hauptseite =================
(function init(){
  const h=hashWerte();
  if(gueltig(h.vs))vsCode=h.vs;
  neu();
  texte();
  if(gueltig(h.r)){punkte=vonCode(h.r);zeige('s-erg');ergebnisZeigen();}
})();
