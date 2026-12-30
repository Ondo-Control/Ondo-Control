/* (t118) Lernbetrieb (Ondo F2/F3/F4, 20.12.2026):
   F4 Produktion lernt mit freigegebenen neuen Spielen (nur vorab archiviert und ausgewertet, nie der versiegelte Block).
   F2 Herausforderer werden mitgetippt, vorab archiviert, an freigegebenen Spielen gruppensequenziell verglichen und nach Bestaetigung uebernommen.
   F3 Bzzoiro-Werte (abgeleitete Zahlen) gehen in den Herausforderer Bzz und ins Archiv. */
var u=require('./umgebung.js');
var LP=require('../core/model/lagen_produktion.js'), H=require('../core/model/herausforderer.js'), PA=require('../core/model/prognose_archiv.js'), LF=require('../core/model/lernfreigabe.js'), PB=require('../core/model/pruefbuch.js'), B=require('../core/model/bestaetigung.js'), LA=require('../core/model/lagen.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
var VERS={ stichtag:'2026-08-01', blicke:[], lernfreigabe:{ ab:'2026-12-21', versiegeltBis:'2026-12-20', zustimmung:'Test' } };
/* Welt: Spiele 2024-01-01 .. 2027-06; dElo wirkt, dq_bsd_fehlt wirkt */
var ALLE=LA.namenVon(H.bekannteGruppen(), LA.MERKMALE);
function welt(seed, n, von){ var R=rnd(seed), z=[];
  for(var i=0;i<n;i++){ var d=tag(von, Math.floor(i/8)), e=(R()-0.5)*2, f=Math.floor(R()*5)-2;
    var s=0.6*e-0.25*f, lg=[Math.log(0.45)+s, Math.log(0.27), Math.log(0.28)-s], ex=lg.map(Math.exp), t=ex[0]+ex[1]+ex[2], v=R(), y=v<ex[0]/t?0:(v<(ex[0]+ex[1])/t?1:2);
    var x={}; ALLE.forEach(function(nm){ x[nm]=R()-0.5; }); Object.assign(x, { lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), dElo:e, dq_bsd_fehlt:f, dq_bsd_stamm:0 });
    z.push({ y:y, mitAufst:false, x:x, r:{ id:'s'+seed+'_'+i, liga:'t.1', saison:'1', datum:d, rolle:d<'2026-08-01'?(i%5?'lernen':'pruefen'):'spaeter', heimKey:'h'+i, gastKey:'g'+i } }); }
  return z; }

u.block('F4: Produktion lernt mit freigegebenen Spielen');
var Z=welt(1, 2400, '2026-04-01').concat(welt(2, 800, '2026-12-01'));   /* vor dem Stichtag, versiegelter Block, frei ab 21.12. */
var idx={}, archiv={ eintraege:{} };
Z.forEach(function(z){ if(z.r.datum>='2026-12-01'){ var k=LF.archivSchluessel(z.r), arch=z.r.datum!=='2026-12-28', ausg=z.r.datum!=='2026-12-29';
  if(arch) archiv.eintraege[k]={ liga:'t.1', datum:z.r.datum, erstelltAm:tag(z.r.datum,-2), p:[0.45,0.27,0.28], ergebnis:ausg?{ ausgang:'Remis', verlust:1.3 }:undefined }; } });
idx=LF.archivIndex(archiv);
var lagen={ stichtag:'2026-08-01', mengen:[{ menge:'alle', gewaehlt:['staerke'] }] }, T={ maxRunden:40, geduld:40, lernrate:1, bremse:0.0001 };
var ohne=LP.produktion(Z, lagen, '2027-06-30', T, '2026-08-01')[0], mit=LP.produktion(Z, lagen, '2027-06-30', T, '2026-08-01', null, { vers:VERS, idx:idx })[0];
var erwartet=Z.filter(function(z){ return z.r.datum>='2026-12-21' && LF.frei(z.r, VERS, idx); }).length;
u.pruef('ohne Freigabe wie bisher nur vor dem Stichtag ('+ohne.trainingsspiele+' Spiele, freigegeben '+ohne.freigegebeneSpiele+')', ohne.freigegebeneSpiele===0 && ohne.bis<'2026-08-01');
u.pruef('mit Freigabe zusaetzlich genau die freigegebenen Spiele ('+mit.freigegebeneSpiele+' von '+erwartet+')', mit.freigegebeneSpiele===erwartet && erwartet>0 && mit.trainingsspiele===ohne.trainingsspiele+erwartet);
var zuDatum=function(d){ return Z.filter(function(z){ return z.r.datum===d; }).length; };
u.pruef('Gegenprobe: versiegelter Block (01.12.-20.12.), nicht archivierte (28.12.) und nicht ausgewertete (29.12.) Spiele bleiben draussen', mit.freigegebeneSpiele===Z.filter(function(z){ return z.r.datum>='2026-12-21'; }).length-zuDatum('2026-12-28')-zuDatum('2026-12-29'));
var vOhneZ=JSON.parse(JSON.stringify(VERS)); delete vOhneZ.lernfreigabe.zustimmung;
u.pruef('Gegenprobe: Freigabe ohne Zustimmung -> keine neuen Spiele', LP.produktion(Z, lagen, '2027-06-30', T, '2026-08-01', null, { vers:vOhneZ, idx:idx })[0].freigegebeneSpiele===0);

u.block('Auftrag 1.1: neue Spiele wirken in den Gewichten (nicht nur im Stoppblock)');
/* Ergebnis-Test: Die Ergebnisse eines Teils der zeitlich juengsten freigegebenen Spiele werden umgedreht. Diese Spiele lagen beim alten
   Ablauf ausschliesslich im Stoppblock. Aendern sich die Gewichte bei gleicher Rundenzahl, sind sie an der Gewichtsberechnung beteiligt.
   Wenige Runden (T4): der Stopp-Verlust faellt bis zur letzten Runde, die Rundenwahl bleibt bei jeder Umkehrung gleich. */
