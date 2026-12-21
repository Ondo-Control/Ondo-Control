/* ===================================================================================
   ONDO CORE - Kreislauf selbst gefundener Quellen (Auftrag 1.4 vom 20.12.2026). Bisher endete der Weg einer gefundenen Quelle als
   'kandidat' in aufgenommen.json; bestaetigung.js listete sie nur auf. Hier wird er geschlossen:
     Luecke erkennen (fehleranalyse/spiel_pruefung) -> Quelle suchen (suche_lauf) -> Lizenz auf der Seite pruefen (suche_lauf) ->
     Daten zuordnen und Merkmal pruefen (aufnahme.datei) -> [ab hier dieses Modul, in jedem Tageslauf]
     1. Vorab-Archiv: fuer kommende Spiele wird der Wert der Quelle VOR dem Anstoss festgehalten (quellen_archiv.json, nie ueberschrieben).
     2. Unabhaengige Bestaetigung (bestaetigung.lauf, gruppensequenziell, Pruefbuch): gelernt wird auf freien Spielen vor 'unbekanntAb' (Werte
        aus der Quelle, nur aus Spielen vor dem jeweiligen Spieltag gebaut), gemessen NUR an freien Spielen ab 'unbekanntAb' mit vorab
        archiviertem Wert. Bestaetigt -> status 'bestaetigt'; verworfen -> neue Runde (bleibt Kandidat, nur Spiele nach dem Tag der Ablehnung,
        eigener Pruefbuch-Versuch; die Ablehnung steht in runden).
     3. Anwenden: das Modell der Quelle wird auf dem Lernbestand der Produktion neu trainiert (zweistufig) - mit den Gruppen der Produktion UND
        allen uebernommenen Lage-Erkenntnissen UND der Quelle. So ueberschreibt es keine gelernte Erkenntnis; prognose.js setzt es nur ein,
        wenn es alle Merkmale des benutzten Produktionsmodells enthaelt (aufnahme.vorhersageErweitert), sonst steht der Grund im Tipp.
     4. Wirkungskontrolle (bestaetigung.wirkungskontrolle): in jedem neuen Block freier Spiele nach der Bestaetigung; schaedlich -> verworfen.
   Faellt der Abruf einer Quelle aus, bleibt alles Gespeicherte unveraendert (nur ein Vermerk). Rohdaten bleiben im Lauf; ins Repo kommen nur
   abgeleitete Zahlen. Reine Funktionen; das Netz bedient aufnahme_lauf.js.
   =================================================================================== */
