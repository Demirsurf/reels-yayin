// Sörfçü maskot: bir kez tanımlı, pozlar yalnız sayı ve kelimelerle verilir. Orijin: ayakların arası.
// kol/bacak: [üst açı, alt açı] derece; 0 = aşağı, + = ekranın sağı, 180 = yukarı.
(function(){
const INK='#1C1B19',ACC='#E8452C',YEL='#F6C64A',PAP='#F3EDE4';
const D=a=>a*Math.PI/180,f=n=>n.toFixed(1);
function uzuv(x,y,[a,b],l1,l2){const ex=x+Math.sin(D(a))*l1,ey=y+Math.cos(D(a))*l1;return{x,y,ex,ey,hx:ex+Math.sin(D(b))*l2,hy:ey+Math.cos(D(b))*l2};}
const yol=u=>`M${f(u.x)} ${f(u.y)} L${f(u.ex)} ${f(u.ey)} L${f(u.hx)} ${f(u.hy)}`;
const S=(d,w,c=INK,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tahta=(x,y,r=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${r})">${S('M0 -250 C62 -170 66 120 34 232 Q0 262 -34 232 C-66 120 -62 -170 0 -250Z',9,INK,ACC)}${S('M0 -226 L0 236',9,YEL)}</g>`;
const telefon=(x,y,r=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${r})"><rect x="-36" y="-66" width="72" height="126" rx="14" fill="${INK}"/><rect x="-27" y="-54" width="54" height="98" rx="5" fill="#fff"/>${S('M-22 20 Q-10 4 0 18 T22 16',6,ACC)}</g>`;
function goz(x,t){
  if(t==='mutlu')return S(`M${x-17} 12 Q${x} -16 ${x+17} 12`,10);
  if(t==='kisik')return S(`M${x-17} 0 L${x+17} 0`,10);
  if(t==='saskin')return `<circle cx="${x}" cy="0" r="24" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="${x}" cy="0" r="8" fill="${INK}"/>`;
  const dx=t==='sag'?9:t==='sol'?-9:0;return `<ellipse cx="${x+dx}" cy="0" rx="12" ry="18" fill="${INK}"/><circle cx="${x+dx+4}" cy="-7" r="4" fill="#fff"/>`;}
const AGIZ={gulus:S('M-26 0 Q0 26 26 0',8),buyuk:S('M-34 -4 Q0 4 34 -4 Q28 40 0 40 Q-28 40 -34 -4Z',7,INK,ACC),o:`<ellipse cx="0" cy="12" rx="15" ry="20" fill="${INK}"/>`,duz:S('M-20 6 L20 2',8)};
window.sorfcu=function(p={}){
  const P=Object.assign({kol:[[-28,-14],[28,14]],bacak:[[-10,-6],[10,6]],goz:'acik',agiz:'gulus',egim:0,bas:0,y:0,tut:null,onde:true,kask:null},p);
  const k0=uzuv(-54,-232,P.kol[0],66,62),k1=uzuv(54,-232,P.kol[1],66,62),b0=uzuv(-28,-112,P.bacak[0],52,52),b1=uzuv(28,-112,P.bacak[1],52,52);
  const kol=k=>S(yol(k),44,PAP)+S(yol(k),30)+`<circle cx="${f(k.hx)}" cy="${f(k.hy)}" r="21" fill="#fff" stroke="${INK}" stroke-width="8"/>`;
  const ayak=(b,s)=>S(yol(b),34)+`<ellipse cx="${f(b.hx+s*12)}" cy="${f(b.hy+2)}" rx="31" ry="16" fill="#fff" stroke="${INK}" stroke-width="8"/>`;
  const arka=P.tut==='tahta'?tahta(k0.hx-18,k0.hy-62,-4):'';
  const on=P.tut==='telefon'?telefon(k1.hx,k1.hy-34,8):'';
  const govde=S('M-60 -226 Q-64 -252 -34 -254 L34 -254 Q64 -252 60 -226 L46 -108 Q0 -90 -46 -108Z',8,INK,INK)+S('M0 -250 L0 -168',7,'#fff');
  const kafa=`<g transform="translate(0 -262) rotate(${P.bas}) translate(0 -112)">
   ${S('M-98 4 C-98 76 -56 108 0 108 C56 108 98 76 98 4 C98 -60 60 -104 0 -104 C-60 -104 -98 -60 -98 4Z',9,INK,'#fff')}
   ${P.kask?S('M-106 2 C-110 -76 -62 -128 0 -128 C62 -128 110 -76 106 2 Q0 -42 -106 2Z',9,INK,P.kask)+S('M0 -126 L0 -24',7):`${S('M-102 26 C-126 -4 -124 -46 -112 -66 L-146 -78 C-122 -94 -106 -104 -92 -114 L-112 -146 C-80 -142 -58 -142 -40 -138 L-34 -172 C-12 -158 6 -148 20 -138 L52 -160 C56 -142 62 -130 72 -118 L112 -122 C108 -102 108 -88 112 -72 C126 -46 126 -4 102 26 C96 -8 88 -30 74 -48 L58 -26 L36 -56 L10 -28 L-14 -58 L-42 -28 L-60 -52 C-84 -34 -96 -8 -102 26Z',9,INK,YEL)}
   <g transform="translate(0 -84) rotate(-4)">${S('M-88 4 Q0 -18 88 4',9)}<rect x="-66" y="-22" width="56" height="36" rx="14" fill="${INK}"/><rect x="10" y="-22" width="56" height="36" rx="14" fill="${INK}"/>${S('M-52 -8 L-42 -14 M24 -8 L34 -14',5,'#fff')}</g>`}
   <g transform="translate(0 14)">${goz(-40,P.goz)}${goz(40,P.goz)}</g><g transform="translate(0 56)">${AGIZ[P.agiz]}</g></g>`;
  return `<g transform="translate(0 ${P.y}) rotate(${P.egim})">${arka}${ayak(b0,-1)}${ayak(b1,1)}${P.onde?'':kol(k0)+kol(k1)}${govde}${kafa}${P.onde?kol(k0)+kol(k1):''}${on}</g>`;};
window.POZ={
 dur:{kol:[[-40,-30],[30,12]],tut:'tahta'},
 goster:{kol:[[-28,-14],[98,104]],goz:'sag',agiz:'buyuk',bas:4},
 sevin:{kol:[[-112,-158],[112,158]],bacak:[[-34,8],[34,-8]],goz:'mutlu',agiz:'buyuk',y:-50},
 sas:{kol:[[-70,-160],[70,160]],goz:'saskin',agiz:'o'},
 telefon:{kol:[[-28,-14],[62,150]],goz:'sag',agiz:'gulus',bas:5,tut:'telefon'},
 sorf:{kol:[[-62,40],[104,112]],bacak:[[-52,16],[20,16]],goz:'kisik',agiz:'buyuk',egim:-14,bas:10}};
// Windsurf takımı: tahta + yelken; pozdaki sörfçü üstüne biner
window.windsurf=function(poz='sorf',yelken=ACC,bant=YEL){return `<g>${S('M-250 14 Q-235 46 -180 46 L190 46 Q262 40 290 -4 Q200 14 120 14Z',9,INK,'#fff')}
 ${S('M110 16 L196 -640',14)}${S('M194 -628 C330 -480 392 -270 330 -96 Q230 -118 130 -96 Z',9,INK,yelken)}
 ${S('M178 -470 Q250 -450 322 -408 M162 -340 Q260 -318 350 -290',7)}${S('M62 -268 L340 -212',20)}${S('M62 -268 L340 -212',9,bant)}<g transform="translate(-40 14)">${sorfcu(typeof poz==='string'?POZ[poz]:poz)}</g></g>`;};
})();
