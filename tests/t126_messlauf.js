/* Messlauf Bzzoiro (28.12.2026): Genauigkeit echter Vorhersagen, Stichprobe, Abdeckung, nur Zaehlwerte, nur lesend. */
var u=require('./umgebung.js'), fs=require('fs'), B=require('../core/model/bsd_messung.js');
(async function(){
function e(n,ab){ var l=[]; for(var i=0;i<11;i++) l.push(i<n?ab+i:900+i); return l; }
var g=[{ hk:'a', gk:'b', anstoss:'2026-12-20T15:00:00Z', datum:'2026-12-20', bsd:1, aufst:{ status:'confirmed', elf_h:e(11,1), elf_a:e(11,101) } },
  { hk:'a', gk:'b', anstoss:'2026-12-27T15:00:00Z', datum:'2026-12-27', bsd:2, aufst:{ status:'confirmed', elf_h:e(8,1), elf_a:e(11,101) }, verlauf:[
    { status:'predicted', geholt:'2026-12-25T15:00:00Z', elf_h:e(7,1).slice(0,7).concat([700,701,702,703]), elf_a:e(11,101) },
    { status:'predicted', geholt:'2026-12-26T18:00:00Z', elf_h:e(8,1), elf_a:e(11,101).slice(0,10).concat([777]) },
    { status:'predicted', geholt:'2026-12-27T15:30:00Z', elf_h:e(8,1), elf_a:e(11,101) } ] }];
u.block('Genauigkeit echter Vorhersagen');
var r=B.genauigkeit(g), h48=r[3], h24=r[1];
u.pruef('48 Stunden vorher: (7+11)/2 = 9 richtig, voriges Spiel (8+11)/2 = 9,5', h48.mannschaftsspiele===2 && h48.richtigVonElfVorhersage===9 && h48.richtigVonElfVorigesSpiel===9.5);
u.pruef('21 Stunden vorher: (11+10)/2 = 10,5; einmal besser, einmal schlechter als das vorige Spiel', h24.mannschaftsspiele===2 && h24.richtigVonElfVorhersage===10.5 && h24.vorhersageBesser===1 && h24.vorhersageSchlechter===1);
u.pruef('Gegenprobe: ein Stand NACH dem Anstoss zaehlt in keiner Stufe', r[0].mannschaftsspiele===0 && r.reduce(function(s,x){ return s+x.mannschaftsspiele; },0)===4);
u.block('Abdeckung in der Vergangenheit');
var sp=[]; for(var i=0;i<100;i++) sp.push({ bsd:1000+i, datum:i<50?'2020-03-01':'2025-10-01' });
var st=B.stichprobe(sp,5); u.pruef('Stichprobe gleichmaessig je Halbjahr, wiederholbar', Object.keys(st).join()==='2020 erstes Halbjahr,2025 zweites Halbjahr' && st['2020 erstes Halbjahr'].length===5 && JSON.stringify(st)===JSON.stringify(B.stichprobe(sp.slice().reverse(),5)));
var pf=[], hol=async function(p){ pf.push(p); var neu=/10[5-9]\d/.test(p); if(/\/api\/v2\/odds\//.test(p)) return { status:200, json:{ results:neu?['HOME','DRAW','AWAY'].map(function(o){ return { outcome:o, closing_decimal_odds:2.123, closing_at:'2025-10-01T14:00:00Z' }; }):[{ outcome:'HOME', closing_decimal_odds:null }] } }; if(/odds\/$/.test(p)) return { status:200, json:{ odds:{ home_win:2.123, draw:3.1, away_win:neu?4:null } } }; return { status:200, json:{ xg_estimated:neu?false:true } }; };
var a=await B.abdeckung(hol,sp,5), alt=a.je[0], jung=a.je[1];
u.pruef('zaehlt Durchschnitts- und Schlussquote nur vollstaendig (Heim, Remis, Gast) und trennt gemessenes von geschaetztem xG', alt.durchschnittsquote===0 && alt.schlussquote===0 && alt.xg===5 && alt.xgGemessen===0 && jung.durchschnittsquote===5 && jung.schlussquote===5 && jung.xgGemessen===5);
u.pruef('Ausgabe enthaelt keine Quote und keine Spielnummer (Rohdaten bleiben privat)', JSON.stringify(a).indexOf('2.123')<0 && !/"?10[0-9]{2}"?/.test(JSON.stringify(a.je)));
u.pruef('Anfragegrenze 429 beendet sauber', /429/.test((await B.abdeckung(async function(){ return { status:429 }; },sp,5)).abbruch));
u.block('Marktwerte und Ablaufplan');
var teams=[]; for(i=0;i<10;i++){ var k={}; for(var j=0;j<14;j++) k[i*100+j]=j<12?(i+1)*1e6:null; teams.push({ key:'t'+i, kader:k }); } var elo={}; teams.forEach(function(t,n){ elo[t.key]=n; });
var m=B.marktwerte(teams,elo); u.pruef('Anteil mit Marktwert 12 von 14, Rangfolge passt genau', m.anteil===0.857 && m.rangkorrelationMitCoreStaerke===1 && m.mitElfWertenOderMehr===10);
var y=fs.readFileSync(__dirname+'/../.github/workflows/core-messung.yml','utf8');
u.pruef('Messlauf: nur von Hand, nur Leserecht, speichert keinen Zwischenspeicher und macht keinen Commit', /workflow_dispatch/.test(y) && /contents: read/.test(y) && !/cache\/save|git commit|git push|schedule|contents: write/.test(y));
process.exit(u.bilanz());
})().catch(function(e){ console.error(e); process.exit(1); });
