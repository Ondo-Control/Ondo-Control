/* Gedaechtnis-Zugriffspruefung (Ondo 6.12.): hat sich etwas an dem geaendert, was gespeichert wurde? Gegenproben: unveraendert -> ok; geaendert, geloescht, eingeschoben, angehaengt -> erkannt;
   die KI bekommt veraenderte Eintraege nicht; alte Eintraege ohne Pruefsumme bleiben nutzbar. */
var GD=require('../core/model/gedaechtnis.js'), K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var uhr=function(){ return '2026-12-07T05:00:00Z'; };
function frisch(){ var m={}, ad=GD.speicherAdapter(); var g=GD.neu(ad, uhr); g.schreiben('entscheidung',{ text:'Kein Echtgeld', begruendung:'Test' }); g.schreiben('strategie',{ name:'S', text:'vorsichtig' }); g.schreiben('erfahrung',{ wette:'w', ausgang:'verloren', lehre:'l' }); return { g:g, ad:ad }; }
function liste(ad){ return JSON.parse(ad.lesen('eintraege')); } function setze(ad,a){ ad.schreiben('eintraege', JSON.stringify(a)); }
var x=frisch(), p=x.g.pruefen();
t('Unveraendert: ok, 3 geprueft', p.ok && p.geprueft===3 && !p.abweichend.length);
x=frisch(); var a=liste(x.ad); a[0].inhalt.text='Echtgeld erlaubt'; setze(x.ad,a); p=x.g.pruefen();
t('Inhalt nachtraeglich geaendert: erkannt, Nr. 1 betroffen', !p.ok && p.abweichend.indexOf(1)>=0 && /Nr. 1/.test(p.gruende[0]));
x=frisch(); a=liste(x.ad); a.splice(1,1); setze(x.ad,a); p=x.g.pruefen();
t('Eintrag in der Mitte geloescht: erkannt (Kette bricht, Zahl stimmt nicht mehr)', !p.ok && p.fehlt);
x=frisch(); a=liste(x.ad); a.pop(); setze(x.ad,a); p=x.g.pruefen();
t('Letzten Eintrag geloescht: erkannt ueber den Stand des letzten Schreibens', !p.ok && p.fehlt && /fehlen Eintraege/.test(p.gruende.join(' ')));
x=frisch(); a=liste(x.ad); a.splice(1,0,{ id:99, typ:'entscheidung', zeit:'x', inhalt:{ text:'neu', begruendung:'b' } }); setze(x.ad,a); p=x.g.pruefen();
t('Eintrag ohne Pruefsumme eingeschoben: erkannt', !p.ok && p.abweichend.indexOf(99)>=0);
x=frisch(); a=liste(x.ad); a.push({ id:4, typ:'entscheidung', zeit:'x', inhalt:{ text:'angehaengt', begruendung:'b' } }); setze(x.ad,a); p=x.g.pruefen();
t('Von aussen angehaengter Eintrag ohne Pruefsumme: erkannt', !p.ok && p.abweichend.indexOf(4)>=0);
/* alte Eintraege ohne Siegel */
var ad2=GD.speicherAdapter(); ad2.schreiben('eintraege', JSON.stringify([{ id:1, typ:'entscheidung', zeit:'2026-12-01T00:00:00Z', inhalt:{ text:'alt', begruendung:'b' } }]));
var g2=GD.neu(ad2, uhr); p=g2.pruefen();
t('Alte Eintraege vor der Pruefsumme: ok, als "ohne Pruefsumme" gezaehlt', p.ok && p.ohneSiegel===1 && p.geprueft===0);
g2.schreiben('entscheidung',{ text:'neu', begruendung:'b' }); p=g2.pruefen();
t('Neuer Eintrag nach alten: wird versiegelt, alles ok', p.ok && p.geprueft===1 && p.ohneSiegel===1);
/* Import */
var i1=frisch(), exp=i1.g.exportieren(), i2=GD.neu(GD.speicherAdapter(), uhr); i2.importieren(exp);
t('Import: eingelesene Eintraege sind gesiegelt und die Pruefung ist ok', i2.pruefen().ok && i2.pruefen().geprueft===3);
/* KI bekommt veraenderte Eintraege nicht */
x=frisch(); a=liste(x.ad); a[0].inhalt.text='Echtgeld erlaubt'; setze(x.ad,a);
var gk=K.gedaechtnisKontext(x.g);
t('Kontext: veraenderter Eintrag geht NICHT an die KI, Warnung steht in der Notiz', gk && !/Echtgeld erlaubt/.test(gk.text) && /Strategie "S"/.test(gk.text) && /ACHTUNG Gedaechtnis-Pruefung/.test(gk.notiz));
var gk2=K.gedaechtnisKontext(frisch().g);
t('Gegenprobe: unveraendert -> alle drei gehen an die KI, keine Warnung', /Kein Echtgeld/.test(gk2.text) && !/ACHTUNG/.test(gk2.notiz));
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