var T4={ maxRunden:4, geduld:4, lernrate:1, bremse:0.0001 };
function umdrehen(zeilen, wahl){ return zeilen.map(function(z){ return wahl(z) ? { y:2-z.y, mitAufst:z.mitAufst, x:z.x, r:z.r } : z; }); }
function prod(zz){ return LP.produktion(zz, lagen, '2027-06-30', T4, '2026-08-01', null, { vers:VERS, idx:idx })[0]; }
var gleicheGewichte=function(a,b){ return JSON.stringify(a.gewichte)===JSON.stringify(b.gewichte); };
var p0=prod(Z), FREI=p0.freigegebene.map(function(f){ return f[0]; }), stoppAb=p0.rundenwahl.stoppAb, letzteFrei={};
Z.filter(function(z){ return FREI.indexOf(z.r.id)>=0 && z.r.datum>=stoppAb; }).forEach(function(z,i){ if(i%8===0) letzteFrei[z.r.id]=1; });
var nLetzte=Object.keys(letzteFrei).length, istLetzte=function(z){ return letzteFrei[z.r.id]; };
u.pruef('Gewichtsspiele = alle Lernspiele der Menge ('+p0.gewichtsspiele+'), alle freigegebenen Spiel-IDs darunter ('+FREI.length+')', p0.gewichtsspiele===p0.trainingsspiele && FREI.length===p0.freigegebeneSpiele && FREI.length>0);
var pU=prod(umdrehen(Z, istLetzte));
u.pruef('Ergebnisse von '+nLetzte+' juengsten freigegebenen Spielen (alter Ablauf: nur Stoppblock ab '+stoppAb+') umgedreht -> Gewichte aendern sich bei gleicher Rundenzahl ('+p0.runde+'/'+pU.runde+')', nLetzte>20 && pU.runde===p0.runde && !gleicheGewichte(p0, pU));
var sieg=function(g){ var i=g.namen.indexOf('dElo'); return g.gewichte[0][i]-g.gewichte[2][i]; };
u.pruef('Richtung stimmt: umgedrehte Ergebnisse schwaechen das gelernte Gewicht der Staerke ('+sieg(p0).toFixed(4)+' -> '+sieg(pU).toFixed(4)+')', sieg(pU)<sieg(p0));
/* Gegenprobe zum alten Ablauf (Gewichte nur auf den ersten 85 %): dieselbe Umkehrung laesst die Gewichte unveraendert - das war der Fehler */
var LLm=require('../core/model/lagen_lauf.js'), altAblauf=function(zz){ var me=zz.filter(function(z){ return !z.r.zusatz && ((z.r.datum<'2026-08-01' && (z.r.rolle==='lernen'||z.r.rolle==='pruefen')) || (z.r.datum>='2026-08-01' && LF.frei(z.r, VERS, idx))); }), sp=LLm.teile(me); return LA.trainieren(sp.training, sp.stopp, ['staerke'], T4); };
var a0=altAblauf(Z), a1=altAblauf(umdrehen(Z, istLetzte));
u.pruef('Gegenprobe alter Ablauf: dieselbe Umkehrung aendert die Gewichte NICHT (Runde '+a0.runde+'/'+a1.runde+') - so blieben neue Spiele ohne Wirkung', a0.runde===a1.runde && JSON.stringify(a0.gewichte)===JSON.stringify(a1.gewichte));
var pV=prod(umdrehen(Z, function(z){ return z.r.datum>='2026-08-01' && z.r.datum<'2026-12-21'; }));
u.pruef('Gegenprobe: Ergebnisse des versiegelten Blocks umgedreht -> Gewichte, Runde und Rundenwahl unveraendert', gleicheGewichte(p0, pV) && pV.runde===p0.runde && JSON.stringify(pV.rundenwahl)===JSON.stringify(p0.rundenwahl));
var pN=prod(umdrehen(Z, function(z){ return z.r.datum==='2026-12-28' || z.r.datum==='2026-12-29'; }));
u.pruef('Gegenprobe: nicht archivierte bzw. nicht ausgewertete Spiele umgedreht -> Gewichte unveraendert', gleicheGewichte(p0, pN));
var T2={ maxRunden:2, geduld:2, lernrate:1, bremse:0.0001 };   /* alle 47 Spalten: noch weniger Runden, damit die Rundenwahl gleich bleibt */
var hA=H.trainieren(H.lernbestand(Z, '2027-06-30', VERS, idx), T2, null, { maxRunden:10, geduld:10 }), hU=H.trainieren(H.lernbestand(umdrehen(Z, istLetzte), '2027-06-30', VERS, idx), T2, null, { maxRunden:10, geduld:10 });
u.pruef('Herausforderer A und Bzz: juengste freigegebene Spiele wirken ebenfalls in den Gewichten (Runde A '+hA.A.runde+'/'+hU.A.runde+')', JSON.stringify(hA.A.gewichte)!==JSON.stringify(hU.A.gewichte) && JSON.stringify(hA.Bzz.gewichte)!==JSON.stringify(hU.Bzz.gewichte) && hA.A.runde===hU.A.runde);
u.block('Auftrag 1.2: Selbstpruefung nach der Lernfreigabe, Spiel-ID fuer Spiel-ID');
var SP=require('../core/model/selbstpruefung.js'), VREAL=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','core','model','versiegelt.json'),'utf8'));
u.pruef('Voraussetzung: Testwelt nutzt die echten Daten der Lernfreigabe ('+VREAL.stichtag+', ab '+VREAL.lernfreigabe.ab+')', VREAL.stichtag===VERS.stichtag && VREAL.lernfreigabe.ab===VERS.lernfreigabe.ab && VREAL.lernfreigabe.versiegeltBis===VERS.lernfreigabe.versiegeltBis);
function sp(prod){ return SP.pruefen({ produktion:{ mengen:[prod] }, archiv:archiv }).filter(function(x){ return x.gruppe==='versiegelung' || /Gewichten/.test(x.frage); }); }
function kopie(o){ return JSON.parse(JSON.stringify(o)); }
var r0=sp(p0);
u.pruef('ordnungsgemaess freigegebene Spiele werden NICHT beanstandet ('+p0.freigegebene.length+' Spiel-IDs, letztes Spiel '+p0.bis+')', r0.length===4 && r0.every(function(x){ return x.ok; }) && p0.bis>'2026-12-21');
var zV=Z.filter(function(z){ return z.r.datum==='2026-12-10'; })[0], bV=kopie(p0); bV.freigegebene.push([zV.r.id, LF.archivSchluessel(zV.r)]); bV.freigegebeneSpiele++; bV.trainingsspiele++;
u.pruef('Gegenprobe: eine Spiel-ID aus dem versiegelten Block (10.12.) -> FEHL, obwohl die Zahlen zusammenpassen', sp(bV).some(function(x){ return !x.ok && /versiegelt/.test(x.beleg); }));
var zG=Z.filter(function(z){ return z.r.datum==='2026-12-28'; })[0], bG=kopie(p0); bG.freigegebene.push([zG.r.id, LF.archivSchluessel(zG.r)]); bG.freigegebeneSpiele++; bG.trainingsspiele++;
u.pruef('Gegenprobe: eine nicht vorab archivierte Spiel-ID (28.12.) -> FEHL', sp(bG).some(function(x){ return !x.ok && /gesperrt/.test(x.beleg); }));
var bD=kopie(p0), f0=bD.freigegebene[0], t0=f0[1].split('|'); bD.freigegebene[0]=['fx20270115_'+t0[2]+'_'+t0[3], f0[1]];
u.pruef('Gegenprobe: Spiel-ID mit anderem Datum als der Archiveintrag -> FEHL', sp(bD).some(function(x){ return !x.ok && /passt nicht/.test(x.beleg); }));
var bW=kopie(p0); bW.freigegebene.push(bW.freigegebene[0]); bW.freigegebeneSpiele++; bW.trainingsspiele++;
u.pruef('Gegenprobe: doppelt gezaehlte Spiel-ID -> FEHL', sp(bW).some(function(x){ return !x.ok && /doppelt/.test(x.beleg); }));
var bZ=kopie(p0); bZ.trainingsspiele+=5;
u.pruef('Gegenprobe: Zahl der Lernspiele passt nicht zu den Einzelbelegen -> FEHL', sp(bZ).some(function(x){ return !x.ok; }));
var bS=kopie(p0); bS.vorStichtagBis='2026-09-03';
u.pruef('Gegenprobe: Spiel nach dem Stichtag unter "vor dem Stichtag" -> FEHL', sp(bS).some(function(x){ return !x.ok; }));
var bA=kopie(p0); bA.gewichtsspiele=Math.round(bA.trainingsspiele*0.85);
u.pruef('Gegenprobe: Gewichte nur auf 85 % der Lernspiele (alter Ablauf) -> FEHL', sp(bA).some(function(x){ return !x.ok && /Gewichten/.test(x.frage); }));
var bO=kopie(p0); delete bO.freigegebene;
u.pruef('Gegenprobe: Datei ohne Einzelbelege mit Spielen nach dem Stichtag -> FEHL', sp(bO).some(function(x){ return !x.ok; }));
u.pruef('Gegenprobe: ohne Archiv ist keine freigegebene Spiel-ID belegbar -> FEHL', SP.pruefen({ produktion:{ mengen:[p0] }, archiv:null }).some(function(x){ return x.gruppe==='versiegelung' && !x.ok; }));
u.block('F2/F3: Herausforderer lernen, tippen, werden archiviert');
var lern=H.lernbestand(Z, '2027-06-30', VERS, idx);
u.pruef('Lernbestand der Herausforderer = Lernbestand der Produktion', lern.length===mit.trainingsspiele);
var wurf=null; try{ H.lernbestand(Z, '2027-06-30', VERS, {}); }catch(e){ wurf=e; }
u.pruef('ohne Archiv keine neuen Spiele, keine Sperrverletzung', !wurf && H.lernbestand(Z, '2027-06-30', VERS, {}).every(function(z){ return z.r.datum<'2026-08-01'; }));
var m=H.trainieren(lern, { maxRunden:60, geduld:60, lernrate:1, bremse:0.0001 }, null, { maxRunden:20, geduld:10 });
var wB=m.Bzz.spec.map(function(q){ return q.name; }).indexOf('dq_bsd_fehlt'), gB=wB>=0?Math.abs(m.Bzz.gewichte[wB]):0;
u.pruef('Bzz lernt den Bzzoiro-Ausfallwert (Gewicht '+gB.toFixed(3)+'), A kennt ihn nicht', gB>0.05 && m.A.namen.indexOf('dq_bsd_fehlt')<0);
var prog={ ab:'2027-01-10', spiele:[{ datum:'2027-01-12', liga:'t.1', schluessel:{ heim:'hx', gast:'gx' }, prognose:{ heimsieg:0.45, remis:0.27, auswaertssieg:0.28 }, tipp:'Heimsieg', x:Z[5].x } ] };
H.anhaengen(prog, m, null, { '2027-01-12|hx|gx':{ dq_bsd_stamm:1, dq_bsd_fehlt:-2 } });
var s0=prog.spiele[0];
u.pruef('Tipp bekommt je Verfahren eine Wahrscheinlichkeit, Basis core, Tipp des Cores unveraendert', ['A','F','Bzz'].every(function(id){ var p=s0.alternativen[id]; return p && Math.abs(p[0]+p[1]+p[2]-1)<1e-3; }) && s0.alternativen.basis==='core' && s0.prognose.heimsieg===0.45);
u.pruef('Bzzoiro-Werte des kommenden Spiels stehen in x (abgeleitete Zahlen) und wirken nur in Bzz', s0.x.dq_bsd_fehlt===-2 && s0.bsdVorab===true && s0.alternativen.Bzz[0]!==s0.alternativen.A[0]);
var ar={ eintraege:{} }; PA.aufnehmen(ar, prog, 'm'); var ae=ar.eintraege['t.1|2027-01-12|hx|gx'];
u.pruef('Archiv legt die Alternativen und den Bzzoiro-Vermerk vorab mit ab', !!ae && ae.alternativen && ae.alternativen.A && ae.bsdVorab===true && ae.x.dq_bsd_fehlt===-2);
PA.bewerten(ar, [{ liga:'t.1', datum:'2027-01-12', heimKey:'hx', gastKey:'gx', th:2, tg:0 }]);
u.pruef('Auswertung rechnet den Verlust je Verfahren', ae.ergebnis && Math.abs(ae.ergebnis.verlustAlternativen.A+Math.log(ae.alternativen.A[0]))<1e-3);

