/* (t106) Korrekturen 18.12.2026 nach der Pruefung durch ChatGPT:
   Versiegelung im Produktionspfad, ehrlicher Merkmalsgewinn (auch auf der Sprech-Seite), Spielfehler-Lehren nur vor dem Stichtag,
   Bzzoiro-Sammler (volle Elf, Zwischenstand je Tag, Zeitgrenze), gespeicherte Erkenntnisse nachbildbar, Zwischenspeicher fuer Lernstaende. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path');
var LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js'), LP=require('../core/model/lagen_produktion.js'), ERK=require('../core/model/erkenntnisse.js'), MC=require('../core/model/modellcache.js');
var S=require('../core/model/sprache.js'), D=require('../core/model/sprechen_daten.js'), BS=require('../core/data/bsd_sammeln.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
function welt(seed, n, staerke){ var R=rng(seed), a=[], B=[0.45,0.27,0.28];
  for(var i=0;i<n;i++){ var x={ lnH:Math.log(B[0]), lnD:Math.log(B[1]), lnA:Math.log(B[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var s=staerke*x.dElo, lg=[Math.log(B[0])+s, Math.log(B[1]), Math.log(B[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; }), u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
    var d=new Date(Date.UTC(2024,0,1)+Math.floor(i*1000/n)*86400000).toISOString().slice(0,10);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'w'+seed+'-'+i, liga:'t.1', saison:'1', datum:d, rolle:i%5===0?'pruefen':'lernen', heimKey:'h', gastKey:'g' } }); }
  return a; }

u.block('Versiegelung im Produktionspfad');
var Z=welt(1, 3000, 0.4), ST='2026-01-01', lagen={ stichtag:ST, mengen:[{ menge:'alle', gewaehlt:['staerke'] }] };
var T={ maxRunden:60, geduld:60, lernrate:1, bremse:0.0001 };
var P=LP.produktion(Z, lagen, '2026-12-31', T, ST)[0];
var nachher=Z.filter(function(z){ return z.r.datum>=ST; }).length;
u.pruef('es gibt Spiele ab dem Stichtag ('+nachher+'), trainiert wird nur davor ('+P.trainingsspiele+' Spiele bis '+P.bis+')', nachher>0 && P.trainingsspiele===Z.length-nachher && P.bis<ST);
u.pruef('ohne Stichtag wird nicht trainiert', (function(){ try{ LP.produktion(Z, { mengen:lagen.mengen }, '2026-12-31', T); return false; }catch(e){ return /Stichtag/.test(e.message); } })());
u.pruef('Gegenprobe: Rollen ausserhalb lernen/pruefen (spaeter, aus) zaehlen nicht', (function(){ var z2=Z.map(function(z,i){ return i<100?Object.assign({}, z, { r:Object.assign({}, z.r, { rolle:'aus' }) }):z; }); return LP.produktion(z2, lagen, '2026-12-31', T, ST)[0].trainingsspiele===P.trainingsspiele-z2.slice(0,100).filter(function(z){ return z.r.datum<ST; }).length; })());

u.block('Merkmalsgewinn ehrlich');
u.pruef('echtes Signal: Gruppe wirkt im Modell -> merkmalsgewinn wahr (Stopp '+P.wirkung.stoppOhne+' -> '+P.wirkung.stoppMit+')', P.merkmalsgewinn===true && P.wirkung.vorsprungStopp>0 && P.wirkung.groesstesGewicht>1e-4);
var W0=LP.wirkung({ namen:['lnH','lnD','lnA','dElo'], gewichte:[[1,0,0,0],[0,1,0,0],[0,0,1,0]], verlustPruefen:1.0, runde:0 }, { namen:['lnH','lnD','lnA'], gewichte:[[1,0,0],[0,1,0],[0,0,1]], verlustPruefen:1.0, runde:0 }, ['staerke']);
u.pruef('Gegenprobe (Befund 16.12.): Runde 0 mit Gewicht null -> KEIN Merkmalsgewinn', W0.gewinn===false && /null/.test(W0.grund));
var Pn=LP.produktion(welt(2, 3000, 0), lagen, '2026-12-31', T, ST)[0];
u.pruef('Gegenprobe ohne Signal: gewaehlt, aber im Modell ohne Vorsprung -> kein Gewinn oder hoechstens winziger ('+Pn.wirkung.vorsprungStopp+')', Pn.merkmalsgewinn===false || Pn.wirkung.vorsprungStopp<0.002);

u.block('Sprech-Seite');
var d=D.bauen({ lagen:{ gruppen:['staerke'], A_entwicklung:{ vorsprung:0.004, spiele:2000 } }, produktion:{ mengen:[{ menge:'alle', gruppen:['staerke'], merkmalsgewinn:false, wirkung:{ grund:'Gewicht der Gruppe ist null (Training blieb bei der Anfangsrunde)' } }] } });
var a=S.frageStellen('bist du besser geworden', d).text;
u.pruef('gewaehlt, aber ohne Wirkung: Antwort "Nein, nicht nachweisbar" statt Ja', /Nein, nicht nachweisbar/.test(a) && /kein Gewinn/.test(a) && !/Ja,/.test(a));
var d2=D.bauen({ lagen:{ gruppen:['staerke'], A_entwicklung:{ vorsprung:0.004, spiele:2000 } }, produktion:{ mengen:[{ menge:'alle', gruppen:['staerke'], merkmalsgewinn:true, wirkung:{} }] }, lernverlauf:{ gesamt:{ zyklen:9, spiele:37631, neuGegenKalibriert:{ vorsprung:0.00012, z:2.5 }, neuGegenAlt:{ vorsprung:-0.00023, z:-2.14 }, neuGegenRoh:{ vorsprung:0.00063, z:2.49 } }, erkenntnisse:[] } });
var b=S.frageStellen('bist du besser geworden', d2).text;
u.pruef('mit Wirkung: Ja, aber mit Hinweis auf Auswahl und der unabhaengigen Messung aus dem Lernverlauf', /Ja,/.test(b) && /kein unabhaengiger Nachweis/.test(b) && /Lernverlauf/.test(b) && /-0,00023/.test(b));

u.block('Spielfehler: Lehren nur aus Spielen vor dem Stichtag');
var q=fs.readFileSync(path.join(__dirname,'..','core','model','spielfehler_lauf.js'),'utf8');
u.pruef('Archiv wird vor dem Lernen auf Spiele vor dem Stichtag beschraenkt', /archivFrei/.test(q) && /SF\.verarbeiten\(g, archivFrei/.test(q) && /SF\.pruefen\(g, archivFrei\)/.test(q));

u.block('Bzzoiro-Sammler');
(async function(){
  var elf=function(o){ return new Array(11).fill(0).map(function(_,i){ return { id:i+o }; }); };
  var speicher={}, sp={ lesen:function(n){ return speicher[n]?JSON.parse(speicher[n]):null; }, schreiben:function(n,o){ speicher[n]=JSON.stringify(o); } }, anfr=[], kurz=true;
  var hol=async function(p){ anfr.push(p);
    if(/events\/\?/.test(p)){ if(/date_from=2026-11-01/.test(p)) return { status:200, json:{ results:[{ id:1, event_date:'2026-11-01T15:00:00Z', home_team:'Manchester United', away_team:'Arsenal', home_team_id:10, away_team_id:11 }] } }; return { status:200, json:{ results:[] } }; }
    if(/lineups/.test(p)) return { status:200, json:{ lineup_status:'confirmed', lineups:{ home:{ players:kurz?[{ id:1 }]:elf(1) }, away:{ players:kurz?[]:elf(100) } }, unavailable_players:{ home:[], away:[] } } };
    return { status:404, json:null }; };
  var best={ jeLand:{ en:[{ id:'a', datum:'2026-11-01', heim:'Manchester United FC', gast:'Arsenal FC', heimKey:'manutd', gastKey:'arsenal', liga:'en.1' }] } };
  await BS.lauf({ hol:hol, speicher:sp, bestand:best, kommend:[], heute:'2026-11-03', budget:50 });
  kurz=false; var vorher=anfr.length;
  await BS.lauf({ hol:hol, speicher:sp, bestand:best, kommend:[], heute:'2026-11-03', budget:50 });
  u.pruef('"bestaetigt" ohne volle Elf wird beim naechsten Lauf neu geholt (Ursache der fehlenden Werte Aug 2025 - Apr 2026)', anfr.slice(vorher).some(function(p){ return /lineups/.test(p); }) && sp.lesen('spiele_2026-11.json').a.aufst.elf_h.length===11);
  var t=0, geschrieben=[], sp2={ lesen:function(){ return null; }, schreiben:function(n){ geschrieben.push(n); } };
  var b=await BS.lauf({ hol:hol, speicher:sp2, bestand:best, kommend:[], heute:'2026-11-03', budget:50, uhr:function(){ return t+=40000; }, zeitGrenzeMs:60000 });
  u.pruef('Zeitgrenze: sauberer Abbruch mit gesichertem Stand ('+b.abbruch+')', /Zeitgrenze/.test(b.abbruch) && geschrieben.indexOf('zustand.json')>=0);
  var t2=0, n2=[], sp3={ lesen:function(){ return null; }, schreiben:function(n){ n2.push(n); } };
  await BS.lauf({ hol:hol, speicher:sp3, bestand:best, kommend:[], heute:'2026-11-03', budget:50 });
  u.pruef('Zwischenstand wird nach jedem Tag gesichert, nicht erst am Ende', n2.filter(function(n){ return n==='zustand.json'; }).length>=2);

  u.block('Gespeicherte Erkenntnisse und Zwischenspeicher');
  var FA=require('../core/model/fehleranalyse.js'), zz=welt(3, 1000, 0), dims=FA.dimsBauen(zz.map(function(z){ return { z:z }; }), 5);
  var dElo=dims.filter(function(x){ return x.name==='dElo'; })[0], schnitt=dElo.f({ z:zz[7] });
  var def=ERK.definition({ id:'dElo|'+schnitt+'|Remis', name:'hyp_test', dimension:'dElo', schnitt:schnitt, ergebnis:'Remis', text:'t' }, dims);
  u.pruef('Definition traegt die Stufengrenzen und bildet die Lage ohne Spieldaten nach (alle 1000 Zeilen gleich)', def.kanten.length>=1 && zz.every(function(z){ return ERK.indikator(def, z)===(dElo.f({ z:z })===schnitt?1:0); }));
  u.pruef('Bestaetigungen mit Mehrfachtest: Alpha 0,05/(k(k+1)), Summe unter 5 %', ERK.alphaBestaetigung(1)===0.025 && [1,2,3,4,5,6,7,8,9,10].reduce(function(s,k){ return s+ERK.alphaBestaetigung(k); },0)<0.05);
  var cache=MC.neu(null), sp4=LL.teile(Z.filter(function(z){ return z.r.datum<ST; })), o=Object.assign({ cache:cache, modellstand:'x' }, T);
  var m1=LA.trainieren(sp4.training, sp4.stopp, ['staerke'], o), m2=LA.trainieren(sp4.training, sp4.stopp, ['staerke'], o);
  u.pruef('gleiches Training wird nicht wiederholt (Treffer '+cache.stand().treffer+', gerechnet '+cache.stand().gerechnet+')', m1===m2 && cache.stand().gerechnet===1 && cache.stand().treffer===1);
  var z3=sp4.training.map(function(z,i){ return i===0?Object.assign({}, z, { x:Object.assign({}, z.x, { dElo:z.x.dElo+1 }) }):z; });
  LA.trainieren(z3, sp4.stopp, ['staerke'], o);
  u.pruef('Gegenprobe: eine geaenderte Zahl -> neuer Schluessel, neu gerechnet', cache.stand().gerechnet===2);
  u.pruef('ohne Zwischenspeicher gleiches Ergebnis wie mit', LA.trainieren(sp4.training, sp4.stopp, ['staerke'], T).pruefsumme===m1.pruefsumme);
  u.block('Uebergabe an die Produktion (echtes Pruefbuch) und Selbstpruefung');
  var EU=require('../core/model/erkenntnisse_uebergabe.js'), PBu=require('../core/model/pruefbuch.js'), bu=PBu.leer();
  var lvT={ modellversion:'mv', gesamt:{ spiele:1000 }, zyklen:[{ bis:'2026-07-01' }], erkenntnisse:[ { def:{ id:'a', name:'hyp_a' }, letzterBeleg:{ z:4.5 } }, { def:{ id:'b', name:'hyp_b' }, letzterBeleg:{ z:1.0 } }, { def:{ id:'c', name:'hyp_c' }, verworfen:'2024-07-01' } ] };
  var ue=EU.uebergeben(lvT, bu, '2026-12-18');
  u.pruef('nur Erkenntnisse mit letztem Beleg ueber der Huerde des Uebernahme-Versuchs gehen in die Tipps (Huerde '+ue.huerde+')', ue.aktiv.length===1 && ue.aktiv[0].def.id==='a' && ue.nichtUebernommen.length===1 && ue.verworfen.length===1 && bu.versuche.length===1 && bu.versuche[0].art==='uebernahme-erkenntnisse');
  EU.uebergeben(lvT, bu, '2026-12-19');
  u.pruef('Gegenprobe: gleicher Stand -> Wiederholung, kein zweiter Versuch im Pruefbuch', bu.versuche.length===1);
  var SP=require('../core/model/selbstpruefung.js'), G2=path.join(__dirname,'..','core','model','generated'), L2=function(n){ return JSON.parse(fs.readFileSync(path.join(G2,n),'utf8')); };
  /* Befund Tageslauf 50987631931 (22.12.2026): die Produktionsdatei wird taeglich neu geschrieben. Beide Formate (mit und ohne Einzelbelege) und ein
     Stand mit freigegebenen Spielen werden deshalb hier selbst gebaut; das Ergebnis haengt nicht davon ab, welcher Stand gerade im Repository liegt. */
  var kop=function(o){ return JSON.parse(JSON.stringify(o)); }, vsp=function(d){ return SP.pruefen(d).filter(function(x){ return x.gruppe==='versiegelung'; }); }, lagenE=L2('lagen.json');
  var alleOk=function(r){ return r.length>0 && r.every(function(x){ return x.ok; }); }, einFehl=function(r){ return r.some(function(x){ return !x.ok; }); };
  var prod=L2('lagen_produktion.json'), archE=L2('prognose_archiv.json');
  u.pruef('Selbstpruefung: Versiegelung ok am echten Produktionsmodell (mit echtem Archiv)', alleOk(vsp({ lagen:lagenE, produktion:prod, archiv:archE })));
  var stTag=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','versiegelt.json'),'utf8')).stichtag;
  var altF=kop(prod); altF.mengen.forEach(function(m){ ['freigegebene','freigegebeneSpiele','vorStichtagSpiele','vorStichtagBis'].forEach(function(k){ delete m[k]; }); m.bis='2026-05-24'; m.stichtag=stTag; });
  var neuF=kop(altF); neuF.mengen.forEach(function(m){ m.freigegebene=[]; m.freigegebeneSpiele=0; m.vorStichtagSpiele=m.trainingsspiele; m.vorStichtagBis=m.bis; });
  [['altes Format', altF], ['neues Format', neuF]].forEach(function(f){
    var b=kop(f[1]); b.mengen[0].bis='2026-09-01';
    u.pruef('Selbstpruefung ('+f[0]+'): Versiegelung ok, FEHL bei Training nach dem Stichtag (Gegenprobe)', alleOk(vsp({ lagen:lagenE, produktion:f[1] })) && einFehl(vsp({ lagen:lagenE, produktion:b }))); });
  var b3=kop(neuF); b3.mengen[0].bis=b3.mengen[0].vorStichtagBis='2026-09-01';
  u.pruef('Selbstpruefung: FEHL, wenn die Spiele vor dem Stichtag nach ihm enden (Gegenprobe)', einFehl(vsp({ lagen:lagenE, produktion:b3 })));
  var frF=kop(neuF), kF='en.1|2026-12-22|a|b', arF={ eintraege:{} }; arF.eintraege[kF]={ datum:'2026-12-22', erstelltAm:'2026-12-20', ergebnis:{ tore:[1,0] } };
  frF.mengen.forEach(function(m){ m.freigegebene=[['fx20261222_a_b', kF]]; m.freigegebeneSpiele=1; m.trainingsspiele++; m.gewichtsspiele++; m.bis='2026-12-22'; });
  var arO=kop(arF); delete arO.eintraege[kF].ergebnis; var frB=kop(frF); frB.mengen[0].bis='2026-12-23';
  u.pruef('Selbstpruefung: freigegebenes neues Spiel im Training ist ok; FEHL ohne ausgewerteten Archiveintrag und bei unbelegtem letztem Spiel (Gegenproben)',
    alleOk(vsp({ lagen:lagenE, produktion:frF, archiv:arF })) && einFehl(vsp({ lagen:lagenE, produktion:frF, archiv:arO })) && einFehl(vsp({ lagen:lagenE, produktion:frB, archiv:arF })));
  var bad2=JSON.parse(JSON.stringify(prod)); bad2.mengen[0].gruppen=[]; 
  u.pruef('Selbstpruefung: FEHL, wenn die Produktion die Gruppen des Champions nicht nutzt (Gegenprobe)', SP.pruefen({ lagen:L2('lagen.json'), produktion:bad2 }).some(function(x){ return x.gruppe==='eingebunden' && !x.ok; }));
  var pbBad={ versuche:[{ nr:1, alpha:0.05, alphaJeTest:0.05, huerde:1.64, art:'x' },{ nr:2, alpha:0.05, alphaJeTest:0.05, huerde:1.64, art:'x' }] };
  u.pruef('Selbstpruefung: FEHL bei verbrauchtem Budget ueber 5 % (Gegenprobe)', SP.pruefen({ pruefbuch:pbBad }).some(function(x){ return x.gruppe==='statistik' && !x.ok; }));
  process.exit(u.bilanz()?1:0);
})();
