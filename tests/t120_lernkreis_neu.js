/* t120: Lernkreis mit neu freigegebenen Spielen (Auftrag 2 und 3 vom 20.12.2026), Testwelt mit bekannter Wahrheit.
   Welt: In der Lage "dRuhe hoch" (dRuhe > 0,3) gewinnt der Gastgeber haeufiger, als das Modell (nur Staerke) erwartet.
   Kette: freie Bloecke -> Fehleranalyse findet die Lage -> Kandidat -> sequenzielle Bestaetigung an unbekannten Spielen (Lauf fuer Lauf,
   Zustand nur ueber Dateien) -> Produktion nimmt die Erkenntnis auf -> Tipp aendert sich -> Wirkungskontrolle (mit Kipp: verworfen, bleibt draussen).
   Jede Pruefung mit Gegenprobe. Technischer Ablauf, kein Prognosegewinn echter Daten. */
var u=require('./umgebung.js'), fs=require('fs'), os=require('os'), path=require('path');
var LF=require('../core/model/lernfreigabe.js'), B=require('../core/model/bestaetigung.js'), PB=require('../core/model/pruefbuch.js'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js');
var FA=require('../core/model/fehleranalyse.js'), LP=require('../core/model/lagen_produktion.js'), EU=require('../core/model/erkenntnisse_uebergabe.js'), ERK=require('../core/model/erkenntnisse.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function kopie(o){ return JSON.parse(JSON.stringify(o)); }
var VERS={ stichtag:'2026-08-01', blicke:[], lernfreigabe:{ ab:'2026-12-21', versiegeltBis:'2026-12-20', zustimmung:'Test' } };
var T={ maxRunden:30, geduld:30, lernrate:1, bremse:0.0001 }, ALLE=LA.namenVon(['staerke','ruhe'], LA.MERKMALE);
var DEF={ id:'h_ruhe', name:'hyp_ruhe', dimension:'dRuhe', art:'zahl', kanten:[0.3], schnitt:'dRuhe Stufe 2/2 (hoechste)', text:'Lage dRuhe hoch' };
/* lage(d): Staerke der Lage am Tag d (Logit fuer den Gastgeber) */
function welt(seed, lage, von, bis, jeTag){
  var R=rnd(seed), z=[], d=von, n=0;
  while(d<=bis){ for(var i=0;i<jeTag;i++){
    var e=(R()-0.5)*2, ru=R()-0.5, s=0.6*e+(ru>0.3?lage(d):0), lg=[Math.log(0.45)+s/2, Math.log(0.27), Math.log(0.28)-s/2], ex=lg.map(Math.exp), t=ex[0]+ex[1]+ex[2], v=R(), y=v<ex[0]/t?0:(v<(ex[0]+ex[1])/t?1:2);
    var x={}; ALLE.forEach(function(nm){ x[nm]=R()-0.5; }); Object.assign(x, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), dElo:e, dRuhe:ru });
    z.push({ y:y, mitAufst:false, x:x, r:{ id:'fx'+d.replace(/-/g,'')+'_h'+n+'_g'+n, liga:'t.1', saison:'1', datum:d, rolle:d<VERS.stichtag?(n%5?'lernen':'pruefen'):'spaeter', heimKey:'h'+n, gastKey:'g'+n } }); n++; }
    d=tag(d,1); }
  return z;
}
function archivFuer(Z, bis){ var a={ eintraege:{} }; Z.forEach(function(z){ if(z.r.datum>='2026-12-01' && z.r.datum<=bis) a.eintraege[LF.archivSchluessel(z.r)]={ liga:'t.1', datum:z.r.datum, erstelltAm:tag(z.r.datum,-1), p:[0.45,0.27,0.28], ergebnis:{ ausgang:'x', verlust:1 } }; }); return a; }
var t0=Date.now();

