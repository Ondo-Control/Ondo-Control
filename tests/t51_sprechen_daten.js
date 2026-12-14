/* Echte erzeugte Dateien -> daten -> Antworten. Prueft, dass nur Gemessenes gesagt wird. */
var fs=require('fs'),path=require('path'),S=require('../core/model/sprache.js'),D=require('../core/model/sprechen_daten.js');
var g=path.join(__dirname,'..','core','model','generated'), L=function(n){ return JSON.parse(fs.readFileSync(path.join(g,n+'.json'),'utf8')); };
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var q={ prognose:L('prognose'), luecken:L('luecken'), markt:L('markt_bericht'), lagen:L('lagen_bericht') };
var d=D.bauen(q), z=null;
function frag(x){ var r=S.frageStellen(x,d,z); z=r.zustand; return r.text; }
t('Spiele uebernommen', Object.keys(d.tipps).length===q.prognose.spiele.length);
var s1=q.prognose.spiele[0], a=frag('tipp fuer spiel 1');
t('Tipp nennt Teams und Prozente des 1. Spiels', a.indexOf(s1.heim)>=0 && a.indexOf(Math.round(s1.prognose.heimsieg*100)+' %')>=0);
t('Teamname findet Spiel', frag('tipp '+s1.heim.split(' ').pop().toLowerCase()).indexOf('Spiel')>=0);
a=frag('wie stehst du gegen den markt');
var mv=q.markt.versiegelt||{}, ll=mv.logLoss||{}, k=function(v){ return String(v).replace('.',','); };
t('Markt: echte Zahlen aus markt_bericht.json', ll.coreAllein && a.indexOf(k(ll.coreAllein))>=0 && a.indexOf(k(ll.pinnacleEroeffnung))>=0 && a.indexOf(k(ll.kombiMitEroeffnung))>=0 && a.indexOf(String(mv.spiele))>=0);
a=frag('wo liegst du daneben');
t('Luecken: keine Funde, aber ehrlich "nicht bestaetigt"', a.indexOf('NICHT bestaetigt')>=0 && a.indexOf('keine Stelle')>=0);
a=frag('bist du besser geworden');
var lb=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','core','model','generated','lagen_bericht.json'),'utf8')).A_entwicklung, vz=String(Math.round(lb.vorsprung*1e4)/1e4).replace('.',',');
t('Besser: Vorsprung aus Bericht, Ja/Nein passend zum Vorzeichen', a.indexOf(vz)>=0 && (lb.vorsprung>0 ? /^.*Ja,/.test(a) : /Nein\./.test(a)));
t('Pruefungen/Unsicherheit ohne Daten: keine Zahlen', /keine Zahlen/.test(frag('sind alle pruefungen bestanden')) && /keine Zahlen/.test(frag('ist die warnlampe an')));
t('Ohne Dateien: nirgends erfundene Zahl', /keine Zahlen/.test(S.frageStellen('wie stehst du gegen den markt',D.bauen({}),null).text));
z=null; frag('tipp fuer ein spiel'); a=frag('1');
t('Nachfrage "Fuer welches Spiel?" -> "1" wird verstanden', a.indexOf('Spiel 1 (')>=0);
z=null; frag('tipp fuer ein spiel'); a=frag(s1.heim.split(' ').pop().toLowerCase());
t('Nachfrage -> Teamname wird verstanden', a.indexOf('Spiel ')>=0 && a.indexOf('nicht verstanden')<0);
console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
