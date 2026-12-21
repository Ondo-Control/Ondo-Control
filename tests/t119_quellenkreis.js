/* t119: Kreislauf selbst gefundener Quellen (Auftrag 1.4 vom 20.12.2026), Tag fuer Tag in einer Testwelt mit bekannter Wahrheit.
   Welt: 40 Mannschaften mit verborgener Form (wandert langsam). Die Quelle (CSV wie bei Zenodo/GitHub) liefert je Spiel einen Messwert der Form
   (home_xg/away_xg). Das Basismodell kennt die Form nicht. Ab Tag 'KIPP' (nur im Schadensfall) misst die Quelle die Form verkehrt herum.
   Geprueft wird das ERGEBNIS: Archiv, Status, Pruefbuch, Tipp, Wirkungskontrolle - jeweils mit Gegenprobe. Technischer Ablauf, kein Prognosegewinn
   echter Daten. */
var u=require('./umgebung.js');
var QK=require('../core/model/quellen_kreis.js'), AU=require('../core/model/aufnahme.js'), LF=require('../core/model/lernfreigabe.js'), PB=require('../core/model/pruefbuch.js'), LA=require('../core/model/lagen.js'), AL=require('../core/model/aufnahme_lauf.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function kopie(o){ return JSON.parse(JSON.stringify(o)); }
var VERS={ stichtag:'2026-08-01', blicke:[], lernfreigabe:{ ab:'2026-12-21', versiegeltBis:'2026-12-20', zustimmung:'Test' } };
var T={ maxRunden:30, geduld:30, lernrate:1, bremse:0.0001 }, NT=40, JE_TAG=20, START='2026-01-01', ENDE='2027-08-31';
var ALLE=LA.namenVon(['staerke'], LA.MERKMALE);
/* Welt: kipp = Tag, ab dem die Quelle verkehrt misst (null = nie); stumm = Quelle ohne Information (Messwert reines Rauschen) */
function welt(seed, kipp, stumm){
  var R=rnd(seed), form=[], zeilen=[], csv=[], d=START, n=0;
  for(var t=0;t<NT;t++) form.push((R()-0.5)*1.6);
  while(d<=ENDE){
    for(var t2=0;t2<NT;t2++) form[t2]=Math.max(-1.2, Math.min(1.2, form[t2]*0.995+(R()-0.5)*0.12));
    var perm=[]; for(var a=0;a<NT;a++) perm.push(a); for(var b=NT-1;b>0;b--){ var j=Math.floor(R()*(b+1)), h=perm[b]; perm[b]=perm[j]; perm[j]=h; }
    for(var m=0;m<JE_TAG;m++){
      var hi=perm[2*m], gi=perm[2*m+1], s=1.3*(form[hi]-form[gi]), lg=[Math.log(0.45)+s/2, Math.log(0.27), Math.log(0.28)-s/2], ex=lg.map(Math.exp), su=ex[0]+ex[1]+ex[2], v=R(), y=v<ex[0]/su?0:(v<(ex[0]+ex[1])/su?1:2);
      var x={}; ALLE.forEach(function(nm){ x[nm]=R()-0.5; }); Object.assign(x, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28) });
      var rolle=d<VERS.stichtag?(n%5?'lernen':'pruefen'):'spaeter';
      zeilen.push({ y:y, mitAufst:false, x:x, r:{ id:'fx'+d.replace(/-/g,'')+'_t'+hi+'_t'+gi, liga:'t.1', saison:'1', datum:d, rolle:rolle, heimKey:'t'+hi, gastKey:'t'+gi } });
      var verkehrt=kipp && d>=kipp, mh=stumm?(R()-0.5)*2:(verkehrt?-form[hi]:form[hi])+(R()-0.5)*0.6, mg=stumm?(R()-0.5)*2:(verkehrt?-form[gi]:form[gi])+(R()-0.5)*0.6;
      csv.push([d, 't'+hi, 't'+gi, mh.toFixed(3), mg.toFixed(3)]);
      n++;
    }
    d=tag(d,1);
  }
  return { zeilen:zeilen, csv:csv };
}
function csvBis(w, heute){ return 'date,home,away,home_xg,away_xg\n'+w.csv.filter(function(c){ return c[0]<=heute; }).map(function(c){ return c.join(','); }).join('\n')+'\n'; }
/* Vorhersage-Archiv der Testwelt: Eintrag 2 Tage vor dem Spiel, Ergebnis nach dem Spiel (nur bis heute) */
function archivBis(w, heute){ var a={ eintraege:{} }; w.zeilen.forEach(function(z){ if(z.r.datum>='2026-12-01' && z.r.datum<=heute) a.eintraege[LF.archivSchluessel(z.r)]={ liga:'t.1', datum:z.r.datum, erstelltAm:tag(z.r.datum,-2), p:[0.45,0.27,0.28], ergebnis:{ ausgang:'x', verlust:1 } }; }); return a; }
function ctxFuer(w, heute){ var mitErg=w.zeilen.filter(function(z){ return z.r.datum<=heute; }); return { alleZeilen:mitErg, basis:['staerke'], vers:VERS, idx:LF.archivIndex(archivBis(w, heute)), schluessel:function(n){ return [n]; }, stichtag:VERS.stichtag }; }
function kommendeFuer(w, heute){ return w.zeilen.filter(function(z){ return z.r.datum>heute && z.r.datum<=tag(heute,2); }).map(function(z){ return { liga:'t.1', datum:z.r.datum, heimKey:z.r.heimKey, gastKey:z.r.gastKey }; }); }
var ERK={ aktiv:[{ art:'lage', herkunft:'tageslauf-bestaetigt', def:{ id:'h_elo', name:'hyp_elo', dimension:'dElo', art:'zahl', kanten:[0.3], schnitt:'dElo Stufe 2/2 (hoechste)' }, uebernahme:{ uebernommen:true, pruefbuchVersuch:1 } }] };
function neuesModell(){ return { status:'kandidat', unbekanntAb:'2027-01-01', quelle:'https://zenodo.org/records/1', datei:'xg.csv', lizenz:'CC-BY-4.0', lizenzSeite:'auf der Seite bestaetigt', merkmale:['dq_xg_eigen'], stand:null }; }
/* Tag fuer Tag: vor dem Beginn des Kreislaufs (Kandidat gefunden am 2026-12-31) wird nichts archiviert. Gibt Verlauf zurueck. */
function simuliere(w, von, bis, opt){
  opt=opt||{}; var m=opt.m||neuesModell(), qa=opt.qa||QK.leer(), buch=opt.buch||PB.leer(), log=[], heute=von, snap=null, ueberschrieben=0, aenderungen=0;
  while(heute<=bis){
    var ausfall=opt.ausfall && opt.ausfall.indexOf(heute)>=0, vorM=kopie(m), vorQ=kopie(qa);
    var ber=QK.schritt(m, ausfall?null:csvBis(w, heute), ctxFuer(w, heute), qa, buch, heute, kommendeFuer(w, heute), opt.erk||ERK, T);
    if(ausfall){ var m2=kopie(m); delete m2.letzterAusfall; delete vorM.letzterAusfall; if(JSON.stringify(m2)!==JSON.stringify(vorM) || JSON.stringify(qa)!==JSON.stringify(vorQ)) aenderungen++; }
    /* nie ueberschrieben: jeder frueher archivierte Wert steht unveraendert */
    Object.keys(vorQ.quellen).forEach(function(k){ Object.keys(vorQ.quellen[k].werte).forEach(function(s){ if(JSON.stringify(qa.quellen[k].werte[s])!==JSON.stringify(vorQ.quellen[k].werte[s])) ueberschrieben++; }); });
    log.push({ heute:heute, status:m.status, ber:ber });
    if(opt.stop && opt.stop(m, heute)) break;
    heute=tag(heute, opt.schritt||1);
  }
  return { m:m, qa:qa, buch:buch, log:log, ueberschrieben:ueberschrieben, aenderungen:aenderungen };
}
var t0=Date.now();

