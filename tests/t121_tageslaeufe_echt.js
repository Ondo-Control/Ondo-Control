/* t121: Vollstaendiger Ablauf ueber viele simulierte Tageslaeufe mit ECHTEN historischen Spielen (Auftrag 3 vom 20.12.2026).
   Getrennter Datenbestand: die echten Spiele werden nur gelesen; jeder Zustand (Archiv, Pruefbuch, Erkenntnisse, Register, Herausforderer, Luecken)
   liegt in einem eigenen Zeitordner und wird in jedem Lauf neu gelesen und geschrieben (Gedaechtnis nur ueber Dateien). Nichts kommt ins Repo.
   Simulierte Zeitachse: Stichtag 01.08.2025, versiegelt bis 30.09.2025, Lernfreigabe ab 01.10.2025. Laeufe woechentlich bis 30.04.2026.
   Je Lauf wie der Tageslauf: bewerten -> Produktion (mit Freigabe) -> Fehleranalyse -> Hypothesen (je vollem Block) -> Wirkungskontrolle und
   Bestaetigung -> Prognose der naechsten 7 Tage -> Herausforderer (trainieren, vergleichen, anhaengen) -> Archiv -> Selbstpruefung.
   Ausgelassen (Netz): Datenabruf, Quellensuche/-aufnahme, Bzzoiro, Quoten. Der Quellenkreislauf ist in t119 geprueft.
   Die Kennzahl "Log-Loss gegen eingefrorenes Modell" ist BESCHREIBEND und getrennt von der technischen Pruefung; sie ist kein Nachweis.
   Verkuerztes Training (Ondo, 21.12.2026): hier 60 Trainingsrunden (Geduld 30), Herausforderer 40 (Geduld 20); die Produktion trainiert mit
   400 Runden (Geduld 100, LL.TRAINING). Dieser Lauf zeigt, dass der Lernkreis technisch funktioniert. Er ist KEIN vollstaendiger Leistungsnachweis
   unter Produktionsbedingungen und kein unberuehrter Endtest (die Jahre 2025/26 wurden bei der Entwicklung schon angesehen).
   Laufzeit einige Minuten; nicht in der Testliste des Tageslaufs. Aufruf: node tests/t121_tageslaeufe_echt.js [--bis JJJJ-MM-TT] */
