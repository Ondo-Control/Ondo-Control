/* Pruefbefunde 19.12.2026, je mit Gegenprobe:
   (a) prognose.js: das Aufstellungsmodell bekommt eine vorab erfasste Aufstellung (vorher wurde immer {} uebergeben -> immer Rueckfall).
   (b) prognose.js / aufnahme.js: aufgenommene Daten ueberschreiben gelernte Erkenntnisse nicht (Modell muss alle benutzten Merkmale enthalten).
   (c) aufnahme.js: selbst gefundene Quellen sind Kandidaten; produktiv erst mit status 'bestaetigt'.
   (d) bestaetigung.js: vollstaendiger Bestaetigungspfad fuer Kandidaten an Spielen, die ihre Pruefung nicht gesehen hat.
   Kuenstliche Daten: nur Funktionspruefung, kein Leistungsnachweis. */
var fs=require('fs'), path=require('path'), os=require('os'), u=require('./umgebung.js');
var R=path.join(__dirname,'..'), LA=require('../core/model/lagen.js'), PG=require('../core/model/prognose.js'), AU=require('../core/model/aufnahme.js');
var B=require('../core/model/bestaetigung.js'), PB=require('../core/model/pruefbuch.js'), SP=require('../core/model/selbstpruefung.js');
var lies=function(f){ return JSON.parse(fs.readFileSync(f,'utf8')); };

u.block('(a) Aufstellung erreicht das Aufstellungsmodell');
var spDatei=lies(path.join(R,'core/data/generated/spiele/de.1/2025-26.json')), heim=spDatei.teams[0], gast=spDatei.teams[1];
var OF=fs.mkdtempSync(path.join(os.tmpdir(),'t114-')); fs.mkdirSync(path.join(OF,'2026-27'));
fs.writeFileSync(path.join(OF,'2026-27','de.1.json'), JSON.stringify({ matches:[{ date:'2026-12-20', team1:heim, team2:gast }] }));
var aliases=lies(path.join(R,'core/data/aliases.json')), modell=lies(path.join(R,'core/model/generated/modell.json')), ident=require('../core/data/identity.js'), aufl=ident.aliasIndex(aliases);
var hk=aufl('de',heim).schluessel, gk=aufl('de',gast).schluessel, sid='2026-12-20|'+hk+'|'+gk;
var nm=LA.namenVon(['aufst']), sd={ mittel:{}, streuung:{} }; nm.forEach(function(n){ sd.mittel[n]=0; sd.streuung[n]=1; });
var gw=[0,1,2].map(function(k){ return nm.map(function(n,i){ return i<3?(i===k?1:0):(n==='dLnStart'?[0.8,0,-0.8][k]:0); }); });   /* Gewichte je Ausgang (Zeile) und Merkmal (Spalte) */
var lagen={ mengen:[{ menge:'mitAufstellung', gewaehlt:['aufst'], lernstand:{ namen:nm, standardisierung:sd, gewichte:gw } }] };
function lauf(av, extra){ return PG.prognose(Object.assign({ ofWurzel:OF, ab:'2026-12-19', tage:7, aliases:aliases, modell:modell, lagen:lagen, aufstellungVorab:av }, extra||{})).spiele[0]; }
var gut={}; gut[sid]={ erfasstUtc:'2026-12-20T13:00:00Z', anstossUtc:'2026-12-20T14:30:00Z', spielId:sid, starterHeim:11, starterGast:11, werte:[0.9,0.6,0.05] };
var s1=lauf(gut), s0=lauf(null), spaet={}; spaet[sid]=Object.assign({}, gut[sid], { erfasstUtc:'2026-12-20T15:00:00Z' });
var s2=lauf(spaet), fremd={}; fremd[sid]=Object.assign({}, gut[sid], { spielId:'anderes' }); var s3=lauf(fremd);
u.pruef('gueltige Vorab-Aufstellung: Tipp aus dem Aufstellungsmodell, die Werte wirken ('+heim+' - '+gast+')', s1 && s1.modell.quelle==='mit Aufstellung' && s1.aufstellung.verwendet && s1.prognose.heimsieg>s0.prognose.heimsieg+0.01 && s1.x.dLnStart===0.9);
u.pruef('ohne Aufstellung: Rueckfall mit Grund', /Rueckfall/.test(s0.modell.quelle) && !s0.aufstellung.verwendet && /keine Aufstellung/.test(s0.aufstellung.grund));
u.pruef('Gegenprobe: nach dem Anstoss erfasst -> Rueckfall', /Rueckfall/.test(s2.modell.quelle) && /nicht vor dem Anstoss/.test(s2.aufstellung.grund));
u.pruef('Gegenprobe: Aufstellung eines anderen Spiels -> Rueckfall', /Rueckfall/.test(s3.modell.quelle) && /gehoert nicht/.test(s3.aufstellung.grund));
fs.rmSync(OF,{ recursive:true, force:true });

