/* (t98) Punkt 5 der Gesamtpruefung (15.12.2026): "Bist du besser geworden?" darf den Kalibrierwert (Grundmodell gegen Grundmodell
   mit drei Kalibrierzahlen) NICHT als Verbesserung durch Merkmale ausgeben, wenn kein Merkmal die Huerde bestanden hat. */
var u=require('./umgebung.js'), S=require('../core/model/sprache.js'), D=require('../core/model/sprechen_daten.js');
var bericht={ gruppen:[], A_entwicklung:{ vorsprung:-0.00139, spiele:2056 }, B_retrospektiv:{ was:'x' } };
var d0=D.bauen({ lagen:bericht });
u.block('Keine Merkmale gewaehlt');
var a=S.frageStellen('bist du besser geworden', d0).text;
u.pruef('Daten tragen die leere Gruppenliste', Array.isArray(d0.besser.gruppen) && d0.besser.gruppen.length===0);
u.pruef('Antwort sagt Nein und nennt: bisher besteht kein Zusatzmerkmal die Huerde', /\? Nein\./.test(a) && /besteht kein Zusatzmerkmal die Huerde/.test(a));
u.pruef('Antwort nennt den Wert als Kalibrierung, nicht als schlechter gewordenen Core', /Nachkalibrierung/.test(a) && /weder besser noch schlechter/.test(a) && !/mit den gelernten Merkmalen nicht besser/.test(a));
var b=S.frageStellen('bist du besser geworden', D.bauen({ lagen:{ gruppen:['staerke'], A_entwicklung:{ vorsprung:0.004, spiele:2000 } } })).text;
u.pruef('Gegenprobe: mit gewaehltem Merkmal und positivem Vorsprung bleibt es "Ja"', /\? Ja,/.test(b) && /0,004/.test(b));
var c=S.frageStellen('bist du besser geworden', D.bauen({ lagen:{ gruppen:['staerke'], A_entwicklung:{ vorsprung:-0.002, spiele:2000 } } })).text;
u.pruef('Gegenprobe: mit gewaehltem Merkmal und negativem Vorsprung bleibt es die alte "Nein"-Antwort', /\? Nein\./.test(c) && /nicht besser als ohne/.test(c));
process.exit(u.bilanz()?1:0);
