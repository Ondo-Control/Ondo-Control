/* ===================================================================================
   ONDO CORE - Lauf der Quellensuche (Ondo 7.12.2026: "Wenn die vorhandenen nicht reichen, muss er neue finden. Dafuer haben wir doch die Suche gebaut").
   Bisher gab es Luecken-Suche (Stufe 3) und Wissen holen (Stufe 5) nur als Module mit Tests; kein Lauf hat sie gestartet. Dieser Lauf schliesst das:
   1. Auftraege: aus generated/uneinigkeit.json (Uneinigkeit Core gegen Markt) UND aus generated/luecken.json (Fehleranalyse, bestaetigte Funde). Gibt es
      sonst nichts, bleibt der Gesamtauftrag "Welche Information kennt der Markt, die dem Core fehlt?" - der Core bleibt nie stehen.
   2. Suche in den freien Quellen (Zenodo, GitHub, Wikidata, OpenAlex; kostenlos, ohne KI). Alles Gefundene ist ein HINWEIS, kein Beleg.
   3. Je Hinweis mit maschinell bestaetigter Lizenz (Positivliste) wird die Lizenz auf der Seite selbst nachgelesen (lizenzPruefen).
   4. Bericht generated/suche.json: was gefunden, was geprueft, was fehlt (kein Schluessel im Bericht). Die AUFNAHME der Daten und der Merkmalsbau mit
      Pruefung (Zeitpruefung, Huerde) sind der naechste Schritt; er braucht Ondos Ja je Datensatz (Daten kommen ins Repo).
   Aufruf: node core/model/suche_lauf.js   (Netz noetig; faellt eine Quelle aus, laeuft der Core weiter)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var W=require('./wissen_holen.js'), QL=require('./quellen.js'), UN=require('./uneinigkeit.js'), LA=require('./lagen.js');
var MAX_AUFTRAEGE=6;
function lesen(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } }
/* Auftraege: Uneinigkeit zuerst, dann bestaetigte Luecken der Fehleranalyse; ohne beides der Gesamtauftrag */
function auftraege(un, luecken, lehren, spielLuecken){
  var a=((spielLuecken&&spielLuecken.auftraege)||[]).slice(0,2).concat(UN.auftraege(un||{ ausreichend:false }));   /* Luecken einzelner Spiele zuerst (eigene Suchwoerter) */
  ((luecken&&luecken.funde)||[]).slice(0,3).forEach(function(f){
    a.push({ schnitt:f.schnitt||f.name||'Luecke', wert:f.wert!=null?f.wert:(f.ergebnis||''), klasse:f.klasse||f.ergebnis||'alle', abweichung:f.abweichung!=null?f.abweichung:(f.abweichungProzentpunkte||0)/100, richtung:f.richtung||'Fehleranalyse: Modell liegt hier systematisch daneben', spiele:f.spiele||f.n||0, spur:'fehleranalyse' });
  });
  /* Lehren aus Spielen mit Status gilt: ihre Pruefaufgabe wird ein Suchauftrag (Ondo 7.12.: Lehren sollen die Suche selbst ausloesen) */
  var vorne=a.slice(0, MAX_AUFTRAEGE-2); a=vorne;
  (lehren||[]).filter(function(l){ return l && l.status==='gilt' && l.pruefauftrag; }).slice(0,2).forEach(function(l){
    a.push({ schnitt:String(l.pruefauftrag.frage||('Lehre '+l.nr)).slice(0,120), wert:'Lehre '+l.nr, klasse:'alle', abweichung:0, richtung:'Spiel-Lehre mit Status gilt: '+String(l.ursachenart||'Ursache offen'), spiele:0, spur:'lehre' });
  });
  return a.slice(0,MAX_AUFTRAEGE);
}
/* Auftrag 21.12.2026 (Punkt 12: aus Erfolgen und Misserfolgen die Suche verbessern). Gedaechtnis je Spur in generated/suche_erfahrung.json:
   auftraege = gestellte Suchauftraege, erfolge = Auftraege mit mindestens einem Kandidaten, dessen Lizenz auf der Seite bestaetigt ist, plus je eine
   Gutschrift, wenn eine so gefundene Quelle spaeter die Aufnahme besteht (aufgenommen.json) und wenn sie bestaetigt wird. Gewicht wie die Lernstrategie
   der Hypothesen: 2*(1+erfolge)/(2+auftraege); nach FLAUTE Auftraegen ohne Erfolg hoechstens 0,2, nie 0. Von MAX_AUFTRAEGE Plaetzen gehen
   MAX_AUFTRAEGE-1 nach Gewicht (bei gleichem Gewicht feste Reihenfolge wie bisher); EIN Platz geht an die Spur, die am laengsten nicht dran war -
   so bleibt keine Spur fuer immer draussen. Ohne Erfahrung bleibt die Auswahl genau wie bisher. Keine Uhr: gezaehlt wird in Laeufen. */
