/* t122 (Auftrag 21.12.2026): Laufende Bestaetigungen bleiben fest und nachvollziehbar; abgelehnte Alternativen beenden das Lernen nicht.
   Ablauf Lauf fuer Lauf, Zustand nur ueber das Pruefbuch (wie im Tageslauf), jeweils mit Selbstpruefung und Gegenprobe:
   (a) Versuchsidentitaet: zwei Kandidaten mit gleichem unbekanntAb; der eine wird frueh entschieden, der andere bleibt in SEINEM Versuch.
   (b) Vergleichsmodelle: nach dem ersten Blick fest gespeichert; spaetere Aenderungen an Basis oder Lernbestand aendern nichts.
   (c) Pruefdaten: feste Reihenfolge; ein spaet ausgewertetes Spiel eines frueheren Tages kommt hinten dazu; fehlt ein Spiel, kein neuer Blick.
   (d) Herausforderer: sind alle Verfahren abgelehnt, beginnt eine neue Runde mit eigenem Versuch und nur neuen Spielen; wird ein Verfahren spaeter
       besser, wird es in einer spaeteren Runde bestaetigt und uebernommen.
   (g) Nachtraeglich veraenderte Merkmalswerte frueherer Pruefspiele aendern keinen Blick: gerechnet wird mit den festgehaltenen Verlusten,
       die Aenderung steht als Hinweis im Versuch, der Lernbetrieb laeuft weiter. */
var u=require('./umgebung.js');
var B=require('../core/model/bestaetigung.js'), PB=require('../core/model/pruefbuch.js'), LF=require('../core/model/lernfreigabe.js'), LA=require('../core/model/lagen.js'), H=require('../core/model/herausforderer.js'), SP=require('../core/model/selbstpruefung.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function kopie(o){ return JSON.parse(JSON.stringify(o)); }
var VERS={ stichtag:'2026-08-01', blicke:[], lernfreigabe:{ ab:'2026-12-21', versiegeltBis:'2026-12-20', zustimmung:'Test' } };
var T={ maxRunden:30, geduld:30, lernrate:1, bremse:0.0001 }, ALLE=LA.namenVon(['staerke'], LA.MERKMALE);
/* Welt: Lage L1 (u1>0,3) wirkt stark, Lage L2 (u2>0,3) wirkt schwach (lange laufend) */
function welt(seed, von, bis, jeTag){
  var R=rnd(seed), z=[], d=von, n=0;
  while(d<=bis){ for(var i=0;i<jeTag;i++){
    var e=(R()-0.5)*2, u1=R()-0.5, u2=R()-0.5, s=0.6*e+(u1>0.3?1.2:0)+(u2>0.3?0.12:0), lg=[Math.log(0.45)+s/2, Math.log(0.27), Math.log(0.28)-s/2], ex=lg.map(Math.exp), t=ex[0]+ex[1]+ex[2], v=R(), y=v<ex[0]/t?0:(v<(ex[0]+ex[1])/t?1:2);
    var x={}; ALLE.forEach(function(nm){ x[nm]=R()-0.5; }); Object.assign(x, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), dElo:e, h1:u1>0.3?1:0, h2:u2>0.3?1:0 });
    z.push({ y:y, x:x, r:{ id:'fx'+d.replace(/-/g,'')+'_h'+n+'_g'+n, liga:'t.1', saison:'1', datum:d, rolle:d<VERS.stichtag?(n%5?'lernen':'pruefen'):'spaeter', heimKey:'h'+n, gastKey:'g'+n } }); n++; }
    d=tag(d,1); }
  return z;
}
/* Archiv: Eintrag am Vortag; Ergebnis nur bis heute; spaet: Spiele, deren Ergebnis erst spaeter vorliegt */
function archivFuer(Z, heute, spaet){ var a={ eintraege:{} }; Z.forEach(function(z){ if(z.r.datum>='2026-12-01' && z.r.datum<=heute){ var mit=!(spaet && spaet[z.r.id] && heute<spaet[z.r.id]); a.eintraege[LF.archivSchluessel(z.r)]={ liga:'t.1', datum:z.r.datum, erstelltAm:tag(z.r.datum,-1), p:[0.45,0.27,0.28], ergebnis:mit?{ ausgang:'x', verlust:1 }:undefined }; } }); return a; }
function fall(id, Z, heute, ab){ var M={}; M[id]=[id]; return { id:id, ab:ab, zeilen:Z.filter(function(z){ return z.r.datum<=heute; }), kand:{ gruppe:id, M:M } }; }
function spB(buch){ return SP.pruefen({ pruefbuch:buch }).filter(function(x){ return /^Bestaetigung:/.test(x.frage); }); }
var Z=welt(3, '2026-03-01', '2027-12-31', 40), AB='2026-12-21';