u.block('1.4 (a) Vorab-Archiv und Zeitpunkttreue');
var W=welt(11, null), S=simuliere(W, '2026-12-31', '2027-01-20');
var werte=S.qa.quellen['https://zenodo.org/records/1|xg.csv'].werte, ks=Object.keys(werte);
u.pruef('Werte fuer kommende Spiele werden vorab archiviert ('+ks.length+')', ks.length>300);
u.pruef('jeder archivierte Wert ist VOR dem Spieltag erstellt', ks.every(function(k){ return werte[k].erstelltAm<k.split('|')[0]; }));
u.pruef('kein archivierter Wert wurde spaeter ueberschrieben', S.ueberschrieben===0);
var zA=QK.zeilenFuer(W.zeilen.filter(function(z){ return z.r.datum<='2027-01-20'; }), S.m, QK.bauen(csvBis(W,'2027-01-20'), function(n){ return [n]; }), S.qa, '2027-01-01');
u.pruef('ab unbekanntAb nur archivierte Werte (keine nachtraeglich gebauten)', zA.filter(function(z){ return z.r.datum>='2027-01-01'; }).every(function(z){ var a=werte[z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey]; return a && a.werte.dq_xg_eigen===z.x.dq_xg_eigen; }));
var qaG=QK.leer(), mG=neuesModell(), bG=QK.bauen(csvBis(W,'2027-01-05'), function(n){ return [n]; });
QK.archivieren(qaG, mG, bG, [{ liga:'t.1', datum:'2027-01-05', heimKey:'t1', gastKey:'t2' }, { liga:'t.1', datum:'2027-01-04', heimKey:'t1', gastKey:'t2' }], '2027-01-05');
u.pruef('Gegenprobe: Spiele von heute oder frueher werden nie archiviert', !Object.keys((qaG.quellen['https://zenodo.org/records/1|xg.csv']||{ werte:{} }).werte).length);

