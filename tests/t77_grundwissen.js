/* Grundwissen (Ondo 7.12.2026): Grundsaetze, die der Core selbst nutzt; Status kommt aus dem Kriterienkatalog, nicht von Hand; keine erfundenen Quellen. */
var fs=require('fs'), GW=require('../core/model/grundwissen.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var VZ=GW.VERZEICHNIS, kat=JSON.parse(fs.readFileSync('core/model/generated/kriterien.json','utf8'));
t('Gebiete Psychologie, Wissenschaft, Maerkte, Politik sind vertreten', ['Psychologie','Wissenschaft','Maerkte','Politik'].every(function(g){ return VZ.some(function(e){ return e.gebiet===g; }); }));
t('Jeder Eintrag hat entweder eine Quelle oder ist ausdruecklich Hypothese (nie beides leer)', VZ.every(function(e){ return !!e.quelle || e.hypothese===true; }));
t('Gegenprobe: Hypothesen nennen keine Quelle, Literatur-Eintraege nennen Autor und Jahr', VZ.every(function(e){ return e.hypothese ? !e.quelle : /\b(1[89]|20)\d\d\b/.test(e.quelle); }));
t('Jeder Merkmal-Eintrag zeigt auf eine Gruppe, die es im Kriterienkatalog gibt (kein Tippfehler)', VZ.filter(function(e){ return e.wirkt==='merkmal'; }).every(function(e){ return kat.kriterien.some(function(k){ return k.gruppe===e.merkmal; }); }));
t('Gebaut/Luecke-Eintraege sagen, wo oder warum (Feld wo)', VZ.filter(function(e){ return e.wirkt!=='merkmal'; }).every(function(e){ return e.wo && e.wo.length>20; }));
t('Politik: keine erfundene Quelle, als Luecke gefuehrt', VZ.filter(function(e){ return e.gebiet==='Politik'; }).every(function(e){ return !e.quelle && e.hypothese && e.wirkt==='luecke'; }));
function K(status){ return { kriterien:[{ gruppe:'serie', name:'Serien', status:status, huerde:3.46 }] }; }
function von(b,id){ return b.filter(function(x){ return x.id===id; })[0]; }
t('Katalog aktiv -> bewaehrt', von(GW.bewerten(K('aktiv')),'psy-hotHand').stand==='bewaehrt');
var nb=von(GW.bewerten(K('geprueft')),'psy-hotHand');
t('Katalog geprueft -> nicht bewiesen, ohne den Grundsatz fuer falsch zu erklaeren', nb.stand==='nicht-bewiesen' && /nicht, dass der Grundsatz falsch/.test(nb.text) && /Huerde 3.46/.test(nb.text));
t('Katalog offen -> Luecke, nichts behauptet', von(GW.bewerten(K('offen')),'psy-hotHand').stand==='luecke');
t('Merkmal fehlt im Katalog -> Luecke mit Name des Merkmals', (function(){ var x=von(GW.bewerten({ kriterien:[] }),'psy-hotHand'); return x.stand==='luecke' && /serie/.test(x.text); })());
t('Status folgt dem Katalog: gleicher Eintrag, anderer Katalog, anderer Stand', von(GW.bewerten(K('aktiv')),'psy-hotHand').stand!==von(GW.bewerten(K('geprueft')),'psy-hotHand').stand);
t('Alle Quellen als ungeprueft gekennzeichnet (Abgleich mit Originalarbeit nicht gemacht)', GW.bewerten(kat).every(function(x){ return x.quelleGeprueft===false; }));
t('Gebaute Grundsaetze werden als "wirkt" gefuehrt, Luecken als Luecke', von(GW.bewerten(kat),'wis-kleine-zahlen').stand==='wirkt' && von(GW.bewerten(kat),'psy-verlustaversion').stand==='luecke');
t('Erzeugte Datei passt zum aktuellen Katalog (nichts von Hand)', (function(){ var d=JSON.parse(fs.readFileSync('core/model/generated/grundwissen.json','utf8')); return JSON.stringify(d.eintraege)===JSON.stringify(GW.bewerten(kat)); })());
t('Zaehlung stimmt mit den Eintraegen', (function(){ var b=GW.bewerten(kat), z=GW.zaehlen(b), s=0; Object.keys(z).forEach(function(k){ s+=z[k]; }); return s===b.length; })());
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
