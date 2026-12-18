/* ===================================================================================
   ONDO CORE - Berichtsdateien fuer Pruefungen, Unsicherheit und Quellen (offener Punkt seit 4.12.; Ondo 7.12.: "Bauen").
   Bisher gab es dazu nur Module, keine Dateien, die die Seite zeigen kann. Dieser Lauf liest, was der Core schon erzeugt hat, und schreibt:
     generated/pruefungen.json   Wie streng prueft der Core: Zahl aller Ideen, Huerde, Versuche der Aufnahme, Kriterien nach Status, Gewicht, Uneinigkeit
     generated/unsicherheit.json Wie verlaesslich sind die Tipps: Ergebnismenge mit 90 % Sicherheit an den bewerteten Archivspielen (erst Kalibrierung, dann Test), Warnlampe
     generated/quellen.json      Woher kommt was: Quellen der Kriterien, Hinweise der Suche, aufgenommene Datensaetze, erlaubte Lizenzen
   Reine Funktionen (kein Netz, keine Uhr); die Dateien entstehen im Tageslauf. Wo Daten fehlen, steht das im Text, es wird nichts geschaetzt.
   =================================================================================== */
var fs=require('fs'), path=require('path');
var UN=require('./unsicherheit.js'), W=require('./wissen_holen.js');
var AUS={ Heimsieg:0, Remis:1, Auswaertssieg:2 }, ZIEL=0.9, MIN_BEWERTET=60;
function lesen(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } }
function pct(x){ return String(Math.round(x*1000)/10).replace('.',',')+' %'; }