u.block('(a) Versuchsidentitaet ueber mehrere Laeufe');
var buch=PB.leer(), heute=AB, laeufe=[], h1Ende=null;
for(var w=0; w<40; w++){
  heute=tag(heute,7); var idx=LF.archivIndex(archivFuer(Z, heute)), faelle=[];
  var d1=(laeufe.length && laeufe[laeufe.length-1].h1!=='laufend'), letzter2=laeufe.length?laeufe[laeufe.length-1].h2:'laufend';
  if(!d1) faelle.push(fall('h1', Z, heute, AB)); if(letzter2==='laufend') faelle.push(fall('h2', Z, heute, AB));   /* entschiedene Kandidaten scheiden aus (wie inErkenntnisse) */
  if(!faelle.length) break;
  buch=kopie(buch); var r=B.lauf(faelle, ['staerke'], VERS, buch, heute, T, idx), je={}; r.ergebnisse.forEach(function(x){ je[x.id]=x.entscheidung; });
  laeufe.push({ am:heute, h1:je.h1||(d1?laeufe[laeufe.length-1].h1:'laufend'), h2:je.h2||letzter2, versuche:r.pruefbuchVersuche.slice() });
  if(!h1Ende && laeufe[laeufe.length-1].h1!=='laufend') h1Ende=heute;
}
var vB=buch.versuche.filter(function(v){ return v.art==='bestaetigung'; }), b2=vB.length?vB[0].ergebnis.blicke.filter(function(b){ return b.id==='h2'; }):[];
u.pruef('h1 (starke Lage) wird frueh entschieden (am '+h1Ende+'), h2 laeuft danach weiter ('+b2.length+' Blicke, zuletzt '+(b2.length&&b2[b2.length-1].entscheidung)+')', !!h1Ende && b2.length>=3 && b2.some(function(b){ return b.am>h1Ende; }));
u.pruef('h2 bleibt in seinem Versuch: genau ein Bestaetigungsversuch, Blicke lueckenlos 1..'+b2.length+' (kein Neubeginn mit frischem Alpha)', vB.length===1 && b2.every(function(b,i){ return b.blick===i+1; }) && laeufe.every(function(l){ return l.versuche.every(function(n){ return n===vB[0].nr; }); }));
u.pruef('Selbstpruefung: Versuchsidentitaet, Modelle und Pruefdaten belegt', spB(buch).length===2 && spB(buch).every(function(x){ return x.ok; }));
var bF=kopie(buch); bF.versuche.push(Object.assign(kopie(vB[0]), { nr:99, kennung:'x' }));
u.pruef('Gegenprobe: derselbe Kandidat in einem zweiten Versuch -> Selbstpruefung FEHL', spB(bF).some(function(x){ return !x.ok && /genau einem Versuch/.test(x.frage); }));
var bL=kopie(buch), vL=bL.versuche.filter(function(v){ return v.art==='bestaetigung'; })[0]; vL.ergebnis.blicke=vL.ergebnis.blicke.filter(function(b){ return !(b.id==='h2' && b.blick===2); });
u.pruef('Gegenprobe: Luecke in den Blicken -> Selbstpruefung FEHL', spB(bL).some(function(x){ return !x.ok && /lueckenlos/.test(x.frage); }));
var bM=kopie(buch); delete bM.versuche.filter(function(v){ return v.art==='bestaetigung'; })[0].ergebnis.modelle.h2;
var bD=kopie(buch); bD.versuche.filter(function(v){ return v.art==='bestaetigung'; })[0].ergebnis.pruefdaten.length=100;
u.pruef('Gegenprobe: Vergleichsmodelle fehlen oder Pruefdaten zu kurz -> Selbstpruefung FEHL', [bM,bD].every(function(bb){ return spB(bb).some(function(x){ return !x.ok && /Vergleichsmodelle festgelegt/.test(x.frage); }); }));
/* Gegenprobe zum alten Ablauf: die Kennung haengt an der Menge der Kandidaten - ohne h1 waere es ein anderer Versuch gewesen */
var kAlt=PB.anmelden(PB.leer(), 'bestaetigung', { n:1, letzte:AB, summe:'h2@'+AB }, 'sequenziell-v1', 1).kennung;
u.pruef('Gegenprobe alter Ablauf: Kennung nur aus den verbliebenen Kandidaten waere neu ('+kAlt+' statt '+vB[0].kennung+')', kAlt!==vB[0].kennung);

