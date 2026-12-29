/* Wirtschaftlichkeit, nur simuliert (28.12.2026): Zeitpunkt-Treue der Quoten, Handrechnung mit Steuer, Schlussquoten-Vergleich, ein kuenstlicher Vorteil wird erkannt, keiner wird erfunden, Abnahme bleibt zu. */
var u=require('./umgebung.js'), W=require('../core/model/wirtschaft.js'), REG=require('../core/model/markt_regel.json');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function nah(a,b,t){ return Math.abs(a-b)<(t||1e-4); }
u.block('Zeitpunkt-Treue');
function ab(t,q,de){ return { abgerufenUtc:t, pinnacle:q, tipico:q, besteDe:de||q, beste:q }; }
var A0=[2.0,3.5,4.0], quoten={ ereignisse:{ e1:{ liga:'de.1', heimKey:'a', gastKey:'b', anstossUtc:'2026-12-27T14:30:00Z', abrufe:[ab('2026-12-20T18:00:00Z',[9,9,1.2]), ab('2026-12-23T18:00:00Z',A0), ab('2026-12-26T18:00:00Z',[1.8,3.6,4.8]), ab('2026-12-27T15:00:00Z',[1.01,20,90])] } } };
var tipps={ eintraege:{ 'de.1|2026-12-27|a|b':{ liga:'de.1', datum:'2026-12-27', erstelltAm:'2026-12-22', p:[0.6,0.2,0.2], ergebnis:{ ausgang:'Heimsieg' } } } };
var q=W.paaren(quoten,tipps,REG), x=q.paare[0];
u.pruef('Tipp vom 22.12.: entschieden wird mit der Quote vom 23.12., nicht mit der aelteren vom 20.12.', x.quote.deutschland===quoten.ereignisse.e1.abrufe[1].besteDe && nah(x.stunden,92.5));
u.pruef('Schlussquote ist der letzte Abruf VOR dem Anstoss, ein Abruf danach zaehlt nie', x.schluss[0]>0.5 && x.schluss[0]<0.6);
var nurAlt=JSON.parse(JSON.stringify(quoten)); nurAlt.ereignisse.e1.abrufe=[nurAlt.ereignisse.e1.abrufe[0]];
u.pruef('Gegenprobe: nur Quoten von vor dem Tipp oder kein Ergebnis -> kein Paar, aber gezaehlt', W.paaren(nurAlt,tipps,REG).zaehlung.ohneQuoteNachTipp===1 && W.paaren(quoten,{ eintraege:{ 'de.1|2026-12-27|a|b':Object.assign({},tipps.eintraege['de.1|2026-12-27|a|b'],{ ergebnis:null }) } },REG).zaehlung.offen===1);
u.block('Handrechnung');
function P(y,p,qu,sch,d,l){ return { r:{ liga:l||'de.1', datum:d||'2027-01-01' }, y:y, core:p, markt:p, kombi:p, schluss:sch||p, spaeter:true, stunden:30, quote:{ deutschland:qu, alle:qu } }; }
var o={ tipp:'core', quote:'deutschland', steuer:0.053, schwelle:1.05 }, s1=W.spielen([P(0,[0.6,0.2,0.2],[2,3,4],[0.55,0.25,0.2])],o);
u.pruef('0,6 x 2,00 x 0,947 = 1,1364: gesetzt; Gewinn 0,894; Schlusswert 0,55 x 1,894 - 1', s1.wetten===1 && nah(s1.gewinnJeEinsatz,0.894) && nah(s1.schlussquote.mittel,0.0417));
u.pruef('verloren: genau -1; Wert unter 1,05: nicht gesetzt', W.spielen([P(1,[0.6,0.2,0.2],[2,3,4])],o).gewinnJeEinsatz===-1 && W.spielen([P(0,[0.55,0.25,0.2],[2,3,4])],o).wetten===0);
var folge=[1,1,0,1,1,1].map(function(y,i){ return P(y,[0.6,0.2,0.2],[2,3,4],null,'2027-01-0'+(i+1)); }), sf=W.spielen(folge,o);
u.pruef('Verlustreihe 3, groesster Rueckgang 5 - 0,894 = 4,1 Einheiten, Kapital faellt hoechstens 2 % je Wette', sf.laengsteVerlustreihe===3 && sf.groessterRueckgangEinheiten===4.1 && sf.kapitalViertelKelly>Math.pow(0.98,6)-1e-9 && sf.kapitalViertelKelly<1);
var tagV=W.spielen(Array.from({ length:20 },function(){ return P(1,[0.6,0.2,0.2],[2,3,4]); }),o);
u.pruef('20 verlorene Wetten an einem Tag kosten hoechstens 10 % des Kapitals', Math.abs(tagV.kapitalViertelKelly-0.9)<1e-9 && tagV.wetten===20);
u.block('Findet einen Vorteil, erfindet keinen');
function welt(seed,n,vorteil,irrtum,spanne){ var R=rnd(seed), l=[]; for(var i=0;i<n;i++){ var h=0.3+(spanne||0.15)*R(), w=[h,0.27,0.73-h], f=(R()-0.5)*(irrtum||0.12), m=vorteil?[w[0]+f,w[1],w[2]-f]:w, c=vorteil?w:[w[0]+f,w[1],w[2]-f], z=R(), y=z<w[0]?0:(z<w[0]+w[1]?1:2), qu=m.map(function(p){ return 1/(p*1.03); }); l.push({ r:{ liga:'l.'+(i%8), datum:new Date(Date.UTC(2027,0,1+Math.floor(i/20))).toISOString().slice(0,10) }, y:y, core:c, markt:m, kombi:c, schluss:w, spaeter:true, stunden:40, quote:{ deutschland:qu, alle:qu } }); } return l; }
var g=W.spielen(welt(1,12000,true),o), k=W.spielen(welt(2,12000,false),o);
u.pruef('Core kennt die Wahrheit, der Markt irrt: Gewinn und Schlussquoten-Vergleich deutlich positiv (z '+g.z+' / '+g.schlussquote.z+')', g.z>3 && g.schlussquote.z>5);
var ap=W.abnahme(g).punkte; u.pruef('auch mit echtem Vorteil von 8 % faellt das Kapital zeitweise um '+Math.round(g.rueckgangViertelKelly*100)+' %: genau dieser Punkt haelt die Abnahme auf', ap[0].ok && ap[1].ok && ap[2].ok && !ap[3].ok && W.abnahme(g).erfuellt===false);
var gut={ schlussquote:{ n:300, mittel:0.02, z:2.33 }, wetten:1000, gewinnJeEinsatz:0.03, z:1.645, ligen:5, rueckgangViertelKelly:0.25 };
u.pruef('Abnahme: alle vier Punkte genau erfuellt -> ja; jeder einzelne knapp verfehlt -> nein', W.abnahme(gut).erfuellt===true && [{ schlussquote:{ n:299, mittel:0.02, z:3 } },{ schlussquote:{ n:300, mittel:0.02, z:2.32 } },{ schlussquote:{ n:300, mittel:-0.02, z:2.4 } },{ wetten:999 },{ z:1.64 },{ gewinnJeEinsatz:-0.01 },{ ligen:4 },{ rueckgangViertelKelly:0.26 }].every(function(q){ return W.abnahme(Object.assign({},gut,q)).erfuellt===false; }));
u.pruef('Core irrt, der Markt stimmt: Verlust wird ausgewiesen ('+k.gewinnJeEinsatz+'), Abnahme nicht erfuellt', k.gewinnJeEinsatz<0 && k.schlussquote.mittel<0 && W.abnahme(k).erfuellt===false);
u.pruef('Schlussquoten-Vergleich braucht weniger Spiele als der Gewinn (kleinerer relativer Standardfehler)', g.schlussquote.standardfehler<g.standardfehler/3);
var a=W.abstand(welt(2,12000,false,0.3,0.35)); u.pruef('Abstand: Markt genauer -> positiv, Teile nach Liga, Vorlauf und Klarheit', a.coreGegenMarkt.abstand>0 && a.coreGegenMarkt.z>2.33 && a.jeLiga.length===8 && a.jeVorlauf.length===1 && a.jeKlarheit.length>=2);
u.block('Bericht');
var b=W.bericht(quoten,tipps,REG), leer=W.bericht({ ereignisse:{} },{ eintraege:{} },REG);
u.pruef('Bericht: simuliert, Hauptregel mit Steuer und Schwelle 1,05 aus quoten.js, Abnahme zu; ohne Daten kein Absturz', /SIMULIERT/.test(b.art) && b.hauptregel.regel.steuer===0.053 && b.hauptregel.regel.schwelle===1.05 && b.hauptregel.regel.tipp==='kombi' && b.abnahmeEchtgeld.erfuellt===false && /keine ausgewerteten Spiele/.test(leer.text) && leer.abnahmeEchtgeld.erfuellt===false);
u.pruef('keine einzelne Quote, kein Verein im Bericht (Summenzahlen)', JSON.stringify(b).indexOf('heimKey')<0 && JSON.stringify(b).indexOf('abgerufenUtc')<0 && JSON.stringify(b).indexOf('pinnacle"')<0);
u.pruef('das Quote-Gatter bleibt zu', require('../core/model/quoten.js').position([0.9,0.05,0.05],{ quelle:'x', markt:'h2h', abgerufenUtc:'2026-12-26T18:00:00Z', anstossUtc:'2026-12-27T14:30:00Z', heim:2, remis:3, gast:4 }).empfehlung==='keine Wette');
process.exit(u.bilanz());
