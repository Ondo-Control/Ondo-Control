var F=require('../core/model/fachmodul_finanzen.js'), V=require('../core/model/fachmodul.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
t('Finanzen ist angelegt, aber nicht bereit', F.name==='finanzen' && F.bereit===false);
t('Nicht im Fachmodul-Verzeichnis (Kern kann es nicht versehentlich laden)', V.namen().indexOf('finanzen')<0);
t('Ohne Daten kein Fall und kein Tipp (Punkt 7: faelleBauen ohne Kurse liefert nichts, es erfindet keinen Fall)', (function(){ try{ var f=F.faelleBauen([],{}); return Array.isArray(f) && f.length===0; }catch(e){ return false; } })());
t('Jede Datenquelle hat Lizenz und Status, keine ist freigegeben', F.datenKandidaten.every(function(d){ return d.lizenz && d.status && !/freigegeben$/.test(d.status); }));
t('Fussball bleibt das aktive Fachmodul', !!V.aktiv() && V.namen().join()==='fussball');
console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