u.block('1.4 (b) unabhaengige Bestaetigung, Anwendung im Tipp, Wirkungskontrolle');
var S1=simuliere(W, '2026-12-31', '2027-06-30', { stop:function(m){ return m.status!=='kandidat'; } });
var b1=S1.m.bestaetigung||{};
u.pruef('Quelle wird an unbekannten freien Spielen bestaetigt (am '+b1.am+', Blick '+b1.blick+', z '+b1.z+', Grenze '+b1.grenze+')', S1.m.status==='bestaetigt' && b1.z>=b1.grenze && b1.vorsprung>0);
var pv=S1.buch.versuche.filter(function(v){ return v.art==='bestaetigung'; })[0];
u.pruef('Pruefbuch: ein Versuch der Art bestaetigung mit allen Blicken der Quelle', pv && pv.ergebnis.kandidaten.join()==='quelle:https://zenodo.org/records/1|xg.csv' && pv.ergebnis.blicke.length===b1.blick);
u.pruef('gemessen nur an Spielen ab unbekanntAb mit vorab archiviertem Wert', S1.m.bestaetigungsstand && S1.m.bestaetigungsstand.ab==='2027-01-01');
var md=S1.m.modell||{ namen:[] };
u.pruef('angewandtes Modell enthaelt die gelernte Erkenntnis hyp_elo UND die Quelle', md.namen.indexOf('hyp_elo')>=0 && md.namen.indexOf('dq_xg_eigen')>=0 && md.erkenntnisse.join()==='h_elo');
u.pruef('angewandtes Modell lernt auf allen freien Spielen bis heute (Gewichtsspiele = Trainingsspiele)', md.gewichtsspiele===md.trainingsspiele && md.trainingsspiele>3000);
/* Tipp: prognose.js setzt aufnahme.vorhersageErweitert ein. Benutzte Namen = Produktionsmodell (Basis + Erkenntnis). */
var benutzt=LA.namenVon(['staerke'], LA.MERKMALE).concat(['hyp_elo']), hk=null, gk=null, tsx=S1.m.teamStand.dq_xg_eigen;
Object.keys(tsx).forEach(function(k){ if(hk===null || tsx[k]>tsx[hk]) hk=k; if(gk===null || tsx[k]<tsx[gk]) gk=k; });
var xT={}; ALLE.forEach(function(n){ xT[n]=0; }); Object.assign(xT, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), hyp_elo:0 });
var dT=tag(S1.m.stand, 1), eT=AU.vorhersageErweitert({ modelle:[S1.m] }, xT, hk, gk, dT, benutzt), eU=AU.vorhersageErweitert({ modelle:[S1.m] }, xT, gk, hk, dT, benutzt);
u.pruef('bestaetigte Quelle veraendert den Tipp: Formstarker Gastgeber '+(eT&&eT.p&&eT.p[0].toFixed(3))+' gegen umgekehrt '+(eU&&eU.p&&eU.p[0].toFixed(3)), eT && eT.p && eU && eU.p && eT.p[0]>eU.p[0]+0.1);
var mK=kopie(S1.m); mK.status='kandidat';
u.pruef('Gegenprobe: derselbe Stand als Kandidat -> nicht im Tipp', !!AU.vorhersageErweitert({ modelle:[mK] }, xT, hk, gk, dT, benutzt).nichtBenutzt);
var mO=kopie(S1.m); mO.modell=Object.assign({}, mO.modell, { namen:mO.modell.namen.filter(function(n){ return n!=='hyp_elo'; }) });
u.pruef('Gegenprobe: Modell ohne die gelernte Erkenntnis -> nicht im Tipp (kein Ueberschreiben)', /hyp_elo/.test(AU.vorhersageErweitert({ modelle:[mO] }, xT, hk, gk, dT, benutzt).nichtBenutzt||''));
/* Schaden: ab KIPP misst die Quelle verkehrt herum. Gleiche Welt bis zur Bestaetigung (gleicher Zufall), danach Kipp. */
var KIPP=tag(b1.am, 1), WS=welt(11, KIPP), S2=simuliere(WS, '2026-12-31', '2027-08-31', { stop:function(m){ return /verworfen/.test(m.status); } });
var bl2=(S2.m.wirkung||[]), last2=bl2[bl2.length-1]||{};
u.pruef('schaedlich gewordene Quelle wird verworfen (Block '+last2.block+', z '+last2.z+', am '+(S2.m.verworfen&&S2.m.verworfen.am)+')', S2.m.status==='verworfen (schaedlich)' && last2.schaedlich && last2.z<=-1.645);
u.pruef('verworfene Quelle steht nicht mehr im Tipp', !AU.vorhersageErweitert({ modelle:[S2.m] }, xT, hk, gk, dT, benutzt));
var S3=simuliere(W, b1.am, '2027-08-31', { m:kopie(S1.m), schritt:1 });
u.pruef('Gegenprobe: ohne Kipp bleibt die Quelle bestaetigt ('+(S3.m.wirkung||[]).length+' Bloecke kontrolliert)', S3.m.status==='bestaetigt' && (S3.m.wirkung||[]).length>=2 && S3.m.wirkung.every(function(b){ return !b.schaedlich; }));
var mV=kopie(S2.m), qV=kopie(S2.qa), bV=QK.schritt(mV, csvBis(WS,'2027-08-31'), ctxFuer(WS,'2027-08-31'), qV, S2.buch, '2027-08-31', [], ERK, T);
u.pruef('verworfene Quelle bleibt verworfen (nichts zu tun)', mV.status==='verworfen (schaedlich)' && /nichts zu tun/.test(bV.grund||''));

