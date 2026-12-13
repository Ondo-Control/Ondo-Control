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
var b1=FL.bewerten(ehrlich), b2=FL.bewerten(scharf), FV=require('../core/model/fremdvorhersage.js');
u.pruef('Ehrlicher Vorhersager: "zu sicher" nicht bestaetigt', b1.arten['spiel-sicher-falsch'].bestaetigt===0);
u.pruef('Zu scharfer Vorhersager: "zu sicher" bestaetigt (Logik wird erkannt)', b2.arten['spiel-sicher-falsch'].bestaetigt===1 && b2.arten['kalibrierung-band-abweicht'].bestaetigt>=1);
var k2=FL.korrektur(scharf, 3.47), k1=FL.korrektur(ehrlich, 3.47);
u.pruef('Korrektur fuer den zu scharfen: gilt (an der zweiten Haelfte besser), Schaerfe a < 1', k2.gilt===true && k2.kAlle.a<1);
u.pruef('Gegenprobe: ehrlicher Vorhersager -> keine Korrektur', k1.gilt===false);
var pk=FL.anwenden(k2.kAlle, [0.8,0.15,0.05]);
u.pruef('Korrektur macht 80 % vorsichtiger, Summe bleibt 1', pk[0]<0.8 && Math.abs(pk[0]+pk[1]+pk[2]-1)<1e-9);
u.pruef('Text nennt Pruefung und Korrektur', /bestaetigt/.test(FL.text(b2,k2)) && /Korrektur gilt/.test(FL.text(b2,k2)));

u.block('Pruefung je Spiel: keine vorgegebene Liste');
var ql=SP.quellenFuer('2026-12-20','a','b',[{ quelle:'Quelle X', merkmale:['m1'], teamStand:{ m1:{ a:1, b:2 } } },{ quelle:'Quelle Y', spielWerte:{} }],[{ name:'Sammlung Z', teams:{ a:1 } }]);
u.pruef('Quellen kommen aus dem, was der Core selbst angenommen/gesammelt hat (Namen aus den Quellen)', ql.length===3 && ql[0].name==='Quelle X' && ql[0].hat===true && ql[1].hat===false && ql[2].hat===false);
var ok=SP.pruefen({ datum:'2026-12-20', hk:'a', gk:'b', p:[0.5,0.3,0.2], belastbar:true }, { quellen:[{ name:'Quelle X', hat:true }] });
u.pruef('Alles da, keine Schwaeche -> Vertrauen hoch', ok.vertrauen==='hoch' && !ok.fehlt.length);
var gruppe={ nr:7, n:180, z:3.6, auffaellig:true, hauptligen:['fr.2'], ligenNamen:['Ligue 2'], suchwoerter:['football','Ligue 2','match','data'] };
var schlecht=SP.pruefen({ datum:'2026-12-20', hk:'a', gk:'c', p:[0.65,0.2,0.15], belastbar:false, schwaechen:['Heimfavorit nach Europapokal'] }, { quellen:ql, gruppe:gruppe, baender:[{ i:0, von:0.6, bis:0.7, text:'Heimsieg 60-69 %' }] });
u.pruef('Unbekannte Luecke aus der Fehlerkarte + fehlende eigene Quellen + Schwaeche -> niedrig mit Gruenden', schlecht.vertrauen==='niedrig' && schlecht.fehlt.some(function(f){ return f.art==='unbekannt' && f.suchwoerter.indexOf('Ligue 2')>=0; }) && schlecht.gruende.some(function(g){ return /noch nicht kenne/.test(g); }));
var lu=SP.luecken([ok, schlecht, SP.pruefen({ datum:'d', hk:'x', gk:'y', p:[0.4,0.3,0.3] }, { gruppe:gruppe })]);
u.pruef('Luecken -> Suchauftraege, unbekannte zuerst, mit Suchwoertern aus der Lage', lu.auftraege[0].art==='unbekannt' && lu.auftraege[0].spiele===2 && lu.auftraege[0].suchwoerter.indexOf('Ligue 2')>=0);
u.pruef('Suche benutzt die Suchwoerter des Auftrags (nicht immer dieselben)', W.suchwort(lu.auftraege[0], { suchwoerter:['football','soccer','match'] })==='football Ligue 2 match data' && W.suchwort({ schnitt:'x' }, { suchwoerter:['football'] })==='football');
var auf=SL.auftraege(null, null, [], lu);
u.pruef('Suchlauf stellt Spiel-Luecken an den Anfang', auf[0].spur==='spiel-luecke');