var AU=require('./aufnahme.js'), LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), LF=require('./lernfreigabe.js'), B=require('./bestaetigung.js'), ERK=require('./erkenntnisse.js');
function hash(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
function schluessel(m){ return m.quelle+'|'+m.datei; }
function gruppe(m){ return 'quelle_'+hash(schluessel(m)); }
function naechsterTag(d){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+1); return t.toISOString().slice(0,10); }
function tage(a,b){ return (Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000; }
function leer(){ return { schema:1, hinweis:'Werte selbst gefundener Quellen fuer kommende Spiele, festgehalten VOR dem Anstoss (erstelltAm < Spieltag); nie ueberschrieben. Nur abgeleitete Zahlen.', quellen:{} }; }
/* CSV-Text -> Merkmalsbau (zeitpunkttreu: nur Spiele vor dem Spieltag; zeitFehler muss 0 sein) */
function bauen(text, schl){
  var tab=AU.csvLesen(text), sp=AU.spalten(tab.kopf);
  if(!sp.ok) return { fehler:'Spalten fuer Datum, Heim und Gast nicht erkannt' };
  var b=AU.merkmaleBauen(tab, sp, schl);
  if(b.zeitFehler) return { fehler:'Zeitpruefung: '+b.zeitFehler+' Eintraege nicht vor dem Spieltag' };
  return b;
}
/* 1. Vorab-Archiv: kommende = [{ liga, datum, heimKey, gastKey }]. Nur Spiele nach heute, nur frische Staende (AU.MAX_ALTER), bestehende Werte bleiben. */
function archivieren(qa, m, bau, kommende, heute){
  var e=(qa.quellen[schluessel(m)]=qa.quellen[schluessel(m)]||{ werte:{} }), neu=0;
  (kommende||[]).forEach(function(k){
    if(!(k.datum>heute)) return;
    var key=k.datum+'|'+k.heimKey+'|'+k.gastKey; if(e.werte[key]) return;
    if(!bau.stand || tage(bau.stand, k.datum)>AU.MAX_ALTER || tage(bau.stand, k.datum)<0) return;
    var w={}, ok=true;
    m.merkmale.forEach(function(n){ var ts=bau.teamStand[n.slice(3)]; if(!ts || ts[k.heimKey]===undefined || ts[k.gastKey]===undefined){ ok=false; return; } w[n]=Math.round((ts[k.heimKey]-ts[k.gastKey])*1000)/1000; });
    if(ok){ e.werte[key]={ erstelltAm:heute, liga:k.liga, werte:w }; neu++; }
  });
  return neu;
}
/* 2. Zeilen mit Werten der Quelle (Auftrag 2.2 vom 21.12.2026: zeitpunkttreu belegt):
   - Liegt ein vorab archivierter Wert vor (erstelltAm vor dem Spieltag), gilt IMMER er - nie ein spaeter aus der (womoeglich veraenderten) Datei
     nachgerechneter Wert.
   - Ein aus der Datei gebauter Wert (Merkmalsbau, nur Eintraege vor dem Spieltag) gilt nur fuer Spiele vor 'ab' UND bis zum ersten Archivtag
     der Quelle. Ab dem ersten Archivtag haette jeder Wert vorab festgehalten werden koennen; fehlt er im Archiv, ist seine zeitliche
     Verfuegbarkeit nicht belegt und das Spiel faellt weg.
   - Ab 'ab' zaehlen NUR vorab archivierte Werte. Zeilen ohne Wert fallen weg. */
function ersterArchivtag(e){ var t=null; Object.keys(e).forEach(function(k){ var a=e[k]; if(a && a.erstelltAm && (!t || a.erstelltAm<t)) t=a.erstelltAm; }); return t; }
function zeilenFuer(alle, m, bau, qa, ab){
  var e=((qa.quellen[schluessel(m)])||{ werte:{} }).werte, erst=ersterArchivtag(e), out=[];
  alle.forEach(function(z){
    var key=z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey, w=null, a=e[key];
    if(a && a.erstelltAm<z.r.datum) w=a.werte;
    else if(z.r.datum<ab && (!erst || z.r.datum<=erst)) w=bau.jeSpiel[key];
    if(!w) return;
    var x=Object.assign({}, z.x); m.merkmale.forEach(function(n){ x[n]=typeof w[n]==='number'?w[n]:0; });
    out.push({ r:z.r, y:z.y, x:x, mitAufst:z.mitAufst });
  });
  return out;
}
/* Uebernommene Erkenntnisse, die die Produktion benutzt (gleiche Auswahl wie lagen_produktion.js): Lagen (defs) und Quellengruppen (gruppen) */
function erkenntnisAuswahl(erk){
  var QA=require('./quellenarchiv.js'), FM=require('./fachmodul.js').aktiv(), verb=QA.ausgeschlosseneSpalten(LA.MERKMALE);
  var akt=((erk&&erk.aktiv)||[]).filter(function(e){ return e.herkunft!=='tageslauf' && !(e.uebernahme && e.uebernahme.uebernommen===false) && !(e.def && verb.indexOf(e.def.dimension)>=0); });
  return { defs:akt.filter(function(e){ return (e.art||'lage')!=='quelle' && e.def; }).map(function(e){ return e.def; }),
           gruppen:akt.filter(function(e){ return e.art==='quelle' && !QA.NICHT_VORAB[e.gruppe] && FM.gruppen.indexOf(e.gruppe)>=0; }).map(function(e){ return e.gruppe; }) };
}
/* 3. Modell zum Anwenden: Lernbestand der Produktion (vor dem Stichtag + freigegebene, bis heute), Gruppen der Produktion + alle uebernommenen
   Erkenntnisse + die Quelle; zweistufig wie die Produktion. So enthaelt es jede gelernte Erkenntnis und ueberschreibt keine. */
function anwendenModell(m, bau, qa, ctx, erk, opt, heute){
  var vers=ctx.vers, idx=ctx.idx, ea=erkenntnisAuswahl(erk), defs=ea.defs, g=gruppe(m);
  var basisLern=ctx.alleZeilen.filter(function(z){ return typeof z.y==='number' && z.y>=0 && !z.r.zusatz && (!heute || z.r.datum<=heute) && ((z.r.datum<vers.stichtag && (z.r.rolle==='lernen'||z.r.rolle==='pruefen')) || (z.r.datum>=vers.stichtag && LF.frei(z.r, vers, idx))); });
  LF.sperre([basisLern], vers, idx);
  var lern=zeilenFuer(basisLern, m, bau, qa, '9999-12-31');   /* archivierte Werte haben Vorrang; nachgerechnete nur bis zum ersten Archivtag */
  if(defs.length) lern=ERK.markieren(lern, defs);
  var M=ERK.merkmale(LA.MERKMALE, defs); M[g]=m.merkmale.slice();
  var gr=ctx.basis.concat(ea.gruppen.filter(function(x){ return ctx.basis.indexOf(x)<0; })).concat(defs.map(function(d){ return d.name; })).concat([g]);
  var zs=LL.zweistufig(lern, gr, Object.assign({}, opt||LL.TRAINING_PRODUKTION||LL.TRAINING, { merkmale:M })), mm=zs.modell;
  return { namen:mm.namen, standardisierung:mm.standardisierung, gewichte:mm.gewichte, trainingsspiele:lern.length, gewichtsspiele:mm.rundenwahl&&mm.rundenwahl.gewichtsspiele, runde:mm.runde, gruppen:gr, erkenntnisse:defs.map(function(d){ return d.id||d.name; }), am:heute||null };
}
/* Ein Tagesschritt fuer ein Modell der Liste aufgenommen.modelle. text: CSV der Quelle (oder null bei Ausfall). ctx: kontextLaden() plus vers, idx.
   kommende: kommende Spiele. buch: Pruefbuch. Aendert m und qa; gibt einen Bericht zurueck. */
function schritt(m, text, ctx, qa, buch, heute, kommende, erk, opt){
  var ber={ quelle:schluessel(m), statusVorher:m.status };
  if(m.status!=='kandidat' && m.status!=='bestaetigt'){ ber.grund='Status '+m.status+': nichts zu tun'; return ber; }
  if(m.lizenzSeite && m.lizenzSeite!=='auf der Seite bestaetigt'){ ber.grund='Lizenz nicht auf der Seite bestaetigt - nicht benutzt'; return ber; }
  if(text===null || text===undefined){ m.letzterAusfall=heute; ber.grund='Abruf ausgefallen - gespeicherte Werte, Modell und Status bleiben unveraendert'; return ber; }
  var bau=bauen(text, ctx.schluessel);
  if(bau.fehler){ m.letzterAusfall=heute; ber.grund=bau.fehler+' - gespeicherte Werte bleiben unveraendert'; return ber; }
  ber.archiviert=archivieren(qa, m, bau, kommende, heute);
  var vers=ctx.vers, idx=ctx.idx, g=gruppe(m), M={}; M[g]=m.merkmale.slice();
  var mitErg=ctx.alleZeilen.filter(function(z){ return typeof z.y==='number' && z.y>=0 && !z.r.zusatz; }), kand={ gruppe:g, M:M };
  if(m.status==='kandidat'){
    var ab=m.unbekanntAb||vers.stichtag, Z=zeilenFuer(mitErg, m, bau, qa, ab);
    var r=B.lauf([{ id:'quelle:'+schluessel(m), ab:ab, zeilen:Z, kand:kand }], ctx.basis, vers, buch, heute, opt, idx), x=r.ergebnisse[0];
    m.bestaetigungsstand=r.stand[0]&&r.stand[0].stand; ber.stand=m.bestaetigungsstand;
    if(x && x.entscheidung && x.entscheidung!=='laufend'){   /* auch eine frueher gerechnete, noch nicht eingetragene Entscheidung */
      if(x.entscheidung==='bestaetigt'){ m.status='bestaetigt'; m.bestaetigung={ am:heute, blick:x.blick, z:x.z, grenze:x.grenze, vorsprung:x.vorsprung, spiele:x.spiele, pruefbuchVersuch:x.pruefbuchVersuch||null }; m.wirkungSeit=heute; }
      else {   /* Auftrag 21.12.2026: eine abgelehnte Quelle sperrt sich nicht fuer immer. Die naechste Runde zaehlt nur Spiele nach heute,
                  mit eigenem Pruefbuch-Versuch (neues unbekanntAb = neue Kennung, eigenes Alpha); die Regel selbst bleibt unveraendert. */
        m.verworfen={ am:heute, grund:'unabhaengige Bestaetigung: '+x.entscheidung+' (Blick '+x.blick+', z '+x.z+')' };
        m.runden=m.runden||[]; m.runden.push({ am:heute, unbekanntAb:ab, pruefbuchVersuch:x.pruefbuchVersuch||null, ergebnis:'abgelehnt: '+x.entscheidung+' (Blick '+x.blick+', z '+x.z+')', neueRundeAb:naechsterTag(heute) });
        m.unbekanntAb=naechsterTag(heute); delete m.letzterBlick; delete m.bestaetigungsstand; ber.neueRunde=m.unbekanntAb; }
    } else if(x) m.letzterBlick={ blick:x.blick, z:x.z, grenze:x.grenze, entscheidung:x.entscheidung };
  } else {
    var Zk=zeilenFuer(mitErg, m, bau, qa, m.wirkungSeit), wk=B.wirkungskontrolle(Zk, ctx.basis, kand, m.wirkungSeit, vers, opt, idx, m.wirkung||[]);
    m.wirkung=wk.bloecke; ber.wirkung={ freieSpiele:wk.freieSpiele, bloecke:wk.bloecke.length };
    if(wk.schaedlich){ var b=wk.bloecke[wk.bloecke.length-1]; m.status='verworfen (schaedlich)'; m.verworfen={ am:heute, grund:'Wirkungskontrolle: Block '+b.block+' signifikant schaedlich (z '+b.z+')' }; }
  }
  if(m.status==='bestaetigt'){   /* anwenden: Modell mit Produktion + Erkenntnissen + Quelle, frischer Mannschaftsstand */
    m.modell=anwendenModell(m, bau, qa, ctx, erk, opt, heute); m.stand=bau.stand;
    m.teamStand={}; m.merkmale.forEach(function(n){ m.teamStand[n]=bau.teamStand[n.slice(3)]||{}; });
  }
  ber.status=m.status; return ber;
}
module.exports={ leer:leer, bauen:bauen, archivieren:archivieren, zeilenFuer:zeilenFuer, ersterArchivtag:ersterArchivtag, anwendenModell:anwendenModell, erkenntnisAuswahl:erkenntnisAuswahl, schritt:schritt, gruppe:gruppe, schluessel:schluessel };