u.block('Auftrag 2.2: vorab archivierte Werte gelten - nachtraeglich veraenderte Quelldaten wirken nicht');
var SCHL='https://zenodo.org/records/1|xg.csv', schlF=function(n){ return [n]; };
/* direkter Fall aus der Pruefung: archiviert 1, spaeter aus der Datei nachgerechnet 99 */
var r99={ r:{ datum:'2027-02-10', heimKey:'t1', gastKey:'t2' }, y:0, x:{} }, qa1=QK.leer(); qa1.quellen[SCHL]={ werte:{ '2027-02-10|t1|t2':{ erstelltAm:'2027-02-08', werte:{ dq_xg_eigen:1 } } } };
var z1=QK.zeilenFuer([r99], neuesModell(), { jeSpiel:{ '2027-02-10|t1|t2':{ dq_xg_eigen:99 } } }, qa1, '9999-12-31');
u.pruef('archivierter Wert 1 bleibt 1, auch wenn die Datei spaeter 99 ergibt (Training mit ab = 9999-12-31)', z1.length===1 && z1[0].x.dq_xg_eigen===1);
var z2=QK.zeilenFuer([{ r:{ datum:'2027-02-11', heimKey:'t1', gastKey:'t3' }, y:0, x:{} }], neuesModell(), { jeSpiel:{ '2027-02-11|t1|t3':{ dq_xg_eigen:99 } } }, qa1, '9999-12-31');
u.pruef('Spiel nach dem ersten Archivtag ohne archivierten Wert: zeitliche Verfuegbarkeit nicht belegt -> faellt weg', z2.length===0);
var z3=QK.zeilenFuer([{ r:{ datum:'2027-02-01', heimKey:'t1', gastKey:'t3' }, y:0, x:{} }], neuesModell(), { jeSpiel:{ '2027-02-01|t1|t3':{ dq_xg_eigen:0.4 } } }, qa1, '9999-12-31');
u.pruef('Spiel vor dem ersten Archivtag: zeitpunkttreu gebauter Wert aus der Datei gilt weiter', z3.length===1 && z3[0].x.dq_xg_eigen===0.4);
/* im Kreislauf: Quelle bestaetigt, Archiv seit dem ersten Tag. Danach werden in der Datei alle Messwerte ab dem ersten Archivtag auf 99 gesetzt. */
var hA2=S1.m.bestaetigung.am, erstA=QK.ersterArchivtag(S1.qa.quellen[SCHL].werte);
function csvVeraendert(w, heute){ return 'date,home,away,home_xg,away_xg\n'+w.csv.filter(function(c){ return c[0]<=heute; }).map(function(c){ return c[0]>erstA?[c[0],c[1],c[2],'99','99'].join(','):c.join(','); }).join('\n')+'\n'; }
var bauEcht=QK.bauen(csvBis(W, hA2), schlF), bauFalsch=QK.bauen(csvVeraendert(W, hA2), schlF), ctx2=ctxFuer(W, hA2);
var zE=QK.zeilenFuer(ctx2.alleZeilen, S1.m, bauEcht, S1.qa, '9999-12-31'), zF=QK.zeilenFuer(ctx2.alleZeilen, S1.m, bauFalsch, S1.qa, '9999-12-31');
var nachArch=zE.filter(function(z){ return z.r.datum>erstA; });
u.pruef('Voraussetzung: veraenderte Datei ergibt andere nachgerechnete Werte fuer archivierte Spiele', nachArch.length>500 && nachArch.some(function(z){ var k=z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey; return bauFalsch.jeSpiel[k] && bauFalsch.jeSpiel[k].dq_xg_eigen!==z.x.dq_xg_eigen; }));
u.pruef('Lernzeilen nach dem ersten Archivtag ('+erstA+') tragen genau die archivierten Werte ('+nachArch.length+' Spiele)', nachArch.every(function(z){ var a=S1.qa.quellen[SCHL].werte[z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey]; return a && a.erstelltAm<z.r.datum && a.werte.dq_xg_eigen===z.x.dq_xg_eigen; }));
u.pruef('nachtraeglich veraenderte Datei: Lernzeilen unveraendert ('+zE.length+' Zeilen)', JSON.stringify(zE)===JSON.stringify(zF));
var mdE=QK.anwendenModell(S1.m, bauEcht, S1.qa, ctx2, ERK, T, hA2), mdF=QK.anwendenModell(S1.m, bauFalsch, S1.qa, ctx2, ERK, T, hA2);
u.pruef('nachtraeglich veraenderte Datei: angewandtes Modell (Gewichte) unveraendert', JSON.stringify(mdE.gewichte)===JSON.stringify(mdF.gewichte) && mdE.trainingsspiele===mdF.trainingsspiele);
var qLeer=QK.leer(), mdEo=QK.anwendenModell(S1.m, bauEcht, qLeer, ctx2, ERK, T, hA2), mdFo=QK.anwendenModell(S1.m, bauFalsch, qLeer, ctx2, ERK, T, hA2);
u.pruef('Gegenprobe (Test ist empfindlich): ohne Archiv wuerde die veraenderte Datei das Modell aendern', JSON.stringify(mdEo.gewichte)!==JSON.stringify(mdFo.gewichte));
var hW=tag(hA2,60), mW=kopie(S1.m), qW=kopie(S1.qa); Object.keys(S3.qa.quellen[SCHL].werte).forEach(function(k){ if(!qW.quellen[SCHL].werte[k]) qW.quellen[SCHL].werte[k]=S3.qa.quellen[SCHL].werte[k]; });   /* durchgehendes Archiv seit dem ersten Tag */ mW.wirkungSeit=hA2; delete mW.wirkung;
var mW1=kopie(mW), bW1=QK.schritt(mW1, csvBis(W, hW), ctxFuer(W, hW), kopie(qW), PB.leer(), hW, [], ERK, T), mW2=kopie(mW), bW2=QK.schritt(mW2, csvVeraendert(W, hW), ctxFuer(W, hW), kopie(qW), PB.leer(), hW, [], ERK, T);
u.pruef('Wirkungskontrolle mit veraenderter Datei: gleiche Bloecke und gleiches Ergebnis ('+((bW1.wirkung||{}).bloecke)+' Bloecke)', bW1.wirkung && bW1.wirkung.bloecke>=1 && JSON.stringify(mW1.wirkung)===JSON.stringify(mW2.wirkung) && bW1.status===bW2.status);