u.block('2 Lernfreigabe in ganzen Bloecken (freiBlock)');
var Z0=welt(1, function(){ return 0.9; }, '2026-03-01', '2027-03-31', 30), idx0=LF.archivIndex(archivFuer(Z0, '2027-01-31')), fb=LF.freiBlock(Z0, VERS, idx0, B.SCHRITT);
var freiAlle=Z0.filter(function(z){ return z.r.datum>=VERS.stichtag && LF.frei(z.r, VERS, idx0); });
u.pruef('nur freie Spiele ab der Freigabe, in ganzen Bloecken ('+fb.n+' Spiele bis '+fb.bis+', frei insgesamt '+freiAlle.length+')', fb.n>=500 && fb.n<=freiAlle.length && fb.zeilen.every(function(z){ return z.r.datum>='2026-12-21' && z.r.datum<='2027-01-31'; }) && fb.n>=Math.floor(freiAlle.length/500)*500);
u.pruef('unbekanntAb = Tag nach dem letzten genommenen Spieltag', fb.unbekanntAb===tag(fb.bis,1));
var vorBis=freiAlle.filter(function(z){ return z.r.datum<fb.bis; }).length, bisBis=freiAlle.filter(function(z){ return z.r.datum<=fb.bis; }).length, vollN=Math.floor(freiAlle.length/B.SCHRITT)*B.SCHRITT;
u.pruef('der Stand endet am Spieltag des letzten vollen Blocks ('+vollN+' Spiele); spaetere freie Spiele ('+(freiAlle.length-fb.n)+') warten auf den naechsten Block', vorBis<vollN && vollN<=bisBis && fb.n===bisBis && fb.n<freiAlle.length);
u.pruef('Gegenprobe: ohne archivierte Vorhersage kein Spiel (unbekanntAb = Stichtag)', LF.freiBlock(Z0, VERS, {}, B.SCHRITT).n===0 && LF.freiBlock(Z0, VERS, {}, B.SCHRITT).unbekanntAb===VERS.stichtag);
u.pruef('Gegenprobe: versiegelter Block 01.08.-20.12. nie dabei, auch mit Archiv', LF.freiBlock(Z0, VERS, LF.archivIndex(archivFuer(Z0.map(function(z){ return z; }), '2026-12-20')), B.SCHRITT).n===0);

u.block('2e Fehleranalyse beruecksichtigt die neu freigegebenen Spiele');
/* Lernstand der Wahl: nur Staerke, gelernt vor dem Stichtag (kennt die Lage nicht) */
var lernV=Z0.filter(function(z){ return z.r.datum<VERS.stichtag && z.r.rolle==='lernen'; }), spV=LL.teile(lernV), stand0=LA.trainieren(spV.training, spV.stopp, ['staerke'], T);
var pruefAlt=Z0.filter(function(z){ return z.r.datum<VERS.stichtag && z.r.rolle==='pruefen' && z.r.datum>='2026-06-01'; });
function lageFund(e){ return e.funde.filter(function(f){ return f.dimension==='dRuhe' && /hoechste/.test(f.schnitt) && f.ergebnis==='Heimsieg'; })[0]; }
var eAlt=FA.analysieren(pruefAlt, stand0), eNeu=FA.analysieren(pruefAlt.concat(fb.zeilen), stand0);
u.pruef('ohne neue Spiele: Lage nicht gefunden ('+eAlt.spielePruef+' Pruefspiele)', !lageFund(eAlt));
u.pruef('mit dem freien Block: Lage als Fund erkannt ('+eNeu.spielePruef+' Pruefspiele, z '+(lageFund(eNeu)||{}).z+')', !!lageFund(eNeu) && eNeu.spielePruef===eAlt.spielePruef+fb.n);
var Zs=welt(1, function(d){ return d<'2026-12-21'?0.9:0; }, '2026-03-01', '2027-03-31', 30), idxS=LF.archivIndex(archivFuer(Zs, '2027-01-31')), fbS=LF.freiBlock(Zs, VERS, idxS, B.SCHRITT);
var versS=Zs.filter(function(z){ return z.r.datum>='2026-08-01' && z.r.datum<='2026-12-20'; });
u.pruef('Gegenprobe: Lage nur im versiegelten Block -> wird mit den freien Spielen NICHT gefunden', !lageFund(FA.analysieren(pruefAlt.concat(fbS.zeilen), stand0)));
u.pruef('Gegenprobe (Wirksamkeit der Sperre): mit den versiegelten Spielen waere sie gefunden worden', !!lageFund(FA.analysieren(pruefAlt.concat(versS), stand0)));