u.block('F2: sequenzieller Vergleich und Uebernahme');
/* Archiv mit 2600 Spielen: A ist deutlich besser als der Core, F je Spiel zufaellig etwas besser oder schlechter, im Mittel knapp besser (Vorsprung positiv, aber unter der Grenze), Bzz schlechter */
function vergleichsArchiv(seed, n, von, aBesser){ var R=rnd(seed), R2=rnd(seed+100), a={ eintraege:{} };
  for(var i=0;i<n;i++){ var d=tag(von, Math.floor(i/12)), q=0.3+0.4*R(), yW=R(), y=yW<q?0:(yW<q+0.25?1:2), pt=[q,0.25,0.75-q];
    var core=[0.4,0.27,0.33], A=aBesser?[pt[0]*0.8+0.2*core[0], pt[1]*0.8+0.2*core[1], pt[2]*0.8+0.2*core[2]]:core.slice(), mF=R2()<0.5?0.10:-0.08, Fp=[core[0]+mF*(pt[0]-core[0]), core[1]+mF*(pt[1]-core[1]), core[2]+mF*(pt[2]-core[2])], Ab=[0.15,0.7,0.15];
    a.eintraege['t.1|'+d+'|h'+i+'|g'+i]={ liga:'t.1', datum:d, erstelltAm:tag(d,-1), p:core, alternativen:{ A:A, F:Fp, Bzz:Ab, Kw2:Ab, basis:'core' }, ergebnis:{ ausgang:['Heimsieg','Remis','Auswaertssieg'][y], verlust:-Math.log(core[y]) } }; }
  return a; }
