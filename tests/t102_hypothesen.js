/* (t102) Punkt 9 der Gesamtpruefung (15.12.2026): Der Core bildet aus seinen eigenen Fehlern selbst Hypothesen, prueft sie ueber mehrere
   Zeitfenster mit einer Huerde, die jede Hypothese mitzaehlt, und traegt das Ergebnis im Experimentregister ein. */
var u=require('./umgebung.js'), LL=require('../core/model/lagen_lauf.js'), HY=require('../core/model/hypothesen.js'), HL=require('../core/model/hypothesen_lauf.js'), EX=require('../core/model/experimente.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var BASIS=[0.45,0.27,0.28];
function welt(seed, wirkt){
  var R=rng(seed), a=[];
  [2019,2020,2021,2022].forEach(function(j){ for(var i=0;i<2500;i++){
    var x={ lnH:Math.log(BASIS[0]), lnD:Math.log(BASIS[1]), lnA:Math.log(BASIS[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var verschiebung=(wirkt && x.dElo>0.9)?-1.3:0, lg=[Math.log(BASIS[0]), Math.log(BASIS[1])+verschiebung, Math.log(BASIS[2])], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; });
    var u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2), d=new Date(Date.UTC(j,0,1)+Math.floor(i*364/2500)*86400000).toISOString().slice(0,10);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'k'+j+'-'+i, liga:'t.1', saison:String(j), datum:d, rolle:j===2022?'pruefen':'lernen', heimKey:'h'+i, gastKey:'g'+i } });
  } });
  return a;
}
var luecken={ auffaelligsteNichtBestaetigt:[ { dimension:'dElo', schnitt:'dElo Stufe 5/5 (hoechste)', ergebnis:'Remis', n:900, abweichungProzentpunkte:-12, z:-6.5 }, { dimension:'dPpg3', schnitt:'dPpg3 Stufe 3/5', ergebnis:'Heimsieg', n:900, abweichungProzentpunkte:2, z:2.5 }, { dimension:'dGd5', schnitt:'dGd5 Stufe 2/5', ergebnis:'Remis', n:900, abweichungProzentpunkte:1, z:1.0 } ] };

u.block('Hypothesen bilden');
var h=HY.bilden(luecken, null);
u.pruef('ohne Huerde (alte Aufrufart): alle drei Lagen werden Hypothesen, die auffaelligste zuerst', h.length===3 && h[0].id.indexOf('dElo')===0 && /^hyp_/.test(h[0].name));
u.pruef('Hypothese steht in ganzen Saetzen im Text', /weicht Remis um -12 Prozentpunkte/.test(h[0].text));
u.pruef('Gegenprobe: eine Hypothese, die schon im Register steht, wird nicht noch einmal gebildet', (function(){ var reg={ eintraege:[{ art:'hypothese', hypothese:h[0].id }] }; var n=HY.bilden(luecken, reg); return n.length===2 && n[0].id!==h[0].id; })());
u.pruef('keine Vorauswahl nach Erfolgschance: alle drei gemeldeten Lagen werden Hypothesen', HY.bilden(luecken, null, {}).length===3 && typeof HY.macht==='undefined');
u.pruef('Gegenprobe: je Lauf hoechstens drei', HY.bilden({ auffaelligsteNichtBestaetigt:[1,2,3,4,5].map(function(i){ return { dimension:'d'+i, schnitt:'s'+i, ergebnis:'Remis', z:i, n:1, abweichungProzentpunkte:1 }; }) }, null).length===3);

u.block('Pruefung der Hypothese ueber Zeitfenster: Lage wirkt wirklich');
var ctxA={ zeilen:welt(31,true), basis:[], stichtag:'2023-01-01' };
var A=HL.lauf(ctxA, luecken, null, '2026-12-15');
var ra=A.ergebnisse[0].r;
u.pruef('die echte Lage besteht die Huerde und ist in jedem Fenster vorn (z '+ra.z+', Huerde '+ra.huerde+')', ra.besteHuerde && ra.stabil && ra.fenster.length===3);
u.pruef('Pruefbuch: ein Versuch fuer alle pruefbaren Hypothesen, Huerde = z fuer (0,05/2)/Zahl der Tests ('+ra.huerde+')', A.pruefbuchVersuch===1 && A.buch.versuche.length===1 && A.ergebnisse.filter(function(e){ return e.r; }).every(function(e){ return e.r.huerde===ra.huerde; }) && Math.abs(ra.huerde-LL.zFuer(0.025/A.buch.versuche[0].tests))<0.01);
u.pruef('Ergebnis steht als Eintrag im Register, Art Hypothese', A.eintraege.length===A.ergebnisse.filter(function(e){ return e.eintrag; }).length && A.eintraege[0].art==='hypothese' && A.eintraege[0].entscheidung==='angenommen' && A.eintraege[0].pruefbuchVersuch===1);
var reg=EX.ergaenzen(null, A.eintraege, '2026-12-15').register;
u.pruef('zweiter Lauf: die Hypothesen sind bekannt, nichts wird neu geprueft', HY.bisherGeprueft(reg)>=2 && HL.lauf(ctxA, luecken, reg, '2026-12-16').ergebnisse.length===0);
u.pruef('Gegenprobe Wiederholung: gleicher Stand mit demselben Pruefbuch -> kein neuer Versuch, kein Budget', (function(){ ctxA.buch=A.buch; var W=HL.lauf(ctxA, luecken, null, '2026-12-17'); delete ctxA.buch; return A.buch.versuche.length===1 && W.ergebnisse.every(function(e){ return !e.r; }) && W.ergebnisse.some(function(e){ return /Wiederholung/.test(e.grund||''); }); })());

