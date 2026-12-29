/* ===================================================================================
   ONDO CORE - Herausforderer im laufenden Betrieb (Ondo F2/F3, 20.12.2026).
   Jeden Tag, nach prognose.js und vor dem zweiten Aufruf von prognose_archiv.js:
     1. Lernen: Jedes alternative Verfahren wird mit demselben freien Bestand trainiert wie die Produktion
        (Spiele vor dem Stichtag + freigegebene neue Spiele, lernfreigabe.js; der versiegelte Block bleibt draussen).
     2. Tippen: Fuer jedes Spiel in prognose.json kommt je Verfahren eine Wahrscheinlichkeit dazu (spiel.alternativen).
        prognose_archiv.js legt sie zusammen mit dem Tipp des Cores unveraenderlich vor dem Spiel ab.
     3. Vergleichen: An freigegebenen, ausgewerteten Spielen (vorab archiviert, Ergebnis da, ab der Lernfreigabe) wird jedes Verfahren gegen
        den Tipp des Cores verglichen, gruppensequenziell wie bestaetigung.js (Blick je 500 Spiele, hoechstens 8 Blicke, exakte Grenzen,
        nicht bindender Abbruch ab Blick 4 bei z < 0). Je Vergleichsgruppe EIN Pruefbuch-Versuch (Art 'herausforderer'), Testzahl = Zahl der Verfahren.
     4. Uebernehmen: Ist ein Verfahren bestaetigt, tippt der Core ab dann mit ihm (spiel.prognose = Wahrscheinlichkeit des Verfahrens, der alte
        Tipp steht in spiel.ohneUebernahme). Danach beginnt eine neue Vergleichsgruppe gegen den neuen Stand.
   VERFAHREN (fest, vorab):
     A     alle bekannten Merkmalsgruppen gemeinsam, lineares Modell (im Verfahrensvergleich 2017-2025 vorn, 2012-2016 nicht bestaetigt)
     F     Mittel aus A und Entscheidungsbaeumen auf den Logits von A (baeume.js)
     Bzz   A plus Bzzoiro: Stammspieler in der vorab vorausgesagten Startelf und gemeldete Ausfaelle von Stammspielern (bsd_merkmale.js), als
           Zusatzstufe (zusatz.js). Werte kommender Spiele stehen nach dem Tippen in spiel.x und damit im Archiv (abgeleitete Zahlen, keine Rohdaten).
     Kw2   A plus Marktwerte der Kader (kaderwert.js), ebenfalls als Zusatzstufe. Werte kommender Spiele genau wie im Nachweis (Versuch 17):
           Startelf des vorigen Ligaspiels und Spieltagskader der letzten 90 Tage (bsd_marktwerte.js).
   Ersetzt am 29.12.2026 (Auftrag Ondo): Kw (Fassung 1). Seine Werte kommender Spiele wichen vom Nachweis ab (vorausgesagte Elf, ganzer Kader, doppelte Spiele).
   Seine Wahrscheinlichkeiten und Werte bleiben unveraendert im Archiv, werden aber nicht mehr verglichen und nicht zum Lernen benutzt.
     Bzz und Kw: Ein Spiel ohne Wert ist "fehlend", nicht 0. Es bekommt genau die Wahrscheinlichkeit von A.
   Ersetzt am 28.12.2026: Absd (Fehler: fehlende Werte wurden als 0 gelernt, dadurch viel zu grosse Ausschlaege bei wenigen Spielen mit Werten). Seine
   alten Wahrscheinlichkeiten bleiben unveraendert im Archiv, werden aber nicht mehr verglichen.
   Kein Netz, keine Uhr im Rechenteil.
   Aufruf: node core/model/herausforderer.js [--bsd-cache <ordner>]
   =================================================================================== */
var fs=require('fs'), path=require('path');
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), BA=require('./baeume.js'), LF=require('./lernfreigabe.js'), B=require('./bestaetigung.js'), PB=require('./pruefbuch.js'), QA=require('./quellenarchiv.js'), ZU=require('./zusatz.js'), KW=require('./kaderwert.js');
var K=3, MODELL='herausforderer-v2', BSD=['dq_bsd_stamm','dq_bsd_fehlt'];
var VERFAHREN=[
  { id:'A', name:'alle bekannten Merkmale gemeinsam (linear)' },
  { id:'F', name:'Mittel aus A und Entscheidungsbaeumen auf A' },
  { id:'Bzz', name:'A plus Bzzoiro-Aufstellung und -Ausfaelle (Zusatzstufe, fehlend ist nicht 0)' },
  { id:'Kw2', name:'A plus Marktwerte der Kader, Rechnung wie im Nachweis (Zusatzstufe)' }
];
/* Feste Einheiten und Vorannahmen, vorab festgelegt (28.12.2026): ein Stammspieler mehr oder weniger. Streuung 0,02 je Spieler nach der Groessenordnung,
   die der Transfermarkt-Bestand (CC0, sieben Core-Laender 2017-2025) fuer Stammspieler in der Startelf zeigt (0,01 bis 0,02). */
