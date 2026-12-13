/* Lernkreis (13.12.2026): Ergebnisse trotz abweichendem Datum, Fehler-Logik bewerten und korrigieren, Pruefung je Spiel,
   Luecken als Suchauftraege mit eigenen Suchwoertern, Aufnahme liest Dateien und prueft Herkunft. */
var u=require('./umgebung.js'), PA=require('../core/model/prognose_archiv.js'), FL=require('../core/model/fehlerlogik.js'), SP=require('../core/model/spiel_pruefung.js'),
    W=require('../core/model/wissen_holen.js'), SL=require('../core/model/suche_lauf.js'), AU=require('../core/model/aufnahme.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }

u.block('Ergebnisse nachholen');
var arch={ eintraege:{ 'en.1|2026-11-21|liverpool|manutd':{ p:[0.5,0.3,0.2], tipp:'Heimsieg' }, 'en.1|2026-11-21|a|b':{ p:[0.4,0.3,0.3], tipp:'Heimsieg' } } };
var zeilen=[{ liga:'en.1', datum:'2026-11-22', heimKey:'liverpool', gastKey:'manutd', th:4, tg:0 },
            { liga:'en.1', datum:'2026-11-20', heimKey:'a', gastKey:'b', th:1, tg:1 }, { liga:'en.1', datum:'2026-11-23', heimKey:'a', gastKey:'b', th:0, tg:2 }];
u.pruef('Datum einen Tag daneben: Ergebnis wird gefunden', PA.bewerten(arch, zeilen)===1 && arch.eintraege['en.1|2026-11-21|liverpool|manutd'].ergebnis.tore==='4:0' && arch.eintraege['en.1|2026-11-21|liverpool|manutd'].ergebnisDatum==='2026-11-22');
u.pruef('Gegenprobe: zwei moegliche Spiele -> nicht raten', !arch.eintraege['en.1|2026-11-21|a|b'].ergebnis);

u.block('Fehler-Logik bewerten');
function spiele(n, schaerfe, seed){ var r=rnd(seed), out=[]; for(var i=0;i<n;i++){ var w=[0.2+0.6*r(), 0.27, 0.2+0.4*r()], s=w[0]+w[1]+w[2], wahr=w.map(function(x){ return x/s; });
  var u1=r(), y=u1<wahr[0]?0:(u1<wahr[0]+wahr[1]?1:2);
  var g=wahr.map(function(x){ return Math.pow(x, schaerfe); }), gs=g[0]+g[1]+g[2];   /* behauptet: zu scharf (schaerfe>1) oder ehrlich (1) */
  out.push({ p:g.map(function(x){ return x/gs; }), i:y, r:{ datum:new Date(Date.UTC(2018,0,1)+Math.floor(i/10)*86400000).toISOString().slice(0,10), liga:'x.1' } }); } return out; }
var ehrlich=spiele(6000,1,3), scharf=spiele(6000,2.2,3);
var b1=FL.bewerten(ehrlich), b2=FL.bewerten(scharf);
u.pruef('Ehrlicher Vorhersager: "zu sicher" nicht bestaetigt', b1.arten['spiel-sicher-falsch'].bestaetigt===0);
u.pruef('Zu scharfer Vorhersager: "zu sicher" bestaetigt (Logik wird erkannt)', b2.arten['spiel-sicher-falsch'].bestaetigt===1 && b2.arten['kalibrierung-band-abweicht'].bestaetigt>=1);
var k2=FL.korrektur(scharf, 3.47), k1=FL.korrektur(ehrlich, 3.47);
u.pruef('Korrektur fuer den zu scharfen: gilt (an der zweiten Haelfte besser), Schaerfe a < 1', k2.gilt===true && k2.kAlle.a<1);
u.pruef('Gegenprobe: ehrlicher Vorhersager -> keine Korrektur', k1.gilt===false);
var pk=FL.anwenden(k2.kAlle, [0.8,0.15,0.05]);
u.pruef('Korrektur macht 80 % vorsichtiger, Summe bleibt 1', pk[0]<0.8 && Math.abs(pk[0]+pk[1]+pk[2]-1)<1e-9);
u.pruef('Text nennt Pruefung und Korrektur', /bestaetigt/.test(FL.text(b2,k2)) && /Korrektur gilt/.test(FL.text(b2,k2)));

u.block('Pruefung je Spiel und Suchauftraege');
var ok=SP.pruefen({ datum:'2026-12-20', hk:'a', gk:'b', p:[0.5,0.3,0.2], belastbar:true }, { bsdKommend:{ '2026-12-20|a|b':1 }, wikiTeams:{ a:1, b:1 } });
u.pruef('Alles da, keine Schwaeche -> Vertrauen hoch', ok.vertrauen==='hoch' && !ok.fehlt.length);
var schlecht=SP.pruefen({ datum:'2026-12-20', hk:'a', gk:'c', p:[0.65,0.2,0.15], belastbar:false, schwaechen:['Heimfavorit nach Europapokal'] }, { wikiTeams:{ a:1 }, baender:[{ i:0, von:0.6, bis:0.7, text:'Heimsieg 60-69 %' }] });
u.pruef('Fehlende Aufstellung, Aufmerksamkeit, Ergebnisse + Schwaeche + Band -> niedrig mit Gruenden', schlecht.vertrauen==='niedrig' && schlecht.fehlt.length===3 && schlecht.gruende.some(function(g){ return /Schwaeche/.test(g); }) && schlecht.gruende.some(function(g){ return /Prozentband/.test(g); }));
var lu=SP.luecken([ok, schlecht, SP.pruefen({ datum:'d', hk:'x', gk:'y', p:[0.4,0.3,0.3] }, {})]);
u.pruef('Luecken gezaehlt und als Suchauftraege mit eigenen Suchwoertern', lu.fehlend.aufstellung===2 && lu.auftraege[0].spur==='spiel-luecke' && lu.auftraege[0].suchwoerter.indexOf('lineups')>=0);
u.pruef('Suche benutzt die Suchwoerter des Auftrags (nicht immer dieselben)', W.suchwort(lu.auftraege[0], { suchwoerter:['football','soccer','match'] })==='football lineups injuries dataset' && W.suchwort({ schnitt:'x' }, { suchwoerter:['football'] })==='football');
var auf=SL.auftraege(null, null, [], lu);
u.pruef('Suchlauf stellt Spiel-Luecken an den Anfang', auf[0].spur==='spiel-luecke');
var bander=SP.baenderAus({ bewertung:{ arten:{ 'kalibrierung-band-abweicht':{ tests:[{ frage:'Heimsieg 60-69 %', bestaetigt:true, behauptet:0.64, echt:0.55 },{ frage:'Remis 20-29 %', bestaetigt:false }] } } } });
u.pruef('Bestaetigte Baender werden fuer die Pruefung je Spiel gelesen', bander.length===1 && bander[0].i===0 && Math.abs(bander[0].von-0.6)<1e-9 && Math.abs(bander[0].bis-0.7)<1e-9);

u.block('Aufnahme: Dateien lesen, Herkunft pruefen');
var s=AU.spalten('fixture_id,kickoff_utc,league,home_team,away_team,home_score,away_score,p_home,p_draw,p_away'.split(','));
u.pruef('Spalte kickoff_utc wird als Datum erkannt', s.ok && s.datum===1 && AU.datumLesen('2026-06-07T15:00:00.000Z')==='2026-06-07');
var fd=AU.datei('league,date,home,away,hg,ag,ps_h,ps_d,ps_a\nE0,2022-08-05,A,B,1,0,2.0,3.0,4.0\n', [], function(){ return []; }, [], function(){ return 3; }, '2026-08-01', null);
u.pruef('Herkunft football-data.co.uk wird erkannt und nicht verwendet', fd.ok===false && /football-data/.test(fd.grund));
var neu=AU.datei('kickoff_utc,home_team,away_team,home_score,away_score\n2026-09-01T15:00:00Z,A,B,1,0\n', [], function(){ return []; }, [], function(){ return 3; }, '2026-08-01', null);
u.pruef('Nur Spiele nach dem Stichtag -> ehrlicher Grund statt "Spalten nicht erkannt"', neu.ok===false && /vor dem Stichtag/.test(neu.grund));
var zz=[]; for(var i=0;i<100;i++){ zz.push({ r:{ datum:'2020-01-'+String(1+i%28).padStart(2,'0'), heimKey:'h'+i, gastKey:'g'+i, liga:i<50?'de.1':'de.3' }, x:{} }); }
var bau={ jeSpiel:{} }; for(i=0;i<50;i++) bau.jeSpiel[zz[i].r.datum+'|h'+i+'|g'+i]={ f:1 };
var zo=AU.zuordnen(zz, bau, ['f']);
u.pruef('Abdeckung nur in den Ligen der Quelle (erste Liga voll, dritte Liga nicht gefuehrt -> 100 %)', zo.zugeordnet===50 && Math.abs(zo.abdeckung-1)<1e-9 && zo.ligen.join()==='de.1');
process.exit(u.bilanz());
