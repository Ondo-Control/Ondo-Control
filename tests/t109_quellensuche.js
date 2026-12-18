/* (t109) Historische Datensuche (Testquelle 'reise'; 'wetter' wirkt in dieser Welt auch, ist aber erst am Spieltag bekannt und muss draussen bleiben) im Lernverlauf (Ondo 18.12.2026): Der simulierte Core kennt anfangs nur Basisgruppen. Eine fremde Quelle (hier
   'reise') liegt im Archiv. Er muss sie aus seinen eigenen Fehlern selbst finden (Luecken -> verfuegbare Quelle -> verkleinert den Fehler in den
   Luecken -> Pruefung mit Pruefbuch -> Bestaetigung an Folgemonaten), aufnehmen, im naechsten Durchgang anwenden und ihre Wirkung kontrollieren.
   Gegenprobe: eine Quelle ohne Wirkung wird nicht aufgenommen; eine Quelle, die es damals noch nicht gab, wird nicht benutzt. */
var u=require('./umgebung.js'), VL=require('../core/model/lernverlauf.js'), QA=require('../core/model/quellenarchiv.js'), LA=require('../core/model/lagen.js');
/* Spion (Ondo 18.12.2026: kein indirekter Weg): alles, was Fehleranalyse, Lage-Schnitte und Hypothesenbildung im Lernverlauf zu sehen bekommen, wird mitgeschrieben */
var FA=require('../core/model/fehleranalyse.js'), HLs=require('../core/model/hypothesen_lauf.js'), gesehen={ zeilen:0, verboten:0 }, VERBOTEN=QA.ausgeschlosseneSpalten(LA.MERKMALE);
function sieh(zeilen){ (zeilen||[]).forEach(function(z){ var x=(z&&z.z&&z.z.x)||(z&&z.x)||{}; gesehen.zeilen++; if(VERBOTEN.some(function(k){ return k in x; })) gesehen.verboten++; }); }
var faA=FA.analysieren, faD=FA.dimsBauen, hlL=HLs.lauf;
FA.analysieren=function(z){ sieh(z); return faA.apply(this, arguments); };
FA.dimsBauen=function(z){ sieh(z); return faD.apply(this, arguments); };
HLs.lauf=function(ctx){ ['lernen','pruefen','zeilen','alle'].forEach(function(k){ if(ctx && Array.isArray(ctx[k])) sieh(ctx[k]); }); return hlL.apply(this, arguments); };
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var B=[0.45,0.27,0.28];
function baue(seed, wirkt, wetterAb){
  var R=rng(seed), a=[];
  [2018,2019,2020,2021,2022,2023].forEach(function(j){ for(var i=0;i<3000;i++){
    var x={ lnH:Math.log(B[0]), lnD:Math.log(B[1]), lnA:Math.log(B[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var d=new Date(Date.UTC(j,0,1)+Math.floor(i*364/3000)*86400000).toISOString().slice(0,10), da=d>=(wetterAb||'0000');
    x.reiseKm=da?Math.abs(normal(R)):0; x.regen=da?Math.abs(normal(R)):0; x.wind=0; x.temp=0;
    var s=0.5*x.dElo+(wirkt&&x.reiseKm>1.0?-1.1:0)+(x.regen>1.0?-1.1:0), lg=[Math.log(B[0])+s, Math.log(B[1]), Math.log(B[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; });
    var u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'q'+seed+'-'+j+'-'+i, liga:'t.1', saison:String(j), datum:d, rolle:'lernen', heimKey:'h'+i, gastKey:'g'+i, th:0, tg:0 } });
  } });
  return a;
}
var OPT={ maxRunden:120, geduld:120, lernrate:1, bremse:0.0001 }, t=0, uhr=function(){ return t+=1000; };
var O={ gruppen:['staerke','form','reise','wetter'], training:OPT, ohneHypothesen:false, archiv:{ reise:{ quelle:'Testquelle' }, wetter:{ quelle:'Wetter' } }, ideen:10 };
u.block('Quelle mit Wirkung: selbst gefunden, aufgenommen, angewandt, kontrolliert');
var V=VL.verlauf(baue(51,true), ['2022-01-01','2023-01-01'], O, uhr), z1=V.zyklen[0], z2=V.zyklen[1];
u.pruef('Zyklus 1: der simulierte Core waehlt nur aus den Basisgruppen ('+JSON.stringify(z1.gewaehlt.neu)+'), die alte Regel bekam alle ('+JSON.stringify(z1.gewaehlt.alt)+')', z1.gewaehlt.neu.indexOf('reise')<0);
var q=z1.quellensuche||{};
u.pruef('Zyklus 1: Luecken erkannt ('+q.luecken+' Lagen, '+q.lueckenSpiele+' Spiele), Quelle verfuegbar, schliesst die Luecke ('+JSON.stringify(q.kandidaten)+')', q.luecken>0 && q.verfuegbar.some(function(x){ return x.gruppe==='reise' && x.verfuegbar; }) && q.kandidaten.some(function(x){ return x.gruppe==='reise' && x.schliesst>0; }));
u.pruef('Zyklus 1: geprueft mit Pruefbuch-Huerde und an Folgemonaten bestaetigt -> aufgenommen ('+JSON.stringify(q.geprueft)+')', q.aufgenommen && q.aufgenommen.indexOf('reise')>=0);
u.pruef('Gedaechtnis: Zyklus 2 wendet die aufgenommene Quelle an', z2.gewaehlt.erkenntnisseAngewandt.indexOf('quelle:reise')>=0);
var w=(z2.wirkungErkenntnisse||[]).filter(function(x){ return x.erkenntnis==='quelle:reise'; })[0];
u.pruef('Wirkung an nie gesehenen Monaten kontrolliert (Beitrag '+(w&&w.vorsprung)+', z '+(w&&w.z)+') und Beitrag der Erkenntnisse positiv ('+z2.vergleiche.erkenntnisseBeitrag.vorsprung+')', w && w.vorsprung>0 && w.entscheidung==='bleibt' && z2.vergleiche.erkenntnisseBeitrag.vorsprung>0);
u.pruef('Erkenntnis steht dauerhaft im Ergebnis (Art quelle, angenommen, letzter Beleg)', V.erkenntnisse.some(function(e){ return e.art==='quelle' && e.gruppe==='reise' && e.angenommen==='2022-01-01' && e.letzterBeleg && e.letzterBeleg.stichtag==='2023-01-01'; }));
u.pruef('Zeitpunkt-Treue: Wetter (erst am Spieltag gemessen) nutzt weder die Suche noch die alte Regel, obwohl es wirken wuerde', V.zyklen.every(function(z){ return z.gewaehlt.alt.indexOf('wetter')<0 && z.gewaehlt.neu.indexOf('wetter')<0 && !(z.quellensuche&&z.quellensuche.verfuegbar.some(function(x){ return x.gruppe==='wetter'; })); }));
u.pruef('Zeitpunkt-Treue indirekt: Fehleranalyse, Lage-Schnitte und Hypothesenbildung sahen '+gesehen.zeilen+' Zeilen, davon '+gesehen.verboten+' mit Wetter-Spalten', gesehen.zeilen>0 && gesehen.verboten===0);
var txtE=JSON.stringify(V.erkenntnisse)+JSON.stringify(V.zyklen.map(function(z){ return [z.hypothesen, z.wirkungErkenntnisse, z.gewaehlt]; }));
u.pruef('Zeitpunkt-Treue im Gedaechtnis: keine gespeicherte Erkenntnis, Hypothese oder Wahl nennt eine Wetter-Spalte', !VERBOTEN.concat(['wetter']).some(function(k){ return txtE.indexOf('"'+k+'"')>=0 || txtE.indexOf(k+'>')>=0 || txtE.indexOf(k+'<')>=0; }));
u.block('Gegenproben');
var N=VL.verlauf(baue(52,false), ['2022-01-01','2023-01-01'], O, uhr);
u.pruef('Quelle ohne Wirkung: nicht aufgenommen', N.erkenntnisse.filter(function(e){ return e.art==='quelle'; }).length===0);
var S=VL.verlauf(baue(53,true,'2022-06-01'), ['2022-01-01'], O, uhr), qs=S.zyklen[0].quellensuche||{};
u.pruef('Quelle, die es zum Stichtag noch nicht gab: nicht verfuegbar, nicht benutzt ('+JSON.stringify(qs.verfuegbar)+')', qs.verfuegbar && qs.verfuegbar.every(function(x){ return !x.verfuegbar; }) && (qs.aufgenommen||[]).length===0);
process.exit(u.bilanz()?1:0);