var VA=vergleichsArchiv(3, 2600, '2026-12-01', true), idxV=LF.archivIndex(VA), freiN=H.strom(VA, VERS, idxV, 'core').length;
u.pruef('Vergleich nimmt nur freigegebene Spiele (ab 21.12.), nicht den versiegelten Block ('+freiN+')', freiN===Object.keys(VA.eintraege).filter(function(k){ return k.split('|')[1]>='2026-12-21'; }).length);
var buch=PB.leer(), st=H.vergleichen(VA, VERS, idxV, buch, null, '2027-03-01');
var g=st.gruppen[0], jeId={}; g.blicke.forEach(function(b){ jeId[b.id]=b; });
u.pruef('ein Pruefbuch-Versuch (Art herausforderer, 4 Tests), Blicke je 500 Spiele', buch.versuche.length===1 && buch.versuche[0].art==='herausforderer' && buch.versuche[0].tests===4 && PB.artErlaubt('herausforderer') && g.blicke.every(function(b){ return b.spiele===b.blick*B.SCHRITT; }));
u.pruef('A (deutlich besser) bestaetigt (Blick '+(jeId.A&&jeId.A.blick)+', z '+(jeId.A&&jeId.A.z)+'), F (Vorsprung '+(jeId.F&&jeId.F.vorsprung)+' > 0, z '+(jeId.F&&jeId.F.z)+' unter der Grenze) nicht, Bzz (schlechter) verworfen', jeId.A && jeId.A.entscheidung==='bestaetigt' && jeId.F.vorsprung>0 && jeId.F.entscheidung!=='bestaetigt' && /verworfen/.test(jeId.Bzz.entscheidung));
u.pruef('A wird uebernommen (mit Pruefbuch-Versuch)', st.uebernommen && st.uebernommen.id==='A' && st.uebernommen.versuch===1);
var nVor=JSON.stringify(buch.versuche[0].ergebnis.blicke), st2=H.vergleichen(VA, VERS, idxV, buch, st, '2027-03-02');
u.pruef('gleicher Stand noch einmal: kein neuer Versuch, kein neuer Blick', buch.versuche.length===1);
u.pruef('nach der Uebernahme neue Vergleichsgruppe gegen den neuen Stand (A), alte Blicke unveraendert', st2.gruppen.length===2 && st2.gruppen[1].basis==='A' && st2.gruppen[1].verfahren.indexOf('A')<0 && JSON.stringify(buch.versuche[0].ergebnis.blicke)===nVor);
var prog2={ ab:'2027-03-02', spiele:[{ datum:'2027-03-04', liga:'t.1', schluessel:{ heim:'h', gast:'g' }, prognose:{ heimsieg:0.45, remis:0.27, auswaertssieg:0.28 }, tipp:'Heimsieg', x:Z[7].x, modell:{ quelle:'Core' } }] };
H.anhaengen(prog2, m, st2, null); var s2=prog2.spiele[0];
u.pruef('Core tippt jetzt mit dem uebernommenen Verfahren, alter Tipp bleibt sichtbar', Math.abs(s2.prognose.heimsieg-s2.alternativen.A[0])<0.001 && s2.ohneUebernahme.heimsieg===0.45 && s2.alternativen.basis==='A' && /Herausforderer A/.test(s2.modell.quelle));
var VN=vergleichsArchiv(4, 2600, '2026-12-01', false), bN=PB.leer(), sN=H.vergleichen(VN, VERS, LF.archivIndex(VN), bN, null, '2027-03-01');
u.pruef('Gegenprobe: kein Verfahren besser -> nichts uebernommen', !sN.uebernommen);
var VK=vergleichsArchiv(5, 300, '2026-12-25', true), bK=PB.leer(), sK=H.vergleichen(VK, VERS, LF.archivIndex(VK), bK, null, '2027-01-10');
u.pruef('weniger als 500 freigegebene Spiele: kein Test, kein Pruefbuch-Eintrag, Grund genannt', bK.versuche.length===0 && /sammle/.test(sK.gruppen[0].grund));
var VS=vergleichsArchiv(6, 2600, '2026-12-01', true); Object.keys(VS.eintraege).forEach(function(k){ VS.eintraege[k].erstelltAm=VS.eintraege[k].datum; });
u.pruef('Gegenprobe: am Spieltag erstellte Eintraege zaehlen nie', H.strom(VS, VERS, LF.archivIndex(VS), 'core').length===0);
u.block('Letzter Stand vor dem Spiel (Aufstellungen kommen erst kurz vorher)');
var arL={ eintraege:{} }, sp1=JSON.parse(JSON.stringify(prog)); sp1.ab='2027-01-05'; delete sp1.spiele[0].bsdVorab; sp1.spiele[0].x=Object.assign({}, sp1.spiele[0].x, { dq_bsd_fehlt:0 });
PA.aufnehmen(arL, sp1, 'm'); var eL=arL.eintraege['t.1|2027-01-12|hx|gx'], erst=JSON.stringify({ p:eL.p, e:eL.erstelltAm, a:eL.alternativen });
var sp2=JSON.parse(JSON.stringify(prog)); sp2.ab='2027-01-10'; sp2.spiele[0].prognose={ heimsieg:0.5, remis:0.25, auswaertssieg:0.25 };
PA.aufnehmen(arL, sp2, 'm');
u.pruef('spaeterer Tag vor dem Spiel: letzter Stand mit Tipp, Alternativen und Bzzoiro-Werten; erster Eintrag unveraendert', eL.letzter && eL.letzter.erstelltAm==='2027-01-10' && eL.letzter.p[0]===0.5 && eL.letzter.alternativen && eL.letzter.bsd.dq_bsd_fehlt===-2 && JSON.stringify({ p:eL.p, e:eL.erstelltAm, a:eL.alternativen })===erst);
var sp3=JSON.parse(JSON.stringify(prog)); sp3.ab='2027-01-12'; sp3.spiele[0].prognose={ heimsieg:0.9, remis:0.05, auswaertssieg:0.05 }; PA.aufnehmen(arL, sp3, 'm');
u.pruef('Gegenprobe: am Spieltag wird nichts mehr geaendert', eL.letzter.erstelltAm==='2027-01-10' && eL.letzter.p[0]===0.5);
PA.bewerten(arL, [{ liga:'t.1', datum:'2027-01-12', heimKey:'hx', gastKey:'gx', th:1, tg:1 }]);
var sp4=JSON.parse(JSON.stringify(prog)); sp4.ab='2027-01-11'; PA.aufnehmen(arL, sp4, 'm');
u.pruef('nach der Auswertung bleibt alles fest; Verlust fuer den letzten Stand gerechnet', eL.letzter.erstelltAm==='2027-01-10' && typeof eL.ergebnis.verlustLetzter==='number' && typeof eL.ergebnis.verlustAlternativenLetzter.A==='number');
var VL={ eintraege:{ 't.1|2027-01-12|hx|gx':eL } }, qL=H.strom(VL, VERS, LF.archivIndex(VL), 'core');
u.pruef('Vergleich nimmt Tipp und Alternativen aus demselben (letzten) Stand', qL.length===1 && qL[0].s.stand==='letzter' && qL[0].s.p[0]===0.5);
var alV={ A:[0.6,0.2,0.2], F:[0.6,0.2,0.2], Bzz:[0.6,0.2,0.2], Kw2:[0.6,0.2,0.2], basis:'core' }, eV=function(gepl, gespielt, l){ return { liga:'t.1', datum:gepl, erstelltAm:'2026-12-14', p:[0.4,0.3,0.3], alternativen:alV, letzter:l?{ erstelltAm:l, p:[0.5,0.25,0.25], alternativen:alV }:undefined, ergebnisDatum:gespielt, ergebnis:{ ausgang:'Heimsieg' } }; };
var arW={ eintraege:{ 't.1|2026-12-20|a1|a2':eV('2026-12-20','2026-12-21'), 't.1|2026-12-21|b1|b2':eV('2026-12-21','2026-12-20'), 't.1|2026-12-25|c1|c2':eV('2026-12-25','2026-12-24','2026-12-24') } }, sW=H.strom(arW, VERS, LF.archivIndex(arW), 'core');
u.pruef('verlegte Spiele im Vergleich: tatsaechlicher Spieltag zaehlt (auf 21.12. verlegt frei, auf 20.12. vorgezogen versiegelt), Tipp vom Spieltag selbst nie benutzt', sW.map(function(q){ return q.r.heimKey+'@'+q.r.datum+':'+q.s.stand; }).join(',')==='a1@2026-12-21:erster,c1@2026-12-24:erster');
u.block('Auftrag 1.3: fortlaufende Verfahrenswechsel, Rueckkehr und Verschlechterung');
/* Tag-fuer-Tag-Simulation: je Tag 40 Spiele, Tipp und Alternativen am Vortag archiviert (mit der dann geltenden Basis), Ergebnis nach dem Spiel.
   Welt (nur vom Datum abhaengig): A besser als der Core; F ab Tag 30 deutlich besser als A; F ab Tag 160 schaedlich. */