var SPEC_BSD=[{ name:'dq_bsd_stamm', einheit:1, tau:0.02 }, { name:'dq_bsd_fehlt', einheit:1, tau:0.02 }];
function runden(x,n){ var f=Math.pow(10,n===undefined?4:n); return Math.round(x*f)/f; }
function bekannteGruppen(){ return LA.FACHMODUL.gruppen.filter(function(g){ return !QA.NICHT_VORAB[g] && !QA.ARCHIV[g]; }); }
function merkmale(){ return Object.assign({}, LA.MERKMALE); }
function schluessel(r){ return r.datum+'|'+r.heimKey+'|'+r.gastKey; }
/* Freier Lernbestand wie die Produktion (lagen_produktion.js) */
function lernbestand(zeilen, heute, vers, idx){
  var st=vers.stichtag, out=zeilen.filter(function(z){ return !z.r.zusatz && z.r.datum<=heute && ((z.r.datum<st && (z.r.rolle==='lernen'||z.r.rolle==='pruefen')) || (z.r.datum>=st && LF.frei(z.r, vers, idx))); });
  LF.sperre([out], vers, idx);
  return out;
}
/* Werte einer Quelle zu einer Lernzeile: aus werte (historisch bzw. Archiv), sonst aus z.x; nur echte Zahlen, sonst null = fehlend (NIE 0) */
function werteVon(z, werte, namen){ var w=(werte&&werte[schluessel(z.r)])||{}, o={}, da=false; namen.forEach(function(n){ var v=ZU.zahl(w[n])?w[n]:(z.x?z.x[n]:undefined); if(ZU.zahl(v)){ o[n]=v; da=true; } }); return da?o:null; }
function matrix(zeilen, namen){ var n=zeilen.length, D=namen.length, X=new Float64Array(n*D); zeilen.forEach(function(z,i){ for(var d=0; d<D; d++){ var v=z.x[namen[d]]; X[i*D+d]=(typeof v==='number'&&isFinite(v))?v:0; } }); return X; }
function logitsVon(ls, zeilen){ var F=new Float64Array(zeilen.length*K); zeilen.forEach(function(z,i){ var v=LA.vorhersage(ls, z.x); for(var k=0;k<K;k++) F[i*K+k]=Math.log(Math.max(1e-12,v[k])); }); return F; }
/* Auftrag 2.3 (21.12.2026): bestaetigtes Wissen bleibt beim Verfahrenswechsel erhalten. Jedes Verfahren lernt mit denselben uebernommenen
   Erkenntnissen wie die Produktion (gleiche Auswahl: quellen_kreis.erkenntnisAuswahl = Filter von lagen_produktion.js): Lagen als Merkmal 1/0,
   uebernommene Quellengruppen als ganze Gruppe. So enthalten A, F, Bzz und Kw jede Erkenntnis, die im Tipp des Cores steht. */
function wissen(erk){ var ea=require('./quellen_kreis.js').erkenntnisAuswahl(erk); return { defs:ea.defs, gruppen:ea.gruppen }; }
function gruppenMit(w){ var g=bekannteGruppen(); w.gruppen.forEach(function(x){ if(g.indexOf(x)<0) g.push(x); }); return g.concat(w.defs.map(function(d){ return d.name; })); }
/* Gruppen fuer die Wirkungskontrolle der Erkenntnisse, solange ein Herausforderer aktiv ist (lineare Gruppen des Verfahrens, ohne die Erkenntnisse selbst) */
function kontrollGruppen(erk){ var w=wissen(erk), g=bekannteGruppen(); w.gruppen.forEach(function(x){ if(g.indexOf(x)<0) g.push(x); }); return g; }
/* Alle Verfahren trainieren. opt: Trainingsparameter (LL.TRAINING), bsdWerte: { 'datum|hk|gk':{dq_bsd_stamm, dq_bsd_fehlt} }, erk: erkenntnisse.json,
   kwWerte: { 'datum|hk|gk':{kw_best, kw_elf} } */
