/* (t116) Ondos Entscheidungen vom 20.12.2026:
   E2 Lernfreigabe ab 21.12.2026: 01.08.-20.12.2026 dauerhaft versiegelt; neue Spiele nur nach archivierter Vorhersage UND Auswertung.
   E3 Testzahlen alter Pruefbuch-Versuche nur aus belegbaren Aufzeichnungen nachzaehlen, nichts schaetzen. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path');
var LF=require('../core/model/lernfreigabe.js'), B=require('../core/model/bestaetigung.js'), NZ=require('../core/model/pruefbuch_nachzaehlen.js');
var VERS=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','versiegelt.json'),'utf8'));

u.block('E2: Lernfreigabe in versiegelt.json');
u.pruef('Stichtag unveraendert 2026-08-01, Blicke erhalten', VERS.stichtag==='2026-08-01' && VERS.blicke.length>=1);
u.pruef('Freigabe ab 2026-12-21, versiegelt bis einschliesslich 2026-12-20, mit Ondos Zustimmung', VERS.lernfreigabe && VERS.lernfreigabe.ab==='2026-12-21' && VERS.lernfreigabe.versiegeltBis==='2026-12-20' && /Ondo/.test(VERS.lernfreigabe.zustimmung) && LF.pruefen(VERS).gueltig);
var archiv={ eintraege:{
  'de.1|2026-12-22|a|b':{ liga:'de.1', datum:'2026-12-22', erstelltAm:'2026-12-21', p:[0.5,0.3,0.2], ergebnis:{ ausgang:'Heimsieg' } },
  'de.1|2026-12-23|c|d':{ liga:'de.1', datum:'2026-12-23', erstelltAm:'2026-12-21', p:[0.5,0.3,0.2] },                                   /* nicht ausgewertet */
  'de.1|2026-12-24|e|f':{ liga:'de.1', datum:'2026-12-24', erstelltAm:'2026-12-24', p:[0.5,0.3,0.2], ergebnis:{ ausgang:'Remis' } },     /* am Spieltag erstellt */
  'de.1|2026-12-10|g|h':{ liga:'de.1', datum:'2026-12-10', erstelltAm:'2026-12-01', p:[0.5,0.3,0.2], ergebnis:{ ausgang:'Remis' } } } };
var idx=LF.archivIndex(archiv), sp=function(d,h,g){ return { liga:'de.1', datum:d, heimKey:h, gastKey:g }; };
u.pruef('vor dem Stichtag frei', LF.zustand(sp('2026-07-31','x','y'), VERS, idx)==='frei');
u.pruef('01.08.2026 und 20.12.2026 dauerhaft versiegelt, auch mit archivierter und ausgewerteter Vorhersage', LF.zustand(sp('2026-08-01','x','y'), VERS, idx)==='versiegelt' && LF.zustand(sp('2026-12-20','x','y'), VERS, idx)==='versiegelt' && LF.zustand(sp('2026-12-10','g','h'), VERS, idx)==='versiegelt');
u.pruef('ab 21.12.: frei nur mit vorab archivierter UND ausgewerteter Vorhersage', LF.zustand(sp('2026-12-22','a','b'), VERS, idx)==='frei');
u.pruef('Gegenprobe: ohne Auswertung gesperrt', LF.zustand(sp('2026-12-23','c','d'), VERS, idx)==='gesperrt');
u.pruef('Gegenprobe: am Spieltag erstellt (nicht vorab) gesperrt', LF.zustand(sp('2026-12-24','e','f'), VERS, idx)==='gesperrt');
u.pruef('Gegenprobe: ohne Archiveintrag gesperrt', LF.zustand(sp('2026-12-25','z','w'), VERS, idx)==='gesperrt');
var ohneZ=JSON.parse(JSON.stringify(VERS)); delete ohneZ.lernfreigabe.zustimmung;
u.pruef('Gegenprobe: ohne Zustimmung ist nichts ab dem Stichtag frei', LF.zustand(sp('2026-12-22','a','b'), ohneZ, idx)==='versiegelt' && !LF.pruefen(ohneZ).gueltig);
var falsch=JSON.parse(JSON.stringify(VERS)); falsch.lernfreigabe.ab='2026-12-15';
u.pruef('Gegenprobe: Freigabe, die in den versiegelten Block reicht, ist ungueltig', !LF.pruefen(falsch).gueltig && LF.zustand(sp('2026-12-16','x','y'), falsch, idx)==='versiegelt');
var wurf=null; try{ LF.sperre([[{ r:sp('2026-12-23','c','d') }]], VERS, idx); }catch(e){ wurf=e; }
u.pruef('Sperre bricht bei gesperrtem Spiel ab, laesst freies durch', !!wurf && (function(){ try{ LF.sperre([[{ r:sp('2026-12-22','a','b') }, { r:sp('2026-07-01','a','b') }]], VERS, idx); return true; }catch(e){ return false; } })());
u.pruef('Bestaetigungspfad nutzt dieselbe Regel (versiegelter Block nie frei)', B.frei({ r:sp('2026-10-01','x','y') }, VERS, idx)===false && B.frei({ r:sp('2026-12-22','a','b') }, VERS, idx)===true);