var u=require('./umgebung.js'), fs=require('fs'), os=require('os'), path=require('path'), R=path.join(__dirname,'..','core','model');
function M(n){ return require(path.join(R,n)); }
var L=M('lauf.js'), FM=M('fachmodul.js').aktiv(), LA=M('lagen.js'), LL=M('lagen_lauf.js'), QA=M('quellenarchiv.js'), LF=M('lernfreigabe.js'), LP=M('lagen_produktion.js'), FA=M('fehleranalyse.js');
var HL=M('hypothesen_lauf.js'), EX=M('experimente.js'), EU=M('erkenntnisse_uebergabe.js'), B=M('bestaetigung.js'), PB=M('pruefbuch.js'), PA=M('prognose_archiv.js'), H=M('herausforderer.js'), SP=M('selbstpruefung.js');
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function kopie(o){ return JSON.parse(JSON.stringify(o)); }
var a=process.argv, BIS=a.indexOf('--bis')>=0?a[a.indexOf('--bis')+1]:'2026-04-30';
var STICH='2025-08-01', VERS={ stichtag:STICH, blicke:[], lernfreigabe:{ ab:'2025-10-01', versiegeltBis:'2025-09-30', zustimmung:'Simulation t121' } };
var T={ maxRunden:60, geduld:30, lernrate:1, bremse:0.0001 }, t0=Date.now();
/* echte Spiele, nur gelesen */
var aliases=JSON.parse(fs.readFileSync(path.join(R,'..','data','aliases.json'),'utf8')), par=JSON.parse(fs.readFileSync(path.join(R,'generated','modell.json'),'utf8')).parameter;
var bestand=L.bestandLaden(path.join(R,'..','data','generated'), aliases);
var ECHT=QA.ohneNichtVorab(FM.faelleBauen(bestand, par, null).filter(function(z){ return !z.r.zusatz; }), LA.MERKMALE).map(function(z){ return { y:z.y, x:z.x, mitAufst:z.mitAufst, r:Object.assign({}, z.r, { rolle:z.r.datum<STICH?z.r.rolle:'spaeter' }) }; });
var BASIS=(JSON.parse(fs.readFileSync(path.join(R,'generated','lagen.json'),'utf8')).mengen[0].gewaehlt||[]).filter(function(g){ return !QA.NICHT_VORAB[g]; });
var LAGEN={ stichtag:STICH, mengen:[{ menge:'alle', gewaehlt:BASIS }] };
var VOR=ECHT.filter(function(z){ return z.r.datum<STICH && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); });
var spE=LL.teile(VOR.filter(function(z){ return z.r.rolle==='lernen'; })), EINGEFROREN=LA.trainieren(spE.training, spE.stopp, BASIS, T);   /* Lernstand der Wahl: nur vor dem Stichtag */
console.log('  Echte Spiele: '+ECHT.length+', davon vor dem simulierten Stichtag '+VOR.length+', Basis '+BASIS.join(',')+' (Laden '+((Date.now()-t0)/1000).toFixed(0)+' s)');
var DIR=fs.mkdtempSync(path.join(os.tmpdir(),'t121-'));
function lies(n,d){ var f=path.join(DIR,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):d; } function schreib(n,o){ fs.writeFileSync(path.join(DIR,n), JSON.stringify(o)); }
function stats(){ return { n:0, sP:0, sE:0 }; }
var LOG=[], fehler={ freigabe:0, gewichte:0, archiv:0, selbst:[], versiegelt:0 }, vorherFb=0, hypLaeufe=[], st=stats(), proWoche=[];
/* Auftrag 21.12.2026 (Datenausfaelle): zwei Wochen ohne Ergebnisse (Quelle faellt aus, Nachholen beim naechsten Lauf) und ein ganz ausgefallener Lauf
   (seine Spiele werden nie vorab getippt und duerfen darum nie ins Lernen). */
