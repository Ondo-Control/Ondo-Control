/* (t118) Lernbetrieb (Ondo F2/F3/F4, 20.12.2026):
   F4 Produktion lernt mit freigegebenen neuen Spielen (nur vorab archiviert und ausgewertet, nie der versiegelte Block).
   F2 Herausforderer werden mitgetippt, vorab archiviert, an freigegebenen Spielen gruppensequenziell verglichen und nach Bestaetigung uebernommen.
   F3 Bzzoiro-Werte (abgeleitete Zahlen) gehen in den Herausforderer Absd und ins Archiv. */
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

u.block('F2/F3: Herausforderer lernen, tippen, werden archiviert');
var lern=H.lernbestand(Z, '2027-06-30', VERS, idx);
u.pruef('Lernbestand der Herausforderer = Lernbestand der Produktion', lern.length===mit.trainingsspiele);
var wurf=null; try{ H.lernbestand(Z, '2027-06-30', VERS, {}); }catch(e){ wurf=e; }
u.pruef('ohne Archiv keine neuen Spiele, keine Sperrverletzung', !wurf && H.lernbestand(Z, '2027-06-30', VERS, {}).every(function(z){ return z.r.datum<'2026-08-01'; }));
var m=H.trainieren(lern, { maxRunden:60, geduld:60, lernrate:1, bremse:0.0001 }, null, { maxRunden:20, geduld:10 });
var wB=m.Absd.namen.indexOf('dq_bsd_fehlt'), gB=wB>=0?Math.max.apply(null, m.Absd.gewichte.map(function(r){ return Math.abs(r[wB]); })):0;
u.pruef('Absd lernt den Bzzoiro-Ausfallwert (Gewicht '+gB.toFixed(3)+'), A kennt ihn nicht', gB>0.05 && m.A.namen.indexOf('dq_bsd_fehlt')<0);
var prog={ ab:'2027-01-10', spiele:[{ datum:'2027-01-12', liga:'t.1', schluessel:{ heim:'hx', gast:'gx' }, prognose:{ heimsieg:0.45, remis:0.27, auswaertssieg:0.28 }, tipp:'Heimsieg', x:Z[5].x } ] };
H.anhaengen(prog, m, null, { '2027-01-12|hx|gx':{ dq_bsd_stamm:1, dq_bsd_fehlt:-2 } });
var s0=prog.spiele[0];
u.pruef('Tipp bekommt je Verfahren eine Wahrscheinlichkeit, Basis core, Tipp des Cores unveraendert', ['A','F','Absd'].every(function(id){ var p=s0.alternativen[id]; return p && Math.abs(p[0]+p[1]+p[2]-1)<1e-3; }) && s0.alternativen.basis==='core' && s0.prognose.heimsieg===0.45);
u.pruef('Bzzoiro-Werte des kommenden Spiels stehen in x (abgeleitete Zahlen) und wirken nur in Absd', s0.x.dq_bsd_fehlt===-2 && s0.bsdVorab===true && s0.alternativen.Absd[0]!==s0.alternativen.A[0]);
var ar={ eintraege:{} }; PA.aufnehmen(ar, prog, 'm'); var ae=ar.eintraege['t.1|2027-01-12|hx|gx'];
u.pruef('Archiv legt die Alternativen und den Bzzoiro-Vermerk vorab mit ab', !!ae && ae.alternativen && ae.alternativen.A && ae.bsdVorab===true && ae.x.dq_bsd_fehlt===-2);
PA.bewerten(ar, [{ liga:'t.1', datum:'2027-01-12', heimKey:'hx', gastKey:'gx', th:2, tg:0 }]);
u.pruef('Auswertung rechnet den Verlust je Verfahren', ae.ergebnis && Math.abs(ae.ergebnis.verlustAlternativen.A+Math.log(ae.alternativen.A[0]))<1e-3);

u.block('F2: sequenzieller Vergleich und Uebernahme');
/* Archiv mit 2600 Spielen: A ist deutlich besser als der Core, F je Spiel zufaellig etwas besser oder schlechter, im Mittel knapp besser (Vorsprung positiv, aber unter der Grenze), Absd schlechter */
function vergleichsArchiv(seed, n, von, aBesser){ var R=rnd(seed), R2=rnd(seed+100), a={ eintraege:{} };
  for(var i=0;i<n;i++){ var d=tag(von, Math.floor(i/12)), q=0.3+0.4*R(), yW=R(), y=yW<q?0:(yW<q+0.25?1:2), pt=[q,0.25,0.75-q];
    var core=[0.4,0.27,0.33], A=aBesser?[pt[0]*0.8+0.2*core[0], pt[1]*0.8+0.2*core[1], pt[2]*0.8+0.2*core[2]]:core.slice(), mF=R2()<0.5?0.10:-0.08, Fp=[core[0]+mF*(pt[0]-core[0]), core[1]+mF*(pt[1]-core[1]), core[2]+mF*(pt[2]-core[2])], Ab=[0.15,0.7,0.15];
    a.eintraege['t.1|'+d+'|h'+i+'|g'+i]={ liga:'t.1', datum:d, erstelltAm:tag(d,-1), p:core, alternativen:{ A:A, F:Fp, Absd:Ab, basis:'core' }, ergebnis:{ ausgang:['Heimsieg','Remis','Auswaertssieg'][y], verlust:-Math.log(core[y]) } }; }
  return a; }
var VA=vergleichsArchiv(3, 2600, '2026-12-01', true), idxV=LF.archivIndex(VA), freiN=H.strom(VA, VERS, idxV, 'core').length;
u.pruef('Vergleich nimmt nur freigegebene Spiele (ab 21.12.), nicht den versiegelten Block ('+freiN+')', freiN===Object.keys(VA.eintraege).filter(function(k){ return k.split('|')[1]>='2026-12-21'; }).length);
var buch=PB.leer(), st=H.vergleichen(VA, VERS, idxV, buch, null, '2027-03-01');
var g=st.gruppen[0], jeId={}; g.blicke.forEach(function(b){ jeId[b.id]=b; });
u.pruef('ein Pruefbuch-Versuch (Art herausforderer, 3 Tests), Blicke je 500 Spiele', buch.versuche.length===1 && buch.versuche[0].art==='herausforderer' && buch.versuche[0].tests===3 && PB.artErlaubt('herausforderer') && g.blicke.every(function(b){ return b.spiele===b.blick*B.SCHRITT; }));
u.pruef('A (deutlich besser) bestaetigt (Blick '+(jeId.A&&jeId.A.blick)+', z '+(jeId.A&&jeId.A.z)+'), F (Vorsprung '+(jeId.F&&jeId.F.vorsprung)+' > 0, z '+(jeId.F&&jeId.F.z)+' unter der Grenze) nicht, Absd (schlechter) verworfen', jeId.A && jeId.A.entscheidung==='bestaetigt' && jeId.F.vorsprung>0 && jeId.F.entscheidung!=='bestaetigt' && /verworfen/.test(jeId.Absd.entscheidung));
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
process.exit(u.bilanz()?1:0);
