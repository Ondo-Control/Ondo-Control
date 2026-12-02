/* ===================================================================================
   MERKMALSBAU (Stufe 1 des Denk-Plans, 1.12.2026) - Kern, ohne Fachwissen und ohne Sprachmodell.
   Der Core baut aus den Rohfeldern EINES Fachmoduls selbst neue Merkmale, nach einer festen, kleinen Grammatik:
     einzel(a)        das Rohfeld selbst
     diff(a,b)        a minus b
     prod(a,b)        a mal b (Wechselwirkung)
     quot(a,b)        a durch |b|, auf [-10,10] begrenzt
     mittel(s)        Mittel der letzten 3 Werte einer Reihe
     trend(s)         Mittel der letzten 3 minus Mittel der ersten 3 Werte einer Reihe
   Tiefe 1 (eine Operation). Die Grammatik ist endlich und in fester Reihenfolge; die Zahl der Kandidaten steht vorher fest
   und GEHT KOMPLETT in die Huerde ein (Bonferroni ueber alle erzeugten Kandidaten, auch die abgelehnten).
   Jedes Merkmal bekommt eine Informationszeit = die SPAETESTE der benutzten Rohfelder; liegt sie nicht vor dem Spiel,
   wird der Kandidat ohne Training abgewiesen (Zeitpruefung des Pruefstands).
   Zeile des Fachmoduls: { roh:{ feld:Zahl, reihe:[6 Zahlen] }, rohStand:{ feld:Datum }, x:{ Basis }, y, r:{ datum, id, liga } }
   =================================================================================== */
var PS=require('./pruefstand.js'), LL=require('./lagen_lauf.js');

function klemme(v){ return v>10?10:(v<-10?-10:v); }
function mw(a,von,bis){ var s=0; for(var i=von;i<bis;i++) s+=a[i]; return s/(bis-von); }
var OPS={
  einzel:function(a){ return a; },
  diff:function(a,b){ return a-b; },
  prod:function(a,b){ return a*b; },
  quot:function(a,b){ return klemme(a/(Math.abs(b)+1e-6)); },
  mittel:function(s){ return mw(s,s.length-3,s.length); },
  trend:function(s){ return mw(s,s.length-3,s.length)-mw(s,0,3); }
};
/* Alle Kandidaten in fester Reihenfolge. rohfelder/reihen: Namensfelder (Zahlen bzw. Reihen). */
function erzeuge(rohfelder, reihen){
  var k=[], i, j;
  rohfelder.forEach(function(a){ k.push({ name:'einzel('+a+')', op:'einzel', args:[a] }); });
  for(i=0;i<rohfelder.length;i++) for(j=i+1;j<rohfelder.length;j++){
    k.push({ name:'diff('+rohfelder[i]+','+rohfelder[j]+')', op:'diff', args:[rohfelder[i],rohfelder[j]] });
    k.push({ name:'prod('+rohfelder[i]+','+rohfelder[j]+')', op:'prod', args:[rohfelder[i],rohfelder[j]] });
  }
  for(i=0;i<rohfelder.length;i++) for(j=0;j<rohfelder.length;j++) if(i!==j)
    k.push({ name:'quot('+rohfelder[i]+','+rohfelder[j]+')', op:'quot', args:[rohfelder[i],rohfelder[j]] });
  (reihen||[]).forEach(function(s){
    k.push({ name:'mittel('+s+')', op:'mittel', args:[s] });
    k.push({ name:'trend('+s+')', op:'trend', args:[s] });
  });
  return k;
}
/* Merkmal auf eine Zeile anwenden: { wert, stand }. stand = spaeteste Informationszeit der benutzten Felder. */
function anwenden(kd, zeile){
  var vals=kd.args.map(function(a){ return zeile.roh[a]; });
  var stand=kd.args.map(function(a){ return zeile.rohStand[a]; }).reduce(function(m,x){ return x>m?x:m; }, '');
  return { wert:OPS[kd.op].apply(null, vals), stand:stand };
}
/* Denkschleife ohne Sprachmodell: erzeugen -> in Zeilen eintragen -> ALLE Kandidaten durch die Beweismaschine (Huerde ueber alle).
   Rueckgabe wie pruefeKandidaten plus die Kandidatenliste. Die Eingabezeilen werden nicht veraendert. */
function denkschleife(zeilen, K, rohfelder, reihen, opt){
  var kand=erzeuge(rohfelder, reihen);
  var neu=zeilen.map(function(z){
    var x=Object.assign({}, z.x), st={};
    kand.forEach(function(kd){ var a=anwenden(kd, z); x[kd.name]=a.wert; st[kd.name]=a.stand; });
    return Object.assign({}, z, { x:x, stand:st });
  });
  var o=Object.assign({}, opt||{}, { versuche:kand.length });
  var r=PS.pruefeKandidaten(neu, K, kand.map(function(kd){ return { name:kd.name }; }), o);
  r.kandidaten=kand;
  return r;
}
/* Auswahl Schritt fuer Schritt (loest das Problem verwandter Kandidaten): Runde 1 prueft alle gegen die Basis, nimmt den
   BESTEN angenommenen; Runde 2 prueft die uebrigen angenommenen GEGEN die Basis plus Gewaehltes, usw. Alpha wird vorab
   verteilt: Runde r bekommt 0,05 / 2^r, geteilt durch die Zahl der Kandidaten dieser Runde (Summe hoechstens 0,05).
   Verdachtsfaelle ('zu gut') werden NIE gewaehlt, nur gemeldet. kand: Kandidatenliste aus erzeuge (mit Familie = op). */
function denkschleifeAuswahl(zeilen, K, kand, opt){
  opt=opt||{};
  var neu=zeilen.map(function(z){
    var x=Object.assign({}, z.x), st={};
    kand.forEach(function(kd){ var a=anwenden(kd, z); x[kd.name]=a.wert; st[kd.name]=a.stand; });
    return Object.assign({}, z, { x:x, stand:st });
  });
  var P=opt.protokoll||PS.protokoll(), gewaehlt=[], verdacht=[], runden=[], aktuell=kand.map(function(kd){ return { name:kd.name, familie:kd.familie||kd.op }; });
  for(var r=1; r<=(opt.maxRunden||6) && aktuell.length; r++){
    var res=PS.pruefeKandidaten(neu, K, aktuell, Object.assign({}, opt, { protokoll:P, alpha:0.05/Math.pow(2,r), versuche:aktuell.length, vorher:gewaehlt.slice(), niveaus:(r===1?opt.niveaus:undefined) }));
    var ok=res.entscheidungen.filter(function(e){ return e.entscheidung==='angenommen'; });
    res.entscheidungen.forEach(function(e){ if(e.entscheidung==='Verdacht') verdacht.push(e.name); });
    runden.push({ runde:r, kandidaten:aktuell.length, huerde:res.huerde, angenommen:ok.map(function(e){ return e.name; }) });
    if(!ok.length) break;
    ok.sort(function(a,b){ return b.z-a.z; });
    gewaehlt.push(ok[0].name);
    aktuell=ok.slice(1).map(function(e){ return { name:e.name, familie:e.familie }; });
  }
  return { gewaehlt:gewaehlt, verdacht:verdacht, runden:runden, protokoll:P };
}
module.exports={ erzeuge:erzeuge, anwenden:anwenden, denkschleife:denkschleife, denkschleifeAuswahl:denkschleifeAuswahl, OPS:OPS };
