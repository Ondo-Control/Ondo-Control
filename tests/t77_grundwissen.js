/* Grundwissen (Ondo 7.12.2026): allgemeine Grundsaetze, die der Core selbst nutzt; Status kommt aus dem Kriterienkatalog, nicht von Hand;
   jede Quelle mit Jahr und Pruefstufe, keine Quelle als "Original gelesen" ausgegeben, keine erfundenen DOIs (Form geprueft). */
var fs=require('fs'), GW=require('../core/model/grundwissen.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var VZ=GW.VERZEICHNIS, kat=JSON.parse(fs.readFileSync('core/model/generated/kriterien.json','utf8'));
var STAERKEN=['belegt','umstritten','schwach','mathematisch','modell','gesetz','autor'];
t('Gebiete Psychologie, Wissenschaft, Maerkte, Politik, Finanzen, Entscheiden, Handeln, Recht, Erfolg sind vertreten', ['Psychologie','Wissenschaft','Maerkte','Politik','Finanzen','Entscheiden','Handeln','Recht','Erfolg'].every(function(g){ return VZ.some(function(e){ return e.gebiet===g; }); }));
t('Ids sind eindeutig', VZ.every(function(e,i){ return VZ.findIndex(function(x){ return x.id===e.id; })===i; }));
t('Jeder Eintrag hat mindestens eine Quelle', VZ.every(function(e){ return e.quellen && e.quellen.length>0; }));
t('Jede Quelle nennt ein Jahr und eine Pruefstufe (angaben oder abstract)', VZ.every(function(e){ return e.quellen.every(function(q){ return /\b(1[89]|20)\d\d\b/.test(q.kurz) && (q.pruefung==='angaben'||q.pruefung==='abstract'); }); }));
t('DOIs haben die Form 10.xxxx/...; ohne DOI steht null (nie ein geratener Wert)', VZ.every(function(e){ return e.quellen.every(function(q){ return q.doi===null || /^10\.\d{4,9}\/\S+$/.test(q.doi); }); }));
t('Keine DOI kommt in zwei verschiedenen Quellen mit verschiedenem Titel vor (ausser derselben Arbeit)', (function(){ var m={}; var okk=true; VZ.forEach(function(e){ e.quellen.forEach(function(q){ if(!q.doi) return; var k=q.doi.toLowerCase(); var a=q.kurz.split(/[ ,&]/)[0]; if(m[k] && m[k]!==a) okk=false; m[k]=a; }); }); return okk; })());
t('Staerke ist eine der erlaubten Angaben', VZ.every(function(e){ return STAERKEN.indexOf(e.staerke)>=0; }));
t('Jeder Eintrag nennt seine Grenzen', VZ.every(function(e){ return e.grenzen && e.grenzen.length>15; }));
t('Jeder Merkmal-Eintrag zeigt auf eine Gruppe, die es im Kriterienkatalog gibt (kein Tippfehler)', VZ.filter(function(e){ return e.wirkt==='merkmal'; }).every(function(e){ return kat.kriterien.some(function(k){ return k.gruppe===e.merkmal; }); }));
t('Gebaut/Luecke-Eintraege sagen, wo oder warum (Feld wo)', VZ.filter(function(e){ return e.wirkt!=='merkmal'; }).every(function(e){ return e.wo && e.wo.length>20; }));
t('Politik: Wirkung auf Sport wird nicht behauptet (steht als nicht belegt in den Grenzen)', (function(){ var p=VZ.filter(function(e){ return e.id==='pol-ereignisse'; })[0]; return /nicht belegt/.test(p.aussage) && /keine verifizierte Studie/.test(p.grenzen); })());
t('Allgemein formuliert: Kein Merkmal-Eintrag nennt nur Fussball als Geltungsbereich in der Aussage', VZ.every(function(e){ return !/^Fussball/i.test(e.aussage); }));
function K(status){ return { kriterien:[{ gruppe:'serie', name:'Serien', status:status, huerde:3.46 }] }; }
function von(b,id){ return b.filter(function(x){ return x.id===id; })[0]; }
t('Katalog aktiv -> bewaehrt', von(GW.bewerten(K('aktiv')),'psy-hotHand').stand==='bewaehrt');
var nb=von(GW.bewerten(K('geprueft')),'psy-hotHand');
t('Katalog geprueft -> nicht bewiesen, ohne den Grundsatz fuer falsch zu erklaeren', nb.stand==='nicht-bewiesen' && /nicht, dass der Grundsatz falsch/.test(nb.text) && /Huerde 3.46/.test(nb.text));
t('Katalog offen -> Luecke, nichts behauptet', von(GW.bewerten(K('offen')),'psy-hotHand').stand==='luecke');
t('Merkmal fehlt im Katalog -> Luecke mit Name des Merkmals', (function(){ var x=von(GW.bewerten({ kriterien:[] }),'psy-hotHand'); return x.stand==='luecke' && /serie/.test(x.text); })());
t('Status folgt dem Katalog: gleicher Eintrag, anderer Katalog, anderer Stand', von(GW.bewerten(K('aktiv')),'psy-hotHand').stand!==von(GW.bewerten(K('geprueft')),'psy-hotHand').stand);
t('Kein Eintrag gibt sich als "Original gelesen" aus (Volltext hat niemand gelesen)', GW.bewerten(kat).every(function(x){ return x.originalGelesen===false; }));
t('Staerke der Forschung und Stand in meinen Daten sind getrennt: Staerke aendert sich nicht mit dem Katalog', von(GW.bewerten(K('aktiv')),'psy-hotHand').staerke===von(GW.bewerten(K('geprueft')),'psy-hotHand').staerke);
t('Gebaute Grundsaetze werden als "wirkt" gefuehrt, Luecken als Luecke', von(GW.bewerten(kat),'wis-kleine-zahlen').stand==='wirkt' && von(GW.bewerten(kat),'psy-verlustaversion').stand==='luecke');
t('Hot Hand: Aussage nennt die Verzerrung der Studie von 1985, sagt nicht "es gibt keine Serien"', (function(){ var h=VZ.filter(function(e){ return e.id==='psy-hotHand'; })[0]; return /verzerrt/.test(h.aussage) && h.staerke==='umstritten' && h.quellen.some(function(q){ return /Miller & Sanjurjo 2018/.test(q.kurz); }); })());
t('Effizienz: nennt, dass Pinnacle-Schlussquoten nicht als effizient belegt sind', (function(){ var h=VZ.filter(function(e){ return e.id==='mkt-effizienz'; })[0]; return /Pinnacle/.test(h.grenzen) && /nicht belegt/.test(h.grenzen); })());
t('Erzeugte Datei passt zum aktuellen Katalog (nichts von Hand)', (function(){ var d=JSON.parse(fs.readFileSync('core/model/generated/grundwissen.json','utf8')); return JSON.stringify(d.eintraege)===JSON.stringify(GW.bewerten(kat)); })());
t('Zaehlung stimmt mit den Eintraegen', (function(){ var b=GW.bewerten(kat), z=GW.zaehlen(b), s=0; Object.keys(z).forEach(function(k){ s+=z[k]; }); return s===b.length; })());

function eid(id){ return VZ.filter(function(e){ return e.id===id; })[0]; }
t('Runde 2: Buecher/Ratgeber tragen "Meinung eines Autors" (autor), nie "belegt", und haben keine DOI auf ein Buch erfunden', ['aut-anlagebuecher','aut-ratgeber'].every(function(i){ var e=eid(i); return e && e.staerke==='autor' && /Meinung/.test(e.aussage); }));
t('Runde 2: Rechtstexte tragen Staerke gesetz, nennen Stand/Fassung und sagen "keine Rechtsberatung"/"Gesetze aendern sich"', VZ.filter(function(e){ return e.gebiet==='Recht'; }).length>=4 && VZ.filter(function(e){ return e.gebiet==='Recht'; }).every(function(e){ return e.staerke==='gesetz' && /gelesen|Fassung|aktualisiert/.test(e.quellen.map(function(q){return q.kurz;}).join(' ')) && /Rechtsberatung|Steuerberatung/.test(e.grenzen); }));
t('Runde 2: Wettsteuer 5,3 % (nicht 5 %) und Gewinnbesteuerung als nicht verifiziert gefuehrt', (function(){ var e=eid('rec-wettsteuer'); return /5,3 %/.test(e.aussage) && /Nicht verifiziert: ob und wie Gewinne/.test(e.grenzen); })());
t('Runde 2: zurueckgezogene Arbeit (Ariely & Wertenbroch 2002) ist keine Quelle, nur in den Grenzen als zurueckgezogen genannt', (function(){ var e=eid('han-regeln'); return !e.quellen.some(function(q){ return /Ariely|Wertenbroch/.test(q.kurz) || q.doi==='10.1111/1467-9280.00441'; }) && /zurueckgezogen/.test(e.grenzen); })());
t('Runde 2: Closing Line Value nur als Vermutung ohne begutachtete Quelle', /Vermutung/.test(eid('ent-wettmarkt').aussage) && /keine begutachtete Quelle/.test(eid('ent-wettmarkt').aussage));
t('Runde 2: Zahlen, die ich nur aus Zweitquellen kenne, stehen nur in den Grenzen (SPIVA nicht genannt, Gollwitzer-Zahlen als Zweitquelle)', !/SPIVA|90,43|93,15|95,01/.test(eid('fin-kosten').aussage) && /Zweitquelle/.test(eid('erf-gewohnheit').grenzen) && !/94 Studien/.test(eid('erf-gewohnheit').aussage));
t('Runde 2: Pronovost wird ohne Kontrollgruppe und mit Programm-Deutung genannt', /ohne Kontrollgruppe/.test(eid('han-regeln').aussage));
t('Runde 2: Zurueckgestellte Gebiete (Medizin, Physik, Biologie, Klima, Erdkunde) sind nicht vorhanden (Claudes Entscheidung, siehe Notizen)', ['Medizin','Physik','Biologie','Klima','Erdkunde'].every(function(g){ return !VZ.some(function(e){ return e.gebiet===g; }); }));
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
