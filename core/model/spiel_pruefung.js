/* ===================================================================================
   ONDO CORE - Pruefung je Spiel (13.12.2026, Ondo: "Er soll selbst herausfinden, welche Parameter fehlen - nicht aus deiner Liste").
   Jeder Tipp prueft sein Spiel einzeln. Es gibt KEINE vorgegebene Liste von Informationen. Zwei Wege, beide vom Core selbst:
     1. Quellen, die der Core selbst angenommen oder gesammelt hat (aufgenommen.json, Sammelberichte mit "quelle"): hat DIESES Spiel
        dort keinen Wert, fehlt dem Tipp diese Information. Die Liste waechst mit jeder Quelle, die der Core findet.
     2. Fehlerkarte (fehlerlogik.js): Der Core hat seine vergangenen Spiele selbst in Gruppen aehnlicher Lagen geteilt und weiss, in welchen
        Gruppen er nachweislich oefter ueberrascht wurde, als er selbst erwartet hat. Faellt das Spiel in so eine Gruppe, fehlt ihm eine
        Information, die er noch nicht kennt. Suchwoerter dafuer leitet er aus der Gruppe ab (Ligen, in denen sie liegt).
   Dazu: Lage mit bestaetigter Schwaeche (Spiel-Lehren), Prozentband mit bestaetigter Abweichung (Fehler-Logik), duenne Ergebnisdaten.
   Jede Luecke wird ein Suchauftrag (generated/spiel_luecken.json -> suche_lauf.js). Die Zahl des Tipps aendert diese Pruefung nicht.
   =================================================================================== */
/* q = { datum, hk, gk, p, belastbar, schwaechen }, w = { quellen:[{ name, hat, suchwoerter }], gruppe, baender } */
function pruefen(q, w){
  w=w||{}; var fehlt=[], gruende=[], punkte=0;
  (w.quellen||[]).forEach(function(s){ if(!s.hat){ fehlt.push({ art:'quelle', name:s.name, suchwoerter:s.suchwoerter||['football',s.name,'data'] }); punkte+=1; gruende.push('fehlt: '+s.name); } });
  if(w.gruppe && w.gruppe.auffaellig){ fehlt.push({ art:'unbekannt', name:'unbekannte Information (Lage-Gruppe '+w.gruppe.nr+')', suchwoerter:w.gruppe.suchwoerter, gruppe:w.gruppe.nr }); punkte+=3;
    gruende.push('In Spielen wie diesem ('+w.gruppe.n+' fruehere, v. a. '+(w.gruppe.ligenNamen||w.gruppe.hauptligen).join(', ')+') lag ich nachweislich oefter daneben, als ich selbst erwartet habe (z '+w.gruppe.z+') - mir fehlt dort eine Information, die ich noch nicht kenne'); }
  if(q.belastbar===false){ fehlt.push({ art:'daten', name:'Ergebnisdaten beider Mannschaften', suchwoerter:['football','results','data'] }); punkte+=2; gruende.push('fehlt: genug Ergebnisdaten beider Mannschaften'); }
  if(q.schwaechen && q.schwaechen.length){ punkte+=3; gruende.push('Lage mit bestaetigter Schwaeche: '+q.schwaechen.map(function(s){ return typeof s==='string'?s:(s.text||s.hinweis||'Schwaeche'); }).join('; ')); }
  (w.baender||[]).forEach(function(b){ var p=q.p[b.i]; if(p>=b.von && p<b.bis){ punkte+=2; gruende.push('Prozentband mit bestaetigter Abweichung: '+b.text); } });
  return { vertrauen:punkte>=4?'niedrig':(punkte>=2?'mittel':'hoch'), fehlt:fehlt, gruende:gruende };
}
/* Luecken aller Spiele zaehlen -> Suchauftraege (Format von suche_lauf.js, Spur 'spiel-luecke'), unbekannte zuerst, dann groesste */
function luecken(ergebnisse){
  var z={}, info={}; ergebnisse.forEach(function(e){ (e.fehlt||[]).forEach(function(f){ z[f.name]=(z[f.name]||0)+1; info[f.name]=f; }); });
  var auftraege=Object.keys(z).sort(function(a,b){ return ((info[b].art==='unbekannt')-(info[a].art==='unbekannt')) || z[b]-z[a]; }).map(function(n){
    return { schnitt:'Spiel-Luecke: '+n, wert:n, klasse:'alle', abweichung:0, richtung:'In '+z[n]+' kommenden Spielen fehlt mir das', spiele:z[n], spur:'spiel-luecke', art:info[n].art, suchwoerter:info[n].suchwoerter }; });
  var v={}; ergebnisse.forEach(function(e){ v[e.vertrauen]=(v[e.vertrauen]||0)+1; });
  var text='Pruefung je Spiel ('+ergebnisse.length+' kommende Spiele): Vertrauen hoch '+(v.hoch||0)+', mittel '+(v.mittel||0)+', niedrig '+(v.niedrig||0)+'. '+(auftraege.length?'Es fehlt: '+auftraege.map(function(a){ return a.wert+' ('+a.spiele+' Spiele)'; }).join('; ')+'. Daraus werden Suchauftraege.':'Keine Luecke.');
  return { schema:2, spiele:ergebnisse.length, vertrauen:v, fehlend:z, auftraege:auftraege, text:text };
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
function woerter(name){ return ['football'].concat(String(name).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).slice(0,2)).concat(['data']); }
/* Quellen, die der Core selbst angenommen oder gesammelt hat, fuer ein Spiel: [{ name, hat }]
   modelle: aufgenommen.modelle (teamStand oder spielWerte); sammeln: [{ name, keys:{ 'datum|hk|gk':1 } } oder { name, teams:{ key:1 } }] */
function quellenFuer(datum, hk, gk, modelle, sammeln){
  var k=datum+'|'+hk+'|'+gk, out=[], gesehen={};
  (modelle||[]).forEach(function(m){ var name=m.quelle||m.datei; if(gesehen[name]) return; gesehen[name]=1;
    var hat=m.spielWerte ? !!m.spielWerte[k] : (m.merkmale||[]).every(function(n){ var ts=m.teamStand&&m.teamStand[n]; return ts && ts[hk]!==undefined && ts[gk]!==undefined; });
    out.push({ name:name, hat:hat, suchwoerter:woerter(name) }); });
  (sammeln||[]).forEach(function(s){ if(gesehen[s.name]) return; gesehen[s.name]=1;
    out.push({ name:s.name, hat:s.keys ? !!s.keys[k] : !!(s.teams && s.teams[hk] && s.teams[gk]), suchwoerter:woerter(s.name) }); });
  return out;
}
module.exports={ pruefen:pruefen, luecken:luecken, baenderAus:baenderAus, quellenFuer:quellenFuer };
