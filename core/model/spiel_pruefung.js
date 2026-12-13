/* ===================================================================================
   ONDO CORE - Pruefung je Spiel (13.12.2026). Jeder Tipp prueft sein Spiel einzeln:
     - Welche Information, die der Core kennt, fehlt fuer DIESES Spiel? (Aufstellung/Ausfaelle, Aufmerksamkeit,
       belastbare Ergebnisdaten beider Mannschaften)
     - Liegt das Spiel in einer Lage mit bestaetigter Schwaeche (Spiel-Lehren) oder in einem Prozentband, dessen
       Abweichung bestaetigt ist (Fehler-Logik)?
     - Daraus: Vertrauen hoch / mittel / niedrig mit Gruenden.
   Jede fehlende Information wird gezaehlt und als Suchauftrag mit eigenen Suchwoertern weitergegeben
   (generated/spiel_luecken.json -> suche_lauf.js). Die Zahl des Tipps aendert diese Pruefung nicht; sie sagt, wie sehr man ihr trauen kann
   und was der Core als Naechstes beschaffen muss.
   =================================================================================== */
var INFO={
  aufstellung:{ name:'Aufstellung und Ausfaelle', suchwoerter:['football','lineups','injuries','dataset'], gewicht:2 },
  aufmerksamkeit:{ name:'Aufmerksamkeit (Wikipedia-Aufrufe)', suchwoerter:['football','club','attention','dataset'], gewicht:1 },
  ergebnisse:{ name:'genug Ergebnisdaten beider Mannschaften', suchwoerter:['football','results','lower','leagues','dataset'], gewicht:2 }
};
/* q = { datum, hk, gk, p:[h,d,a], belastbar, schwaechen }, quellen = { bsdKommend:{key:1}, wikiTeams:{key:1}, baender:[{ i, von, bis, z }] } */
function pruefen(q, quellen){
  quellen=quellen||{}; var fehlt=[], gruende=[], punkte=0, key=q.datum+'|'+q.hk+'|'+q.gk;
  if(!(quellen.bsdKommend && quellen.bsdKommend[key])) fehlt.push('aufstellung');
  if(!(quellen.wikiTeams && quellen.wikiTeams[q.hk] && quellen.wikiTeams[q.gk])) fehlt.push('aufmerksamkeit');
  if(q.belastbar===false) fehlt.push('ergebnisse');
  fehlt.forEach(function(f){ punkte+=INFO[f].gewicht; gruende.push('fehlt: '+INFO[f].name); });
  if(q.schwaechen && q.schwaechen.length){ punkte+=3; gruende.push('Lage mit bestaetigter Schwaeche: '+q.schwaechen.map(function(s){ return typeof s==='string'?s:(s.text||s.hinweis||'Schwaeche'); }).join('; ')); }
  (quellen.baender||[]).forEach(function(b){ var p=q.p[b.i]; if(p>=b.von && p<b.bis){ punkte+=2; gruende.push('Prozentband mit bestaetigter Abweichung: '+b.text); } });
  var vertrauen=punkte>=4?'niedrig':(punkte>=2?'mittel':'hoch');
  return { vertrauen:vertrauen, fehlt:fehlt, gruende:gruende };
}
/* Luecken aller Spiele zaehlen -> Suchauftraege (Format von suche_lauf.js, Spur 'spiel-luecke') */
function luecken(ergebnisse){
  var z={}; ergebnisse.forEach(function(e){ (e.fehlt||[]).forEach(function(f){ z[f]=(z[f]||0)+1; }); });
  var auftraege=Object.keys(z).sort(function(a,b){ return z[b]-z[a]; }).map(function(f){ return { schnitt:'Spiel-Luecke: '+INFO[f].name, wert:f, klasse:'alle', abweichung:0, richtung:'In '+z[f]+' kommenden Spielen fehlt mir diese Information', spiele:z[f], spur:'spiel-luecke', suchwoerter:INFO[f].suchwoerter }; });
  var v={}; ergebnisse.forEach(function(e){ v[e.vertrauen]=(v[e.vertrauen]||0)+1; });
  var text='Pruefung je Spiel ('+ergebnisse.length+' kommende Spiele): Vertrauen hoch '+(v.hoch||0)+', mittel '+(v.mittel||0)+', niedrig '+(v.niedrig||0)+'. '+(auftraege.length?'Es fehlt: '+auftraege.map(function(a){ return INFO[a.wert].name+' ('+a.spiele+' Spiele)'; }).join('; ')+'. Daraus werden Suchauftraege.':'Keine Luecke.');
  return { schema:1, spiele:ergebnisse.length, vertrauen:v, fehlend:z, auftraege:auftraege, text:text };
}
/* Bestaetigte Abweichungs-Baender aus fehlerlogik.json */
function baenderAus(fl){
  var out=[]; var a=fl&&fl.bewertung&&fl.bewertung.arten&&fl.bewertung.arten['kalibrierung-band-abweicht'];
  ((a&&a.tests)||[]).filter(function(t){ return t.bestaetigt; }).forEach(function(t){
    var m=/^(Heimsieg|Remis|Auswaertssieg) (\d+)-(\d+) %$/.exec(t.frage||''); if(!m) return;
    out.push({ i:['Heimsieg','Remis','Auswaertssieg'].indexOf(m[1]), von:Number(m[2])/100, bis:(Number(m[3])+1)/100, text:t.frage+': behauptet '+Math.round(t.behauptet*100)+' %, eingetreten '+Math.round(t.echt*100)+' %' });
  });
  return out;
}
module.exports={ pruefen:pruefen, luecken:luecken, baenderAus:baenderAus, INFO:INFO };