function trainieren(zeilen, opt, bsdWerte, einstBaeume, erk, kwWerte){
  /* Auftrag 1.1: wie die Produktion zweistufig - Rundenzahl auf getrennten Daten, Gewichte bzw. Baeume dann auf ALLEN Lernspielen */
  var ERK=require('./erkenntnisse.js'), w=wissen(erk);
  if(w.defs.length) zeilen=ERK.markieren(zeilen, w.defs);
  var gr=gruppenMit(w), M=ERK.merkmale(merkmale(), w.defs), tr=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), zA=LL.zweistufig(zeilen, gr, tr), sp=zA.teilung, A=zA.modell, Aw=zA.wahl, namen=LA.namenVon(gr, M);
  function ys(z){ return Int8Array.from(z.map(function(q){ return q.y; })); }
  var eW=BA.trainieren(matrix(sp.training, namen), logitsVon(Aw, sp.training), ys(sp.training), matrix(sp.stopp, namen), logitsVon(Aw, sp.stopp), ys(sp.stopp), namen.length, K, einstBaeume);
  var mE=BA.trainieren(matrix(zeilen, namen), logitsVon(A, zeilen), ys(zeilen), new Float64Array(0), new Float64Array(0), new Int8Array(0), namen.length, K, Object.assign({}, einstBaeume||{}, { festeRunden:eW.runden }));
  /* Zusatzstufen Bzz und Kw: Grundlage ist A, gelernt wird nur an Spielen, die den Wert wirklich haben */
  function zusatzFaelle(werte, namen){ var l=[]; zeilen.forEach(function(z){ var w=werteVon(z, werte, namen); if(w) l.push({ p:LA.vorhersage(A, z.x), y:z.y, v:w, x:w }); }); return l; }
  var Bzz=ZU.trainieren(zusatzFaelle(bsdWerte, BSD), SPEC_BSD), Kw=KW.trainieren(zusatzFaelle(kwWerte, KW.NAMEN));
  /* Nachweis je Erkenntnis: steht in A (und damit in F, Bzz und Kw, die auf A aufbauen), groesstes Gewicht in A */
  var nachweis=w.defs.map(function(d){ return { id:d.id||d.name, art:'lage', spalten:[d.name] }; }).concat(w.gruppen.map(function(g){ return { id:g, art:'quelle', spalten:LA.namenVon([g], M) }; })).map(function(e){
    var iA=e.spalten.map(function(n){ return A.namen.indexOf(n); }).filter(function(i){ return i>=0; }), gw=0;
    iA.forEach(function(i){ A.gewichte.forEach(function(r){ gw=Math.max(gw, Math.abs(r[i])); }); });
    return { id:e.id, art:e.art, inA:iA.length===e.spalten.length, inF:iA.length===e.spalten.length && e.spalten.every(function(n){ return namen.indexOf(n)>=0; }), inZusatz:iA.length===e.spalten.length, groesstesGewichtA:runden(gw,4) };
  });
  return { A:A, E:mE, namen:namen, Bzz:Bzz, Kw2:Kw, defs:w.defs, info:{ lernspiele:zeilen.length, gewichtsspiele:zeilen.length, rundenA:A.runde, baeumeRunden:eW.runden, bsdMitWert:Bzz.spieleMitWert, kwMitWert:Kw.spieleMitWert, zusatz:{ Bzz:kurzZusatz(Bzz), Kw2:kurzZusatz(Kw) }, gruppen:gr,
    erkenntnisse:w.defs.map(function(d){ return d.id||d.name; }), quellenGruppen:w.gruppen.slice(), erkenntnisNachweis:nachweis } };
}
function kurzZusatz(m){ var o={}; m.spec.forEach(function(s,i){ o[s.name]={ gewicht:runden(m.gewichte[i],4), unsicherheit:runden(m.unsicherheit[i],4) }; }); return o; }
/* Gespeicherte Modelle aller Verfahren (fuer die Selbstpruefung: das aktive Modell wird nachgerechnet; zusammen etwa 25 KB) */
function packen(m){ var lin=function(a){ return { namen:a.namen, standardisierung:a.standardisierung, gewichte:a.gewichte }; };
  var zu=function(a){ return { spec:a.spec, gewichte:a.gewichte }; };
  return { A:lin(m.A), Bzz:zu(m.Bzz), Kw2:zu(m.Kw2), E:{ cuts:m.E.cuts, baeume:m.E.baeume }, namen:m.namen, defs:m.defs||[] }; }
