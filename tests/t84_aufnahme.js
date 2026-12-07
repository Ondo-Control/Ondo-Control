/* Aufnahme gefundener Daten (aufnahme.js): Spaltenerkennung, nur Spiele VOR dem Spieltag, Zuordnung, Pruefung mit Hürde, Gegenproben (Rauschen, falsche Namen, Zukunft). */
var u=require('./umgebung.js'), A=require('../core/model/aufnahme.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function liga(seed, info){
  var r=rnd(seed), T=[], i, st=[]; for(i=0;i<20;i++){ T.push('Team'+String.fromCharCode(65+i)+'x'); st.push(r()*2-1); }
  var kopf='Date,HomeTeam,AwayTeam,FTHG,FTAG,HS,AS', zeilen=[], core=[], id=0, tag=Date.UTC(2018,7,1);
  for(var saison=0;saison<6;saison++) for(var spt=0;spt<38;spt++){ for(var k=0;k<10;k++){
    var h=(k*2+spt)%20, g=(k*2+1+spt*3)%20; if(h===g) g=(g+1)%20;
    var d=new Date(tag+ (saison*300+spt*7)*86400000).toISOString().slice(0,10), diff=st[h]-st[g]+0.3, u1=r(), pH=1/(1+Math.exp(-(diff*1.6))), y=u1<pH*0.75?0:(u1<pH*0.75+0.25?1:2);
    var schuss1=info?Math.round(11+1.2*st[h]+6*r()):Math.round(11+6*r()), schuss2=info?Math.round(11+1.2*st[g]+6*r()):Math.round(11+6*r());
    var ds=d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
    zeilen.push([ds,T[h],T[g],y===0?1:0,y===2?1:0,schuss1,schuss2].join(','));
    core.push({ r:{ datum:d, heimKey:T[h].toLowerCase(), gastKey:T[g].toLowerCase(), id:'s'+(id++), rolle:(saison<4?'lernen':'pruefen') }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, y:y });
  } }
  return { csv:kopf+'\n'+zeilen.join('\n'), core:core };
}
var sk=function(n){ return [String(n||'').toLowerCase()]; };
u.block('Lesen');
var t=A.csvLesen('Date;Home;Away\n"01.08.2020";"A, B";C\n');
u.pruef('CSV: Semikolon, Anfuehrungszeichen mit Komma', t.kopf.length===3 && t.zeilen[0][1]==='A, B');
u.pruef('Datum dd/mm/yyyy und dd.mm.yyyy werden ISO, Unsinn wird null', A.datumLesen('03/08/2020')==='2020-08-03' && A.datumLesen('3.8.2020')==='2020-08-03' && A.datumLesen('morgen')===null);
var sp=A.spalten(['Date','HomeTeam','AwayTeam','FTHG','FTAG','HS','AS','HST','AST','Referee']);
u.pruef('Spalten: Datum/Heim/Gast erkannt, Paare HS/AS und HST/AST', sp.ok && sp.paare.length===2 && sp.th===3);
u.pruef('Gegenprobe: ohne Mannschaftsspalten nicht ok', A.spalten(['x','y','z']).ok===false);
u.block('Nur Vergangenheit');
var L=liga(5,true), tab=A.csvLesen(L.csv), s2=A.spalten(tab.kopf), bau=A.merkmaleBauen(tab,s2,sk);
u.pruef('Zeitkontrolle zaehlt 0 Verstoesse', bau.zeitFehler===0 && bau.spiele===2280);
var k0=Object.keys(bau.jeSpiel)[0]; u.pruef('Erstes Spiel einer Mannschaft: keine Vorspiele -> neutral 0', bau.jeSpiel[k0].dq_s_eigen===0);
/* Zukunft aendern: Werte des LETZTEN Spieltags veraendern darf keinen frueheren Wert aendern */
var z2=tab.zeilen.map(function(z,i){ return i>=tab.zeilen.length-10?z.slice(0,5).concat(['99','99']):z; }), bau2=A.merkmaleBauen({kopf:tab.kopf,zeilen:z2},s2,sk), gleich=Object.keys(bau.jeSpiel).slice(0,-10).every(function(k){ return JSON.stringify(bau.jeSpiel[k])===JSON.stringify(bau2.jeSpiel[k]); });
u.pruef('Gegenprobe Zukunft: Aenderung der letzten 10 Spiele aendert kein frueheres Merkmal', gleich);
/* Gleicher Tag zaehlt nicht: zwei Spiele derselben Mannschaft am selben Tag */
var tg=A.merkmaleBauen({ kopf:['Date','HomeTeam','AwayTeam','HS','AS'], zeilen:[['01/01/2020','a','b',5,1],['02/01/2020','a','c',6,1],['03/01/2020','a','d',7,1],['04/01/2020','a','e',8,1],['05/01/2020','a','f',100,1],['05/01/2020','a','g',100,1]] }, A.spalten(['Date','HomeTeam','AwayTeam','HS','AS']), sk);
var w5=tg.jeSpiel['2020-01-05|a|f'], w5b=tg.jeSpiel['2020-01-05|a|g'];
u.pruef('Zwei Spiele am selben Tag sehen dieselben Vorspiele (keines das andere)', w5 && w5b && w5.dq_s_eigen===w5b.dq_s_eigen);
u.block('Pruefung');
var opt={ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 };
var gut=A.datei(L.csv, L.core, sk, [], function(){ return 2.5; }, '2100-01-01', opt);
u.pruef('Datei mit echter Information: zugeordnet, mindestens ein Merkmal angenommen', gut.ok && gut.zugeordnet>=1500 && gut.gewaehlt.length>=1);
var R=liga(9,false), rausch=A.datei(R.csv, R.core, sk, [], function(){ return 2.5; }, '2100-01-01', opt);
u.pruef('Gegenprobe Rauschen: nichts angenommen', rausch.ok && rausch.gewaehlt.length===0);
var fremd=A.datei(L.csv, liga(5,true).core.map(function(z){ return Object.assign({}, z, { r:Object.assign({}, z.r, { heimKey:'xx'+z.r.heimKey }) }); }), sk, [], function(){ return 2.5; }, '2100-01-01', opt);
u.pruef('Gegenprobe: Mannschaften passen nicht zum Core -> Quelle verworfen mit Grund', fremd.ok===false && /zugeordnet/.test(fremd.grund));
u.pruef('Gegenprobe: Datei ohne Spalten je Seite -> verworfen', A.datei('Date,HomeTeam,AwayTeam\n01/01/2020,a,b\n', L.core, sk, [], function(){ return 2.5; }, '2100-01-01', opt).ok===false);
process.exit(u.bilanz()?1:0);