u.block('(b) Vergleichsmodelle bleiben fest');
var E0=vB[0].ergebnis, mo=E0.modelle.h2;
u.pruef('Modelle beim ersten Blick gespeichert (Basis '+mo.basis.join(',')+', '+mo.lernspiele+' Lernspiele, Fingerabdruck '+mo.lernFingerabdruck+')', !!mo && mo.ohne && mo.mit && mo.mit.namen.indexOf('h2')>=0 && mo.ohne.namen.indexOf('h2')<0 && mo.abBlick===1);
/* zweiter Durchgang: gleiche Spiele, aber nach dem ersten Blick werden Ergebnisse alter Lernspiele umgedreht und die Basis geaendert */
function durchgang(aendern){
  var bu=PB.leer(), h=AB, ein=null; for(var i=0;i<14;i++){ h=tag(h,7); var Zi=(aendern && ein)?aendern(Z):Z, ix=LF.archivIndex(archivFuer(Zi, h)); var rr=B.lauf([fall('h2', Zi, h, AB)], (aendern && ein)?['staerke','ruhe']:['staerke'], VERS, bu, h, T, ix); if(!ein && rr.ergebnisse.length && rr.ergebnisse[0].blick>=1) ein=h; }
  return bu.versuche[0]; }
var umdrehen=function(Zw){ return Zw.map(function(z){ return z.r.datum<'2026-06-01' && z.r.rolle==='lernen' ? { y:2-z.y, x:z.x, r:z.r } : z; }); };
var vN=durchgang(null), vG=durchgang(umdrehen);
u.pruef('Lernbestand und Basis nach dem ersten Blick geaendert: alle Blicke gleich (z: '+vN.ergebnis.blicke.map(function(b){ return b.z; }).join(',')+')', JSON.stringify(vN.ergebnis.blicke.map(function(b){ return [b.blick,b.z,b.entscheidung]; }))===JSON.stringify(vG.ergebnis.blicke.map(function(b){ return [b.blick,b.z,b.entscheidung]; })) && JSON.stringify(vN.ergebnis.modelle)===JSON.stringify(vG.ergebnis.modelle));
u.pruef('die Aenderung ist im Versuch vermerkt (Hinweis), gerechnet wird mit den festgelegten Modellen', (vG.ergebnis.hinweise||[]).some(function(h){ return /festgelegten Modellen/.test(h.grund); }) && !(vN.ergebnis.hinweise||[]).length);
var Zg=umdrehen(Z), lernG=Zg.filter(function(z){ return z.r.datum<AB && z.r.rolle==='lernen'; }), spl=require('../core/model/lagen_lauf.js').teile(lernG), neuT=LA.trainieren(spl.training, spl.stopp, ['staerke'], Object.assign({}, T, { merkmale:Object.assign({}, LA.MERKMALE, { h2:['h2'] }) }));
u.pruef('Gegenprobe: neu trainiert haetten sich die Vergleichsmodelle geaendert', JSON.stringify(neuT.gewichte)!==JSON.stringify(vN.ergebnis.modelle.h2.ohne.gewichte));