u.block('Gegenprobe: Lage wirkt nicht');
var B=HL.lauf({ zeilen:welt(32,false), basis:[], stichtag:'2023-01-01' }, luecken, null, '2026-12-15');
u.pruef('die Hypothese besteht NICHT, wenn es in der Lage nichts zu lernen gibt (z '+B.ergebnisse[0].r.z+')', !B.ergebnisse[0].r.besteHuerde && B.eintraege[0].entscheidung==='abgelehnt');

u.block('Uebertragbarkeit: eine Lage ohne Vergleichsfaelle ist nicht pruefbar (Beanstandung ChatGPT 15.12.)');
var lueckeSaison={ auffaelligsteNichtBestaetigt:[ { dimension:'saison', schnitt:'Saison 2022', ergebnis:'Remis', n:900, abweichungProzentpunkte:-4, z:-5 } ] };
var C=HL.lauf({ zeilen:welt(33,false), basis:[], stichtag:'2023-01-01' }, lueckeSaison, null, '2026-12-15');
u.pruef('die Saison, die es im Lernteil nicht gibt, wird nicht geprueft ('+(C.ergebnisse[0]&&C.ergebnisse[0].grund)+')', C.ergebnisse.length===1 && !C.ergebnisse[0].r && /nicht pruefbar/.test(C.ergebnisse[0].grund||''));
u.pruef('sie steht als "nicht pruefbar" im Register, nicht als abgelehnt', C.eintraege.length===1 && C.eintraege[0].entscheidung==='nicht pruefbar' && C.eintraege[0].z===null);
var regC=EX.ergaenzen(null, C.eintraege, '2026-12-15').register;
u.pruef('sie wird nicht noch einmal gebildet, kostet aber keinen Platz in der Huerde', HY.bilden(lueckeSaison, regC).length===0 && HY.bisherGeprueft(regC)===0);
u.pruef('Gegenprobe: die echte Lage (dElo) bleibt pruefbar', A.ergebnisse[0].r && !/nicht pruefbar/.test(A.ergebnisse[0].grund||''));

u.block('Lernstrategie: aus gescheiterten Versuchen lernen');
var luk={ auffaelligsteNichtBestaetigt:[ { dimension:'dElo', schnitt:'dElo Stufe 5/5', ergebnis:'Remis', n:900, abweichungProzentpunkte:-9, z:-6 }, { dimension:'dGd5', schnitt:'dGd5 Stufe 2/5', ergebnis:'Remis', n:900, abweichungProzentpunkte:-4, z:-3 } ] };
u.pruef('ohne Erfahrung zaehlt nur die Auffaelligkeit: dElo (z 6) vor dGd5 (z 3)', HY.bilden(luk, null, 2)[0].dimension==='dElo');
var viele=[]; for(var q=0;q<HY.FLAUTE;q++) viele.push({ art:'hypothese', hypothese:'dElo|dElo Stufe '+q+'|Remis', entscheidung:'abgelehnt' });
var regL={ eintraege:viele };
u.pruef('nach fuenf gescheiterten dElo-Versuchen ohne Treffer wird dGd5 zuerst geprueft, die Hypothese bleibt aber im Rennen', (function(){ var b=HY.bilden(luk, regL, 2); return b[0].dimension==='dGd5' && b.length===2; })());
u.pruef('Gegenprobe: mit Treffer in dElo bleibt dElo vorn', (function(){ var r2={ eintraege:viele.concat([{ art:'hypothese', hypothese:'dElo|x|Remis', entscheidung:'angenommen' }, { art:'hypothese', hypothese:'dElo|y|Remis', entscheidung:'angenommen' }, { art:'hypothese', hypothese:'dElo|z|Remis', entscheidung:'angenommen' }]) }; return HY.bilden(luk, r2, 2)[0].dimension==='dElo'; })());
u.pruef('die Huerde wird dadurch nicht beruehrt (Gewichte beeinflussen nur die Reihenfolge)', HY.lernstrategie(regL).dElo<=0.2 && HY.lernstrategie(null).dElo===undefined);
process.exit(u.bilanz()?1:0);