u.block('2h-k Bestaetigung Lauf fuer Lauf, Erkenntnis im Tipp, Gedaechtnis ueber Dateien');
var DIR=fs.mkdtempSync(path.join(os.tmpdir(),'t120-'));
function speichern(n,o){ fs.writeFileSync(path.join(DIR,n), JSON.stringify(o)); } function laden(n){ var f=path.join(DIR,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
var Z=welt(7, function(){ return 0.9; }, '2026-03-01', '2027-12-31', 30);
var kand={ art:'lage', herkunft:'tageslauf', def:DEF, angenommen:fb.bis, unbekanntAb:fb.unbekanntAb, uebernahme:{ uebernommen:false } };
speichern('erkenntnisse.json', { aktiv:[], verworfen:[], kandidatenTageslauf:[kand] }); speichern('pruefbuch.json', PB.leer());
/* ein Tageslauf = Dateien lesen, rechnen, Dateien schreiben (wie bestaetigung.js) */
function tageslauf(Zw, heute){
  var erk=laden('erkenntnisse.json'), buch=laden('pruefbuch.json'), idx=LF.archivIndex(archivFuer(Zw, heute)), mit=Zw.filter(function(z){ return z.r.datum<=heute; });
  var kk=B.kontrolleErkenntnisse(erk, mit, ['staerke'], VERS, T, idx, heute); erk=kk.datei;
  var faelle=B.lagenFaelle(erk, mit, VERS), r=B.lauf(faelle, ['staerke'], VERS, buch, heute, T, idx); erk=B.inErkenntnisse(erk, faelle, r);
  speichern('erkenntnisse.json', erk); speichern('pruefbuch.json', buch); return { erk:erk, r:r, kk:kk };
}
var heute=fb.unbekanntAb, lauf=null, laeufe=0;
while(heute<='2027-12-31'){ lauf=tageslauf(Z, heute); laeufe++; if(lauf.erk.aktiv.length || (lauf.erk.verworfen||[]).length) break; heute=tag(heute,7); }
var eA=(lauf.erk.aktiv||[])[0]||{}, bst=eA.bestaetigung||{};
u.pruef('Kandidat wird nach '+laeufe+' Laeufen an unbekannten Spielen bestaetigt (am '+heute+', Blick '+bst.blick+', z '+bst.z+')', eA.def && eA.def.id==='h_ruhe' && eA.herkunft==='tageslauf-bestaetigt' && bst.bestaetigt);
var buchL=laden('pruefbuch.json'), vB=buchL.versuche.filter(function(v){ return v.art==='bestaetigung'; });
u.pruef('Pruefbuch ueber alle Laeufe: ein Versuch, jeder Blick genau einmal', vB.length===1 && vB[0].ergebnis.blicke.map(function(b){ return b.blick; }).join()===Array.from({ length:bst.blick }, function(_,i){ return i+1; }).join());
u.pruef('Gegenprobe Gedaechtnis: ein weiterer Lauf am selben Tag aendert das Pruefbuch nicht', (function(){ var vor=JSON.stringify(laden('pruefbuch.json').versuche.filter(function(v){ return v.art==='bestaetigung'; })); tageslauf(Z, heute); return JSON.stringify(laden('pruefbuch.json').versuche.filter(function(v){ return v.art==='bestaetigung'; }))===vor; })());
/* Tipp: Produktion mit und ohne die bestaetigte Erkenntnis */
var lagen={ stichtag:VERS.stichtag, mengen:[{ menge:'alle', gewaehlt:['staerke'] }] }, fr={ vers:VERS, idx:LF.archivIndex(archivFuer(Z, heute)) };
var pMit=LP.produktion(Z, lagen, heute, T, VERS.stichtag, laden('erkenntnisse.json'), fr)[0], pOhne=LP.produktion(Z, lagen, heute, T, VERS.stichtag, { aktiv:[] }, fr)[0];
u.pruef('Produktion nimmt die bestaetigte Erkenntnis auf (hyp_ruhe im Modell)', pMit.namen.indexOf('hyp_ruhe')>=0 && pOhne.namen.indexOf('hyp_ruhe')<0);
var xL={}; ALLE.forEach(function(n){ xL[n]=0; }); Object.assign(xL, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), hyp_ruhe:1, dRuhe:0.4 }); var xN=Object.assign({}, xL, { hyp_ruhe:0, dRuhe:0 });
var lsM={ namen:pMit.namen, standardisierung:pMit.standardisierung, gewichte:pMit.gewichte }, lsO={ namen:pOhne.namen, standardisierung:pOhne.standardisierung, gewichte:pOhne.gewichte };
var dL=LA.vorhersage(lsM, xL)[0]-LA.vorhersage(lsO, xL)[0], dN=LA.vorhersage(lsM, xN)[0]-LA.vorhersage(lsO, xN)[0];
u.pruef('Tipp aendert sich in der Lage: Heimsieg +'+(dL*100).toFixed(1)+' Punkte (ausserhalb der Lage '+(dN*100).toFixed(1)+')', dL>0.05 && Math.abs(dN)<dL/3);
u.pruef('Gegenprobe: ein nur vermuteter Kandidat (herkunft tageslauf) kommt NICHT in die Produktion', LP.produktion(Z, lagen, heute, T, VERS.stichtag, { aktiv:[kand] }, fr)[0].namen.indexOf('hyp_ruhe')<0);