u.block('1.4 (c) Gegenproben: stumme Quelle, Ausfall, Lizenz');
var WN=welt(11, null, true), SN=simuliere(WN, '2026-12-31', '2027-12-31', { stop:function(m){ return m.status!=='kandidat' || (m.runden||[]).length>0; } });
var rN=(SN.m.runden||[])[0]||{};
u.pruef('Quelle ohne Information wird NICHT bestaetigt (Status '+SN.m.status+', abgelehnt am '+rN.am+': '+rN.ergebnis+')', SN.m.status!=='bestaetigt' && !SN.m.modell && /verworfen/.test(rN.ergebnis||''));
/* Auftrag 21.12.2026: die Ablehnung sperrt die Quelle nicht fuer immer - neue Runde nur mit Spielen nach dem Tag der Ablehnung, eigener Versuch */
u.pruef('nach der Ablehnung neue Runde: Kandidat mit unbekanntAb = Tag nach der Ablehnung ('+SN.m.unbekanntAb+'), Ablehnung dokumentiert', SN.m.status==='kandidat' && SN.m.unbekanntAb===tag(rN.am,1) && !!SN.m.verworfen && rN.unbekanntAb==='2027-01-01');
var SN2=simuliere(WN, tag(rN.am,1), '2027-12-31', { m:SN.m, qa:SN.qa, buch:SN.buch, stop:function(m){ return !!m.letzterBlick || m.status!=='kandidat' || (m.runden||[]).length>1; } });
var vQ=SN2.buch.versuche.filter(function(v){ return v.art==='bestaetigung'; }), bQ2=vQ[1]&&vQ[1].ergebnis.blicke||[];
u.pruef('zweite Runde mit eigenem Pruefbuch-Versuch (Versuche '+vQ.map(function(v){ return v.nr+'@'+v.letzte; }).join(', ')+'), erster Blick fruehestens 500 neue Spiele (25 Spieltage) nach der Ablehnung ('+(bQ2[0]&&bQ2[0].am)+')', vQ.length===2 && vQ[0].letzte==='2027-01-01' && vQ[1].letzte===SN.m.unbekanntAb && vQ[1].kennung!==vQ[0].kennung && bQ2.length>=1 && (Date.parse(bQ2[0].am)-Date.parse(rN.am))/86400000>=25);
u.pruef('Gegenprobe: die Blicke der ersten Runde bleiben unveraendert', JSON.stringify(vQ[0].ergebnis.blicke)===JSON.stringify(SN.buch.versuche.filter(function(v){ return v.art==='bestaetigung'; })[0].ergebnis.blicke));
var SA=simuliere(W, '2026-12-31', '2027-01-15', { ausfall:['2027-01-03','2027-01-04','2027-01-10'] });
u.pruef('ausgefallener Abruf veraendert weder Modell noch Archiv (3 Ausfalltage)', SA.aenderungen===0 && SA.log.filter(function(l){ return /ausgefallen/.test(l.ber.grund||''); }).length===3);
var mB=kopie(S1.m), qB=kopie(S1.qa), rB=QK.schritt(mB, 'kaputt;ohne;spalten\n1;2;3\n', ctxFuer(W,'2027-03-01'), qB, PB.leer(), '2027-03-01', [], ERK, T);
u.pruef('unlesbare Datei der Quelle: bestaetigte Quelle und Archiv bleiben unveraendert', mB.status==='bestaetigt' && JSON.stringify(mB.modell)===JSON.stringify(S1.m.modell) && JSON.stringify(qB)===JSON.stringify(S1.qa) && /Spalten/.test(rB.grund));
var mL=neuesModell(); mL.lizenzSeite='nur im Katalog'; var rL=QK.schritt(mL, csvBis(W,'2027-01-05'), ctxFuer(W,'2027-01-05'), QK.leer(), PB.leer(), '2027-01-05', kommendeFuer(W,'2027-01-05'), ERK, T);
u.pruef('Lizenz nicht auf der Seite bestaetigt -> nicht benutzt', /Lizenz/.test(rL.grund||'') && mL.status==='kandidat');

