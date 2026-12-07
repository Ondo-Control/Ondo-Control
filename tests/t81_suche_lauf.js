/* Quellensuche-Lauf (Ondo 7.12.: "Wenn die vorhandenen nicht reichen, muss er neue finden"): aus Uneinigkeit wird immer ein Auftrag (auch ohne Fund), der Lauf sucht in den
   freien Quellen (hier Attrappen), prueft die Lizenz auf der Seite und meldet. Gegenproben: falsche Lizenz, nur Literatur, ausgefallene Quelle, kein Fund trotzdem Auftrag. */
var u=require('./umgebung.js'), S=require('../core/model/suche_lauf.js'), UN=require('../core/model/uneinigkeit.js');
var holer=async function(url){ if(/zenodo/.test(url)) return { hits:{ hits:[{ metadata:{ title:'Football xG data', license:{ id:'cc-by-4.0' }, description:'xg' }, links:{ self_html:'https://zenodo.org/records/9' } },{ metadata:{ title:'Closed data', license:{ id:'cc-by-nc-4.0' }, description:'x' }, links:{ self_html:'https://zenodo.org/records/8' } }] } }; if(/openalex/.test(url)) return { results:[{ display_name:'Paper', id:'https://openalex.org/W1', publication_year:2020 }] }; return { items:[], results:{ bindings:[] }, search:[] }; };
(async function(){
  u.block('Auftraege');
  var leer=UN.auftraege({ ausreichend:false });
  u.pruef('Ohne Analyse bleibt ein Gesamtauftrag (der Core bleibt nicht stehen)', leer.length===1 && leer[0].spur==='gesamt');
  var keinFund=UN.auftraege({ ausreichend:true, spiele:671, fundeMarkt:[], fundeCore:[], werHatteRecht:[], auffaelligsteCore:[], auffaelligsteMarkt:[] });
  u.pruef('Auch ohne einen einzigen Fund: Gesamtauftrag "Markt besser im Mittel"', keinFund.length===1 && keinFund[0].spur==='gesamt');
  var mitFund=UN.auftraege({ ausreichend:true, spiele:671, fundeMarkt:[{ schnitt:'Liga de.1', ergebnis:'Heim', abweichungProzentpunkte:3, n:90 }], fundeCore:[{ schnitt:'Monat 12', ergebnis:'Remis', abweichungProzentpunkte:-4, n:80 }], werHatteRecht:[{ besser:'Markt', ergebnis:'Heim', quartilWiderspruch:4, n:100 }], auffaelligsteCore:[{ schnitt:'x Stufe 5/5', ergebnis:'Gast', abweichungProzentpunkte:2, n:70 }], auffaelligsteMarkt:[] });
  u.pruef('Funde werden Auftraege in dieser Reihenfolge: Markt-Fund, Core-Fund, Markt-recht, Verdacht', mitFund.map(function(a){ return a.spur; }).join(',')==='markt-fund,core-fund,markt-recht,verdacht-core');
  u.block('Lauf');
  var b=await S.lauf({ hier:'/nicht/vorhanden', holer:holer, seitenHoler:async function(){ return 'Lizenz: Creative Commons CC BY 4.0'; } });
  u.pruef('Ohne Dateien laeuft die Suche trotzdem mit dem Gesamtauftrag', b.auftraege.length>=1 && b.auftraege[0].spur==='gesamt');
  u.pruef('Hinweis mit Lizenz CC BY 4.0: Kandidat, Lizenz auf der Seite bestaetigt', b.kandidaten.length===1 && b.kandidaten[0].name==='Football xG data' && b.kandidaten[0].lizenzSeite==='auf der Seite bestaetigt');
  u.pruef('Gegenprobe: Lizenz cc-by-nc kommt nicht als Kandidat durch', !b.kandidaten.some(function(k){ return /Closed/.test(k.name); }) && b.abgelehnt>=1);
  u.pruef('Gegenprobe: reine Literatur (OpenAlex) ist kein Kandidat, steht aber als Literaturhinweis', !b.kandidaten.some(function(k){ return /Paper/.test(k.name); }) && b.nurLiteratur.some(function(k){ return /Paper/.test(k.name); }));
  var b2=await S.lauf({ hier:'/nicht/vorhanden', holer:holer, seitenHoler:async function(){ return 'Alle Rechte vorbehalten'; } });
  u.pruef('Gegenprobe: steht auf der Seite keine erlaubte Lizenz, meldet der Lauf es', b2.kandidaten[0].lizenzSeite!=='auf der Seite bestaetigt');
  var b3=await S.lauf({ hier:'/nicht/vorhanden', holer:async function(url){ if(/zenodo/.test(url)) throw new Error('HTTP 500'); return holer(url); }, seitenHoler:async function(){ return ''; } });
  u.pruef('Gegenprobe: faellt eine Quelle aus, laeuft der Lauf weiter und meldet den Fehler', b3.fehler.length>=1 && b3.hinweise>=1);
  u.pruef('Text nennt Auftraege, Hinweise und dass Aufnahme noch aussteht', /Suchauftraege/.test(b.text) && /Aufnahme/.test(b.text));
  var al=S.auftraege({ ausreichend:false },null,[{ nr:3, status:'gilt', ursachenart:'x', pruefauftrag:{ frage:'Spielen Reisetage mit?' } },{ nr:4, status:'kandidat', pruefauftrag:{ frage:'nur Hinweis' } },{ nr:5, status:'gilt' }]);
  u.pruef('Lehre mit Status gilt wird Suchauftrag (Spur lehre), Kandidat und Lehre ohne Pruefauftrag nicht', al.filter(function(x){ return x.spur==='lehre'; }).length===1 && /Reisetage/.test(al.filter(function(x){ return x.spur==='lehre'; })[0].schnitt));
  var viele=S.auftraege({ ausreichend:false },{ funde:[1,2,3,4,5].map(function(i){ return { schnitt:'s'+i, wert:'w', abweichung:0.1 }; }) },[{ nr:1, status:'gilt', pruefauftrag:{ frage:'F' } }]);
  u.pruef('Auch bei vielen anderen Auftraegen bleibt Platz fuer die Lehre (hoechstens 6 gesamt)', viele.length<=6 && viele.some(function(x){ return x.spur==='lehre'; }));
  process.exit(u.bilanz()?1:0);
})();