function simuliere(tage, start, welt, seed, nachVergleich){
  var R=rnd(seed), ar={ eintraege:{} }, st=null, pb=PB.leer(), log=[];
  for(var t=0;t<tage;t++){
    var heute=tag(start, t), idxS;
    Object.keys(ar.eintraege).forEach(function(k){ var a=ar.eintraege[k]; if(!a.ergebnis && a.datum<heute){ var p=a.wahr, v=a.zufall, y=v<p[0]?0:(v<p[0]+p[1]?1:2); a.ergebnis={ ausgang:['Heimsieg','Remis','Auswaertssieg'][y] }; } });
    idxS=LF.archivIndex(ar); st=H.vergleichen(ar, VERS, idxS, pb, st, heute); log.push({ heute:heute, basis:(st.uebernommen&&st.uebernommen.id)||'core', seit:st.basisSeit });
    st=JSON.parse(JSON.stringify(st)); pb=JSON.parse(JSON.stringify(pb));   /* wie im Tageslauf: Zustand wird gespeichert und am naechsten Tag neu gelesen */
    if(nachVergleich) nachVergleich(st, heute, pb);
    var basis=(st.uebernommen&&st.uebernommen.id)||'core', d=tag(heute,1), q=welt(t+1, st);
    for(var i=0;i<40;i++){ var h=0.25+0.5*R(), wahr=[h,0.24,0.76-h], z=R(), mix=function(m){ return m>=0?wahr.map(function(x,j){ return m*x+(1-m)*[0.45,0.27,0.28][j]; }):[wahr[2],wahr[1],wahr[0]].map(function(x,j){ return -m*x+(1+m)*[0.45,0.27,0.28][j]; }); };
      var al={ core:mix(q.core), A:mix(q.A), F:mix(q.F), Bzz:mix(q.Bzz), Kw2:mix(q.Kw2===undefined?q.Bzz:q.Kw2) }, alt={ A:al.A, F:al.F, Bzz:al.Bzz, Kw2:al.Kw2, basis:basis }; if(basis!=='core') alt.core=al.core;
      ar.eintraege['t.1|'+d+'|h'+t+'_'+i+'|g'+t+'_'+i]={ liga:'t.1', datum:d, erstelltAm:heute, p:al[basis], alternativen:alt, wahr:wahr, zufall:z }; }
  }
  return { st:st, pb:pb, log:log, archiv:ar };
}
var W=function(t){ return { core:0.2, A:0.6, Bzz:0.2, F:t<30?0.2:(t<160?0.97:-0.6) }; };
var S=simuliere(230, '2027-01-01', W, 11), V=S.st.verlauf;
u.pruef('Wechselkette Core -> A -> F -> (Verschlechterung) zurueck zu A: '+V.map(function(w){ return w.am+' '+w.von+'->'+w.zu; }).join(' | '), V.length>=3 && V[0].von==='core' && V[0].zu==='A' && V[1].von==='A' && V[1].zu==='F' && V[2].von==='F' && V[2].zu==='A' && /Wirkungskontrolle/.test(V[2].grund));
var hv=S.pb.versuche.filter(function(v){ return v.art==='herausforderer'; });
u.pruef('je Vergleichsgruppe ein eigener Pruefbuch-Versuch ('+hv.map(function(v){ return v.nr+':'+v.ergebnis.basis+'@'+(v.ergebnis.seit||'Beginn'); }).join(', ')+')', hv.length>=3 && hv[0].ergebnis.basis==='core' && hv[1].ergebnis.basis==='A' && hv[2].ergebnis.basis==='F' && new Set(hv.map(function(v){ return v.kennung; })).size===hv.length);
var tagDiff=function(a,b){ return (Date.parse(b)-Date.parse(a))/86400000; };
var erstBlick=function(v){ return v.ergebnis.blicke.length?v.ergebnis.blicke[0].am:null; };
u.pruef('neue Gruppe zaehlt nur Spiele nach dem Wechsel: erster Blick fruehestens 500 Spiele (13 Spieltage) danach ('+hv.slice(1).map(function(v){ return v.ergebnis.seit+' -> '+erstBlick(v); }).join(', ')+')', hv.slice(1).every(function(v){ return !erstBlick(v) || tagDiff(v.ergebnis.seit, erstBlick(v))>=13; }));
u.pruef('nach dem Wechsel tritt der Core als Herausforderer mit an', hv[1].ergebnis.verfahren.indexOf('core')>=0 && hv[1].ergebnis.verfahren.indexOf('A')<0);
var gR=S.st.gruppen.filter(function(g){ return g.basis==='A' && g.seit===V[2].am; })[0];
u.pruef('nach der Ruecknahme beginnt fuer A eine neue Gruppe ab '+V[2].am+'; ihre Kontrolle und Blicke nutzen nur Spiele danach', !!gR && (gR.kontrolle||[]).every(function(k){ return tagDiff(V[2].am, k.am)>=13; }) && (gR.blicke||[]).every(function(b){ return tagDiff(V[2].am, b.am)>=13; }));
u.pruef('F wird nach der Ruecknahme nicht aus alten Daten wieder uebernommen', V.slice(3).every(function(w){ return w.zu!=='F'; }));
var S2=simuliere(230, '2027-01-01', function(t){ return { core:0.2, A:0.6, Bzz:0.2, F:t<30?0.2:0.97 }; }, 11);
u.pruef('Gegenprobe: ohne Verschlechterung bleibt F (keine Ruecknahme)', S2.st.verlauf.length===2 && S2.st.uebernommen.id==='F');
var S3=simuliere(80, '2027-01-01', function(){ return { core:0.6, A:0.2, Bzz:0.2, F:0.2 }; }, 12);
u.pruef('Gegenprobe: Core ist am besten -> kein Wechsel', S3.st.verlauf.length===0 && !S3.st.uebernommen);
var SP3=require('../core/model/selbstpruefung.js'), spR=SP3.pruefen({ pruefbuch:S.pb, herausforderer:S.st }).filter(function(x){ return /Herausforderer/.test(x.frage); });
u.pruef('Selbstpruefung erkennt den nach der Ruecknahme geltenden Stand als belegt', spR.length>0 && spR.every(function(x){ return x.ok; }));