var AUSFALL_ERG=['2025-12-17','2025-12-24'], AUSFALL_LAUF='2026-02-04', pLetzt=null, nachAusfall=null;
for(var D='2025-10-01'; D<=BIS; D=tag(D,7)){
  if(D===AUSFALL_LAUF){ console.log('  '+D+': Lauf ausgefallen (Testfall)'); continue; }
  var tl=Date.now();
  /* --- Zustand aus Dateien --- */
  var archiv=lies('prognose_archiv.json',{ eintraege:{} }), buch=lies('pruefbuch.json', PB.leer()), erk=lies('erkenntnisse.json',{ aktiv:[], verworfen:[], kandidatenTageslauf:[] }), reg=lies('experimente.json', null), hst=lies('herausforderer.json', null);
  var archivVorher=kopie(archiv), SICHT=ECHT.filter(function(z){ return z.r.datum<=D; });   /* Spiele nach D sind unbekannt */
  /* 1. bewerten */
  PA.bewerten(archiv, AUSFALL_ERG.indexOf(D)>=0 ? [] : SICHT.map(function(z){ return z.r; }));   /* Ausfall: keine Ergebnisse */
  var idx=LF.archivIndex(archiv);
  /* beschreibende Messung: diese Woche neu bewertete Spiele, archivierte Produktion gegen eingefrorenes Modell */
  var wP=0, wE=0, wn=0;
  Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k], v=archivVorher.eintraege[k]; if(!e.ergebnis || (v&&v.ergebnis) || !e.xE) return; var i=['Heimsieg','Remis','Auswaertssieg'].indexOf(e.ergebnis.ausgang), pE=LA.vorhersage(EINGEFROREN, e.xE);
    wP+=e.ergebnis.verlust; wE+=-Math.log(Math.max(1e-12,pE[i])); wn++; });
  st.n+=wn; st.sP+=wP; st.sE+=wE;
  /* 2. Produktion mit Freigabe */
  var p=LP.produktion(SICHT, LAGEN, D, T, STICH, erk, { vers:VERS, idx:idx })[0];
  var freiSoll=SICHT.filter(function(z){ return z.r.datum>=STICH && LF.frei(z.r, VERS, idx); }).length;
  if(p.freigegebeneSpiele!==freiSoll || p.freigegebene.length!==freiSoll) fehler.freigabe++;
  p.freigegebene.forEach(function(f){ var d=f[1].split('|')[1]; if(!(d>=VERS.lernfreigabe.ab && d<=D)) fehler.versiegelt++; });
  if(p.gewichtsspiele!==p.trainingsspiele) fehler.gewichte++;
  /* 3. Fehleranalyse: Pruefspiele vor dem Stichtag + freie Bloecke */
  var fb=LF.freiBlock(SICHT, VERS, idx, B.SCHRITT), pruef=VOR.filter(function(z){ return z.r.rolle==='pruefen'; }).concat(fb.zeilen), luecken=FA.analysieren(pruef, EINGEFROREN);
  luecken.freigegebeneSpiele=fb.n; schreib('luecken.json', luecken);
  /* 4. Hypothesen je neuem vollem Block (wie im Tageslauf: neuer Stand -> neuer Versuch) */
  var hyp=null;
  if(fb.n>vorherFb){
    var ctx={ zeilen:VOR, freiNeu:fb.zeilen.map(function(z){ return Object.assign({}, z, { r:Object.assign({}, z.r, { rolle:'pruefen', freigegeben:true }) }); }), ende:fb.unbekanntAb, basis:BASIS, stichtag:STICH, buch:buch };
    hyp=HL.lauf(ctx, luecken, reg, D, T); reg=EX.ergaenzen(reg, hyp.eintraege, D).register; erk=EU.ausTageslauf(erk, hyp, D).datei;
    hypLaeufe.push({ am:D, freigegebene:hyp.freigegebeneSpiele, unbekanntAb:hyp.unbekanntAb, gepruefte:hyp.ergebnisse.filter(function(x){ return x.r; }).length, bestanden:hyp.ergebnisse.filter(function(x){ return x.r && x.r.besteHuerde; }).length, versuch:hyp.pruefbuchVersuch });
    vorherFb=fb.n;
  }
  /* 5. Wirkungskontrolle und Bestaetigung */
  var aktH=hst&&hst.uebernommen&&hst.uebernommen.id, kk=B.kontrolleErkenntnisse(erk, SICHT, aktH?H.kontrollGruppen(erk):BASIS, VERS, T, idx, D, aktH?'Herausforderer '+aktH+' (lineare Gruppen)':'Produktion'); erk=kk.datei;   /* wie bestaetigung.js (Auftrag 2.3) */
  var faelle=B.lagenFaelle(erk, SICHT, VERS), rb=B.lauf(faelle, BASIS, VERS, buch, D, T, idx); erk=B.inErkenntnisse(erk, faelle, rb);
  /* 6. Prognose der naechsten 7 Tage mit dem Produktionsmodell; Herausforderer */
  var ls={ namen:p.namen, standardisierung:p.standardisierung, gewichte:p.gewichte }, kommend=ECHT.filter(function(z){ return z.r.datum>D && z.r.datum<=tag(D,7); });
  var ERKm=M('erkenntnisse.js'), defs=(p.erkenntnisse||[]), kommX=defs.length?ERKm.markieren(kommend, defs):kommend;
  var prog={ ab:D, spiele:kommX.map(function(z){ var q=LA.vorhersage(ls, z.x); return { liga:z.r.liga, datum:z.r.datum, heim:z.r.heim, gast:z.r.gast, schluessel:{ heim:z.r.heimKey, gast:z.r.gastKey }, prognose:{ heimsieg:q[0], remis:q[1], auswaertssieg:q[2] }, tipp:['Heimsieg','Remis','Auswaertssieg'][q.indexOf(Math.max.apply(null,q))], x:z.x }; }) };
  var lernH=H.lernbestand(SICHT, D, VERS, idx), mH=H.trainieren(lernH, T, {}, { maxRunden:40, geduld:20 }, erk), hNeu=H.vergleichen(archiv, VERS, idx, buch, hst, D); H.anhaengen(prog, mH, hNeu, null); hNeu.lernen=mH.info; hNeu.modelle=H.packen(mH);   /* Auftrag 2.3: mit den Erkenntnissen; Auftrag 21.12.: gespeicherte Modelle wie herausforderer.js */
  var ohneAlt=prog.spiele.filter(function(s){ return !s.alternativen; }); if(ohneAlt.length && !fehler.altGrund){ var s0=ohneAlt[0], nan=mH.namen.filter(function(n){ return !(typeof s0.x[n]==='number' && isFinite(s0.x[n])); }); fehler.altGrund=(s0.alternativenFehlen||'?')+' fehlend: '+nan.slice(0,8).join(','); }
  fehler.ohneAlt=(fehler.ohneAlt||0)+ohneAlt.length;
  var neuA=0; prog.spiele.forEach(function(s){ var k=s.liga+'|'+s.datum+'|'+s.schluessel.heim+'|'+s.schluessel.gast; if(!archiv.eintraege[k]) neuA++; });
  PA.aufnehmen(archiv, prog, 'sim '+D);
  prog.spiele.forEach(function(s){ var k=s.liga+'|'+s.datum+'|'+s.schluessel.heim+'|'+s.schluessel.gast, e=archiv.eintraege[k]; if(e && e.erstelltAm===D && !e.xE){ e.xE=s.x; } });   /* fuer die beschreibende Messung */
  /* 7. Archiv: nichts Frueheres veraendert (Prognose, Erstellungstag, Alternativen, Ergebnis) */
  Object.keys(archivVorher.eintraege).forEach(function(k){ var v=archivVorher.eintraege[k], e=archiv.eintraege[k];
    if(!e || JSON.stringify(e.p)!==JSON.stringify(v.p) || e.erstelltAm!==v.erstelltAm || JSON.stringify(e.alternativen)!==JSON.stringify(v.alternativen) || (v.ergebnis && JSON.stringify(e.ergebnis)!==JSON.stringify(v.ergebnis))) fehler.archiv++; });
  /* 8. Selbstpruefung des Laufs mit dem simulierten Stichtag */
  var sp=SP.pruefen({ vers:VERS, produktion:{ mengen:[p] }, archiv:archiv, pruefbuch:buch, erkenntnisse:erk, herausforderer:hNeu, prognose:prog }).filter(function(x){ return !x.ok; });
  sp.forEach(function(x){ fehler.selbst.push(D+': '+x.frage+' ('+x.beleg+')'); });
  /* --- Zustand in Dateien --- */
  schreib('prognose_archiv.json', archiv); schreib('pruefbuch.json', buch); schreib('erkenntnisse.json', erk); schreib('experimente.json', reg); schreib('herausforderer.json', hNeu);
  var z={ am:D, frei:p.freigegebeneSpiele, gewichtsspiele:p.gewichtsspiele, runde:p.runde, fbN:fb.n, fbBis:fb.bis, pruefSpiele:luecken.spielePruef, funde:luecken.funde.length, kand:(erk.kandidatenTageslauf||[]).length, aktiv:(erk.aktiv||[]).length, verworfen:(erk.verworfen||[]).length,
    basisH:(hNeu.uebernommen&&hNeu.uebernommen.id)||'core', hBlick:((hNeu.gruppen||[]).map(function(g){ return g.blick||0; })[0])||0, neuArchiviert:neuA, bewertetWoche:wn, s:((Date.now()-tl)/1000).toFixed(1) };
  LOG.push(z); pLetzt=p; if(!nachAusfall && D>AUSFALL_ERG[AUSFALL_ERG.length-1]) nachAusfall=z;
  console.log('  '+D+': frei '+z.frei+', Gewichtsspiele '+z.gewichtsspiele+' (Runde '+z.runde+'), Block '+z.fbN+(z.fbBis?' bis '+z.fbBis:'')+', Pruefspiele '+z.pruefSpiele+' (Funde '+z.funde+'), Kandidaten '+z.kand+', aktiv '+z.aktiv+', verworfen '+z.verworfen+', Basis '+z.basisH+', archiviert +'+z.neuArchiviert+', bewertet '+z.bewertetWoche+' ['+z.s+' s]');
}
u.block('Technischer Ablauf ueber '+LOG.length+' Laeufe ('+LOG[0].am+' bis '+LOG[LOG.length-1].am+')');
var erster=LOG[0], letzter=LOG[LOG.length-1];
u.pruef('am ersten Lauf (01.10.) noch kein freies Spiel (versiegelter Block bleibt draussen)', erster.frei===0);
u.pruef('freigegebene Spiele wachsen Lauf fuer Lauf und gehen alle in die Gewichte ('+letzter.frei+' am Ende)', letzter.frei>1500 && LOG.every(function(z,i){ return !i || z.frei>=LOG[i-1].frei; }) && fehler.gewichte===0 && fehler.freigabe===0);
u.pruef('kein freigegebenes Spiel vor der Lernfreigabe oder nach dem Lauftag', fehler.versiegelt===0);
u.pruef('Fehleranalyse waechst in ganzen Bloecken ('+LOG.map(function(z){ return z.fbN; }).filter(function(v,i,s){ return s.indexOf(v)===i; }).join(' -> ')+')', letzter.fbN>=1500 && LOG.every(function(z){ return z.fbN%B.SCHRITT===0 || z.fbN>=B.SCHRITT; }) && letzter.pruefSpiele===VOR.filter(function(z){ return z.r.rolle==='pruefen'; }).length+letzter.fbN);
u.pruef('Hypothesen je neuem Block mit den freigegebenen Spielen ('+hypLaeufe.length+' Laeufe: '+hypLaeufe.map(function(h){ return h.am+' frei '+h.freigegebene+' ab '+h.unbekanntAb+' geprueft '+h.gepruefte+' bestanden '+h.bestanden; }).join('; ')+')', hypLaeufe.length>=3 && hypLaeufe.every(function(h,i){ return h.freigegebene>0 && (!i || h.unbekanntAb>hypLaeufe[i-1].unbekanntAb); }));
var kE=lies('erkenntnisse.json',{}).kandidatenTageslauf||[];
u.pruef('jeder Kandidat traegt unbekanntAb seines Standes (keine Bestaetigung an gesehenen Spielen)', kE.every(function(k){ return hypLaeufe.some(function(h){ return h.unbekanntAb===k.unbekanntAb; }); }));
u.pruef('Archiv: keine frueher abgelegte Prognose oder Bewertung wurde veraendert', fehler.archiv===0);
var arE=lies('prognose_archiv.json',{ eintraege:{} }), eintr=Object.keys(arE.eintraege).map(function(k){ return arE.eintraege[k]; });
u.pruef('Archiv: alle '+eintr.length+' Eintraege vor dem Spieltag erstellt, mit Alternativen der Herausforderer (ohne: '+(fehler.ohneAlt||0)+(fehler.altGrund?', '+fehler.altGrund:'')+')', eintr.length>2000 && eintr.every(function(e){ return e.erstelltAm<e.datum; }) && eintr.filter(function(e){ return e.alternativen; }).length>=eintr.length*0.95);
var bP=lies('pruefbuch.json', PB.leer());
u.pruef('Pruefbuch: alle Versuche gueltig ('+bP.versuche.map(function(v){ return v.nr+':'+v.art; }).join(', ')+')', bP.versuche.length>=2 && bP.versuche.every(function(v){ return PB.gueltig(bP, v.nr); }));
var hE=lies('herausforderer.json',{});
var blH=[].concat.apply([], (hE.gruppen||[]).map(function(g){ return g.blicke||[]; }));
u.pruef('Herausforderer-Vergleich laeuft an freigegebenen Spielen ('+(hE.gruppen||[]).map(function(g){ return 'Basis '+g.basis+': '+g.verfahren.join('/')+', '+g.freieSpiele+' freie Spiele, '+(g.blicke||[]).length+' Blicke'; }).join('; ')+'; letzte Blicke '+blH.slice(-3).map(function(b){ return b.id+' z '+b.z+' Grenze '+b.grenze+' '+b.entscheidung; }).join(', ')+')', blH.length>=3);
u.pruef('Selbstpruefung in jedem Lauf ohne Befund'+(fehler.selbst.length?' ('+fehler.selbst.slice(0,3).join(' | ')+')':''), fehler.selbst.length===0);
u.block('Datenausfaelle');
var zA=LOG.filter(function(z){ return AUSFALL_ERG.indexOf(z.am)>=0; });
u.pruef('Ergebnisse fallen zwei Wochen aus: dann nichts bewertet ('+zA.map(function(z){ return z.am+': '+z.bewertetWoche; }).join(', ')+'), beim naechsten Lauf nachgeholt ('+nachAusfall.am+': '+nachAusfall.bewertetWoche+')', zA.length===2 && zA.every(function(z){ return z.bewertetWoche===0; }) && nachAusfall.bewertetWoche>LOG.filter(function(z){ return z.am<AUSFALL_ERG[0]; }).slice(-1)[0].bewertetWoche);
var offen=eintr.filter(function(e){ return !e.ergebnis && e.datum<=LOG[LOG.length-1].am; });
u.pruef('am Ende ist jedes archivierte Spiel bis zum letzten Lauftag bewertet (offen: '+offen.length+')', offen.length===0);
var luecke=ECHT.filter(function(z){ return z.r.datum>AUSFALL_LAUF && z.r.datum<=tag(AUSFALL_LAUF,7); }), lk={}; luecke.forEach(function(z){ lk[z.r.liga+'|'+z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey]=1; });
var imArchiv=Object.keys(arE.eintraege).filter(function(k){ return lk[k]; }).length, imLernen=pLetzt.freigegebene.filter(function(f){ var d=f[1].split('|')[1]; return d>AUSFALL_LAUF && d<=tag(AUSFALL_LAUF,7); }).length;
u.pruef('ein Lauf faellt ganz aus: seine '+luecke.length+' Spiele haben keinen Vorab-Tipp ('+imArchiv+' im Archiv) und kommen nie ins Lernen ('+imLernen+' in den Gewichten)', luecke.length>20 && imArchiv===0 && imLernen===0);
u.pruef('Gegenprobe: die Spiele der Woche davor sind normal archiviert und gelernt', pLetzt.freigegebene.some(function(f){ var d=f[1].split('|')[1]; return d>tag(AUSFALL_LAUF,-7) && d<=AUSFALL_LAUF; }));
u.block('Beschreibend (kein Nachweis, verkuerztes Training): Produktion mit Freigabe gegen eingefrorenes Modell, nur vorab archivierte Tipps');
var dP=st.n?st.sP/st.n:0, dE=st.n?st.sE/st.n:0;
console.log('  '+st.n+' bewertete Spiele: Log-Loss Produktion '+dP.toFixed(4)+', eingefroren '+dE.toFixed(4)+', Unterschied '+(dE-dP).toFixed(4)+' (positiv = Produktion besser). Ohne Standardfehler und ohne Pruefbuch: nur Beschreibung; verkuerztes Training ('+T.maxRunden+' statt '+LL.TRAINING.maxRunden+' Runden), kein Leistungsnachweis unter Produktionsbedingungen.');
u.pruef('Messung vorhanden (beide Werte endlich)', st.n>1000 && isFinite(dP) && isFinite(dE));
fs.writeFileSync(path.join(os.tmpdir(),'t121_bericht.json'), JSON.stringify({ laeufe:LOG, hypothesen:hypLaeufe, pruefbuch:bP.versuche.map(function(v){ return { nr:v.nr, art:v.art, tests:v.tests, alpha:v.alphaJeTest }; }), herausforderer:{ gruppen:hE.gruppen, uebernommen:hE.uebernommen||null, verlauf:hE.verlauf||[] }, erkenntnisse:lies('erkenntnisse.json',{}), messung:{ n:st.n, logLossProduktion:dP, logLossEingefroren:dE }, rechenzeit:(Date.now()-t0)/1000 }, null, 1));
fs.rmSync(DIR, { recursive:true, force:true });
console.log('  Rechenzeit: '+((Date.now()-t0)/1000).toFixed(0)+' s; Bericht: '+path.join(os.tmpdir(),'t121_bericht.json'));
process.exit(u.bilanz()?1:0);