u.block('Verlegte Spiele: es zaehlt der tatsaechliche Spieltag (Befund 22.12.2026)');
var arV={ eintraege:{
  'de.1|2026-12-20|n1|n2':{ liga:'de.1', datum:'2026-12-20', erstelltAm:'2026-12-14', ergebnisDatum:'2026-12-21', ergebnis:{ ausgang:'Remis' }, letzter:{ erstelltAm:'2026-12-19' } },   /* nach hinten verlegt */
  'de.1|2026-12-21|v1|v2':{ liga:'de.1', datum:'2026-12-21', erstelltAm:'2026-12-14', ergebnisDatum:'2026-12-20', ergebnis:{ ausgang:'Remis' } },   /* in den versiegelten Block vorgezogen */
  'de.1|2026-12-25|w1|w2':{ liga:'de.1', datum:'2026-12-25', erstelltAm:'2026-12-22', ergebnisDatum:'2026-12-24', ergebnis:{ ausgang:'Remis' }, letzter:{ erstelltAm:'2026-12-24' } },
  'de.1|2026-12-26|s1|s2':{ liga:'de.1', datum:'2026-12-26', erstelltAm:'2026-12-24', ergebnisDatum:'2026-12-24', ergebnis:{ ausgang:'Remis' } } } }, idV=LF.archivIndex(arV), ausA=function(k){ return LF.zustand(LF.archivZeile(k, arV.eintraege[k]), VERS, idV); };
u.pruef('fuer den 20.12. geplant, am 21.12. gespielt: frei (im Spielbestand und im Archiv)', LF.zustand(sp('2026-12-21','n1','n2'), VERS, idV)==='frei' && ausA('de.1|2026-12-20|n1|n2')==='frei');
u.pruef('Gegenprobe: fuer den 21.12. geplant, am 20.12. gespielt: bleibt versiegelt', LF.zustand(sp('2026-12-20','v1','v2'), VERS, idV)==='versiegelt' && ausA('de.1|2026-12-21|v1|v2')==='versiegelt');
u.pruef('Gegenprobe: Vorhersage erst am tatsaechlichen Spieltag erstellt -> gesperrt', LF.zustand(sp('2026-12-24','s1','s2'), VERS, idV)==='gesperrt' && ausA('de.1|2026-12-26|s1|s2')==='gesperrt');
u.pruef('letzter Stand zaehlt nur, wenn er vor dem tatsaechlichen Spieltag entstand', LF.letzterVorab('de.1|2026-12-20|n1|n2', arV.eintraege['de.1|2026-12-20|n1|n2'])!==null && LF.letzterVorab('de.1|2026-12-25|w1|w2', arV.eintraege['de.1|2026-12-25|w1|w2'])===null);
var qS=fs.readFileSync(path.join(__dirname,'..','core','model','spielfehler_lauf.js'),'utf8');
u.pruef('Fehlerlehren entscheiden nach demselben tatsaechlichen Spieltag', /rA=LFa\.archivZeile\(k, e\); if\(e\.datum && LFa\.frei\(rA, VERSs, idxSF\)\)/.test(qS));