u.block('(c) Pruefdaten in fester Reihenfolge');
/* 30 Spiele vom 05.01.2027 bekommen ihr Ergebnis erst am 25.01.2027 (spaet ausgewertet); Blick 2 (1000 Spiele) liegt davor */
var SPAET='2027-01-25', spaet={}; Z.filter(function(z){ return z.r.datum==='2027-01-05'; }).slice(0,30).forEach(function(z){ spaet[z.r.id]=SPAET; });
var bu2=PB.leer(), hh=AB, vorher=null, stand2=null, tag2=null; for(var j=0;j<10;j++){ hh=tag(hh,7); var ix2=LF.archivIndex(archivFuer(Z, hh, spaet)); B.lauf([fall('h2', Z, hh, AB)], ['staerke'], VERS, bu2, hh, T, ix2);
  var pdj=bu2.versuche[0]&&bu2.versuche[0].ergebnis.pruefdaten||[]; if(hh<SPAET) vorher=kopie(pdj); if(!stand2 && pdj.length===2*B.SCHRITT){ stand2=kopie(bu2); tag2=hh; } }
var pd=bu2.versuche[0].ergebnis.pruefdaten, kurzSpaet=Z.filter(function(z){ return spaet[z.r.id]; }).map(B.kurz);
u.pruef('Pruefdaten wachsen nur hinten: vor dem '+SPAET+' gespeicherte Reihenfolge unveraendert ('+vorher.length+' -> '+pd.length+')', vorher.length>=1000 && pd.length>vorher.length && JSON.stringify(pd.slice(0, vorher.length))===JSON.stringify(vorher));
u.pruef('spaet ausgewertete Spiele des 05.01. stehen hinter allen frueher gespeicherten (Positionen ab '+vorher.length+')', kurzSpaet.every(function(k){ var i=pd.indexOf(k); return i<0 || i>=vorher.length; }) && kurzSpaet.some(function(k){ return pd.indexOf(k)>=vorher.length; }));
var sDat=B.festerStrom(Z, AB, VERS, LF.archivIndex(archivFuer(Z, hh, spaet)), []).zeilen.map(B.kurz);
u.pruef('Gegenprobe: nach Datum sortiert (alter Ablauf) staenden sie mitten in frueheren Blicken', kurzSpaet.some(function(k){ var i=sDat.indexOf(k); return i>=0 && i<vorher.length; }));
/* laufender Kandidat nach Blick 2: ein Spiel aus Blick 1 verschwindet aus den Daten (Datenausfall) */
var weg=stand2.versuche[0].ergebnis.pruefdaten[10], Zohne=Z.filter(function(z){ return B.kurz(z)!==weg; }), hW=tag(tag2,21);
var bu3=kopie(stand2), rW=B.lauf([fall('h2', Zohne, hW, AB)], ['staerke'], VERS, bu3, hW, T, LF.archivIndex(archivFuer(Zohne, hW)));
var bu4=kopie(stand2), rV=B.lauf([fall('h2', Z, hW, AB)], ['staerke'], VERS, bu4, hW, T, LF.archivIndex(archivFuer(Z, hW)));
u.pruef('fehlt ein Spiel eines frueheren Blicks: kein neuer Blick, Grund im Versuch vermerkt', bu3.versuche[0].ergebnis.blicke.length===stand2.versuche[0].ergebnis.blicke.length && /unvollstaendig/.test(rW.ergebnisse[0].grund||'') && (bu3.versuche[0].ergebnis.hinweise||[]).some(function(h){ return /unvollstaendig/.test(h.grund); }));
u.pruef('Gegenprobe: mit allen Spielen kommt am selben Tag ein neuer Blick', bu4.versuche[0].ergebnis.blicke.length>stand2.versuche[0].ergebnis.blicke.length);

u.block('(d) Herausforderer: abgelehnte Verfahren beenden das Lernen nicht');
/* Tag-fuer-Tag wie t118: je Tag 40 Spiele, Tipp und Alternativen am Vortag archiviert. Welt: zuerst alle Verfahren schlechter als der Core;
   ab Tag 200 ist A deutlich besser. */