function vorhersagen(m, x){
  var pA=LA.vorhersage(m.A, x), F0=new Float64Array(K); for(var k=0;k<K;k++) F0[k]=Math.log(Math.max(1e-12,pA[k]));
  var pE=Array.prototype.slice.call(BA.wahrscheinlichkeiten(BA.logits(m.E, matrix([{ x:x }], m.namen), F0, m.namen.length, K), K));
  return { A:pA.map(function(v){ return runden(v); }), F:pA.map(function(v,i){ return runden((v+pE[i])/2); }), Bzz:ZU.vorhersagen(m.Bzz, pA, x).map(function(v){ return runden(v); }), Kw2:KW.vorhersagen(m.Kw2, pA, x).map(function(v){ return runden(v); }) };
}
function wissenNurImCore(s){ var g=[]; if(s.ohneAufgenommen) g.push('bestaetigte Quelle'); if(s.ohneKorrektur) g.push('Korrektur der Fehler-Logik'); if(s.ohneLehren) g.push('Lehren aus fremden Jahren'); return g.join(', '); }
function tippVon(p){ return p[0]>=p[1]&&p[0]>=p[2]?'Heimsieg':(p[2]>=p[1]?'Auswaertssieg':'Remis'); }
/* prognose.json ergaenzen. stand = herausforderer.json (uebernommen, basis). bsdKommend, kwKommend: Werte kommender Spiele. */
function anhaengen(prog, m, stand, bsdKommend, kwKommend){
  var basis=(stand&&stand.uebernommen&&stand.uebernommen.id)||'core', n=0;
  prog.spiele.forEach(function(s){
    if(!s.prognose || !s.x || !s.schluessel) return;
    [[bsdKommend, BSD, 'bsdVorab'], [kwKommend, KW.NAMEN, 'kw2Vorab']].forEach(function(q){ var w=q[0]&&q[0][s.datum+'|'+s.schluessel.heim+'|'+s.schluessel.gast]; if(!w) return;
      s.x=Object.assign({}, s.x); q[1].forEach(function(nm){ if(ZU.zahl(w[nm])) s.x[nm]=w[nm]; }); s[q[2]]=true; });
    var fehlt=(m.defs||[]).filter(function(d){ return typeof s.x[d.name]!=='number'; });   /* Erkenntnis-Indikator setzt prognose.js; fehlt er (Produktion noch ohne sie), hier wie dort berechnen */
    if(fehlt.length){ var ERK=require('./erkenntnisse.js'); s.x=Object.assign({}, s.x); fehlt.forEach(function(d){ s.x[d.name]=ERK.indikator(d, { x:s.x, r:{ datum:s.datum, liga:s.liga } }); }); }
    var alt=vorhersagen(m, s.x); if(!VERFAHREN.every(function(v){ return alt[v.id].every(function(q){ return isFinite(q); }); })){ s.alternativenFehlen='Merkmale unvollstaendig'; return; }   /* nie NaN archivieren */
    alt.basis=basis; if(basis!=='core') alt.core=[s.prognose.heimsieg, s.prognose.remis, s.prognose.auswaertssieg];   /* Auftrag 1.3: der Core bleibt als Herausforderer im Vergleich (Verschlechterung erkennen) */
    s.alternativen=alt;
    /* Auftrag 2.3: Bestaetigtes Wissen, das die Verfahren nicht kennen (bestaetigte selbst gefundene Quelle, bestaetigte Korrektur der Fehler-Logik,
       in fremden Jahren bestaetigte Lehren), wird nie verdraengt: fuer dieses Spiel bleibt der Tipp des Cores, mit Grund vermerkt. */
    var ausgesetzt=basis!=='core' && wissenNurImCore(s);
    if(ausgesetzt){ s.uebernahmeAusgesetzt={ verfahren:basis, grund:'bestaetigtes Wissen im Tipp, das '+basis+' nicht kennt ('+ausgesetzt+') - der Tipp mit diesem Wissen bleibt' }; }
    else if(basis!=='core' && alt[basis]){ s.ohneUebernahme=Object.assign({}, s.prognose); var p=alt[basis]; s.prognose={ heimsieg:runden(p[0],3), remis:runden(p[1],3), auswaertssieg:runden(p[2],3) }; s.tipp=tippVon(p);
      if(s.modell) s.modell.quelle=(s.modell.quelle||'')+' + uebernommener Herausforderer '+basis+' (bestaetigt im Pruefbuch-Versuch '+stand.uebernommen.versuch+')'; }
    n++;
  });
  return n;
}
/* Vergleichsstrom: freigegebene, ausgewertete Archiv-Eintraege mit Alternativen derselben Basis, nach Datum. ids: nur Spiele, fuer die JEDES verglichene
   Verfahren vorab getippt hat (28.12.2026). So sieht jeder Blick genau die geplante Zahl gleicher Spiele, auch wenn ein Verfahren neu dazukommt. */
function strom(archiv, vers, idx, basis, seit, ids){
  var e=(archiv&&archiv.eintraege)||{};
  return Object.keys(e).map(function(k){ var a=e[k]; return { k:k, a:a, r:LF.archivZeile(k, a) }; })
    .map(function(q){ var L=LF.letzterVorab(q.k, q.a); q.s=(L && L.alternativen)?{ p:L.p, alternativen:L.alternativen, stand:'letzter' }:{ p:q.a.p, alternativen:q.a.alternativen, stand:'erster' }; return q; })   /* Tipp und Alternativen immer vom selben Tag */
    .filter(function(q){ return q.a.ergebnis && q.s.alternativen && (q.s.alternativen.basis||'core')===basis && (!ids || ids.every(function(id){ return Array.isArray(q.s.alternativen[id]); })) && (!seit || q.r.datum>seit) && LF.frei(q.r, vers, idx); })   /* seit: nur Spiele nach dem Wechsel auf diese Basis */
    .sort(function(x,y){ return x.r.datum<y.r.datum?-1:x.r.datum>y.r.datum?1:(x.k<y.k?-1:1); });
}
function ausgangIndex(a){ return ['Heimsieg','Remis','Auswaertssieg'].indexOf(a.ergebnis.ausgang); }
function blickRechnen(liste, id){
  var vC=[], vA=[], rows=[];
  liste.forEach(function(q){ var p=q.s.alternativen[id], y=ausgangIndex(q.a); if(!p || y<0) return; vC.push(-Math.log(Math.max(1e-12, q.s.p[y]))); vA.push(-Math.log(Math.max(1e-12, p[y]))); rows.push({ r:q.r }); });
  var v=LA.vergleich(rows, vC, vA);
  return { spiele:v.n, vorsprung:runden(v.differenz,6), standardfehler:runden(v.standardfehler,6), z:v.standardfehler>0?runden(v.differenz/v.standardfehler,2):0 };
}
/* Vergleich und Uebernahme (Auftrag 1.3, 20.12.2026: fortlaufende Wechsel). stand: bisheriges herausforderer.json (oder null).
   - Eine Vergleichsgruppe gehoert zu genau einer Basis UND dem Tag, seit dem diese Basis gilt (basisSeit). Sie hat ihren eigenen Pruefbuch-Versuch
     und zaehlt nur Spiele NACH diesem Tag, die mit dieser Basis archiviert wurden. Nach jedem Wechsel beginnt also ein neuer, sauber abgegrenzter
     Vergleich; Spiele, die schon einen frueheren Vergleich entschieden haben, zaehlen nie als neue Bestaetigung (auch nicht bei einer Rueckkehr).
   - Gilt eine Uebernahme, tritt der Core (Produktionsmodell ohne Herausforderer) als Herausforderer mit an: ist er bestaetigt besser, kehrt der Core zurueck.
   - Wirkungskontrolle: das uebernommene Verfahren wird in jedem neuen, getrennten Block von SCHRITT Spielen gegen seinen Vorgaenger gemessen; ist es dort
     einseitig signifikant schlechter (Schadensregel der Erkenntnisse, ERK.Z_SCHADEN = -1,645), wird der Wechsel zurueckgenommen.
   Gibt den neuen Stand zurueck; buch wird ergaenzt. */