u.block('Auftrag 2.1: mehrere Ruecknahmen nacheinander (Core -> A -> F -> Bzz -> F -> A -> Core)');
/* Die Welt reagiert auf die Zahl der bisherigen Wechsel k: jedes neue Verfahren ist zuerst deutlich besser und wird danach schaedlich.
   So entsteht die vollstaendige Kette mit drei Ruecknahmen nacheinander. */
var QK=[ { core:0.2, A:0.6, F:0.2, Bzz:0.2 },      /* k=0: A besser als der Core          -> Core -> A   */
         { core:0.2, A:0.6, F:0.95, Bzz:0.2 },     /* k=1: F besser als A                 -> A -> F      */
         { core:0.1, A:0.3, F:0.6, Bzz:1.0 },      /* k=2: Bzz besser als F              -> F -> Bzz   */
         { core:0.1, A:0.3, F:0.6, Bzz:-0.3 },     /* k=3: Bzz schaedlich                -> zurueck F   */
         { core:0.1, A:0.6, F:-0.3, Bzz:-0.3 },    /* k=4: F schaedlich                   -> zurueck A   */
         { core:0.3, A:-0.3, F:-0.3, Bzz:-0.3 },   /* k=5: A schaedlich                   -> zurueck Core */
         { core:0.6, A:0.2, F:0.2, Bzz:0.2 } ];    /* k=6: Core am besten, Ruhe */