u.block('Auftrag 2.3: Erkenntnis bestaetigt -> angewandt -> Verfahren bestaetigt -> Wechsel -> Erkenntnis bleibt im Tipp und wird kontrolliert');
var H=require('../core/model/herausforderer.js'), SP=require('../core/model/selbstpruefung.js'), HN=LA.namenVon(H.bekannteGruppen(), LA.MERKMALE);
function mitAllen(Zw){ return Zw.map(function(z){ var x=Object.assign({}, z.x); HN.forEach(function(n){ if(typeof x[n]!=='number') x[n]=0; }); return { y:z.y, mitAufst:z.mitAufst, x:x, r:z.r }; }); }
var ZH=mitAllen(Z), erkB=laden('erkenntnisse.json'), lernH=H.lernbestand(ZH, heute, VERS, fr.idx), TB={ maxRunden:10, geduld:10 };
var hMit=H.trainieren(lernH, T, null, TB, erkB), hOhne=H.trainieren(lernH, T, null, TB, { aktiv:[] });
var nwE=(hMit.info.erkenntnisNachweis||[])[0]||{};
u.pruef('Verfahren lernen mit der uebernommenen Erkenntnis: in A, F und Bzz ; Bzz und Kw2 bauen auf diesem A auf (Gewicht in A '+nwE.groesstesGewichtA+')', hMit.info.erkenntnisse.join()==='h_ruhe' && nwE.inA && nwE.inF && nwE.inZusatz && hMit.A.namen.indexOf('hyp_ruhe')>=0 && (function(){ var xo=Object.assign({ hyp_ruhe:1 }, ZH[ZH.length-1].x, { dq_bsd_stamm:undefined, dq_bsd_fehlt:undefined }), q=H.vorhersagen(hMit, xo); return JSON.stringify(q.Bzz)===JSON.stringify(q.A) && JSON.stringify(q.Kw2)===JSON.stringify(q.A); })() && hOhne.A.namen.indexOf('hyp_ruhe')<0);
/* Wechsel auf A (bestaetigt im Pruefbuch-Versuch 9): Tipp kommt jetzt von A */
var stA={ schema:2, uebernommen:{ id:'A', name:'A', am:heute, versuch:9, vorher:'core', vorherStand:null }, basisSeit:heute, gruppen:[], verlauf:[{ am:heute, von:'core', zu:'A', aktiv:'A', versuch:9, grund:'bestaetigt im Pruefbuch-Versuch 9' }] };
function tippA(hm, x, extra){ var pr={ ab:heute, spiele:[Object.assign({ datum:tag(heute,2), liga:'t.1', schluessel:{ heim:'hq', gast:'gq' }, prognose:{ heimsieg:0.45, remis:0.27, auswaertssieg:0.28 }, tipp:'Heimsieg', x:x }, extra||{})] }; H.anhaengen(pr, hm, stA, null); return pr; }
var xLH=Object.assign({}, xL), xNH=Object.assign({}, xN); HN.forEach(function(n){ if(typeof xLH[n]!=='number'){ xLH[n]=0; xNH[n]=0; } });
var tML=tippA(hMit, xLH).spiele[0], tMN=tippA(hMit, xNH).spiele[0], tOL=tippA(hOhne, xLH).spiele[0], tON=tippA(hOhne, xNH).spiele[0];
var dA=(tML.prognose.heimsieg-tOL.prognose.heimsieg), dAn=(tMN.prognose.heimsieg-tON.prognose.heimsieg);
u.pruef('nach dem Wechsel tippt A und beruecksichtigt die Erkenntnis: in der Lage Heimsieg +'+(dA*100).toFixed(1)+' Punkte gegenueber A ohne sie, ausserhalb '+(dAn*100).toFixed(1)+' (Unterschied Lage/ausserhalb '+((dA-dAn)*100).toFixed(1)+' Punkte)', tML.alternativen.basis==='A' && Math.abs(tML.prognose.heimsieg-tML.alternativen.A[0])<0.001 && dA>0.05 && dA-dAn>0.08 && dAn<0.01);
var xOhneInd=Object.assign({}, xLH); delete xOhneInd.hyp_ruhe; var tInd=tippA(hMit, xOhneInd).spiele[0];
u.pruef('fehlt der Indikator im Tipp (Produktion noch ohne die Erkenntnis), wird er aus der Lage berechnet: gleicher Tipp', tInd.x.hyp_ruhe===1 && tInd.prognose.heimsieg===tML.prognose.heimsieg);
var spE=function(hm, pr, mod){ return SP.pruefen({ herausforderer:Object.assign({}, stA, { lernen:hm.info, modelle:H.packen(mod||hm) }), erkenntnisse:erkB, prognose:pr, pruefbuch:PB.leer() }).filter(function(x){ return /Erkenntnissen|aktiven Verfahren/.test(x.frage); }); };
var sp1=spE(hMit, tippA(hMit, xLH));
u.pruef('Selbstpruefung: Erkenntnis in allen Verfahren, Prognose mit dem aktiven Verfahren, aktives Modell A nachgerechnet ('+sp1.length+' Pruefungen ok)', sp1.length===3 && sp1.every(function(x){ return x.ok; }) && sp1.some(function(x){ return /nachgerechnet/.test(x.frage); }));
u.pruef('Gegenprobe: gespeichertes Modell passt nicht zum Tipp (anderes A) -> FEHL beim Nachrechnen des aktiven Verfahrens', spE(hMit, tippA(hMit, xLH), hOhne).some(function(x){ return !x.ok && /nachgerechnet/.test(x.frage); }));
u.pruef('Gegenprobe (alter Stand): Verfahren ohne die Erkenntnis -> Selbstpruefung FEHL, die Erkenntnis waere aus dem Tipp verdraengt', spE(hOhne, tippA(hOhne, xLH)).some(function(x){ return !x.ok && /fehlt: h_ruhe/.test(x.beleg); }));
/* Bestaetigtes Wissen, das die Verfahren nicht kennen (hier: bestaetigte Quelle im Tipp): Tipp des Cores bleibt, Grund steht dabei */
var tQ=tippA(hMit, xLH, { ohneAufgenommen:{ heimsieg:0.4, remis:0.3, auswaertssieg:0.3 }, prognose:{ heimsieg:0.61, remis:0.2, auswaertssieg:0.19 } }), sQ=tQ.spiele[0];
u.pruef('bestaetigte Quelle im Tipp: nicht verdraengt (Tipp bleibt '+sQ.prognose.heimsieg+', Grund: '+(sQ.uebernahmeAusgesetzt&&sQ.uebernahmeAusgesetzt.grund)+')', sQ.prognose.heimsieg===0.61 && !sQ.ohneUebernahme && sQ.uebernahmeAusgesetzt.verfahren==='A' && sQ.alternativen.A && spE(hMit, tQ).every(function(x){ return x.ok; }));
var tQf=kopie(tQ); delete tQf.spiele[0].ohneAufgenommen;
u.pruef('Gegenprobe: Aussetzen ohne belegtes Wissen im Tipp -> Selbstpruefung FEHL', spE(hMit, tQf).some(function(x){ return !x.ok && /aktiven Verfahren/.test(x.frage); }));
/* Wirkungskontrolle der Erkenntnis nach dem Wechsel: gemessen in den Gruppen von A */
var KG=H.kontrollGruppen(erkB), hW=heute, kW=null; for(var iw=0; iw<12; iw++){ hW=tag(hW,7); kW=B.kontrolleErkenntnisse(erkB, ZH.filter(function(z){ return z.r.datum<=hW; }), KG, VERS, T, LF.archivIndex(archivFuer(Z, hW)), hW, 'Herausforderer A (lineare Gruppen)'); if((kW.datei.aktiv[0].wirkung||[]).length>=1) break; }
var wbA=kW.datei.aktiv[0].wirkung||[];
u.pruef('Wirkungskontrolle laeuft nach dem Wechsel weiter, gegen A ('+wbA.length+' Block, z '+(wbA[0]&&wbA[0].z)+', '+KG.length+' Gruppen): Erkenntnis bleibt aktiv', wbA.length>=1 && wbA.every(function(b){ return b.gegen==='Herausforderer A (lineare Gruppen)' && !b.schaedlich; }) && kW.datei.aktiv[0].def.id==='h_ruhe');
var ZHK=mitAllen(welt(7, function(d){ return d<=heute?0.9:-0.9; }, '2026-03-01', '2027-12-31', 30)), hK2=heute, kK2=null; for(var ik=0; ik<16; ik++){ hK2=tag(hK2,7); kK2=B.kontrolleErkenntnisse(erkB, ZHK.filter(function(z){ return z.r.datum<=hK2; }), KG, VERS, T, LF.archivIndex(archivFuer(ZHK, hK2)), hK2, 'Herausforderer A (lineare Gruppen)'); if(kK2.verworfen.length) break; }
u.pruef('Gegenprobe: kehrt sich die Lage um, wird die Erkenntnis auch unter A erkannt und dokumentiert verworfen ('+(kK2.datei.verworfen[0]&&kK2.datei.verworfen[0].verworfenGrund)+')', kK2.verworfen.join()==='h_ruhe' && !kK2.datei.aktiv.length && kK2.datei.schaedlich.indexOf('h_ruhe')>=0);
var hNach=H.trainieren(lernH, T, null, TB, kK2.datei);
u.pruef('nur die dokumentierte Verwerfung nimmt sie heraus: danach lernen die Verfahren ohne sie, Selbstpruefung ok', hNach.A.namen.indexOf('hyp_ruhe')<0 && SP.pruefen({ herausforderer:Object.assign({}, stA, { lernen:hNach.info }), erkenntnisse:kK2.datei }).filter(function(x){ return /Erkenntnissen/.test(x.frage); }).every(function(x){ return x.ok; }));

