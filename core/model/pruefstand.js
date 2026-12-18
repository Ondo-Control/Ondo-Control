/* ===================================================================================
   PRUEFSTAND (Stufe 0 des Denk-Plans, 1.12.2026)
   Ein erfundenes Fachgebiet, in dem die Wahrheit VORHER feststeht. Daran wird geprueft, ob der Kern
   ehrlich arbeitet, bevor er selbst Merkmale erfinden darf:
     - Zufallsdaten ohne Signal: es darf (fast) nie etwas angenommen werden.
     - Verstecktes Signal bekannter Staerke: es muss ab einer gewissen Spielzahl gefunden werden.
     - Merkmal mit Wissen aus der Zukunft: darf nie angenommen werden.
     - Gleicher Startwert: bitgleiches Versuchsprotokoll.
   Der Kern wird dafuer nicht veraendert: trainieren, verlusteAuf, vergleich kommen aus lagen.js,
   Huerde und Innensplit aus lagen_lauf.js. Das Fachmodul hier ist nur die Wahrheit (Simulator) und die
   Merkmalsliste. Kein Netz, keine Uhr, keine Zufallsquelle ausser dem festen Startwert.
   Versuchsprotokoll: nur anhaengen; JEDER Versuch wird vor dem Datenzugriff eingetragen (mit Hash der
   Definition und dem vorab festgelegten Niveau), danach das Ergebnis (auch Abweisungen), Hashkette.
   =================================================================================== */
var crypto=require('crypto');
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js');