u.block('Fehlerkarte: der Core findet selbst, wo ihm etwas fehlt');
function kartenspiele(seed, versteckt){ var r=rnd(seed), out=[]; for(var i=0;i<4000;i++){ var a=r()*2-1, b=r()*2-1, w=[0.45,0.27,0.28];
  if(versteckt && a>0.6 && b>0.6){ w=[0.15,0.27,0.58]; }   /* versteckte Information: in dieser Lage gewinnt meist der Gast - der Vorhersager weiss es nicht */
  var u1=r(), y=u1<w[0]?0:(u1<w[0]+w[1]?1:2); out.push({ x:{ a:a, b:b }, p:[0.45,0.27,0.28], i:y, r:{ datum:'2020-01-01', liga:(a>0.6&&b>0.6)?'fr.2':'de.1' } }); } return out; }
var ka=FL.fehlerkarte(kartenspiele(11,true), 16, function(l){ return l==='fr.2'?'Ligue 2':l; });
var auffG=ka.gruppen.filter(function(g){ return g.auffaellig; });
u.pruef('Versteckte Information in einer Lage: Gruppe wird auffaellig, Suchwort aus der Lage (Ligue 2)', auffG.length>=1 && auffG.some(function(g){ return g.suchwoerter.indexOf('Ligue 2')>=0; }));
var gf=FL.gruppeFuer(ka, { a:0.9, b:0.9 });
u.pruef('Kommendes Spiel in dieser Lage landet in der auffaelligen Gruppe', gf && gf.auffaellig);
var k0=FL.fehlerkarte(kartenspiele(11,false), 16);
u.pruef('Gegenprobe: ohne versteckte Information keine auffaellige Gruppe', k0.gruppen.every(function(g){ return !g.auffaellig; }));

u.block('Trainingsraum fuer die Korrektur (Runden ueber alte Spiele)');
function monatsspiele(schaerfe, seed){ var r=rnd(seed), out=[]; for(var m=0;m<40;m++) for(var j=0;j<150;j++){ var w=[0.2+0.6*r(),0.27,0.2+0.4*r()], s=w[0]+w[1]+w[2], wahr=w.map(function(x){ return x/s; }), u1=r(), y=u1<wahr[0]?0:(u1<wahr[0]+wahr[1]?1:2);
  var g=wahr.map(function(x){ return Math.pow(x,schaerfe); }), gs=g[0]+g[1]+g[2]; out.push({ p:g.map(function(x){ return x/gs; }), i:y, r:{ datum:new Date(Date.UTC(2018,m,10)).toISOString().slice(0,10) } }); } return out; }
var kr=FL.korrekturRunden(monatsspiele(2.2,5), 3.47), kr0=FL.korrekturRunden(monatsspiele(1,5), 3.47);
u.pruef('Zu scharfer Vorhersager: Training in Runden findet die Korrektur, gilt, mit Lernkurve', kr.gilt===true && kr.gemesseneRunden===28 && kr.lernkurve.length>=2 && kr.kAlle.a<1);
u.pruef('Gegenprobe: ehrlicher Vorhersager -> Training findet nichts, keine Korrektur', kr0.gilt===false);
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
u.block('Fremde Vorhersager vorwaerts messen');
var arch2={}, csv='kickoff_utc,home_team,away_team,p_home,p_draw,p_away', rr=rnd(21);
for(var q=0;q<80;q++){ var d=new Date(Date.UTC(2026,10,1)+q*86400000).toISOString().slice(0,10), y=rr()<0.5?0:2; arch2['x.1|'+d+'|h'+q+'|g'+q]={ liga:'x.1', datum:d, heim:'Heim'+q+' FC', gast:'Gast'+q+' FC', p:[0.4,0.3,0.3], ergebnis:{ ausgang:y===0?'Heimsieg':'Auswaertssieg' } };
  csv+='\n'+d+'T15:00:00Z,Heim'+q+',Gast'+q+','+(y===0?'0.7,0.2,0.1':'0.1,0.2,0.7'); }
var pr=FV.paaren(arch2, FV.csvLesen(csv)), mb=FV.messen(pr.paare, 3.47);
u.pruef('Paare nach Datum und Namen; besserer Fremder erkannt, vorwaerts gelernte Mischung hilft', pr.paare.length===80 && mb.zCoreBesser<0 && mb.mischungHilft===true && mb.mischGewichtZuletzt>0.5);
u.pruef('Gegenprobe: zu wenige gemeinsame Spiele -> ehrlicher Grund', /erst 5/.test(FV.messen(pr.paare.slice(0,5),3.47).grund));
process.exit(u.bilanz());