u.block('E3: Testzahlen nur aus Belegen');
var v6={ nr:6, art:'fehlerlogik', n:5677, tests:26 }, d6={ bewertung:{ spiele:5677, tests:22 }, korrektur:{ z:-0.51 }, durchgaenge:{ versuche:2 } };
u.pruef('Fehlerlogik: 22 Bewertungen + 1 Korrektur + 2 Durchgaenge = 25', NZ.zaehlen(NZ.BELEGE[3], d6, v6).tests===25);
u.pruef('Gegenprobe: falsche Spielzahl -> nichts gezaehlt', !!NZ.zaehlen(NZ.BELEGE[3], { bewertung:{ spiele:999, tests:22 }, korrektur:{ z:0 }, durchgaenge:{ versuche:2 } }, v6).fehler);
var v4={ nr:4, art:'aufnahme:bzzoiro', tests:2 };
u.pruef('Bzzoiro: Zahl = Liste der Versuche der Datei mit Versuchsnummer 4', NZ.zaehlen(NZ.BELEGE[1], { bericht:{ pruefbuchVersuch:4, versuche:[{ name:'a' },{ name:'b' }] } }, v4).tests===2);
u.pruef('Gegenprobe: Datei eines anderen Versuchs -> nichts gezaehlt', !!NZ.zaehlen(NZ.BELEGE[1], { bericht:{ pruefbuchVersuch:7, versuche:[{ name:'a' }] } }, v4).fehler);
var buch={ versuche:[ { nr:2, art:'merkmalswahl', huerde:3.92, tests:192, ergebnis:{} }, { nr:4, art:'aufnahme:bzzoiro', tests:1, ergebnis:{} }, { nr:5, art:'aufnahme:wikipedia', tests:2, ergebnis:{} }, { nr:6, art:'fehlerlogik', n:5677, tests:26, ergebnis:{} } ] };
var dateien={ 'core/model/generated/lagen.json':{ huerde:3.92, mengen:[ { menge:'alle', versuche:[{ z:1 },{ z:2 }], nichtlinear:{ z:-1 } } ] },
  'core/model/generated/bsd_merkmale.json':{ bericht:{ pruefbuchVersuch:4, versuche:[{ name:'a' },{ name:'b' }] } }, 'core/model/generated/fehlerlogik.json':d6 };
var r=NZ.nachtragen(buch, function(c, f){ return dateien[f]?JSON.stringify(dateien[f]):null; });
u.pruef('Nachtragen: Merkmalswahl 2 Gruppentests + 1 nichtlinear = 3, mit Beleg (Commit, Datei, Rechnung)', buch.versuche[0].ergebnis.testsTatsaechlich===3 && buch.versuche[0].ergebnis.testsBeleg.commit==='f6cec58');
u.pruef('Gegenprobe: mehr gezaehlt als angemeldet -> nicht eingetragen, sondern gemeldet', buch.versuche[1].ergebnis.testsTatsaechlich===undefined && /angemeldet/.test(r[1].fehler));
u.pruef('Gegenprobe: Datei nicht lesbar -> nichts eingetragen', buch.versuche[2].ergebnis.testsTatsaechlich===undefined && !!r[2].fehler);
var PB=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','generated','pruefbuch.json'),'utf8'));
var echt=[2,4,5,6].map(function(n){ return PB.versuche.filter(function(x){ return x.nr===n; })[0]; });
u.pruef('Echtes Pruefbuch: Versuche 2/4/5/6 nachgezaehlt (82/2/2/25), je mit Beleg', echt.map(function(v){ return v.ergebnis.testsTatsaechlich; }).join('/')==='82/2/2/25' && echt.every(function(v){ return v.ergebnis.testsBeleg && v.ergebnis.testsBeleg.commit && v.ergebnis.testsTatsaechlich<=v.tests; }));
process.exit(u.bilanz()?1:0);