/* ---------- Zufall mit festem Startwert ---------- */
function rng(seed){
  var a=seed>>>0;
  function u(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
  function n(){ var x=Math.max(u(),1e-12), y=u(); return Math.sqrt(-2*Math.log(x))*Math.cos(2*Math.PI*y); }
  return { u:u, n:n };
}

/* ---------- Simulator ----------
   opt: { seed, spiele, klassen (2 oder 3), kandidaten:[name,...], signale:{ name:Staerke }, leck:{ name:Staerke },
          spieleProTag }
   - Kandidaten sind unabhaengige Standardnormal-Merkmale. Nur die in "signale" wirken auf den Ausgang
     (Staerke = Verschiebung der Log-Quote Klasse 0 gegen letzte Klasse je Standardabweichung).
   - "leck": Merkmal, das aus dem Ausgang selbst gebaut ist (Wissen aus der Zukunft). Seine Informationszeit
     (stand) liegt NACH dem Spiel, oder bei leckVerdeckt=true wird ein falscher, frueher Zeitstempel behauptet.
   Zeile: { x:{basis..., kandidaten...}, y, r:{ id, liga, datum, saison }, stand:{ name:Datum } } */
function tag(basis, n){ var d=new Date(basis+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function basisNamen(K){ return K===2 ? ['lnA','lnB'] : ['lnH','lnD','lnA']; }
function simulator(opt){
  var R=rng(opt.seed), K=opt.klassen||3, basis=basisNamen(K), proTag=opt.spieleProTag||10, zeilen=[];
  var signale=opt.signale||{}, leck=opt.leck||{}, namen=opt.kandidaten||[];
  var rich = K===2 ? [1,-1] : [1,0,-1], c = K===2 ? [0,0] : [0.25,-0.1,-0.15], s = K===2 ? [0.6,-0.6] : [0.7,0,-0.7];
  for(var i=0;i<opt.spiele;i++){
    var d=R.n(), lg=[], m=-Infinity, k, f={}, extra=0, roh=null, rohStand=null, wahr=0;
    namen.forEach(function(nm){ f[nm]=R.n(); });
    if(opt.roh){      /* Rohfelder (Zahlen) und Rohreihen (6 Werte je Zeile), nur gezogen, wenn verlangt */
      roh={}; (opt.roh.felder||[]).forEach(function(nm){ roh[nm]=R.n(); });
      (opt.roh.reihen||[]).forEach(function(nm){ var a=[]; for(var q=0;q<6;q++) a.push(R.n()); roh[nm]=a; });
      wahr=opt.wahrheit?opt.wahrheit(roh):0;
    }
    var luckeGilt=false;
    if(opt.luecke){ var bz=opt.bereiche?opt.bereiche[i%opt.bereiche.length]:null, sz=opt.saisons?Math.floor(i*opt.saisons/opt.spiele):0;
      luckeGilt=(opt.luecke.bereich===undefined||opt.luecke.bereich===bz) && (opt.luecke.saison===undefined||opt.luecke.saison===sz); }
    var bl=[]; for(k=0;k<K;k++) bl.push(c[k]+s[k]*d);
    var bm=Math.max.apply(null,bl), be=bl.map(function(v){ return Math.exp(v-bm); }), bt=be.reduce(function(a,b){ return a+b; },0);
    var lnp=be.map(function(v){ return Math.log(v/bt); });
    for(k=0;k<K;k++){
      var z=lnp[k];
      Object.keys(signale).forEach(function(nm){ z+=signale[nm]*f[nm]*rich[k]; });
      z+=wahr*rich[k];
      if(opt.luecke && luckeGilt) z+=opt.luecke.delta*rich[k];     /* unbekannte Wirkung in einer Zelle: das Modell kennt sie nicht */
      lg.push(z); if(z>m) m=z;
    }
    var e=lg.map(function(v){ return Math.exp(v-m); }), t=e.reduce(function(a,b){ return a+b; },0), r=R.u()*t, y=0, acc=e[0];
    while(r>acc && y<K-1){ y++; acc+=e[y]; }
    var x={}; basis.forEach(function(b,j){ x[b]=lnp[j]; });
    var datum=tag('2020-01-01', Math.floor(i/proTag)), stand={};
    namen.forEach(function(nm){
      if(leck[nm]!==undefined){ x[nm]=leck[nm]*(y===0?1:(y===K-1?-1:0))+R.n(); stand[nm]= opt.leckVerdeckt ? tag(datum,-2) : tag(datum,+1); }
      else { x[nm]=f[nm]; stand[nm]=tag(datum,-1); }
    });
    var zeile={ x:x, y:y, r:{ id:'S'+i, liga:'Sim', datum:datum, saison:datum.slice(0,4) }, stand:stand };
    if(opt.saisons) zeile.r.saison='S'+Math.floor(i*opt.saisons/opt.spiele);     /* chronologische Abschnitte */
    if(opt.bereiche) zeile.r.bereich=opt.bereiche[i%opt.bereiche.length];       /* Zelle fuer Schnitte (Fachmodul-Feld) */
    if(roh){ rohStand={}; Object.keys(roh).forEach(function(nm){ rohStand[nm]=(opt.rohLeck&&opt.rohLeck.indexOf(nm)>=0)?tag(datum,+1):tag(datum,-1); }); zeile.roh=roh; zeile.rohStand=rohStand; }
    zeilen.push(zeile);
  }
  return zeilen;
}
/* Das Fachgebiet als Merkmalsliste, wie es der Kern erwartet (basis, Gruppen -> Merkmalsnamen). */
function fachmodul(K, kandidaten){
  var M={ basis:basisNamen(K) };
  kandidaten.forEach(function(nm){ M[nm]=[nm]; });
  return M;
}

/* ---------- Versuchsprotokoll (nur anhaengen, Hashkette) ---------- */
function sha(s){ return crypto.createHash('sha256').update(s).digest('hex'); }
function protokoll(){
  var liste=[], offen={}, fertig={};
  function an(eintrag){
    var vorher=liste.length?liste[liste.length-1].hash:'0'.repeat(64);
    eintrag.nr=liste.length; eintrag.vorher=vorher;
    eintrag.hash=sha(vorher+JSON.stringify(eintrag, function(k,v){ return k==='hash'?undefined:v; }));
    liste.push(eintrag); return eintrag;
  }
  return {
    eintraege:liste,
    /* VOR dem Datenzugriff. def: { name, niveau, ... } -> Hash der Definition steht im Protokoll. */
    registriere:function(def){
      var e=an({ art:'registriert', name:def.name, niveau:def.niveau, definitionHash:sha(JSON.stringify(def)) });
      offen[e.nr]=true; return e.nr;
    },
    ergebnis:function(id, erg){
      if(!offen[id]) throw new Error('PROTOKOLL: Ergebnis ohne vorherige Registrierung (Nr. '+id+')');
      if(fertig[id]) throw new Error('PROTOKOLL: Versuch '+id+' hat schon ein Ergebnis');
      fertig[id]=true;
      return an({ art:'ergebnis', bezug:id, ergebnis:erg });
    }
  };
}
function pruefeKette(eintraege){
  var vorher='0'.repeat(64);
  for(var i=0;i<eintraege.length;i++){
    var e=eintraege[i];
    var soll=sha(vorher+JSON.stringify(e, function(k,v){ return k==='hash'?undefined:v; }));
    if(e.nr!==i || e.vorher!==vorher || e.hash!==soll) return { ok:false, bruchBei:i };
    vorher=e.hash;
  }
  return { ok:true, laenge:eintraege.length };
}

/* ---------- Versuchsmaschine ----------
   kandidaten: [{ name }]  (jedes ein Merkmal im Fachmodul, Gruppe gleichen Namens)
   opt: { versuche (Gesamtzahl ALLER je registrierten Versuche fuer die Huerde; Standard = Zahl der Kandidaten),
          lernAnteil (Standard 0.6, zeitlich: erst lernen, dann pruefen), zuGut (Standard 0.1 nat/Spiel),
          zeitAnteil (Standard 0.99), protokoll (optional, sonst neues) }
   Ablauf je Kandidat: registrieren -> Zeitpruefung (Informationszeit vor Spiel, sonst Abweisung OHNE Training)
   -> Training auf Lernspielen -> Vergleich auf Pruefspielen -> Huerde (Bonferroni) -> Entscheidung.
   Entscheidung: 'angenommen' | 'abgelehnt' | 'abgewiesen' (Zeit) | 'Verdacht' (Huerde bestanden, aber zu gut, Handpruefung). */
/* Pruefstand fuer selbst gebaute Merkmale (Simulationen und Merkmalsbau): behaelt die kurze Geduld von 15 Runden. Das Lagen-Modell fuer echte Spiele
   (Wahl, Produktion, Lernverlauf) rechnet mit Geduld 100 (lagen_lauf.TRAINING); hier wuerde das jede Simulation um ein Vielfaches verlaengern. */
var TRAIN=Object.assign({}, LL.TRAINING, { geduld:15 });
function mittel(a){ var s=0; a.forEach(function(x){ s+=x; }); return s/a.length; }
function pruefeKandidaten(zeilen, K, kandidaten, opt){
  opt=opt||{};
  var P=opt.protokoll||protokoll();
  var sortiert=zeilen.slice().sort(function(a,b){ return a.r.datum<b.r.datum?-1:a.r.datum>b.r.datum?1:(a.r.id<b.r.id?-1:1); });
  var grenzIdx=Math.floor(sortiert.length*(opt.lernAnteil||0.6));
  var lernen=sortiert.slice(0,grenzIdx), pruefen=sortiert.filter(function(z,i){ return i>=grenzIdx && z.r.datum>lernen[lernen.length-1].r.datum; });
  var gesamt=opt.versuche||kandidaten.length, alpha=opt.alpha||0.05, niveau0=alpha/gesamt, huerde0=LL.zFuer(niveau0), niveau=niveau0, huerde=huerde0, vorher=opt.vorher||[];
  var zeitAnteil=opt.zeitAnteil||0.99, zuGut=opt.zuGut||0.1;
  var sp=LL.teile(lernen), M=fachmodul(K, kandidaten.map(function(k){ return k.name; }));
  var basisM=LA.trainieren(sp.training, sp.stopp, vorher, Object.assign({ merkmale:M }, TRAIN));
  var vBasis=LA.verlusteAuf(basisM, pruefen), entscheidungen=[];
  kandidaten.forEach(function(kd,ki){
    if(opt.niveaus){ niveau=opt.niveaus[ki]; huerde=LL.zFuer(niveau); }     /* Alpha-Verteilung: jeder Kandidat sein eigenes, vorab festes Niveau */
    var id=P.registriere({ name:kd.name, familie:kd.familie||null, vorher:vorher, niveau:niveau, huerde:huerde, lernAnteil:opt.lernAnteil||0.6 });
    var vorZeit=0, alle=lernen.concat(pruefen);
    alle.forEach(function(z){ if(z.stand && z.stand[kd.name] && z.stand[kd.name]<z.r.datum) vorZeit++; });
    var anteil=vorZeit/alle.length, erg;
    if(anteil<zeitAnteil){
      erg={ entscheidung:'abgewiesen', grund:'Zeitpruefung: nur '+(Math.round(anteil*1000)/10)+' % der Zeilen mit Informationszeit vor dem Spiel (verlangt '+(zeitAnteil*100)+' %)', trainiert:false };
    } else {
      var m=LA.trainieren(sp.training, sp.stopp, vorher.concat([kd.name]), Object.assign({ merkmale:M }, TRAIN));
      var v=LA.vergleich(pruefen, vBasis, LA.verlusteAuf(m, pruefen));
      var z=v.standardfehler>0 ? v.differenz/v.standardfehler : 0;
      var ent= z>=huerde ? (v.differenz>zuGut ? 'Verdacht' : 'angenommen') : 'abgelehnt';
      erg={ entscheidung:ent, z:Math.round(z*100)/100, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e8)/1e8, huerde:Math.round(huerde*1000)/1000, spiele:v.n, trainiert:true };
    }
    erg.familie=kd.familie||null; P.ergebnis(id, erg); entscheidungen.push(Object.assign({ name:kd.name }, erg));
  });
  return { protokoll:P, entscheidungen:entscheidungen, huerde:huerde, niveau:niveau, lernen:lernen.length, pruefen:pruefen.length };
}

module.exports={ rng:rng, simulator:simulator, fachmodul:fachmodul, protokoll:protokoll, pruefeKette:pruefeKette, pruefeKandidaten:pruefeKandidaten, tag:tag };
