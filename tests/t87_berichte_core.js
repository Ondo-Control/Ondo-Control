/* Berichtsdateien (berichte_core.js): Unsicherheit per Handrechnung, Warnlampe, zu wenige Daten, Quellen/Pruefungen ohne Dateien. */
var u=require('./umgebung.js'), B=require('../core/model/berichte_core.js');
function eintrag(i,p,aus){ return { datum:'2026-01-'+('0'+(1+i%28)).slice(-2)+'-'+i, p:p, ergebnis:{ ausgang:aus } }; }
function archiv(n, treffer){ var e={}; for(var i=0;i<n;i++){ var p=[0.6,0.25,0.15]; e['k'+i]={ datum:'2026-'+('0'+(1+Math.floor(i/28))).slice(-2)+'-'+('0'+(1+i%28)).slice(-2), p:p, ergebnis:{ ausgang:treffer(i) } }; } return { eintraege:e }; }
u.block('Unsicherheit');
var gut=B.unsicherheit(archiv(100,function(i){ return i%10===0?'Auswaertssieg':'Heimsieg'; }));
u.pruef('100 Tipps, 10 % Ausreisser: kalibriert 50, getestet 50, Abdeckung berechnet, Status ok', gut.kalibriert===50 && gut.getestet===50 && gut.status!=='zu wenige' && gut.abdeckung>=0.8);
var schlecht=B.unsicherheit(archiv(100,function(i){ return i<50?'Heimsieg':'Auswaertssieg'; }));
u.pruef('Gegenprobe Weltwechsel: frueh nur Heimsiege, spaet nur Auswaertssiege -> Abdeckung faellt, Warnlampe an, Text sagt "NICHT verlaesslich"', schlecht.warnung===true && /NICHT verlaesslich/.test(schlecht.text));
var wenig=B.unsicherheit(archiv(20,function(){ return 'Heimsieg'; }));
u.pruef('Gegenprobe: 20 Tipps -> "zu wenige", keine Zahl erfunden', wenig.status==='zu wenige' && wenig.abdeckung===undefined);
u.pruef('Gegenprobe: kein Archiv -> zu wenige, kein Absturz; offene Tipps zaehlen nicht', B.unsicherheit(null).status==='zu wenige' && B.unsicherheit({ eintraege:{ a:{ datum:'2026-01-01', p:[0.5,0.3,0.2] } } }).bewertet===0);
u.block('Pruefungen und Quellen');
var p=B.pruefungen({ ideen:182, huerde:3.46, kriterien:{ anzahl:{ aktiv:1, geprueft:19 } }, aufgenommen:{ versucheGesamt:4, merkmale:[{}] } });
u.pruef('Pruefungen nennt Ideen, Huerde, Versuche der Aufnahme und fehlendes Gewicht ehrlich', p.ideenGesamt===182 && p.aufnahmeVersuche===4 && p.aufgenommen===1 && /3,46/.test(p.text) && /erst mit der ersten TipsAudit-Messung/.test(p.text));
var q=B.quellen({ kriterien:{ kriterien:[{ name:'a', quelle:'X', status:'aktiv' },{ name:'b', quelle:'Y', status:'ohne_quelle' },{ name:'c', quelle:'Y', status:'offen' }] } });
u.pruef('Quellen zaehlt Quellenangaben, ohne_quelle, offen; ohne suche.json steht "noch nicht gelaufen"', /3 Kriterien/.test(q.text) && /1 haben keine freie/.test(q.text) && /noch nicht gelaufen/.test(q.text));
u.pruef('Erlaubte Lizenzen kommen aus der Positivliste (nicht NC)', q.erlaubteLizenzen.indexOf('cc0')>=0 && q.erlaubteLizenzen.every(function(l){ return !/nc/.test(l.split(' ').pop()) ; }));
u.block('e-Werte');
var ew=B.eWerte({ mengen:[{ menge:'a', versuche:[{gruppe:'x',schritt:1,z:6},{gruppe:'y',schritt:1,z:1},{gruppe:'z',schritt:1,z:0.5}] }] }, 10, 3.2);
u.pruef('Starker Effekt (z 6) wird von e-BH angenommen, schwache nicht; Bonferroni zaehlt 1', ew.ebhAnnahmen===1 && ew.bonferroniAnnahmen===1 && ew.versuche===3);
var ew0=B.eWerte({ mengen:[{ menge:'a', versuche:[{gruppe:'x',schritt:1,z:0},{gruppe:'y',schritt:1,z:-1}] }] }, 190, 3.47);
u.pruef('Gegenprobe: nur Rauschen -> nichts angenommen', ew0.ebhAnnahmen===0 && ew0.bonferroniAnnahmen===0);
u.pruef('Gegenprobe: keine Versuche -> zu wenige, kein Absturz', B.eWerte(null,10,3).status==='zu wenige');
process.exit(u.bilanz()?1:0);