/* Unsicherheit aus dem Prognose-Archiv: Kalibrierung auf der fruehen Haelfte, Test auf der spaeten (nach Datum) */
function unsicherheit(archiv){
  var liste=Object.keys((archiv&&archiv.eintraege)||{}).map(function(k){ return archiv.eintraege[k]; }).filter(function(e){ return e.ergebnis && AUS[e.ergebnis.ausgang]!==undefined && e.p && e.p.length===3; });
  liste.sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:0; });
  var b={ schema:1, ziel:ZIEL, bewertet:liste.length };
  if(liste.length<MIN_BEWERTET){ b.status='zu wenige'; b.text='Zu wenige bewertete Tipps ('+liste.length+', verlangt '+MIN_BEWERTET+') fuer eine Aussage, wie verlaesslich meine Ergebnismengen sind.'; return b; }
  var h=Math.floor(liste.length/2), kal=liste.slice(0,h), test=liste.slice(h);
  var q=UN.schwelle(kal.map(function(e){ return 1-e.p[AUS[e.ergebnis.ausgang]]; }).sort(function(x,y){ return x-y; }), 1-ZIEL), treffer=0, gr=0;
  test.forEach(function(e){ var m=UN.menge(e.p,q); gr+=m.length; if(m.indexOf(AUS[e.ergebnis.ausgang])>=0) treffer++; });
  b.kalibriert=kal.length; b.getestet=test.length; b.schwelle=q===Infinity?null:Math.round(q*1000)/1000; b.abdeckung=Math.round(treffer/test.length*1000)/1000; b.mittlereMenge=Math.round(gr/test.length*100)/100;
  b.warnung=b.abdeckung<ZIEL-0.08; b.status=b.warnung?'Warnung':'ok';
  b.text='Meine Ergebnismenge soll das Ergebnis zu '+pct(ZIEL)+' enthalten. An '+b.getestet+' Spielen, die ich vorher nicht gesehen hatte, enthielt sie es in '+pct(b.abdeckung)+' der Faelle, im Mittel mit '+String(b.mittlereMenge).replace('.',',')+' von 3 Ausgaengen.'+(b.warnung?' Das liegt deutlich darunter: meine Sicherheitsangabe ist im Moment NICHT verlaesslich.':'')+' Datenbasis ist klein ('+b.bewertet+' bewertete Tipps).';
  return b;
}
function pruefungen(d){
  var kr=d.kriterien||{}, an=kr.anzahl||{}, auf=d.aufgenommen||{}, gw=d.gewicht, un=d.uneinigkeit, lg=d.lagen||{};
  var b={ schema:1, ideenGesamt:d.ideen, huerde:d.huerde, aufnahmeVersuche:auf.versucheGesamt||0, aufgenommen:(auf.merkmale||[]).length, kriterien:an, gewaehlteGruppen:((lg.mengen&&lg.mengen[0]&&lg.mengen[0].gewaehlt)||[]),
    gewichtGelernt:gw?{ spiele:gw.spiele, gilt:!!gw.gilt, gewichtCore:gw.gewichtCore }:null, uneinigkeit:un?{ ausreichend:!!un.ausreichend, funde:(un.funde||[]).length }:null };
  var pbT=d.pruefbuch?(' Pruefbuch: '+d.pruefbuch.versuche.length+' Versuche, verbraucht '+String(Math.round(require('./pruefbuch.js').verbraucht(d.pruefbuch)*1e5)/1e3).replace('.',',')+' % von 5 %.'):'';
  b.text='Ich habe bisher '+b.ideenGesamt+' Ideen geprueft (dazu '+b.aufnahmeVersuche+' Versuche mit gefundenen Daten). Alle Entscheidungen teilen sich ein Fehlerbudget von 5 % (Pruefbuch); jeder Versuch hat seine eigene Huerde, die der letzten Merkmalswahl liegt bei z = '+String(b.huerde).replace('.',',')+'.'+pbT+' Kriterien: '+Object.keys(an).map(function(k){ return an[k]+' '+k; }).join(', ')+'.'
    +(b.gewichtGelernt?(' Gewicht gegen den Markt: '+(b.gewichtGelernt.gilt?'selbst gelernt ('+pct(b.gewichtGelernt.gewichtCore)+' fuer den Core)':'bleibt bei den festen 5 %')+' nach '+b.gewichtGelernt.spiele+' Spielen.'):' Das Gewicht gegen den Markt wird erst mit der ersten TipsAudit-Messung gelernt.')
    +(b.uneinigkeit?(b.uneinigkeit.ausreichend?' Uneinigkeit mit dem Markt: '+b.uneinigkeit.funde+' Funde.':' Uneinigkeit mit dem Markt: noch zu wenige Spiele.'):'');
  return b;
}
function quellen(d){
  var kr=(d.kriterien&&d.kriterien.kriterien)||[], su=d.suche||{}, auf=d.aufgenommen||{};
  var je={}; kr.forEach(function(k){ var q=k.quelle||'ohne Angabe'; (je[q]=je[q]||[]).push(k.status); });
  var b={ schema:1, kriterien:kr.map(function(k){ return { name:k.name, quelle:k.quelle, status:k.status }; }), erlaubteLizenzen:W.POSITIV.slice(),
    suche:{ hinweise:su.hinweise||0, brauchbar:su.brauchbar||0, kandidaten:(su.kandidaten||[]).map(function(k){ return { name:k.name, quelle:k.quelle, lizenz:k.lizenz, lizenzSeite:k.lizenzSeite }; }) },
    aufgenommen:(auf.merkmale||[]).map(function(m){ return { name:m.name, quelle:m.quelle, lizenz:m.lizenz, stand:m.stand }; }) };
  var ohne=kr.filter(function(k){ return k.status==='ohne_quelle'; }).length, offen=kr.filter(function(k){ return k.status==='offen'; }).length;
  b.text='Meine '+kr.length+' Kriterien stuetzen sich auf '+Object.keys(je).length+' verschiedene Quellenangaben; '+ohne+' haben keine freie erlaubte Quelle, '+offen+' sind noch offen. '+(d.suche?('Die Suche hat '+b.suche.hinweise+' Hinweise gefunden ('+b.suche.brauchbar+' mit passender Lizenz); '):'Die Quellensuche ist noch nicht gelaufen; ')+b.aufgenommen.length+' Merkmal(e) aus gefundenen Daten sind aufgenommen. Erlaubt sind nur Lizenzen: '+b.erlaubteLizenzen.join(', ')+'.';
  return b;
}
function phiUpper(z){ /* 1-Phi(z) per Abramowitz-Stegun 7.1.26 */
  var x=Math.abs(z)/Math.SQRT2, t=1/(1+0.3275911*x);
  var y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);
  var c=0.5*(1+(z<0?-y:y)); return Math.max(1-c,1e-12);
}
/* e-Werte (nur Bericht, aendert nichts an der Huerde): p-zu-e-Eichung e=0,5/sqrt(p) (gueltig bei jeder Abhaengigkeit), e-BH bei FDR alpha ueber alle Versuche. */
function eWerte(lagen, ideen, huerde, alpha){
  alpha=alpha||0.05; var ver=[];
  ((lagen&&lagen.mengen)||[]).forEach(function(m){ (m.versuche||[]).forEach(function(v){ if(typeof v.z==='number') ver.push({ menge:m.menge, gruppe:v.gruppe, schritt:v.schritt, z:v.z, p:phiUpper(v.z) }); }); });
  if(!ver.length) return { schema:1, status:'zu wenige', versuche:0, text:'Keine Versuche vorhanden, also keine e-Werte.' };
  ver.forEach(function(v){ v.e=0.5/Math.sqrt(v.p); });
  var M=Math.max(ideen||0, ver.length), srt=ver.slice().sort(function(a,b){ return b.e-a.e; }), k=0;
  for(var i=0;i<srt.length;i++){ if(srt[i].e>=M/((i+1)*alpha)) k=i+1; }
  var bonf=ver.filter(function(v){ return huerde!=null && v.z>=huerde; }).length;
  var top=srt.slice(0,3).map(function(v){ return { menge:v.menge, gruppe:v.gruppe, schritt:v.schritt, z:v.z, e:Math.round(v.e*100)/100 }; });
  return { schema:1, status:'ok', versuche:ver.length, ideen:M, alpha:alpha, ebhAnnahmen:k, bonferroniAnnahmen:bonf, staerksteE:top,
    text:'Nur Bericht, keine Entscheidung: Bei '+ver.length+' Versuchen der letzten Merkmalswahl nimmt das e-Wert-Verfahren (e-BH, FDR '+Math.round(alpha*100)+' %) '+k+' an, die Huerde dieses Pruefbuch-Versuchs (z '+huerde+') '+bonf+'. Entschieden wird nur mit der Pruefbuch-Huerde.' };
}
function lauf(hier){
  hier=hier||path.join(__dirname,'generated');
  var LL=require('./lagen_lauf.js'), ideen=LL.anzahlIdeen(__dirname);
  var lgH=lesen(path.join(hier,'lagen.json')), d={ ideen:ideen, huerde:(lgH&&lgH.huerde)||LL.HUERDE, pruefbuch:lesen(path.join(hier,'pruefbuch.json')), kriterien:lesen(path.join(hier,'kriterien.json')), aufgenommen:lesen(path.join(hier,'aufgenommen.json')), gewicht:lesen(path.join(hier,'markt_gewicht.json')), uneinigkeit:lesen(path.join(hier,'uneinigkeit.json')), lagen:lesen(path.join(hier,'lagen.json')), suche:lesen(path.join(hier,'suche.json')) };
  return { pruefungen:pruefungen(d), unsicherheit:unsicherheit(lesen(path.join(hier,'prognose_archiv.json'))), quellen:quellen(d), e_werte:eWerte(d.lagen, ideen, d.huerde) };
}
module.exports={ eWerte:eWerte, unsicherheit:unsicherheit, pruefungen:pruefungen, quellen:quellen, lauf:lauf };
if(require.main===module){
  var r=lauf(), g=path.join(__dirname,'generated');
  Object.keys(r).forEach(function(k){ fs.writeFileSync(path.join(g,k+'.json'), JSON.stringify(r[k],null,1)+'\n'); console.log(k+': '+r[k].text); });
}
