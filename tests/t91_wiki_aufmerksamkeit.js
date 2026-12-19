/* Wikipedia-Aufmerksamkeit (wiki_aufmerksamkeit.js): Zuordnung ueber Wikidata ohne Raten, Aufrufe -> Merkmale nur aus Vortagen, Pruefung mit Huerde, Gegenprobe Rauschen, Mannschaftsstaende fuer kommende Spiele. */
var u=require('./umgebung.js'), W=require('../core/model/wiki_aufmerksamkeit.js'), A=require('../core/model/aufnahme.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function welt(seed, info){
  var r=rnd(seed), T=[], st=[], i; for(i=0;i<20;i++){ T.push('team'+String.fromCharCode(97+i)); st.push(r()*2-1); }
  var zeilen=[], id=0, start=Date.UTC(2016,7,1);
  for(var saison=0;saison<6;saison++) for(var spt=0;spt<38;spt++) for(var k=0;k<10;k++){
    var h=(k*2+spt)%20, g=(k*2+1+spt*3)%20; if(h===g) g=(g+1)%20;
    var d=new Date(start+(saison*300+spt*7)*86400000).toISOString().slice(0,10), diff=st[h]-st[g]+0.3, u1=r(), pH=1/(1+Math.exp(-(diff*1.6)));
    var y=u1<pH*0.75?0:(u1<pH*0.75+0.25?1:2);
    zeilen.push({ r:{ datum:d, heimKey:T[h], gastKey:T[g], heim:T[h], gast:T[g], id:'s'+(id++), rolle:(saison<4?'lernen':'pruefen'), zusatz:false }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, y:y });
  }
  var reihen={}, r2=rnd(seed+7); T.forEach(function(t,j){ reihen[t]={}; for(var dd=0;dd<2400;dd++){ var dat=new Date(Date.UTC(2016,5,1)+dd*86400000).toISOString().slice(0,10); reihen[t][dat]=Math.round(Math.exp(5+(info?0.3*st[j]:0)+3*(r2()-0.5))); } });
  return { zeilen:zeilen, reihen:reihen, T:T };
}
var opt={ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 };
(async function(){
u.block('Zuordnung ueber Wikidata, nichts raten');
function zl(id, lab, th, te, alt){ var o={ c:{ value:'http://www.wikidata.org/entity/'+id }, lab:{ value:lab } }; if(th) o.th={ value:th }; if(te) o.te={ value:te }; if(alt) o.alt={ value:alt }; return o; }
var jl={ de:[ zl('Q1','FC Bayern München','FC Bayern München','FC Bayern Munich','Bayern München'), zl('Q2','FC Bayern München','FC Bayern München (Frauen)',null,'Bayern München'),
              zl('Q3','Union','1. FC Union Berlin',null), zl('Q4','Union','SC Union',null), zl('Q5','Hamburger SV II','Hamburger SV II',null,'Hamburger SV') ],
         en:[ zl('Q9','Arsenal F.C.',null,'Arsenal F.C.') ] };
var zo=W.zuordnen(jl, [{ land:'de', name:'FC Bayern München', key:'bayernmunchen' },{ land:'de', name:'Union', key:'union' },{ land:'de', name:'Hamburger SV', key:'hamburg' },{ land:'en', name:'Arsenal F.C.', key:'arsenal' },{ land:'de', name:'Xyz', key:'xyz' }]);
u.pruef('Bayern: Frauenmannschaft faellt heraus, Artikel der deutschen Wikipedia', zo.zuordnung.bayernmunchen && zo.zuordnung.bayernmunchen.titel==='FC_Bayern_München' && zo.zuordnung.bayernmunchen.projekt==='de.wikipedia');
u.pruef('Gegenprobe: zwei Vereine gleichen Namens -> mehrdeutig, keiner zugeordnet (nicht raten)', !zo.zuordnung.union && zo.mehrdeutig.length===1);
u.pruef('Gegenprobe: Reserve wird der ersten Mannschaft nicht zugeordnet', !zo.zuordnung.hamburg);
u.pruef('Ohne Landes-Artikel: englische Wikipedia', zo.zuordnung.arsenal && zo.zuordnung.arsenal.projekt==='en.wikipedia' && zo.zuordnung.arsenal.titel==='Arsenal_F.C.');
u.pruef('Unbekannter Verein -> keiner', !zo.zuordnung.xyz && zo.keiner.indexOf('de: Xyz')>=0);
u.pruef('Aufrufe-Adresse nennt das Projekt', /\/de\.wikipedia\/all-access\/user\/FC_Bayern_M/.test(W.aufrufeUrl('FC_Bayern_München','20261201','de.wikipedia')));
u.pruef('Wikidata-Abfrage: Fussballverein, Land, Artikel', /Q476028/.test(decodeURIComponent(W.abfrageUrl('Q183','de'))) && /wd:Q183/.test(decodeURIComponent(W.abfrageUrl('Q183','de'))));
u.block('Aufrufe und Vortage');
var ab=W.aufrufeAus({ items:[{ timestamp:'2026120100', views:10 },{ timestamp:'2026120200', views:20 },{ timestamp:'kaputt', views:5 }] });
u.pruef('Aufrufe: kaputte Zeilen fallen weg, falsche Form -> null', Object.keys(ab).length===2 && ab['2026-12-02']===20 && W.aufrufeAus({ x:1 })===null);
var rh={}; for(var i=1;i<=100;i++){ rh[new Date(Date.UTC(2026,11,1)-i*86400000).toISOString().slice(0,10)]=100; } rh['2026-12-01']=100000;
u.pruef('Mittel nur aus Tagen STRENG VOR dem Spieltag (Spieltag selbst mit 100000 zaehlt nicht)', Math.abs(W.mittelVor(rh,'2026-12-01',7)-100)<1e-9);
u.pruef('Gegenprobe: zu wenige Tage -> null', W.mittelVor({ '2026-11-30':5 },'2026-12-01',7)===null);
u.block('Pruefung');
var w1=welt(5,true), ctx={ zeilen:w1.zeilen, basis:[], stichtag:'2100-01-01' };
var a1=W.auswerten(ctx, w1.reihen, null, '2022-06-02', opt);
u.pruef('Aufmerksamkeit mit echter Information: Abdeckung ok, mindestens ein Merkmal angenommen, Modell mit Mannschaftsstaenden gespeichert', !a1.bericht.grund && a1.bericht.gewaehlt.length>=1 && a1.aufgenommen.modelle.length===1 && a1.aufgenommen.modelle[0].teamStand[a1.bericht.gewaehlt[0]].teama!==undefined);
u.pruef('Versuchszaehler waechst um die Zahl der Versuche', a1.aufgenommen.versucheGesamt===2 && a1.versucheNeu===2);
var w0=welt(9,false), a0=W.auswerten({ zeilen:w0.zeilen, basis:[], stichtag:'2100-01-01' }, w0.reihen, null, '2022-06-02', opt);
u.pruef('Gegenprobe Rauschen: nichts angenommen, kein Modell', !a0.bericht.grund && a0.bericht.gewaehlt.length===0 && a0.aufgenommen.modelle.length===0);
var wenig={}; w1.T.slice(0,3).forEach(function(k){ wenig[k]=w1.reihen[k]; });
var aw=W.auswerten(ctx, wenig, null, '2022-06-02', opt);
u.pruef('Gegenprobe: nur 3 Mannschaften mit Aufrufen -> zu wenig Abdeckung, nichts ausgewertet', aw.bericht.grund && aw.versucheNeu===0);
u.block('Fuer kommende Spiele');
var x=Object.assign({}, w1.zeilen[0].x), hk=w1.T[0], gk=w1.T[1];
var eK=A.vorhersageErweitert(a1.aufgenommen, x, hk, gk, '2022-06-05');
u.pruef('Pruefbefund 19.12.: angenommene Wikipedia-Merkmale sind Kandidat -> nicht in den Tipps', a1.aufgenommen.modelle[0].status==='kandidat' && eK && !eK.p && /Kandidat/.test(eK.nichtBenutzt));
var aufB=JSON.parse(JSON.stringify(a1.aufgenommen)); aufB.modelle.forEach(function(m){ m.status='bestaetigt'; });
var e=A.vorhersageErweitert(aufB, x, hk, gk, '2022-06-05');
u.pruef('Frischer Stand, beide Mannschaften: Wahrscheinlichkeit, Quelle genannt', e && Math.abs(e.p[0]+e.p[1]+e.p[2]-1)<1e-9 && /Aufgenommene Daten/.test(e.quelle));
u.pruef('Gegenprobe: 40 Tage spaeter -> nicht benutzt', A.vorhersageErweitert(aufB, x, hk, gk, '2022-07-20')===null);
u.block('Sammeln');
var ms=[{ land:'de', name:'FC Bayern München', key:'bayernmunchen' },{ land:'en', name:'Arsenal F.C.', key:'arsenal' }];
var urls=[], hol=async function(url){ urls.push(url); return { items:[{ timestamp:'2026120100', views:7 }] }; };
var s=await W.sammeln({ mannschaften:ms, jeLand:jl, holerJson:hol, bis:'20261201' });
u.pruef('Sammeln: Zuordnung aus Wikidata, Verlauf je Mannschaft geholt', Object.keys(s.reihen).length===2 && s.bericht.zugeordnet===2 && urls.length===2 && urls.some(function(x){ return /de\.wikipedia/.test(x); }));
var hw=async function(url){ if(/wikidata/.test(url)) return { results:{ bindings:jl.de } }; return { items:[{ timestamp:'2026120100', views:3 }] }; };
var s3=await W.sammeln({ mannschaften:ms.slice(0,1), holerJson:hw, bis:'20261201' });
u.pruef('Ohne Vorgabe: Wikidata wird je Land abgefragt, Bayern zugeordnet', s3.bericht.zugeordnet===1 && Object.keys(s3.reihen).length===1);
var s2=await W.sammeln({ mannschaften:ms, holerJson:async function(){ throw new Error('x'); }, bis:'20261201' });
u.pruef('Gegenprobe: Wikidata faellt aus -> Fehler je Land gezaehlt, nichts erfunden', s2.bericht.wikidataFehler.length===8 && Object.keys(s2.reihen).length===0 && s2.bericht.zugeordnet===0);
var s4=await W.sammeln({ mannschaften:ms, jeLand:jl, holerJson:async function(){ throw new Error('x'); }, bis:'20261201' });
u.pruef('Gegenprobe: Abruffehler der Aufrufe werden gezaehlt, kein Absturz', s4.bericht.fehler===2 && Object.keys(s4.reihen).length===0);
process.exit(u.bilanz()?1:0);
})();