u.block('(b, c) Aufgenommene Daten: nur bestaetigt, nie ueber gelernte Erkenntnisse hinweg');
var md={ namen:['lnH','lnD','lnA','dq_q'], standardisierung:{ mittel:{ lnH:0, lnD:0, lnA:0, dq_q:0 }, streuung:{ lnH:1, lnD:1, lnA:1, dq_q:1 } }, gewichte:[[1,0,0,1],[0,1,0,0],[0,0,1,-1]] };
var auf={ modelle:[{ status:'kandidat', quelle:'Q', stand:'2026-12-18', merkmale:['dq_q'], teamStand:{ dq_q:{ a:1, b:0 } }, modell:md }] }, x={ lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28) };
var e1=AU.vorhersageErweitert(auf, x, 'a', 'b', '2026-12-20', ['lnH','lnD','lnA']);
u.pruef('Kandidat (nicht bestaetigt): nicht benutzt, Grund genannt', e1 && !e1.p && /Kandidat/.test(e1.nichtBenutzt));
var aufB=JSON.parse(JSON.stringify(auf)); aufB.modelle[0].status='bestaetigt';
var e2=AU.vorhersageErweitert(aufB, x, 'a', 'b', '2026-12-20', ['lnH','lnD','lnA']);
u.pruef('Gegenprobe: bestaetigt und Modell enthaelt alle benutzten Merkmale -> benutzt', e2 && e2.p && e2.p.length===3);
var e3=AU.vorhersageErweitert(aufB, x, 'a', 'b', '2026-12-20', ['lnH','lnD','lnA','hyp_k1']);
u.pruef('bestaetigt, aber ohne die gelernte Erkenntnis hyp_k1 -> NICHT benutzt (kein Ueberschreiben)', e3 && !e3.p && /hyp_k1/.test(e3.nichtBenutzt));
['aufnahme_lauf.js','bsd_merkmale.js','wiki_aufmerksamkeit.js'].forEach(function(f){ var t=fs.readFileSync(path.join(R,'core/model',f),'utf8');
  u.pruef(f+': neue Quellen-Modelle werden als Kandidat gespeichert', /aufg\.modelle\.push\(\{ status:'kandidat', unbekanntAb:ctx\.stichtag/.test(t)); });

u.block('(d) Bestaetigungspfad an unbekannten Spielen');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function welt(seed, wirkt){ var r=rnd(seed), z=[], id=0, t0=Date.UTC(2023,0,1);
  for(var d=0; d<3*365; d+=3) for(var k=0;k<12;k++){ var dat=new Date(t0+d*864e5).toISOString().slice(0,10), f=r()<0.3?1:0;
    var p=[0.45+(wirkt&&f?0.12:0), 0.27, 0.28-(wirkt&&f?0.12:0)], v=r(), y=v<p[0]?0:(v<p[0]+p[1]?1:2);
    z.push({ r:{ id:'s'+(id++), datum:dat, rolle:'lernen', liga:'x.1', saison:'s' }, y:y, x:{ lnH:Math.log(0.45), lnD:Math.log(0.27), lnA:Math.log(0.28), kf:f } }); }
  return z; }
var VERS={ stichtag:'2024-07-01' }, FREI={ stichtag:'2024-07-01', lernfreigabe:{ ab:'2024-07-01', zustimmung:'Test' } };
function faelle(){ return [{ id:'k1', ab:'2024-07-01', zeilen:welt(1,true), kand:{ gruppe:'kf', M:{ kf:['kf'] } } }, { id:'k0', ab:'2024-07-01', zeilen:welt(2,false), kand:{ gruppe:'kf', M:{ kf:['kf'] } } }]; }
var b0=PB.leer(), r0=B.lauf(faelle(), [], VERS, b0, '2026-12-19');
u.pruef('versiegelte Folgespiele (heutige Regel): wartet, kein Test, kein Pruefbuch-Eintrag', !r0.ergebnisse.length && b0.versuche.length===0 && r0.stand.every(function(s){ return !s.fenster.vollstaendig && /versiegelt/.test(s.fenster.grund); }));
var b1=PB.leer(), r1=B.lauf(faelle(), [], FREI, b1, '2026-12-19'), je={}; r1.ergebnisse.forEach(function(x){ je[x.id]=x; });
u.pruef('mit Lernfreigabe: echter Zusammenhang bestaetigt (z '+je.k1.z+', Huerde '+je.k1.huerde+'), kein Zusammenhang nicht (z '+je.k0.z+')', je.k1.bestaetigt && !je.k0.bestaetigt);
u.pruef('ein Pruefbuch-Versuch, Art bestaetigung, gezaehlte Tests = 2', b1.versuche.length===1 && b1.versuche[0].art==='bestaetigung' && b1.versuche[0].ergebnis.testsTatsaechlich===2 && PB.artErlaubt('bestaetigung'));
var r1b=B.lauf(faelle(), [], FREI, b1, '2026-12-20');
u.pruef('Gegenprobe: dasselbe Fenster noch einmal -> Wiederholung, keine zweite Entscheidung', r1b.wiederholung===1 && !r1b.ergebnisse.length && b1.versuche.length===1);
var halb=faelle().map(function(f){ f.zeilen=f.zeilen.filter(function(z){ return z.r.datum<'2025-03-01'; }); return f; }), r2=B.lauf(halb, [], FREI, PB.leer(), '2026-12-19');
u.pruef('Gegenprobe: Fenster unvollstaendig -> wartet', !r2.ergebnisse.length && /nicht abgeschlossen/.test(r2.stand[0].fenster.grund));
var erk={ aktiv:[], verworfen:[], kandidatenTageslauf:[{ def:{ id:'k1', name:'hyp_k1' }, herkunft:'tageslauf', status:'kandidat' }, { def:{ id:'k0', name:'hyp_k0' }, herkunft:'tageslauf', status:'kandidat' }, { def:{ id:'k9', name:'hyp_k9' }, herkunft:'tageslauf', status:'kandidat' }] };
var neu=B.inErkenntnisse(erk, faelle(), r1);
u.pruef('bestaetigt -> aktiv (herkunft tageslauf-bestaetigt, uebernommen, Pruefbuch-Versuch), nicht bestaetigt -> verworfen, ungerechnet bleibt Kandidat',
  neu.aktiv.length===1 && neu.aktiv[0].def.id==='k1' && neu.aktiv[0].herkunft==='tageslauf-bestaetigt' && neu.aktiv[0].uebernahme.uebernommen && neu.aktiv[0].uebernahme.pruefbuchVersuch===1 && neu.verworfen[0].def.id==='k0' && neu.kandidatenTageslauf.length===1 && neu.kandidatenTageslauf[0].def.id==='k9');
var w1=SP.pruefen({ erkenntnisse:neu, pruefbuch:b1 }), kein=w1.filter(function(x){ return /Kandidat des Tageslaufs/.test(x.frage); })[0], gv=w1.filter(function(x){ return /Erkenntnis k1 stuetzt/.test(x.frage); })[0];
u.pruef('Selbstpruefung: bestaetigter Kandidat ist kein unbestaetigter, stuetzt sich auf gueltigen Versuch', kein.ok && gv && gv.ok);
var prodFilter=/e\.herkunft!=='tageslauf' && !\(e\.uebernahme && e\.uebernahme\.uebernommen===false\)/.test(fs.readFileSync(path.join(R,'core/model/lagen_produktion.js'),'utf8'));
u.pruef('Produktion nimmt tageslauf-bestaetigt (Filter schliesst nur unbestaetigte aus)', prodFilter && neu.aktiv[0].herkunft!=='tageslauf' && neu.aktiv[0].uebernahme.uebernommen!==false);
var lagenF=B.lagenFaelle({ kandidatenTageslauf:[{ def:{ id:'kz', name:'hyp_kz', art:'zahl', dimension:'lnH', kanten:[-1,-0.5], schnitt:'hoch' } }] }, welt(3,false).slice(0,5), VERS);
u.pruef('Lage-Kandidaten werden mit ihrem Indikator als Fall gebaut (unbekannt ab Stichtag)', lagenF.length===1 && lagenF[0].ab==='2024-07-01' && lagenF[0].zeilen[0].x.hasOwnProperty('hyp_kz'));
process.exit(u.bilanz()?1:0);