u.block('1.4 Selbstpruefung des Quellenkreislaufs');
var SP=require('../core/model/selbstpruefung.js');
function spQ(m, qa, buch){ return SP.pruefen({ aufgenommen:{ modelle:[m] }, quellenArchiv:qa, pruefbuch:buch, erkenntnisse:ERK }).filter(function(x){ return /Quelle/.test(x.frage); }); }
var sp0=spQ(S1.m, S1.qa, S1.buch);
u.pruef('Selbstpruefung: bestaetigte Quelle im Pruefbuch, mit Erkenntnis, Archiv vorab ('+sp0.length+' Pruefungen ok)', sp0.length===3 && sp0.every(function(x){ return x.ok; }));
var qaF=kopie(S1.qa), kF=Object.keys(qaF.quellen)[0], sF=Object.keys(qaF.quellen[kF].werte)[0]; qaF.quellen[kF].werte[sF].erstelltAm=sF.split('|')[0];
u.pruef('Gegenprobe: am Spieltag archivierter Wert wird erkannt', spQ(S1.m, qaF, S1.buch).some(function(x){ return !x.ok && /vor dem Spieltag/.test(x.frage); }));
u.pruef('Gegenprobe: Quellenmodell ohne gelernte Erkenntnis wird erkannt', spQ(mO, S1.qa, S1.buch).some(function(x){ return !x.ok && /Erkenntnisse/.test(x.frage); }));
u.pruef('Gegenprobe: bestaetigt ohne Pruefbuch-Versuch wird erkannt', spQ(S1.m, S1.qa, PB.leer()).some(function(x){ return !x.ok && /Pruefbuch/.test(x.frage); }));