function simuliere(tage, start, welt, seed){
  var R=rnd(seed), ar={ eintraege:{} }, st=null, pb=PB.leer(), log=[];
  for(var t=0;t<tage;t++){
    var heute=tag(start, t);
    Object.keys(ar.eintraege).forEach(function(k){ var a=ar.eintraege[k]; if(!a.ergebnis && a.datum<heute && (!a.spaet || heute>=a.spaet)){ var p=a.wahr, v=a.zufall, y=v<p[0]?0:(v<p[0]+p[1]?1:2); a.ergebnis={ ausgang:['Heimsieg','Remis','Auswaertssieg'][y] }; } });
    st=H.vergleichen(ar, VERS, LF.archivIndex(ar), pb, st, heute); st=kopie(st); pb=kopie(pb); log.push({ heute:heute, basis:H.aktivId(st), seit:st.basisSeit });
    var basis=H.aktivId(st), d=tag(heute,1), q=welt(t+1);
    for(var i=0;i<40;i++){ var h=0.25+0.5*R(), wahr=[h,0.24,0.76-h], z=R(), mix=function(m){ return m>=0?wahr.map(function(x,j){ return m*x+(1-m)*[0.45,0.27,0.28][j]; }):[wahr[2],wahr[1],wahr[0]].map(function(x,j){ return -m*x+(1+m)*[0.45,0.27,0.28][j]; }); };
      var al={ core:mix(q.core), A:mix(q.A), F:mix(q.F), Bzz:mix(q.Bzz), Kw2:mix(q.Kw2===undefined?q.Bzz:q.Kw2) }, alt={ A:al.A, F:al.F, Bzz:al.Bzz, Kw2:al.Kw2, basis:basis }; if(basis!=='core') alt.core=al.core;
      ar.eintraege['t.1|'+d+'|h'+t+'_'+i+'|g'+t+'_'+i]={ liga:'t.1', datum:d, erstelltAm:heute, p:al[basis], alternativen:alt, wahr:wahr, zufall:z, spaet:(i<3 && t%9===0)?tag(d,20):null }; }
  }
  return { st:st, pb:pb, log:log };
}
var tagDiff=function(a,b){ return (Date.parse(b)-Date.parse(a))/86400000; };
var WR=function(t){ return { core:0.5, A:t<200?0.15:0.95, F:0.15, Bzz:0.15 }; };
var SR=simuliere(420, '2027-01-01', WR, 31), RU=SR.st.runden||[], VH=SR.st.verlauf||[], hv=SR.pb.versuche.filter(function(v){ return v.art==='herausforderer'; });
u.pruef('alle Verfahren abgelehnt -> neue Runde ('+RU.map(function(r){ return r.am+' Versuch '+r.versuch; }).join(', ')+')', RU.length>=1 && /alle Verfahren abgelehnt/.test(RU[0].ergebnis));
var vRunde=function(r){ return hv.filter(function(v){ return v.ergebnis.seit===r.am && v.ergebnis.basis===r.basis; }); };
u.pruef('jede Runde mit eigenem Pruefbuch-Versuch (eigene Kennung) und nur Spielen nach ihrem Beginn ('+hv.map(function(v){ return v.nr+':'+v.ergebnis.basis+'@'+(v.ergebnis.seit||'Beginn'); }).join(', ')+')', RU.every(function(r){ var vv=vRunde(r); return vv.length===1 && vv[0].nr>r.versuch && (vv[0].ergebnis.blicke||[]).every(function(b){ return tagDiff(r.am, b.am)>=13; }); }) && new Set(hv.map(function(v){ return v.kennung; })).size===hv.length);
u.pruef('A wird spaeter besser und in einer spaeteren Runde bestaetigt und uebernommen ('+VH.map(function(w){ return w.am+' '+w.von+'->'+w.zu; }).join(', ')+')', VH.length>=1 && VH[0].zu==='A' && VH[0].am>RU[0].am);
var gH=SR.st.gruppen.filter(function(g){ return g.pruefdaten && g.pruefdaten.length; });
u.pruef('Vergleichsspiele je Gruppe in fester Reihenfolge gespeichert (spaet ausgewertete Spiele hinten)', gH.length>=2 && gH.every(function(g){ return g.pruefdaten.length>=(g.blicke||[]).reduce(function(m,b){ return Math.max(m,b.spiele); },0); }));
var spH=SP.pruefen({ pruefbuch:SR.pb, herausforderer:SR.st }).filter(function(x){ return /Herausforderer/.test(x.frage); });
u.pruef('Selbstpruefung nach Runden und Uebernahme ohne Befund', spH.length>0 && spH.every(function(x){ return x.ok; }));
var S0=simuliere(420, '2027-01-01', function(){ return { core:0.5, A:0.15, F:0.15, Bzz:0.15 }; }, 31);
u.pruef('Gegenprobe: bleibt alles schlechter, wird nichts uebernommen (nur weitere Runden)', !(S0.st.verlauf||[]).length && (S0.st.runden||[]).length>=1);

