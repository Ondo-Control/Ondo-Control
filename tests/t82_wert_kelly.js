/* Wert und Kelly-Anteil (wert.js): Handrechnung, Gegenproben (ungepruefte Quote, ungueltige Wahrscheinlichkeit, Marge = Wert unter 1). */
var u=require('./umgebung.js'), W=require('../core/model/wert.js');
var Q={ quelle:'t', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.5, remis:3.4, gast:3.0 };
u.block('Rechnung');
var r=W.rechnen([0.5,0.3,0.2], Q, { regel:{ gewichtMarkt:0, gewichtCore:1 } });
u.pruef('Nur Core (Gewicht 1): Heimsieg Wert = 0,5 x 2,5 = 1,25', r.ok && Math.abs(r.zeilen[0].wert-1.25)<1e-9);
u.pruef('Kelly = (1,25-1)/(2,5-1) = 0,1667, Viertel = 0,0417 (Handrechnung)', Math.abs(r.zeilen[0].kelly-0.167)<0.001 && Math.abs(r.zeilen[0].kellyTeil-0.042)<0.001);
u.pruef('Wert ueber 1 -> vorteil, bester Ausgang = Heimsieg', r.vorteil===true && r.beste.ausgang==='Heimsieg');
u.pruef('Text nennt Kelly-Anteil in Prozent der Bankroll, nicht in Euro, und "nicht belegt"', /Kelly-Anteil: 4,2 % der Bankroll/.test(W.text(r)) && /nicht belegt/.test(W.text(r)));
var m=W.rechnen([0.5,0.3,0.2], Q, { regel:{ gewichtMarkt:1, gewichtCore:0 } });
u.pruef('Nur Markt: alle Werte gleich 1/Summe der Kehrwerte (Marge), also unter 1', m.zeilen.every(function(z){ return Math.abs(z.wert-m.zeilen[0].wert)<1e-9 && z.wert<1; }) && m.vorteil===false);
u.pruef('Ohne Wert: Text sagt, dass diese Wette keinen Verlust zurueckholt, kein Kelly-Anteil (Anteil 0)', /holt keinen Verlust zurueck/.test(W.text(m)) && m.zeilen.every(function(z){ return z.kelly===0; }));
var f=W.rechnen([0.5,0.3,0.2], Q);
u.pruef('Feste Regel 95/5: Core-Meinung zieht den Wert kaum (Heim 1,0x gegen Markt)', f.ok && f.zeilen[0].pMix>f.zeilen[0].pMarkt && f.zeilen[0].pMix-f.zeilen[0].pMarkt<0.02);
u.block('Gegenproben');
u.pruef('Ungepruefte Quote: keine Rechnung, Grund genannt', W.rechnen([0.5,0.3,0.2], {}).ok===false && /Quote nicht geprueft/.test(W.text(W.rechnen([0.5,0.3,0.2], {}))));
u.pruef('Wahrscheinlichkeiten summieren nicht auf 1: keine Rechnung', W.rechnen([0.9,0.9,0.9], Q).ok===false);
u.pruef('Quote aus der Zukunft des Anstosses (nach Anstoss abgerufen): keine Rechnung', W.rechnen([0.5,0.3,0.2], Object.assign({}, Q, { abgerufenUtc:'2026-12-06T19:00:00Z' })).ok===false);
process.exit(u.bilanz()?1:0);