var FLAUTE=5;
function erfahrungLeer(){ return { schema:1, hinweis:'Gedaechtnis der Quellensuche je Spur (Zaehlwerte, keine Rohdaten).', laeufe:0, spuren:{}, quellen:{}, gutgeschrieben:{} }; }
function gewichte(erf){ var w={}; Object.keys((erf&&erf.spuren)||{}).forEach(function(s){ var e=erf.spuren[s]; w[s]=2*(1+e.erfolge)/(2+e.auftraege); if(e.auftraege>=FLAUTE && !(e.erfolge>0)) w[s]=Math.min(w[s],0.2); w[s]=Math.round(w[s]*1000)/1000; }); return w; }
function alleKandidaten(un, luecken, lehren, spielLuecken){
  var a=((spielLuecken&&spielLuecken.auftraege)||[]).slice().concat(UN.auftraege(un||{ ausreichend:false }));
  ((luecken&&luecken.funde)||[]).forEach(function(f){ a.push({ schnitt:f.schnitt||f.name||'Luecke', wert:f.wert!=null?f.wert:(f.ergebnis||''), klasse:f.klasse||f.ergebnis||'alle', abweichung:f.abweichung!=null?f.abweichung:(f.abweichungProzentpunkte||0)/100, richtung:f.richtung||'Fehleranalyse: Modell liegt hier systematisch daneben', spiele:f.spiele||f.n||0, spur:'fehleranalyse' }); });
  (lehren||[]).filter(function(l){ return l && l.status==='gilt' && l.pruefauftrag; }).forEach(function(l){ a.push({ schnitt:String(l.pruefauftrag.frage||('Lehre '+l.nr)).slice(0,120), wert:'Lehre '+l.nr, klasse:'alle', abweichung:0, richtung:'Spiel-Lehre mit Status gilt: '+String(l.ursachenart||'Ursache offen'), spiele:0, spur:'lehre' }); });
  return a;
}
function schl(x){ return x.spur+'|'+x.schnitt+'|'+x.wert; }
function auswahl(un, luecken, lehren, spielLuecken, erf){
  var basis=auftraege(un, luecken, lehren, spielLuecken);
  if(!erf || !Object.keys(erf.spuren||{}).length) return basis.map(function(x){ return Object.assign({ gewicht:1, platz:'Reihenfolge' }, x); });
  var w=gewichte(erf), drin={}, pool=basis.slice(); basis.forEach(function(x){ drin[schl(x)]=1; });
  alleKandidaten(un, luecken, lehren, spielLuecken).forEach(function(x){ if(!drin[schl(x)]){ drin[schl(x)]=1; pool.push(x); } });
  var m=pool.map(function(x,i){ return { x:x, i:i, w:w[x.spur]===undefined?1:w[x.spur] }; }).sort(function(a,b){ return (b.w-a.w)||(a.i-b.i); });
  var gew=m.slice(0, MAX_AUFTRAEGE-1), rest=m.slice(MAX_AUFTRAEGE-1), zul=function(s){ var e=erf.spuren[s]; return e?e.zuletzt:-1; };
  var spurenDrin={}; gew.forEach(function(e){ spurenDrin[e.x.spur]=1; });
  var frei=rest.filter(function(e){ return !spurenDrin[e.x.spur]; }), kand=(frei.length?frei:rest).slice().sort(function(a,b){ return (zul(a.x.spur)-zul(b.x.spur))||(a.i-b.i); })[0];
  return gew.map(function(e){ return Object.assign({ gewicht:e.w, platz:'Gewicht' }, e.x); }).concat(kand?[Object.assign({ gewicht:kand.w, platz:'laengste Pause' }, kand.x)]:[]);
}
/* Gedaechtnis nachfuehren: Gutschriften aus aufgenommen.json (frueher gefundene Quellen), dann die Auftraege dieses Laufs */
function erfahrungNach(erf, auf, erg, lizenzen, aufg){
  var e=JSON.parse(JSON.stringify(erf||erfahrungLeer())); e.spuren=e.spuren||{}; e.quellen=e.quellen||{}; e.gutgeschrieben=e.gutgeschrieben||{}; e.laeufe=(e.laeufe||0)+1;
  var sp=function(s){ return e.spuren[s]=e.spuren[s]||{ auftraege:0, erfolge:0, zuletzt:-1 }; };
  ((aufg&&aufg.modelle)||[]).forEach(function(m){ var s=e.quellen[m.quelle]; if(!s) return;
    [['aufgenommen', true], ['bestaetigt', m.status==='bestaetigt' || !!m.bestaetigung]].forEach(function(st){ var k=m.quelle+'|'+st[0]; if(st[1] && !e.gutgeschrieben[k]){ e.gutgeschrieben[k]=e.laeufe; sp(s).erfolge++; } }); });
  auf.forEach(function(a, i){ var z=sp(a.spur||'ohne'), ok=false; z.auftraege++; z.zuletzt=e.laeufe;
    erg.hinweise.forEach(function(h){ if(h.auftrag!==i || !W.brauchbar(h)) return; var l=lizenzen&&lizenzen[h.quelle]; if(l && l.ok){ ok=true; if(!e.quellen[h.quelle]) e.quellen[h.quelle]=a.spur||'ohne'; } });
    if(ok) z.erfolge++; });
  return e;
}
function ctxFuer(){
  var bekannt=[]; Object.keys(LA.MERKMALE).forEach(function(g){ LA.MERKMALE[g].forEach(function(n){ bekannt.push(n); }); });
  return { fachgebiet:'Fussball-Ergebnisse (Heimsieg/Remis/Auswaertssieg)', bekannt:bekannt, suchwoerter:['football','soccer','match'] };
}
/* Hinweise ohne Netz bewerten: zaehlen, Lizenz-Pruefung nur wenn seitenText geliefert wird */
function bericht(auf, erg, lizenzen){
  var br=erg.hinweise.filter(W.brauchbar);
  return { schema:1, auftraege:auf.map(function(x){ return { spur:x.spur, schnitt:x.schnitt, wert:x.wert, klasse:x.klasse, spiele:x.spiele, suchwoerter:x.suchwoerter||null, gewicht:x.gewicht, platz:x.platz }; }),
    hinweise:erg.hinweise.length, brauchbar:br.length, abgelehnt:erg.abgelehnt.length, fehler:erg.fehler,
    kandidaten:br.map(function(h){ var l=lizenzen&&lizenzen[h.quelle]; return { spur:(auf[h.auftrag]||{}).spur||null, name:h.name, quelle:h.quelle, lizenz:h.lizenzBehauptet, lizenzSeite:l?(l.ok?'auf der Seite bestaetigt':l.grund):'nicht geprueft', genanntVon:h.genanntVon, mehrfach:!!h.mehrfach, felder:h.felder }; }),
    nurLiteratur:erg.hinweise.filter(function(h){ return h.nurLiteratur; }).slice(0,10).map(function(h){ return { name:h.name, quelle:h.quelle }; }),
    hinweis:'Alles hier ist ein Hinweis, kein Beleg. Ein Datensatz wird erst Merkmal, wenn seine Lizenz auf der Seite steht, er ins Repo aufgenommen ist und das Merkmal die Zeit- und Huerdenpruefung besteht.' };
}
function text(b){
  if(!b) return 'Die Quellensuche ist noch nicht gelaufen.';
  var s='Ich habe '+b.auftraege.length+' Suchauftraege gestellt (Spuren: '+b.auftraege.map(function(x){ return x.spur; }).filter(function(v,i,a){ return a.indexOf(v)===i; }).join(', ')+') und '+b.hinweise+' Hinweise gefunden, davon '+b.brauchbar+' mit passender Lizenz.';
  if(b.fehler&&b.fehler.length) s+=' '+b.fehler.length+' Abruf(e) sind ausgefallen.';
  if(b.kandidaten.length) s+=' Kandidaten: '+b.kandidaten.slice(0,3).map(function(k){ return k.name; }).join('; ')+'.';
  return s+' Aufnahme und Pruefung als Merkmal sind der naechste Schritt.';
}
async function lauf(opt){
  opt=opt||{}; var hier=opt.hier||path.join(__dirname,'generated'), un=lesen(path.join(hier,'uneinigkeit.json')), lu=lesen(path.join(hier,'luecken.json'));
  var erf=opt.erfahrung!==undefined?opt.erfahrung:lesen(path.join(hier,'suche_erfahrung.json'));
  var sf=lesen(path.join(hier,'spielfehler_bericht.json')), auf=auswahl(un, lu, (sf&&sf.lehrenAusSpielen)||[], lesen(path.join(hier,'spiel_luecken.json')), erf), beschaffer=opt.beschaffer||QL.alle(opt.holer, process.env.GITHUB_TOKEN);
  var erg=await W.beschaffen(auf, beschaffer, ctxFuer(), { sparmodus:true, seed:7 });
  var lizenzen={}, holer=opt.seitenHoler||(async function(u){ var r=await fetch(u,{ headers:{ 'User-Agent':'ondo-control/1.0 (Forschungsprojekt)' } }); if(!r.ok) throw new Error('HTTP '+r.status); return (await r.text()).slice(0,200000); });
  for(var i=0;i<erg.hinweise.length;i++){ var h=erg.hinweise[i]; if(!W.brauchbar(h)) continue; try{ lizenzen[h.quelle]=W.lizenzPruefen(h, await holer(h.quelle)); }catch(e){ lizenzen[h.quelle]={ ok:false, grund:'Seite nicht lesbar: '+String(e&&e.message||e).slice(0,60) }; } }
  var b=bericht(auf, erg, lizenzen); b.text=text(b);
  b.erfahrung=erfahrungNach(erf, auf, erg, lizenzen, opt.aufgenommen!==undefined?opt.aufgenommen:lesen(path.join(hier,'aufgenommen.json')));
  b.gewichte=gewichte(b.erfahrung); b.auswahl=auf.map(function(a){ return { spur:a.spur, gewicht:a.gewicht, platz:a.platz }; });
  return b;
}
module.exports={ auftraege:auftraege, auswahl:auswahl, gewichte:gewichte, erfahrungNach:erfahrungNach, erfahrungLeer:erfahrungLeer, FLAUTE:FLAUTE, MAX_AUFTRAEGE:MAX_AUFTRAEGE, bericht:bericht, text:text, lauf:lauf };
if(require.main===module){
  lauf().then(function(b){ var erf=b.erfahrung; delete b.erfahrung; fs.writeFileSync(path.join(__dirname,'generated','suche.json'), JSON.stringify(b,null,1)+'\n'); fs.writeFileSync(path.join(__dirname,'generated','suche_erfahrung.json'), JSON.stringify(erf,null,1)+'\n');
    console.log('Suche: '+b.text+' Gewichte je Spur: '+(Object.keys(b.gewichte).map(function(k){ return k+' '+b.gewichte[k]; }).join(', ')||'noch keine Erfahrung')+'.'); }).catch(function(e){ console.error('Quellensuche fehlgeschlagen: '+(e&&e.message||e)); process.exit(0); });
}