u.block('(e) Selbstpruefung nach einer Uebernahme: Produktionsmodell an seinem eigenen Tipp, Tipp am aktiven Verfahren');
var L0=LA.startLernstand(), PA2=Object.assign({ menge:'alle', gruppen:[] }, L0), xE=Z[5].x, p0=LA.vorhersage(L0, xE), pA=[0.62,0.2,0.18];
var sE={ datum:'2027-01-10', liga:'t.1', x:xE, prognose:{ heimsieg:pA[0], remis:pA[1], auswaertssieg:pA[2] }, ohneUebernahme:{ heimsieg:p0[0], remis:p0[1], auswaertssieg:p0[2] }, alternativen:{ basis:'A', A:pA }, modell:{ quelle:'Herausforderer A' } };
var spP=function(s){ return SP.pruefen({ produktion:{ mengen:[PA2] }, prognose:{ spiele:[s] } }).filter(function(x){ return /Tipps stammen aus dem Produktionsmodell/.test(x.frage); }); };
u.pruef('Tipp aus Verfahren A, alter Tipp in ohneUebernahme: Produktionsmodell wird an seinem eigenen Tipp nachgerechnet (ok)', spP(sE).length===1 && spP(sE)[0].ok);
var sF=kopie(sE); sF.ohneUebernahme={ heimsieg:pA[0], remis:pA[1], auswaertssieg:pA[2] };
u.pruef('Gegenprobe: alter Tipp passt nicht zum Produktionsmodell -> FEHL', spP(sF).length===1 && !spP(sF)[0].ok);

u.block('(f) Eine frueher entschiedene, noch nicht eingetragene Entscheidung haengt nicht fest');
/* Tageslauf bricht nach dem Speichern des Pruefbuchs ab: h1 ist im Pruefbuch entschieden, steht aber noch als Kandidat in erkenntnisse.json */
var erkH={ aktiv:[], verworfen:[], kandidatenTageslauf:[{ art:'lage', def:{ id:'h1', name:'h1' }, unbekanntAb:AB }] }, bH=kopie(buch), hH=tag(h1Ende,7);
var rH=B.lauf([fall('h1', Z, hH, AB)], ['staerke'], VERS, bH, hH, T, LF.archivIndex(archivFuer(Z, hH))), eH=B.inErkenntnisse(erkH, [], rH), h1E=laeufe.filter(function(l){ return l.am===h1Ende; })[0].h1;
u.pruef('naechster Lauf traegt die Entscheidung nach (h1: '+h1E+'; aktiv '+eH.aktiv.length+', verworfen '+eH.verworfen.length+', Kandidaten '+eH.kandidatenTageslauf.length+')', rH.ergebnisse[0].abgeschlossen && !eH.kandidatenTageslauf.length && (h1E==='bestaetigt' ? (eH.aktiv.length===1 && eH.aktiv[0].uebernahme.pruefbuchVersuch===vB[0].nr) : eH.verworfen.length===1));
u.pruef('Gegenprobe: kein neuer Blick und kein neuer Versuch dabei', JSON.stringify(bH)===JSON.stringify(buch));
u.block('(g) Nachtraeglich veraenderte Merkmalswerte verfaelschen keine laufende Bestaetigung');
/* Nach dem ersten Blick liefert eine Quelle fuer die ersten Pruefspiele (21.12.-28.12.2026) andere Werte nach: h2 wird umgedreht */
var umMerkmal=function(Zw){ return Zw.map(function(z){ return (z.r.datum>=AB && z.r.datum<='2026-12-28') ? { y:z.y, x:Object.assign({}, z.x, { h2:1-z.x.h2 }), r:z.r } : z; }); };
function durchgangG(aendern){
  var bu=PB.leer(), h=AB, ein=null, nachEin=0; for(var i=0;i<14;i++){ h=tag(h,7); var Zi=(aendern && ein)?aendern(Z):Z; if(ein) nachEin++;
    var rr=B.lauf([fall('h2', Zi, h, AB)], ['staerke'], VERS, bu, h, T, LF.archivIndex(archivFuer(Zi, h))); if(!ein && rr.ergebnisse.length && rr.ergebnisse[0].blick>=1) ein=h; }
  return { v:bu.versuche[0], ein:ein, buch:bu }; }