u.block('1.4 (d) Einbindung in den Lauf der Aufnahme');
(async function(){
  var heute=tag(S1.m.bestaetigung.am, 1), ctxA=Object.assign(ctxFuer(W, heute), { zeilen:W.zeilen.filter(function(z){ return z.r.datum<VERS.stichtag; }), freiNeu:[], heute:heute, ende:'2027-01-01' });
  var vorher={ schema:1, versucheGesamt:0, merkmale:[], modelle:[kopie(S1.m)] }, fs=require('fs'), os=require('os'), path=require('path'), dir=fs.mkdtempSync(path.join(os.tmpdir(),'t119-'));
  fs.writeFileSync(path.join(dir,'aufgenommen.json'), JSON.stringify(vorher)); fs.writeFileSync(path.join(dir,'suche.json'), JSON.stringify({ kandidaten:[{ name:'xg', quelle:'https://zenodo.org/records/1', lizenz:'CC-BY-4.0', lizenzSeite:'auf der Seite bestaetigt' }] }));
  var holerJson=async function(){ return { files:[{ key:'xg.csv', size:2000, links:{ self:'https://zenodo.org/f/xg.csv' } }, { key:'xg2.csv', size:1000, links:{ self:'https://zenodo.org/f/xg2.csv' } }] }; };
  var r=await AL.lauf({ hier:dir, kontext:ctxA, holerJson:holerJson, holerText:async function(){ return csvBis(W, heute); }, buch:PB.leer(), training:T, erkenntnisse:ERK, prognose:{ spiele:kommendeFuer(W, heute).map(function(k){ return { liga:k.liga, datum:k.datum, schluessel:{ heim:k.heimKey, gast:k.gastKey } }; }) }, quellenArchiv:kopie(S1.qa) });
  var mR=r.aufgenommen.modelle.filter(function(m){ return m.datei==='xg.csv'; });
  var neuK=r.aufgenommen.modelle.filter(function(m){ return m.datei==='xg2.csv'; }), recX=(r.bericht.quellen[0]&&r.bericht.quellen[0].dateien||[]).filter(function(d){ return d.datei==='xg.csv'; })[0]||{};
  u.pruef('Gegenprobe: dieselbe Datei unter neuem Namen besteht die Aufnahme und wird neuer Kandidat (unbekanntAb '+(neuK[0]&&neuK[0].unbekanntAb)+')', neuK.length===1 && neuK[0].status==='kandidat' && neuK[0].unbekanntAb==='2027-01-01' && (recX.gewaehlt||[]).length>0);
  u.pruef('bestaetigte Quelle wird durch den erneuten Fund (Aufnahme bestanden) NICHT ersetzt (ein Eintrag, Status bestaetigt)', mR.length===1 && mR[0].status==='bestaetigt' && mR[0].bestaetigung.am===S1.m.bestaetigung.am);
  u.pruef('Lauf der Aufnahme fuehrt den Kreislauf fuer beide offenen Quellen aus (Bericht, Archiv waechst)', r.bericht.quellenKreis && r.bericht.quellenKreis.length===2 && r.bericht.quellenKreis.every(function(b){ return !/Fehler/.test(b.grund||''); }) && Object.keys(r.quellenArchiv.quellen['https://zenodo.org/records/1|xg.csv'].werte).length>Object.keys(S1.qa.quellen['https://zenodo.org/records/1|xg.csv'].werte).length);
  var r2=await AL.lauf({ hier:dir, kontext:ctxA, holerJson:async function(){ throw new Error('HTTP 503'); }, holerText:async function(){ throw new Error('x'); }, buch:PB.leer(), training:T, erkenntnisse:ERK, prognose:{ spiele:[] }, quellenArchiv:kopie(S1.qa) });
  var mR2=r2.aufgenommen.modelle.filter(function(m){ return m.datei==='xg.csv'; })[0];
  u.pruef('Netz faellt aus: Modell, Status und Archiv bleiben unveraendert', mR2.status==='bestaetigt' && JSON.stringify(mR2.modell)===JSON.stringify(S1.m.modell) && JSON.stringify(r2.quellenArchiv)===JSON.stringify(S1.qa) && mR2.letzterAusfall===heute);
  fs.rmSync(dir, { recursive:true, force:true });
  console.log('  Rechenzeit: '+((Date.now()-t0)/1000).toFixed(1)+' s');
  process.exit(u.bilanz()?1:0);
})();