function idsFuer(basis){ var ids=VERFAHREN.map(function(v){ return v.id; }).filter(function(id){ return id!==basis; }); if(basis!=='core') ids.push('core'); return ids.sort(); }
function nameVon(id){ if(id==='core') return 'Core (Produktionsmodell ohne Herausforderer)'; var v=VERFAHREN.filter(function(x){ return x.id===id; })[0]; return v?v.name:id+' (nicht mehr gefuehrt)'; }
/* Auftrag 2.1 (21.12.2026): Jede Uebernahme speichert den VOLLSTAENDIGEN vorherigen Stand (mit dessen eigener Vorgeschichte). Eine Ruecknahme stellt genau
   diesen Stand wieder her - auch bei mehreren Ruecknahmen nacheinander (Core -> A -> F -> Absd -> F -> A -> Core). Fehlt die Vorgeschichte (alte Datei),
   wird der Stand aus Verlauf und Pruefbuch nachgebaut; nie wird stillschweigend ein anderes Verfahren aktiviert als gemeldet. */
function vorherigerStand(u, stand, buch){
  var ziel=u.vorher||'core'; if(ziel==='core') return null;
  if(u.vorherStand && u.vorherStand.id===ziel) return u.vorherStand;
  return nachbauen(ziel, stand, buch, (stand.verlauf||[]).length);
}
function nachbauen(id, stand, buch, bis){
  var v=stand.verlauf||[], i; for(i=Math.min(bis, v.length)-1; i>=0; i--) if(v[i].zu===id && !/Wirkungskontrolle/.test(v[i].grund||'')) break;
  if(i<0) throw new Error('Herausforderer: Vorgeschichte von '+id+' fehlt - Ruecknahme nicht eindeutig');
  var w=v[i], vor=w.von==='core'?null:nachbauen(w.von, stand, buch, i);
  var nr=w.versuch||Number((/Pruefbuch-Versuch (\d+)/.exec(w.grund||'')||[])[1])||null;   /* alte Eintraege: Versuch steht nur im Grund */
  return { id:id, name:nameVon(id), am:w.am, versuch:nr, z:w.z, vorsprung:w.vorsprung, spiele:w.spiele, vorher:w.von, vorherStand:vor, nachgebaut:true };
}
function kurz(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
function aktivId(stand){ return (stand.uebernommen&&stand.uebernommen.id)||'core'; }
/* Ondo 29.12.2026: Verfahren aus uebernahme_freigabe.json (Kw2) wechseln nie von selbst in die Tipps, auch nicht nach einem bestaetigten Blick. */
var FREIGABEN=require('./uebernahme_freigabe.json');
function darfUebernehmen(id, fg){ var q=((fg||FREIGABEN).nurNachFreigabe||{})[id]; return !q || !!(q.freigabe && /^\d{4}-\d{2}-\d{2}$/.test(q.freigabe.am||'') && q.freigabe.wortlaut); }
function vergleichen(archiv, vers, idx, buch, stand, heute, fg){
  stand=JSON.parse(JSON.stringify(stand||{ schema:2, uebernommen:null, gruppen:[] })); stand.verlauf=stand.verlauf||[];
  var basis=(stand.uebernommen&&stand.uebernommen.id)||'core', seit=stand.basisSeit!==undefined?stand.basisSeit:((stand.uebernommen&&stand.uebernommen.am)||''), ids=idsFuer(basis);
  /* Andere Liste von Verfahren (28.12.2026): Der alte Vergleich wird geschlossen und bleibt mit allen Angaben stehen. Hatte er schon einen Blick, zaehlen
     fuer den neuen nur Spiele ab heute (keine Doppelnutzung); ohne Blick wurde noch nichts entschieden und kein Budget verbraucht. */
  var alt=stand.gruppen.filter(function(x){ return x.basis===basis && (x.seit||'')===seit && !x.ersetzt; })[0];
  if(alt && alt.verfahren && alt.verfahren.slice().sort().join()!==ids.join()){
    alt.ersetzt={ am:heute, grund:'Liste der Verfahren geaendert: '+alt.verfahren.join(', ')+' -> '+ids.join(', ') };
    if((alt.blicke||[]).length || (alt.kontrolle||[]).length) seit=heute;
    alt=null;
  }
  var s0=strom(archiv, vers, idx, basis, seit, ids);
  /* Auftrag 21.12.2026: feste Reihenfolge der Vergleichsspiele je Gruppe (gespeichert, Kurzschluessel). Spaet ausgewertete Spiele frueherer Tage
     kommen hinten dazu; jeder Blick und jeder Kontrollblock nimmt genau die gespeicherten Spiele. */
  var fest=alt&&alt.pruefdaten||[], jeK={}, drin={}; s0.forEach(function(q){ jeK[kurz(q.k)]=q; }); fest.forEach(function(x){ drin[x]=1; });
  var fehlt=fest.filter(function(x){ return !jeK[x]; }), s=fest.filter(function(x){ return jeK[x]; }).map(function(x){ return jeK[x]; }).concat(s0.filter(function(q){ return !drin[kurz(q.k)]; }));
  var k=Math.min(B.BLICKE, Math.floor(s.length/B.SCHRITT));
  var g={ basis:basis, seit:seit, verfahren:ids, freieSpiele:s.length, naechsterBlickBei:k<B.BLICKE?(k+1)*B.SCHRITT:null, blicke:[], pruefdaten:[] };
  if(alt) g=Object.assign(alt, { freieSpiele:s.length, naechsterBlickBei:g.naechsterBlickBei }); else stand.gruppen.push(g);
  if(fehlt.length){ g.grund='Vergleichsspiele frueherer Blicke unvollstaendig ('+fehlt.length+' fehlen) - kein neuer Blick, keine Entscheidung'; stand.stand=heute; return stand; }
  var merke=function(n){ if((g.pruefdaten||[]).length<n) g.pruefdaten=s.slice(0, n).map(function(q){ return kurz(q.k); }); };
  stand.stand=heute; stand.basisSeit=seit; stand.lernfreigabe=vers.lernfreigabe?vers.lernfreigabe.ab:null;
  /* Wirkungskontrolle des uebernommenen Verfahrens (vor dem Vergleich: ein schaedliches Verfahren wird sofort zurueckgenommen) */
  if(basis!=='core'){
    var vorher=stand.uebernommen.vorher||'core', ERK=require('./erkenntnisse.js'); g.kontrolle=g.kontrolle||[];
    for(var bk=g.kontrolle.length+1; bk*B.SCHRITT<=s.length; bk++){
      var rk=blickRechnen(s.slice((bk-1)*B.SCHRITT, bk*B.SCHRITT), vorher);   /* vorsprung > 0: der Vorgaenger waere besser gewesen */
      merke(bk*B.SCHRITT); var schaden=rk.z>=-ERK.Z_SCHADEN; g.kontrolle.push(Object.assign({ block:bk, gegen:vorher, am:heute, schaedlich:schaden }, rk));
      if(schaden){
        stand.uebernommen=vorherigerStand(stand.uebernommen, stand, buch); stand.basisSeit=heute;
        stand.verlauf.push({ am:heute, von:basis, zu:vorher, aktiv:aktivId(stand), grund:'Wirkungskontrolle: in Block '+bk+' ('+rk.spiele+' Spiele nach dem Wechsel) signifikant schlechter als '+vorher+' (z '+rk.z+' >= '+(-ERK.Z_SCHADEN)+')' });
        if(aktivId(stand)!==vorher) throw new Error('Herausforderer: Ruecknahme auf '+vorher+' gemeldet, aktiv waere '+aktivId(stand));
        return stand;
      }
    }
  }
  if(k<1){ g.grund='sammle freigegebene Spiele'+(seit?' seit '+seit:'')+': '+s.length+' von '+B.SCHRITT+' fuer den ersten Blick'; return stand; }
  delete g.grund;
  var fp={ n:ids.length, letzte:stand.lernfreigabe||'', summe:ids.join(';')+'@'+basis+(seit?'@'+seit:'') }, an=PB.anmelden(buch, 'herausforderer', fp, MODELL, ids.length), v;
  if(an.neu){ PB.eintragen(buch, an, 'herausforderer', fp, MODELL, heute, { studie:'herausforderer', basis:basis, seit:seit||null, verfahren:ids, plan:{ schritt:B.SCHRITT, blicke:B.BLICKE, abbruchAb:B.ABBRUCH_AB }, testsTatsaechlich:ids.length, blicke:[] }); v=buch.versuche[buch.versuche.length-1]; }
  else v=an.versuch;
  g.pruefbuchVersuch=v.nr; var bl=v.ergebnis.blicke=v.ergebnis.blicke||[]; merke(k*B.SCHRITT);
  ids.forEach(function(id){
    var fr=bl.filter(function(b){ return b.id===id; }), letzter=fr[fr.length-1];
    if(letzter && letzter.entscheidung!=='laufend') return;
    for(var j=letzter?letzter.blick+1:1; j<=k; j++){
      var r=blickRechnen(s.slice(0, j*B.SCHRITT), id), gz=Math.round(B.grenze(j, v.alphaJeTest)*100)/100;
      var ent=(r.z>=gz && r.vorsprung>0)?'bestaetigt':(j>=B.BLICKE?'verworfen':(j>=B.ABBRUCH_AB && r.z<0?'verworfen (aussichtslos)':'laufend'));
      bl.push(Object.assign({ id:id, blick:j, am:heute, grenze:gz, entscheidung:ent }, r));
      if(ent!=='laufend') break;
    }
  });
  g.blicke=bl.slice();
  var gut=bl.filter(function(b){ return b.entscheidung==='bestaetigt'; }).sort(function(a,b){ return b.vorsprung-a.vorsprung; }), best=gut.filter(function(b){ return darfUebernehmen(b.id, fg); })[0], wartet=gut.filter(function(b){ return !darfUebernehmen(b.id, fg); });
  delete stand.wartetAufFreigabe; if(wartet.length) stand.wartetAufFreigabe=wartet.map(function(b){ return { id:b.id, versuch:v.nr, blick:b.blick, z:b.z, vorsprung:b.vorsprung, spiele:b.spiele }; });
  if(best){   /* Wechsel - auch nach frueheren Wechseln; danach neue Gruppe mit neuem Versuch ab heute */
    var alter=stand.uebernommen;
    stand.uebernommen=best.id==='core'?null:{ id:best.id, name:nameVon(best.id), am:heute, versuch:v.nr, z:best.z, vorsprung:best.vorsprung, spiele:best.spiele, vorher:basis, vorherStand:alter||null };
    stand.basisSeit=heute;
    stand.verlauf.push({ am:heute, von:basis, zu:best.id, aktiv:aktivId(stand), versuch:v.nr, z:best.z, vorsprung:best.vorsprung, spiele:best.spiele, grund:'bestaetigt im Pruefbuch-Versuch '+v.nr+' (Blick '+best.blick+', '+best.spiele+' Spiele seit '+(seit||'Beginn')+', z '+best.z+')' });
  } else if(!wartet.length && ids.every(function(id){ var f=bl.filter(function(b){ return b.id===id; }); return f.length && f[f.length-1].entscheidung!=='laufend'; })){
    /* Auftrag 21.12.2026: alle Verfahren dieser Gruppe abgelehnt -> der Vergleich hoert nicht auf. Die Verfahren lernen taeglich weiter; ab heute
       beginnt eine neue Runde mit eigenem Pruefbuch-Versuch (Regel unveraendert: Alpha des Versuchs aus dem Pruefbuch, Blicke je 500 Spiele) und
       NUR mit Spielen nach heute. Die Basis bleibt; eine laufende Wirkungskontrolle geht in der neuen Gruppe mit neuen Spielen weiter. */
    stand.runden=stand.runden||[]; stand.runden.push({ am:heute, basis:basis, seit:seit||null, versuch:v.nr, ergebnis:'alle Verfahren abgelehnt ('+ids.map(function(id){ var f=bl.filter(function(b){ return b.id===id; }); return id+': '+f[f.length-1].entscheidung; }).join(', ')+')', neueRundeAb:heute });
    g.abgeschlossen=heute; stand.basisSeit=heute;
  }
  return stand;
}
function text(st){
  if(!st) return 'Herausforderer: noch nicht gelaufen.';
  var g=(st.gruppen||[]).filter(function(x){ return x.basis===((st.uebernommen&&st.uebernommen.id)||'core') && (x.seit||'')===(st.basisSeit||'') && !x.ersetzt; })[0], t='Herausforderer ('+VERFAHREN.map(function(v){ return v.id; }).join(', ')+') werden taeglich mitgetippt und archiviert. ';
  var w=(st.verlauf||[]).slice(-1)[0]; if(w) t+='Letzter Wechsel am '+w.am+': '+w.von+' -> '+w.zu+' ('+w.grund+'). ';
  if(st.uebernommen) t+='Uebernommen: '+st.uebernommen.id+' ('+st.uebernommen.name+'), bestaetigt am '+st.uebernommen.am+' mit z '+st.uebernommen.z+'. ';
  if(st.wartetAufFreigabe) t+='Bestaetigt, aber noch nicht in den Tipps: '+st.wartetAufFreigabe.map(function(w){ return w.id; }).join(', ')+'. Dafuer brauche ich Ondos Freigabe. ';
  if(g && g.grund) t+=g.grund+'.'; else if(g){ var je={}; (g.blicke||[]).forEach(function(b){ je[b.id]=b; }); t+=Object.keys(je).map(function(id){ var b=je[id]; return id+': Blick '+b.blick+', '+b.spiele+' Spiele, z '+b.z+' (Grenze '+b.grenze+'), '+b.entscheidung; }).join('; ')+'.'; }
  return t;
}
module.exports={ packen:packen, wissenNurImCore:wissenNurImCore, kontrollGruppen:kontrollGruppen, wissen:wissen, aktivId:aktivId, darfUebernehmen:darfUebernehmen, idsFuer:idsFuer, VERFAHREN:VERFAHREN, BSD:BSD, MODELL:MODELL, bekannteGruppen:bekannteGruppen, lernbestand:lernbestand, werteVon:werteVon, SPEC_BSD:SPEC_BSD, trainieren:trainieren, vorhersagen:vorhersagen, anhaengen:anhaengen, strom:strom, vergleichen:vergleichen, text:text };

if(require.main===module){
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }, opt=function(n){ var f=path.join(hier,'generated',n); return fs.existsSync(f)?lies(f):null; };
  var arg=function(n){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:null; }, t0=Date.now();
  var vers=lies(path.join(hier,'versiegelt.json')), archiv=opt('prognose_archiv.json')||{ eintraege:{} }, idx=LF.archivIndex(archiv), prog=opt('prognose.json');
  if(!LF.pruefen(vers).gueltig){ console.log('Herausforderer: keine gueltige Lernfreigabe - nichts getan.'); process.exit(0); }
  var L=require('./lauf.js'), FM=require('./fachmodul.js').aktiv(), par=lies(path.join(hier,'generated','modell.json')).parameter;
  var af=path.join(hier,'..','data','generated','aufstellung.json'), bestand=L.bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json')));
  var zeilen=FM.faelleBauen(bestand, par, fs.existsSync(af)?lies(af):null), heute=bestand.heute;
  /* freigegebene Spiele: Bzzoiro-Werte aus dem Archiv (x), historische aus dem verschluesselten Zwischenspeicher */
  var werte={}, kwWerte={}, cache=arg('--bsd-cache'), bsdKommend={}, kwKommend={}, st0={}, BM=require('./bsd_merkmale.js');
  Object.keys(archiv.eintraege).forEach(function(k){ var a=archiv.eintraege[k], Lb=LF.letzterVorab(k, a), w=(Lb&&Lb.bsd)||(a.bsdVorab&&a.x)||null; wk=(Lb&&Lb.kw2)||(a.kw2Vorab&&a.x)||null, sk=schluessel(LF.archivZeile(k, a)); var nur=function(q, namen){ var o={}, da=false; namen.forEach(function(n){ if(q && ZU.zahl(q[n])){ o[n]=q[n]; da=true; } }); return da?o:null; }; w=nur(w, BSD); wk=nur(wk, KW.NAMEN); if(w) werte[sk]=w; if(wk) kwWerte[sk]=wk; });   /* letzter Stand vor dem Spiel; fehlend bleibt fehlend */
  if(cache && fs.existsSync(cache)){ var sp=require('../data/bsd_speicher.js').lesen(cache), ligen={}; zeilen.forEach(function(z){ if(!z.r.zusatz) ligen[schluessel(z.r)]=z.r.liga; }); if(prog) prog.spiele.forEach(function(s){ if(s.schluessel) ligen[s.datum+'|'+s.schluessel.heim+'|'+s.schluessel.gast]=s.liga; });
    var bau=BM.bauen(sp, (prog&&prog.ab)||heute); Object.keys(bau.jeSpiel).forEach(function(k){ werte[k]=bau.jeSpiel[k]; });   /* neu gerechnet (jedes Spiel einmal) vor dem aelteren Archivwert */
    st0.doppelt=sp.doppelt; bsdKommend=bau.kommend; kwKommend=require('../data/bsd_marktwerte.js').kommend(cache, sp, (prog&&prog.ab)||heute, ligen); }
  /* Kaderwerte der Vergangenheit (CC0, core/data/kaderwert_bauen.js): je Spiel-ID [kw_best, kw_elf] */
  var kf=path.join(hier,'..','data','generated','kaderwert.json'); if(fs.existsSync(kf)){ var kd=lies(kf).werte; zeilen.forEach(function(z){ var q=kd[z.r.id], sk=schluessel(z.r); if(q && !kwWerte[sk]) kwWerte[sk]={ kw_best:q[0], kw_elf:q[1] }; }); }
  var lern=lernbestand(zeilen, heute, vers, idx);
  var erkD=opt('erkenntnisse.json'), m=trainieren(lern, LL.TRAINING, werte, null, erkD, kwWerte);   /* Auftrag 2.3: mit denselben Erkenntnissen wie die Produktion */
  var buch=PB.laden()||PB.leer(), alt=opt('herausforderer.json'), st=vergleichen(archiv, vers, idx, buch, alt, heute);
  var n=prog?anhaengen(prog, m, st, bsdKommend, kwKommend):0;
  if(prog) fs.writeFileSync(path.join(hier,'generated','prognose.json'), JSON.stringify(prog,null,1)+'\n');
  st.modelle=packen(m); st.lernen=m.info; st.lernen.freigegebeneSpiele=lern.filter(function(z){ return z.r.datum>=vers.stichtag; }).length; st.lernen.bsdKommend=Object.keys(bsdKommend).length; st.lernen.kwKommend=Object.keys(kwKommend).length; if(st0.doppelt!==undefined) st.lernen.bsdDoppeltZusammengefuehrt=st0.doppelt; st.getippt=n; st.text=text(st);
  st.verfahren=VERFAHREN; st.hinweis='Alternative Verfahren werden mit demselben freien Bestand wie die Produktion trainiert, vorab archiviert und an freigegebenen Spielen gruppensequenziell gegen den Core verglichen (Pruefbuch, keine e-Werte). Ein bestaetigtes Verfahren wird uebernommen; Verfahren aus uebernahme_freigabe.json (Kw2) erst nach Ondos Freigabe.';
  fs.writeFileSync(path.join(hier,'generated','herausforderer.json'), JSON.stringify(st,null,1)+'\n'); PB.speichern(buch);
  console.log(st.text+' Gelernt mit '+m.info.lernspiele+' Spielen (davon freigegeben '+st.lernen.freigegebeneSpiele+'), Bzzoiro-Werte '+m.info.bsdMitWert+', Kaderwerte '+m.info.kwMitWert+', getippt '+n+' Spiele ('+Math.round((Date.now()-t0)/1000)+' s).');
}
