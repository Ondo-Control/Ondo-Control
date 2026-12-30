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
var pf=[], hol=async function(p){ pf.push(p); var neu=/10[5-9]\d/.test(p); if(/\/api\/v2\/odds\//.test(p)) return { status:200, json:{ results:neu?['HOME','DRAW','AWAY'].map(function(o){ return { outcome:o, closing_decimal_odds:2.123, closing_at:'2025-10-01T14:00:00Z' }; }):[{ outcome:'HOME', closing_decimal_odds:null }] } }; if(/odds\/$/.test(p)) return { status:200, json:{ odds:{ home_win:2.123, draw:3.1, away_win:neu?4:null } } }; return { status:200, json:{ xg_estimated:neu?false:true, stats:{ home:{ total_shots:9, xg:{ actual:1.2, estimated:!neu } }, away:{ total_shots:7, xg:{ actual:0.8, estimated:!neu } } } } }; };
var a=await B.abdeckung(hol,sp,5), alt=a.je[0], jung=a.je[1];
u.pruef('zaehlt Durchschnitts- und Schlussquote nur vollstaendig (Heim, Remis, Gast) und trennt gemessenes von geschaetztem xG', alt.durchschnittsquote===0 && alt.schlussquote===0 && alt.xg===5 && alt.xgGemessen===0 && jung.durchschnittsquote===5 && jung.schlussquote===5 && jung.xgGemessen===5);
u.pruef('Ausgabe enthaelt keine Quote und keine Spielnummer (Rohdaten bleiben privat)', JSON.stringify(a).indexOf('2.123')<0 && !/"?10[0-9]{2}"?/.test(JSON.stringify(a.je)));
u.pruef('Anfragegrenze 429 beendet sauber', /429/.test((await B.abdeckung(async function(){ return { status:429 }; },sp,5)).abbruch));
var X=B.xgVon, se=function(a,e,s){ return { total_shots:s===undefined?8:s, xg:{ actual:a, estimated:e } }; };
u.pruef('ungespieltes Spiel (Kennzeichnung false, aber kein Wert oder keine Schuesse) zaehlt NICHT als gemessen - der Fehler vom 29.12.', X({ xg_estimated:false })===null && X({ xg_estimated:false, stats:{} })===null && X({ xg_estimated:false, stats:{ home:se(null,false,0), away:se(null,false,0) } })===null && X({ xg_estimated:false, stats:{ home:se(0,false,0), away:se(0,false,0) } })===null && X({ xg_estimated:false, stats:{ home:se(null,false), away:se(0.4,false) } })===null && X({ xg_estimated:false, stats:{ home:se(0.4,false), away:se(null,false) } })===null);
u.pruef('gemessen nur, wenn beide Seiten und die ganze Antwort nicht geschaetzt sind', X({ xg_estimated:false, stats:{ home:se(1.1,false), away:se(0.4,false) } }).gemessen===true && X({ xg_estimated:true, stats:{ home:se(1.1,false), away:se(0.4,false) } }).gemessen===false && X({ xg_estimated:null, stats:{ home:se(1.1,false), away:se(0.4,false) } }).gemessen===false && X({ xg_estimated:false, stats:{ home:se(1.1,true), away:se(0.4,false) } }).gemessen===false);
u.block('Marktwerte und Ablaufplan');
var KU=require('../core/data/tm_vergleich_bauen.js'), tm={ stand:'2026-06-08', mannschaften:{} }, teams=[];
for(i=0;i<10;i++){ var sl=[], T={}; for(var j=0;j<14;j++){ var na='Spieler'+i+' Näme'+j, w=(i+1)*1e6*(1+j/10); sl.push({ id:i*100+j, name:na, wert:j<12?w*2:null }); if(j<13) T[KU.kurz('Name'+j+' Spieler'+i)]=w; } teams.push({ key:'t'+i, spieler:sl }); tm.mannschaften['de|t'+i]=T; }
teams.push({ key:'unbekannt', spieler:[{ id:9999, name:'Xaver', wert:7 }] });
var gef=[], gesch=async function(id){ gef.push(id); var T=(Math.floor(id/100)+1)*1e6*(1+(id%100)/10); return id%100===0?[{ date:'2026-07-01', value_eur:5 }]:[{ date:'2026-01-01', value_eur:1 },{ date:'2026-06-01', value_eur:T },{ date:'2026-09-01', value_eur:T*2 }]; };
var m=await B.marktwerte(teams,tm,gesch,500), ga=m.spielerAmGleichenTag;
u.pruef('derselbe Spieler am selben Tag: Wert vom 1.6. zaehlt, spaetere und fruehere nicht; Verhaeltnis 1, Korrelation 1', ga.verglichen===120 && ga.ohneWertZumStand===10 && ga.verhaeltnisMedian===1 && ga.korrelationLog===1 && ga.hoechstens25ProzentAuseinander===1);
u.pruef('je Mannschaft elf teuerste, heute doppelt so hoch: Verhaeltnis 2, Rangfolge gleich; unbekannte Mannschaft nur gezaehlt', m.mannschaftElfTeuerste.verglichen===10 && m.mannschaftElfTeuerste.verhaeltnisMedian>1.8 && m.mannschaftElfTeuerste.rangkorrelation===1 && m.ohneEindeutigeVergleichsmannschaft===1);
var misch=teams.map(function(t,n){ return { key:teams[(n*3)%10].key, spieler:t.spieler }; }).slice(0,10), mm=await B.marktwerte(misch,tm,gesch,500); u.pruef('Gegenprobe: vertauschte Mannschaften -> Rangfolge stimmt nicht mehr, Spieler werden nicht verwechselt', mm.mannschaftElfTeuerste.rangkorrelation<0.9 && mm.gleicherSpielerGefunden<m.gleicherSpielerGefunden);
u.pruef('Namen: Akzente und Reihenfolge egal, anderer Name nicht', KU.kurz('Milan Škriniar')===KU.kurz('Skriniar, Milan') && KU.kurz('Milan Skriniar')!==KU.kurz('Milan Skrinjar'));
gef=[]; await B.marktwerte(teams,tm,gesch,20); u.pruef('Obergrenze der Anfragen wird eingehalten; Ausgabe ohne Namen und einzelne Werte', gef.length===20 && !/Spieler\d|Name\d|1000000/.test(JSON.stringify(m)));
u.pruef('Tipp-Wahrscheinlichkeiten kommen im Marktwertvergleich nicht mehr vor', !/lnH/.test(fs.readFileSync(__dirname+'/../core/model/bsd_messung.js','utf8')));
var y=fs.readFileSync(__dirname+'/../.github/workflows/core-messung.yml','utf8');
u.pruef('Messlauf: nur von Hand, nur Leserecht, speichert keinen Zwischenspeicher und macht keinen Commit', /workflow_dispatch/.test(y) && /contents: read/.test(y) && !/cache\/save|git commit|git push|schedule|contents: write/.test(y));
process.exit(u.bilanz());
})().catch(function(e){ console.error(e); process.exit(1); });
