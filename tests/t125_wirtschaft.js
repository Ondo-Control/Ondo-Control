/* Wirtschaftlichkeit, nur simuliert (28.12.2026): Zeitpunkt-Treue der Quoten, Handrechnung mit Steuer, Schlussquoten-Vergleich, ein kuenstlicher Vorteil wird erkannt, keiner wird erfunden, Abnahme bleibt zu. */
var u=require('./umgebung.js'), W=require('../core/model/wirtschaft.js'), REG=require('../core/model/markt_regel.json');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function nah(a,b,t){ return Math.abs(a-b)<(t||1e-4); }
var VERS={ stichtag:'2026-08-01', lernfreigabe:{ ab:'2026-12-21', versiegeltBis:'2026-12-20', zustimmung:'x' } };
u.block('Zeitpunkt-Treue');
function ab(t,q,de){ return { abgerufenUtc:t, pinnacle:q, tipico:q, besteDe:de||q, beste:q }; }
var A0=[2.0,3.5,4.0], K='de.1|2027-01-10|a|b', abr=[ab('2027-01-05T08:00:00Z',[9,9,1.2]), ab('2027-01-05T17:00:00Z',[3,3.4,2.2]), ab('2027-01-06T17:00:00Z',A0), ab('2027-01-09T18:00:00Z',[1.8,3.6,4.8]), ab('2027-01-10T15:00:00Z',[1.01,20,90])];
function Qu(l,an){ return { ereignisse:{ e1:{ liga:'de.1', heimKey:'a', gastKey:'b', anstossUtc:an||'2027-01-10T14:30:00Z', abrufe:l||abr } } }; }
function Ti(o){ var e={}; e[K]=Object.assign({ liga:'de.1', datum:'2027-01-10', erstelltAm:'2027-01-05', p:[0.6,0.2,0.2], ergebnis:{ ausgang:'Heimsieg' } },o||{}); return { eintraege:e }; }
function pa(q,t){ return W.paaren(q,t,REG,VERS); }
var quoten=Qu(), tipps=Ti({ erstelltUtc:'2027-01-05T16:00:00Z' }), x=pa(quoten,tipps).paare[0];
u.pruef('Tipp um 16:00 UTC: Quote von 08:00 am selben Tag zaehlt NICHT (Befund ChatGPT), die von 17:00 zaehlt', x.quote.deutschland===abr[1].besteDe);
var y0=pa(quoten,Ti({ erstelltUtc:'2027-01-05T17:00:00Z' })).paare[0]; u.pruef('Quote genau zur selben Sekunde wie der Tipp zaehlt nicht', y0.quote.deutschland===abr[2].besteDe);
u.pruef('alter Tipp ohne Uhrzeit: erst Quoten vom naechsten Tag', pa(quoten,Ti()).paare[0].quote.deutschland===abr[2].besteDe && pa(Qu(abr.slice(0,2)),Ti()).zaehlung.ohneQuoteNachTipp===1);
u.pruef('naechster Tag 00:00:00 UTC zaehlt, 23:59:59 nicht', pa(Qu([ab('2027-01-05T23:59:59Z',A0)]),Ti()).paare.length===0 && pa(Qu([ab('2027-01-06T00:00:00Z',A0)]),Ti()).paare.length===1);
u.pruef('ungueltige Uhrzeit (ohne Z, Ortszeit, vor dem Tag der Erstellung) gilt wie keine Uhrzeit', ['2027-01-05T07:00:00','2027-01-05T07:00:00+01:00','2027-01-04T07:00:00Z','quatsch'].every(function(t){ return pa(quoten,Ti({ erstelltUtc:t })).paare[0].quote.deutschland===abr[2].besteDe; }));
u.pruef('Quoten mit ungueltiger Abrufzeit zaehlen nie', pa(Qu([ab('2027-01-07T07:00:00',A0)]),Ti()).paare.length===0);
u.pruef('Schlussquote ist der letzte Abruf VOR dem Anstoss, ein Abruf danach zaehlt nie', x.schluss[0]>0.5 && x.schluss[0]<0.6);
u.pruef('ohne Ergebnis -> kein Paar, aber gezaehlt', pa(quoten,Ti({ ergebnis:null })).zaehlung.offen===1);
var Lz={ erstelltAm:'2027-01-09', erstelltUtc:'2027-01-09T17:00:00Z', p:[0.7,0.2,0.1], alternativen:{ A:[0.7,0.2,0.1] } };
u.pruef('spaeterer Stand des Tipps wird nur mit einer noch spaeteren Schlussquote verglichen', pa(quoten,Ti({ letzter:Lz })).paare[0].alt!==null && pa(quoten,Ti({ letzter:Object.assign({},Lz,{ erstelltUtc:'2027-01-09T19:00:00Z' }) })).paare[0].alt===null);
var PA=require('../core/model/prognose_archiv.js'), arc={ eintraege:{} }, pr={ ab:'2027-01-05', spiele:[{ liga:'de.1', datum:'2027-01-10', heim:'A', gast:'B', schluessel:{ heim:'a', gast:'b' }, prognose:{ heimsieg:0.6, remis:0.2, auswaertssieg:0.2 }, tipp:'Heimsieg' }] };
PA.aufnehmen(arc,pr,'m','2027-01-05T16:00:00.123Z'); PA.aufnehmen(arc,pr,'m','2027-01-05T18:00:00Z'); PA.aufnehmen(arc,Object.assign({},pr,{ ab:'2027-01-06' }),'m','2027-01-06T16:00:00Z');
u.pruef('Archiv legt die Uhrzeit ab und aendert sie nie; der letzte Stand bekommt seine eigene', arc.eintraege[K].erstelltUtc==='2027-01-05T16:00:00.123Z' && arc.eintraege[K].letzter.erstelltUtc==='2027-01-06T16:00:00Z' && W.steht(arc.eintraege[K])===Date.parse('2027-01-05T16:00:00.123Z'));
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
var ap=W.abnahme(g,5).punkte; u.pruef('auch mit echtem Vorteil von 8 % faellt das Kapital zeitweise um '+Math.round(g.rueckgangViertelKelly*100)+' %: genau dieser Punkt haelt die Abnahme auf', ap[0].ok && ap[1].ok && ap[2].ok && !ap[3].ok && W.abnahme(g,5).erfuellt===false);
var gut={ schlussquote:{ n:1000, mittel:0.02, z:5.03 }, wetten:1000, gewinnJeEinsatz:0.03, z:3.75, ligen:5, rueckgangViertelKelly:0.25 };
u.pruef('Abnahme bei Blick 2: alle vier Punkte erfuellt -> ja; jeder einzelne knapp verfehlt -> nein', W.abnahme(gut,2).erfuellt===true && [{ schlussquote:{ n:299, mittel:0.02, z:6 } },{ schlussquote:{ n:1000, mittel:0.02, z:5.01 } },{ schlussquote:{ n:1000, mittel:-0.02, z:6 } },{ wetten:999 },{ z:3.74 },{ gewinnJeEinsatz:-0.01 },{ ligen:4 },{ rueckgangViertelKelly:0.26 }].every(function(q){ return W.abnahme(Object.assign({},gut,q),2).erfuellt===false; }));
u.pruef('kein Blick verlangt weniger als die alten Huerden 2,33 und 1,645', [1,2,3,4,5,6,7,8].every(function(j){ var p=W.abnahme(Object.assign({},gut,{ schlussquote:{ n:4000, mittel:0.02, z:2.32 }, wetten:4000 }),j).punkte, q=W.abnahme(Object.assign({},gut,{ wetten:4000, z:1.64 }),j).punkte; return !p[0].ok && !q[1].ok; }));
u.pruef('Core irrt, der Markt stimmt: Verlust wird ausgewiesen ('+k.gewinnJeEinsatz+'), Abnahme nicht erfuellt', k.gewinnJeEinsatz<0 && k.schlussquote.mittel<0 && W.abnahme(k,5).erfuellt===false);
u.pruef('Schlussquoten-Vergleich braucht weniger Spiele als der Gewinn (kleinerer relativer Standardfehler)', g.schlussquote.standardfehler<g.standardfehler/3);
var a=W.abstand(welt(2,12000,false,0.3,0.35)); u.pruef('Abstand: Markt genauer -> positiv, Teile nach Liga, Vorlauf und Klarheit', a.coreGegenMarkt.abstand>0 && a.coreGegenMarkt.z>2.33 && a.jeLiga.length===8 && a.jeVorlauf.length===1 && a.jeKlarheit.length>=2);
u.block('Entscheidungsgrundlage: nur neue Spiele, feste Blicke');
function G(erst,utc,dat){ var k='de.1|'+dat+'|a|b', e={}; e[k]={ liga:'de.1', datum:dat, erstelltAm:erst, erstelltUtc:utc, p:[0.6,0.2,0.2], ergebnis:{ ausgang:'Heimsieg' } }; var t=dat+'T14:30:00Z'; return pa({ ereignisse:{ e:{ liga:'de.1', heimKey:'a', gastKey:'b', anstossUtc:t, abrufe:[ab(dat+'T10:00:00Z',A0)] } } },{ eintraege:e }).paare[0].gruppe; }
u.pruef('versiegelt / Uebergang / Entscheidung sauber getrennt', G('2026-12-15',undefined,'2026-12-20')==='versiegelt' && G('2026-12-15',undefined,'2026-12-21')==='uebergang' && G('2026-12-29','2026-12-29T17:00:00Z','2027-01-03')==='uebergang' && G('2026-12-30',undefined,'2027-01-03')==='uebergang' && G('2026-12-30','2026-12-30T17:00:00Z','2027-01-03')==='entscheidung');
var alt1=JSON.parse(JSON.stringify(Ti({ erstelltAm:'2026-12-15', datum:'2026-12-20' }))), kS='de.1|2026-12-20|a|b', sT={ eintraege:{} }; sT.eintraege[kS]=alt1.eintraege[K]; var sQ=Qu([ab('2026-12-18T10:00:00Z',A0)],'2026-12-20T14:30:00Z');
var bS=W.bericht(sQ,sT,REG,VERS,null); u.pruef('versiegeltes Spiel: nur gezaehlt, keine einzige Rechnung im Bericht', bS.zaehlung.versiegelt===1 && bS.entscheidung.spiele===0 && bS.abstandNeueSpiele.logLoss.core===null && /keine ausgewerteten neuen Spiele/.test(bS.text));
var W1=welt(1,12000,true).map(function(z,i){ return Object.assign(z,{ k:'s'+i, gruppe:'entscheidung' }); }), nW=function(n){ var c=0, o2=[]; for(var i=0;i<W1.length && c<n;i++){ o2.push(W1[i]); if(W.spielen([W1[i]],{ tipp:'kombi', quote:'deutschland', steuer:0.053, schwelle:1.05 }).wetten) c++; } return o2; };
var e499=W.entscheidung(nW(499),null), e500=W.entscheidung(nW(500),e499), e501=W.entscheidung(nW(501),e500), e999=W.entscheidung(nW(999),e501);
u.pruef('499 Wetten: kein Blick, nur Anzahlen, kein Gewinn und kein z', e499.blicke.length===0 && e499.wetten===499 && e499.naechsterBlickBei===500 && !/gewinnJeEinsatz|"z"/.test(JSON.stringify(e499)));
u.pruef('500: genau ein Blick; 501 und 999: kein weiterer, der Blick bleibt Zeichen fuer Zeichen gleich', e500.blicke.length===1 && JSON.stringify(e999.blicke)===JSON.stringify(e500.blicke) && e999.wetten===999 && e999.naechsterBlickBei===1000);
var kor=nW(501).map(function(z,i){ return i<60?Object.assign({},z,{ y:(z.y+1)%3 }):z; }), eK=W.entscheidung(kor,e500), eF=W.entscheidung(kor,null);
u.pruef('nachtraeglich geaenderte Ergebnisse rechnen einen festgehaltenen Blick nicht neu (Gegenprobe: frisch gerechnet waere er anders)', JSON.stringify(eK.blicke)===JSON.stringify(e500.blicke) && JSON.stringify(eF.blicke[0].hauptregel)!==JSON.stringify(e500.blicke[0].hauptregel));
var spaet=nW(999); spaet.unshift(Object.assign({},spaet[0],{ k:'nachzuegler', r:{ liga:'l.0', datum:'2026-12-31' } })); var eN=W.entscheidung(spaet,e999);
u.pruef('spaet ausgewertetes frueheres Spiel verschiebt den alten Blick nicht', eN.pruefdaten.slice(0,500).join()===e500.pruefdaten.join() && JSON.stringify(eN.blicke[0])===JSON.stringify(e500.blicke[0]));
var weg=W.entscheidung(nW(1100).slice(20),e500); u.pruef('fehlen Spiele eines frueheren Blicks -> kein neuer Blick, Grund genannt', weg.blicke.length===1 && /unvollstaendig/.test(weg.grund));
var ganz=W.entscheidung(W1.concat(welt(5,12000,true).map(function(z,i){ return Object.assign(z,{ k:'t'+i }); })),null); u.pruef('hoechstens acht Blicke, danach Schluss', ganz.blicke.length<=8 && (ganz.status==='Kriterien erfuellt' || (ganz.blicke.length===8 && ganz.status==='beendet, Nutzen nicht belegt')) && W.entscheidung(W1,ganz).blicke.length===ganz.blicke.length);
/* Fehlerkontrolle: Unter "kein Vorteil" ueberschreitet der staerkste Test an allen acht Blicken zusammen selten die Grenze (Alpha 5 %); taegliches Pruefen mit 1,645 waere weit daruber. */
var R=rnd(11), N=4000, fest=0, taeglich=0; for(var i=0;i<N;i++){ var S=0, f=false, d=false; for(var j=1;j<=160;j++){ S+=Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(6.283185307*R()); var zz=S/Math.sqrt(j); if(j>=40 && zz>=1.645) d=true; if(j%20===0 && zz>=require('../core/model/bestaetigung.js').grenze(j/20,W.PLAN.alphaGewinn)) f=true; } if(f) fest++; if(d) taeglich++; }
u.pruef('ohne Vorteil: feste Blicke '+(fest/N*100).toFixed(1)+' % Fehlalarm (Plan 5 %), staendiges Pruefen mit 1,645 waere '+(taeglich/N*100).toFixed(1)+' %', fest/N<0.062 && taeglich/N>0.1);
u.block('Bericht');
var b=W.bericht(quoten,tipps,REG,VERS,null), leer=W.bericht({ ereignisse:{} },{ eintraege:{} },REG,VERS,null);
u.pruef('Bericht: simuliert, Abnahme zu, kein Gewinn und keine Nebenwerte ohne Blick; ohne Daten kein Absturz', /SIMULIERT/.test(b.art) && b.zaehlung.entscheidung===1 && b.entscheidung.spiele===1 && b.abnahmeEchtgeld.erfuellt===false && JSON.stringify(b).indexOf('gewinnJeEinsatz')<0 && leer.abnahmeEchtgeld.erfuellt===false);
u.pruef('keine einzelne Quote, kein Verein im Bericht (Summenzahlen)', JSON.stringify(b).indexOf('heimKey')<0 && JSON.stringify(b).indexOf('abgerufenUtc')<0 && JSON.stringify(b).indexOf('pinnacle"')<0 && JSON.stringify(b).indexOf('de.1|')<0);
u.pruef('das Quote-Gatter bleibt zu', require('../core/model/quoten.js').position([0.9,0.05,0.05],{ quelle:'x', markt:'h2h', abgerufenUtc:'2026-12-26T18:00:00Z', anstossUtc:'2026-12-27T14:30:00Z', heim:2, remis:3, gast:4 }).empfehlung==='keine Wette');
process.exit(u.bilanz());