var WK=function(t, st){ var k=st?(st.verlauf||[]).length:0; return QK[Math.min(k, QK.length-1)]; };
var SOLL=[['core','A'],['A','F'],['F','Bzz'],['Bzz','F'],['F','A'],['A','core']], beiWechsel=[], nV=0;
function pruefeWechsel(st, heute, pb){
  var V=st.verlauf||[]; if(V.length===nV) return; nV=V.length;
  st.modelle=H.packen(m);   /* wie herausforderer.js: gespeicherte Modelle fuer die Nachrechnung */
  var w=V[V.length-1], akt=H.aktivId(st), pr={ ab:heute, spiele:[{ datum:tag(heute,2), liga:'t.1', schluessel:{ heim:'hk', gast:'gk' }, prognose:{ heimsieg:0.45, remis:0.27, auswaertssieg:0.28 }, tipp:'Heimsieg', x:Z[7].x, modell:{ quelle:'Core' } }] };
  H.anhaengen(pr, m, st, null); var s=pr.spiele[0], tx=H.text(st);
  var progOk=s.alternativen.basis===akt && (akt==='core' ? (s.prognose.heimsieg===0.45 && !s.ohneUebernahme) : (Math.abs(s.prognose.heimsieg-s.alternativen[akt][0])<0.001 && Math.abs(s.prognose.auswaertssieg-s.alternativen[akt][2])<0.001 && s.ohneUebernahme.heimsieg===0.45));
  var textOk=tx.indexOf(w.von+' -> '+w.zu)>=0 && (akt==='core' ? tx.indexOf('Uebernommen:')<0 : tx.indexOf('Uebernommen: '+akt+' ')>=0);
  var sp=SP.pruefen({ pruefbuch:pb, herausforderer:st, prognose:pr }).filter(function(x){ return /Herausforderer|aktiven Verfahren/.test(x.frage); });
  beiWechsel.push({ st:JSON.parse(JSON.stringify(st)), pb:JSON.parse(JSON.stringify(pb)), pr:pr, am:heute, von:w.von, zu:w.zu, aktiv:akt, verlaufAktiv:w.aktiv, prognose:progOk, text:textOk, selbst:sp.length>0 && sp.every(function(x){ return x.ok; }), fehl:sp.filter(function(x){ return !x.ok; }).map(function(x){ return x.frage; }) });
}
var SK=simuliere(420, '2027-01-01', WK, 21, pruefeWechsel), VK2=SK.st.verlauf, kette=VK2.map(function(w){ return w.von+'->'+w.zu; }).join(', ');
u.pruef('vollstaendige Kette entsteht: '+VK2.map(function(w){ return w.am+' '+w.von+'->'+w.zu; }).join(' | '), VK2.length===6 && SOLL.every(function(p,i){ return VK2[i] && VK2[i].von===p[0] && VK2[i].zu===p[1]; }));
u.pruef('die drei letzten Wechsel sind Ruecknahmen der Wirkungskontrolle, die drei ersten Bestaetigungen im Pruefbuch', VK2.length===6 && VK2.slice(3).every(function(w){ return /Wirkungskontrolle/.test(w.grund); }) && VK2.slice(0,3).every(function(w){ return /bestaetigt im Pruefbuch-Versuch/.test(w.grund); }));
u.pruef('bei jedem Wechsel: gemeldetes Ziel = tatsaechlich aktives Verfahren = gespeicherter Zustand ('+beiWechsel.map(function(b){ return b.zu+'/'+b.aktiv; }).join(', ')+')', beiWechsel.length===6 && beiWechsel.every(function(b){ return b.zu===b.aktiv && b.verlaufAktiv===b.aktiv; }));
u.pruef('bei jedem Wechsel: Prognose tippt mit dem aktiven Verfahren (Core: eigener Tipp, sonst Wahrscheinlichkeit des Verfahrens)', beiWechsel.length===6 && beiWechsel.every(function(b){ return b.prognose; }));
u.pruef('bei jedem Wechsel: Bericht nennt den Wechsel und das aktive Verfahren', beiWechsel.length===6 && beiWechsel.every(function(b){ return b.text; }));
u.pruef('bei jedem Wechsel: Selbstpruefung bestaetigt Zustand, Vorgeschichte und Prognose'+(beiWechsel.some(function(b){ return !b.selbst; })?' (FEHL: '+beiWechsel.filter(function(b){ return !b.selbst; }).map(function(b){ return b.am+' '+b.fehl.join('/'); }).join('; ')+')':''), beiWechsel.length===6 && beiWechsel.every(function(b){ return b.selbst; }));
var rNach=(SK.st.runden||[]).filter(function(r){ return r.am>VK2[5].am; }), sollSeit=rNach.length?rNach[rNach.length-1].am:VK2[5].am;
u.pruef('Endzustand: Core aktiv, keine Uebernahme, Basis seit der letzten Ruecknahme bzw. seit der letzten neuen Runde danach ('+SK.st.basisSeit+', Runden danach: '+rNach.map(function(r){ return r.am; }).join(',')+')', !SK.st.uebernommen && H.aktivId(SK.st)==='core' && SK.st.basisSeit===sollSeit && rNach.every(function(r){ return r.basis==='core' && /alle Verfahren abgelehnt/.test(r.ergebnis); }));
/* Gegenproben der Selbstpruefung am Stand nach der Ruecknahme Bzz -> F (aktiv F, Vorgaenger A) */
var b4=beiWechsel[3]||{ st:{}, pb:PB.leer(), pr:{ spiele:[] } }, spF=function(st, pr){ return SP.pruefen({ pruefbuch:b4.pb, herausforderer:st, prognose:pr||b4.pr }).filter(function(x){ return !x.ok && /Herausforderer|aktiven Verfahren/.test(x.frage); }); };
u.pruef('Voraussetzung: Stand nach Bzz -> F ist sauber (aktiv '+(b4.st.uebernommen&&b4.st.uebernommen.id)+', Vorgaenger '+(b4.st.uebernommen&&b4.st.uebernommen.vorher)+')', b4.aktiv==='F' && b4.st.uebernommen.vorher==='A' && spF(b4.st).length===0);
var gK=kopie(b4.st); gK.uebernommen.vorherStand.id='Bzz';
u.pruef('Gegenprobe: Vorgeschichte passt nicht zum gemeldeten Vorgaenger -> FEHL', spF(gK).some(function(x){ return /Vorgeschichte/.test(x.frage); }));
var gW=kopie(b4.st); gW.verlauf[gW.verlauf.length-1].zu='A';
u.pruef('Gegenprobe: letzter Wechsel meldet ein anderes Verfahren als aktiv -> FEHL', spF(gW).some(function(x){ return /letzter Wechsel/.test(x.frage); }));
var gP=kopie(b4.pr); gP.spiele[0].prognose=Object.assign({}, gP.spiele[0].ohneUebernahme);
u.pruef('Gegenprobe: Prognose tippt nicht mit dem aktiven Verfahren -> FEHL', spF(b4.st, gP).some(function(x){ return /^Prognose tippt mit dem aktiven Verfahren/.test(x.frage); }));
/* Gegenprobe: gespeicherte Datei aus der Zeit vor dieser Korrektur (ohne Vorgeschichte im Zustand) - der Stand wird aus Verlauf und Pruefbuch nachgebaut */
function ohneVorgeschichte(st){ var u0=st.uebernommen; while(u0){ var n=u0.vorherStand; delete u0.vorherStand; u0=n; } st.verlauf.forEach(function(w){ delete w.aktiv; delete w.versuch; }); }
var nV0=0, SA=simuliere(420, '2027-01-01', WK, 21, function(st){ if((st.verlauf||[]).length!==nV0){ nV0=st.verlauf.length; if(nV0===3) ohneVorgeschichte(st); } }), VA2=SA.st.verlauf;
u.pruef('Gegenprobe alte Datei ohne Vorgeschichte: dieselbe Kette ('+VA2.map(function(w){ return w.von+'->'+w.zu; }).join(', ')+')', VA2.map(function(w){ return w.von+'->'+w.zu; }).join(', ')===kette && VA2.slice(3).every(function(w){ return w.aktiv===w.zu; }));
process.exit(u.bilanz()?1:0);