var gN=durchgangG(null), gM=durchgangG(umMerkmal), EN=gN.v.ergebnis, EM=gM.v.ergebnis, sig=function(E){ return JSON.stringify(E.blicke.map(function(b){ return [b.blick,b.spiele,b.z,b.vorsprung,b.entscheidung]; })); };
u.pruef('Verluste je Pruefspiel festgehalten (ohne/mit, '+(EN.verluste&&EN.verluste.h2.ohne.length)+' Spiele, Reihenfolge der Pruefdaten)', !!EN.verluste && EN.verluste.h2.ohne.length===EN.verluste.h2.mit.length && EN.verluste.h2.ohne.length>=EN.blicke[EN.blicke.length-1].spiele && EN.verluste.h2.ohne.length<=EN.pruefdaten.length);
u.pruef('Merkmalswerte nach dem ersten Blick ('+gM.ein+') veraendert: alle Blicke gleich (z: '+EN.blicke.map(function(b){ return b.z; }).join(',')+')', sig(EN)===sig(EM) && JSON.stringify(EN.verluste)===JSON.stringify(EM.verluste));
var hG=(EM.hinweise||[]).filter(function(h){ return /Merkmalswerte von \d+ Pruefspielen/.test(h.grund); });
u.pruef('die Aenderung steht als Hinweis im Versuch ('+(hG[0]&&hG[0].grund)+'), ohne Aenderung kein Hinweis', hG.length>=1 && !(EN.hinweise||[]).length);
u.pruef('der Lernbetrieb laeuft weiter: nach der Aenderung weitere Blicke ('+EM.blicke.filter(function(b){ return b.am>gM.ein; }).length+')', EM.blicke.filter(function(b){ return b.am>gM.ein; }).length>=2);
/* Gegenprobe: mit den neuen Werten frisch gerechnet haette sich ein Blick veraendert */
var ZM=umMerkmal(Z), lB=EM.blicke[EM.blicke.length-1], fsM=B.festerStrom(ZM.filter(function(z){ return z.r.datum<=lB.am; }), AB, VERS, LF.archivIndex(archivFuer(ZM, lB.am)), EM.pruefdaten), rM=fsM.zeilen.slice(0, lB.spiele);
var vgM=LA.vergleich(rM, LA.verlusteAuf(EM.modelle.h2.ohne, rM), LA.verlusteAuf(EM.modelle.h2.mit, rM)), zM=Math.round(vgM.differenz/vgM.standardfehler*100)/100;
u.pruef('Gegenprobe: frisch mit den veraenderten Werten gerechnet waere Blick '+lB.blick+' anders (z '+zM+' statt '+lB.z+')', zM!==lB.z);
u.pruef('Selbstpruefung mit festgehaltenen Verlusten ohne Befund', spB(gM.buch).length===2 && spB(gM.buch).every(function(x){ return x.ok; }));
var bV=kopie(gM.buch); bV.versuche[0].ergebnis.verluste.h2.ohne.length=100;
u.pruef('Gegenprobe: festgehaltene Verluste zu kurz -> Selbstpruefung FEHL', spB(bV).some(function(x){ return !x.ok && /festgehaltene Verluste/.test(x.frage); }));
process.exit(u.bilanz()?1:0);