u.block('2k Wirkungskontrolle: schaedliche Erkenntnis wird erkannt und bleibt draussen');
var gespeichert=kopie(laden('erkenntnisse.json')), seitB=heute;
/* gleiche Welt, ab dem Tag nach der Bestaetigung kehrt sich die Lage um */
var ZK=welt(7, function(d){ return d<=seitB?0.9:-0.9; }, '2026-03-01', '2027-12-31', 30), hK=seitB, kk=null, n2=0;
while(hK<'2027-12-31'){ hK=tag(hK,7); var lk=tageslauf(ZK, hK); n2++; if(lk.kk.verworfen.length){ kk=lk.kk; break; } }
var vE=kk && kk.datei.verworfen.filter(function(e){ return e.def.id==='h_ruhe'; })[0];
u.pruef('Umkehr wird erkannt: verworfen am '+hK+' nach '+n2+' Laeufen ('+(vE&&vE.verworfenGrund)+')', !!vE && laden('erkenntnisse.json').schaedlich.indexOf('h_ruhe')>=0 && !laden('erkenntnisse.json').aktiv.length);
var neueUebergabe={ stand:hK, aktiv:[{ art:'lage', def:DEF, uebernahme:{ uebernommen:true, pruefbuchVersuch:1 } }], verworfen:[], nichtUebernommen:[] };
var nachU=EU.mitGedaechtnis(kopie(neueUebergabe), laden('erkenntnisse.json'));
u.pruef('schaedliche Erkenntnis kommt durch eine neue Uebergabe nicht zurueck', !nachU.aktiv.some(function(e){ return e.def.id==='h_ruhe'; }) && nachU.schaedlich.indexOf('h_ruhe')>=0);
u.pruef('Gegenprobe: ohne Schadensliste wuerde sie wieder aktiv', EU.mitGedaechtnis(kopie(neueUebergabe), { aktiv:[], verworfen:[] }).aktiv.some(function(e){ return e.def.id==='h_ruhe'; }));
u.pruef('Produktion ohne die verworfene Erkenntnis', LP.produktion(ZK, lagen, hK, T, VERS.stichtag, laden('erkenntnisse.json'), { vers:VERS, idx:LF.archivIndex(archivFuer(ZK, hK)) })[0].namen.indexOf('hyp_ruhe')<0);
speichern('erkenntnisse.json', gespeichert); var hG=seitB, bl=[], stabil=true;
for(var w=0; w<n2+6; w++){ hG=tag(hG,7); var lg2=tageslauf(Z, hG), e2=lg2.erk.aktiv.filter(function(e){ return e.def.id==='h_ruhe'; })[0]; if(!e2){ stabil=false; break; }
  var alt=bl.slice(); bl=e2.wirkung||[]; if(JSON.stringify(bl.slice(0,alt.length))!==JSON.stringify(alt)) stabil=false; }
u.pruef('Gegenprobe ohne Umkehr: bleibt aktiv, '+bl.length+' Bloecke kontrolliert, fruehere Bloecke nie veraendert', stabil && bl.length>=2 && bl.every(function(b){ return !b.schaedlich; }));
var mitW=EU.mitGedaechtnis({ stand:hG, aktiv:[{ art:'lage', def:DEF }], verworfen:[], nichtUebernommen:[] }, laden('erkenntnisse.json'));
u.pruef('Gedaechtnis der Wirkungskontrolle bleibt bei neuer Uebergabe erhalten', JSON.stringify(mitW.aktiv[0].wirkung)===JSON.stringify(bl));

fs.rmSync(DIR, { recursive:true, force:true });
console.log('  Rechenzeit: '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exit(u.bilanz()?1:0);
