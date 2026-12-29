/* ===================================================================================
   ONDO CORE - Wirtschaftlichkeit, NUR SIMULIERT, ohne Geldeinsatz (28.12.2026). Fragen: Wie weit liege ich hinter dem Markt, und waere mit meinen
   Tipps nach Marge und Wettsteuer etwas uebrig geblieben?
   Daten: Quoten-Archiv (wert_messung.js, jeder Abruf mit Uhrzeit) und meine VORAB abgelegten Tipps (prognose_archiv.json).
   Zeitpunkt-Treue (berichtigt 29.12.2026, Befund ChatGPT): Es zaehlen nur Quoten, die nach dem Ablegen des Tipps (erstelltUtc) und VOR dem Anstoss abgerufen
   wurden. Alte Tipps haben nur ein Datum; bei ihnen zaehlen erst Quoten ab dem naechsten Tag 00:00 UTC. Entschieden wird mit der ersten solchen Quote; die letzte Quote vor dem Anstoss dient nur zum Nachmessen (Schlussquote), nie zur Entscheidung.
   HAUPTREGEL, festgelegt am 28.12.2026 vor der ersten Rechnung und nicht nach Ergebnis zu aendern: Tipp = Kombination aus Core und Pinnacle (markt_regel.json),
   Quote = beste Quote der in Deutschland zugelassenen Anbieter im Archiv, Steuer 5,3 % der Auszahlung, gesetzt wird hoechstens ein Ausgang je Spiel und nur
   bei Wahrscheinlichkeit x Quote nach Steuer >= 1,05 (Puffer aus quoten.js), Einsatz immer 1 Einheit. Alles andere ist Nebenbericht ohne Entscheidung.
   Schlussquoten-Vergleich (CLV): Wert der gewaehlten Quote gegen den fairen Pinnacle-Anteil beim letzten Abruf. Er braucht viel weniger Spiele als der Gewinn.
   Ins Repo nur Summenzahlen (AGB der Odds API). Keine Wettempfehlung; das Quote-Gatter (quoten.js, vorteilBelegt) bleibt zu. Kein Netz, keine Uhr.
   =================================================================================== */
var fs=require('fs'), path=require('path'), LA=require('./lagen.js'), MK=require('./markt_kombi.js'), LF=require('./lernfreigabe.js'), Q=require('./quoten.js'), B=require('./bestaetigung.js');
var STEUER=0.053, SCHWELLE=1+Q.PUFFER, KELLY_ANTEIL=0.25, KELLY_HOECHST=0.02, TAG_HOECHST=0.10, MIN_TEIL=30;
/* Abnahme fuer Echtgeld: vorab festgelegt, alle Punkte zusammen. Geprueft wird nur an festen Blicken (siehe PLAN); entscheiden kann nur Ondo. */
var ABNAHME={ clvSpiele:300, clvZ:2.33, wetten:1000, gewinnZ:1.645, ligen:5, rueckgangHoechst:0.25 };
function r(x,n){ var f=Math.pow(10,n===undefined?4:n); return x===null||!isFinite(x)?null:Math.round(x*f)/f; }
function ll(p,y){ return -Math.log(Math.max(1e-12,p[y])); }
function tagPlus(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
function tagVon(utc){ return String(utc).slice(0,10); }
/* Ab wann stand ein Tipp nachweislich fest (Millisekunden, UTC)? Eine Quote muss STRENG spaeter abgerufen sein. Ohne gueltige Uhrzeit: Ende des Tages. */
function steht(e){ if(!e) return NaN; if(Q.istUtc(e.erstelltUtc) && tagVon(e.erstelltUtc)>=e.erstelltAm) return Date.parse(e.erstelltUtc); return /^\d{4}-\d{2}-\d{2}$/.test(e.erstelltAm||'')?Date.parse(tagPlus(e.erstelltAm,1)+'T00:00:00Z')-1:NaN; }
function nachDatum(x,w){ return x.r.datum<w.r.datum?-1:x.r.datum>w.r.datum?1:(x.k<w.k?-1:x.k>w.k?1:0); }
/* Gruppe eines Spiels: versiegelt | uebergang | entscheidung */
function gruppe(k, a, vers){ if(LF.archivZeile(k,a).datum<=vers.lernfreigabe.versiegeltBis) return 'versiegelt'; return Q.istUtc(a.erstelltUtc) && a.erstelltUtc>=PLAN.beginn+'T00:00:00Z' && a.erstelltAm>=PLAN.beginn?'entscheidung':'uebergang'; }
/* Spiele mit Tipp, Quoten und Ergebnis verbinden. Ergebnis kommt aus dem Prognose-Archiv (y -1 = noch offen, wird ausgelassen). */
function paaren(quoten, tipps, regel, vers){
  var e=(tipps&&tipps.eintraege)||{}, aus=[], z={ ereignisse:0, ohneTipp:0, offen:0, ohneQuoteNachTipp:0, versiegelt:0, uebergang:0, entscheidung:0 };
  Object.keys((quoten&&quoten.ereignisse)||{}).sort().forEach(function(id){
    var q=quoten.ereignisse[id], d=tagVon(q.anstossUtc), k=null; z.ereignisse++;
    [0,-1,1].forEach(function(n){ var s=q.liga+'|'+tagPlus(d,n)+'|'+q.heimKey+'|'+q.gastKey; if(!k && e[s]) k=s; });
    if(!k){ z.ohneTipp++; return; } var a=e[k]; if(!a.ergebnis){ z.offen++; return; }
    var y=['Heimsieg','Remis','Auswaertssieg'].indexOf(a.ergebnis.ausgang), vor=q.abrufe.filter(function(x){ return Q.istUtc(x.abgerufenUtc) && Date.parse(x.abgerufenUtc)<Date.parse(q.anstossUtc); }), fest=steht(a), nach=vor.filter(function(x){ return Date.parse(x.abgerufenUtc)>fest; });
    if(y<0 || !nach.length){ z.ohneQuoteNachTipp++; return; }
    var jetzt=nach[0], schluss=vor[vor.length-1], pm=MK.entmargen(jetzt.pinnacle), L=LF.letzterVorab(k,a), sm=Date.parse(schluss.abgerufenUtc), G=gruppe(k,a,vers);
    if(!(L && sm>steht(L))) L=null;   /* ein spaeterer Stand darf nie gegen eine aeltere Quote antreten */
    aus.push({ k:k, gruppe:G, r:{ liga:q.liga, datum:d }, y:y, core:a.p, markt:pm, schluss:MK.entmargen(schluss.pinnacle), kombi:MK.kombinieren(a.p, pm, regel), stunden:(Date.parse(q.anstossUtc)-Date.parse(jetzt.abgerufenUtc))/3600000, spaeter:schluss.abgerufenUtc>jetzt.abgerufenUtc,
      coreLetzt:(L&&L.p)||a.p, alt:(L&&L.alternativen)||null, quote:{ deutschland:jetzt.besteDe||jetzt.tipico, alle:jetzt.beste||null } });
    z[G]++;
  });
  aus.sort(nachDatum);
  return { paare:aus, zaehlung:z };
}
/* Mittel mit Standardfehler nach Liga und Spieltag (wie ueberall im Core) */
function mittel(liste, f){ if(!liste.length) return { n:0, mittel:null, standardfehler:null, z:null }; var v=LA.vergleich(liste, liste.map(f), liste.map(function(){ return 0; })); return { n:liste.length, mittel:r(v.differenz,5), standardfehler:r(v.standardfehler,5), z:v.standardfehler>0?r(v.differenz/v.standardfehler,2):null }; }
/* Eine Regel durchspielen. o = { tipp:'kombi'|'core'|'markt', quote:'deutschland'|'alle', steuer, schwelle } */
function spielen(paare, o){
  var w=[]; paare.forEach(function(x){ var p=x[o.tipp], q=x.quote[o.quote]; if(!p || !q) return; var b=-1, bi=-1; for(var i=0;i<3;i++){ var v=p[i]*q[i]*(1-o.steuer); if(v>b){ b=v; bi=i; } }
    if(b<o.schwelle) return; var netto=q[bi]*(1-o.steuer); w.push({ r:x.r, gewinn:bi===x.y?netto-1:-1, clv:x.spaeter?x.schluss[bi]*netto-1:null, wert:b, netto:netto, treffer:bi===x.y }); });
  /* Verlauf in Einheiten und mit einem Viertel Kelly (hoechstens 2 % je Wette und 10 % des Kapitals je Spieltag, weil Spiele eines Tages gleichzeitig laufen) */
  var s=0, hoch=0, tief=0, pech=0, pechMax=0, kap=1, kHoch=1, kTief=0, i=0;
  while(i<w.length){ var d=w[i].r.datum, start=kap, delta=0, fs2=0; for(;i<w.length && w[i].r.datum===d;i++){ var x=w[i], f=Math.min(KELLY_HOECHST, KELLY_ANTEIL*Math.max(0,(x.wert-1)/(x.netto-1))); delta+=start*f*x.gewinn; fs2+=f; s+=x.gewinn; hoch=Math.max(hoch,s); tief=Math.max(tief,hoch-s); pech=x.treffer?0:pech+1; pechMax=Math.max(pechMax,pech); } kap=Math.max(0,start+delta*(fs2>TAG_HOECHST?TAG_HOECHST/fs2:1)); kHoch=Math.max(kHoch,kap); kTief=Math.max(kTief,1-kap/kHoch); }
  var g=mittel(w,function(q){ return q.gewinn; }), c=mittel(w.filter(function(q){ return q.clv!==null; }),function(q){ return q.clv; }), sd=w.length>1?Math.sqrt(w.reduce(function(a,q){ return a+Math.pow(q.gewinn-g.mittel,2); },0)/(w.length-1)):null, lig={}; w.forEach(function(q){ lig[q.r.liga]=1; });
  return { regel:{ tipp:o.tipp, quote:o.quote, steuer:o.steuer, schwelle:o.schwelle }, spieleGeprueft:paare.length, wetten:w.length, ligen:Object.keys(lig).length, trefferquote:w.length?r(w.filter(function(q){ return q.treffer; }).length/w.length,3):null,
    gewinnJeEinsatz:g.mittel, standardfehler:g.standardfehler, z:g.z, bereich95:g.mittel===null?null:[r(g.mittel-1.96*g.standardfehler,3), r(g.mittel+1.96*g.standardfehler,3)], schlussquote:c, laengsteVerlustreihe:pechMax, groessterRueckgangEinheiten:r(tief,1), kapitalViertelKelly:r(kap,3), rueckgangViertelKelly:r(kTief,3),
    noetigeWettenFuer3Prozent:sd?Math.ceil(Math.pow((1.645+0.842)*sd/0.03,2)):null };
}
/* j = Nummer des festen Blicks: verlangt wird der groessere Wert aus fester Huerde und gruppensequenzieller Grenze */
function abnahme(h, j){
  var gC=Math.max(ABNAHME.clvZ, B.grenze(j,PLAN.alphaClv)), gG=Math.max(ABNAHME.gewinnZ, B.grenze(j,PLAN.alphaGewinn)), A=Object.assign({},ABNAHME,{ clvZ:Math.ceil(gC*100)/100, gewinnZ:Math.ceil(gG*1000)/1000 }), c=h.schlussquote, p=[ { punkt:'Schlussquoten-Vergleich nach Steuer positiv', soll:'mindestens '+A.clvSpiele+' Wetten, Mittel > 0, z >= '+A.clvZ, ist:c.n+' Wetten, Mittel '+c.mittel+', z '+c.z, ok:c.n>=A.clvSpiele && c.mittel>0 && c.z>=A.clvZ },
    { punkt:'Gewinn nach Steuer positiv', soll:'mindestens '+A.wetten+' Wetten, Mittel > 0, z >= '+A.gewinnZ, ist:h.wetten+' Wetten, Mittel '+h.gewinnJeEinsatz+', z '+h.z, ok:h.wetten>=A.wetten && h.gewinnJeEinsatz>0 && h.z>=A.gewinnZ },
    { punkt:'nicht von einer Liga abhaengig', soll:'Wetten in mindestens '+A.ligen+' Ligen', ist:h.ligen+' Ligen', ok:h.ligen>=A.ligen },
    { punkt:'Rueckgang tragbar (ein Viertel Kelly)', soll:'hoechstens '+A.rueckgangHoechst*100+' % bei mindestens '+A.wetten+' Wetten', ist:h.rueckgangViertelKelly===null?'-':r(h.rueckgangViertelKelly*100,1)+' %', ok:h.wetten>=A.wetten && h.rueckgangViertelKelly<=A.rueckgangHoechst } ];
  return { erfuellt:p.every(function(x){ return x.ok; }), punkte:p, hinweis:'Auch wenn alle Punkte erfuellt sind, ist das nur die Voraussetzung. Ueber echtes Geld entscheidet allein Ondo.' };
}
/* Abstand zum Markt: positiv = der Markt ist genauer */
function abstand(paare){
  function v(l,a,b){ var m=mittel(l,function(x){ return ll(x[a],x.y)-ll(x[b],x.y); }); return { spiele:m.n, abstand:m.mittel, standardfehler:m.standardfehler, z:m.z }; }
  function je(f){ var g={}; paare.forEach(function(x){ var k=f(x); if(k!==null) (g[k]=g[k]||[]).push(x); }); return Object.keys(g).sort().filter(function(k){ return g[k].length>=MIN_TEIL; }).map(function(k){ return Object.assign({ teil:k }, v(g[k],'core','markt')); }); }
  var l=function(n){ return paare.length?r(paare.reduce(function(s,x){ return s+ll(x[n],x.y); },0)/paare.length):null; }, alt={}, ids={};
  paare.forEach(function(x){ if(x.alt) Object.keys(x.alt).forEach(function(i){ if(Array.isArray(x.alt[i])) ids[i]=1; }); });
  Object.keys(ids).sort().forEach(function(i){ var t=paare.filter(function(x){ return x.alt && Array.isArray(x.alt[i]); }).map(function(x){ return { r:x.r, y:x.y, a:x.alt[i], c:x.coreLetzt, s:x.schluss }; }); alt[i]={ gegenSchlussquote:v(t,'a','s'), gegenCore:v(t,'c','a') }; });
  return { logLoss:{ core:l('core'), pinnacleBeimTipp:l('markt'), pinnacleSchluss:l('schluss'), kombination:l('kombi') }, coreGegenMarkt:v(paare,'core','markt'), coreGegenSchluss:v(paare,'core','schluss'), marktGegenKombination:v(paare,'markt','kombi'),
    jeLiga:je(function(x){ return x.r.liga; }), jeVorlauf:je(function(x){ return x.stunden<24?'unter 24 Stunden':(x.stunden<72?'24 bis 72 Stunden':'ueber 72 Stunden'); }), jeKlarheit:je(function(x){ var m=Math.max.apply(null,x.markt); return m<0.45?'offenes Spiel (unter 45 %)':(m<0.6?'leichter Favorit (45 bis 60 %)':'klarer Favorit (ab 60 %)'); }), verfahren:alt,
    hinweis:'abstand positiv = Pinnacle ist genauer; gegenCore positiv = das Verfahren ist genauer als der Core. Teile unter '+MIN_TEIL+' Spielen fehlen. Beschreibend.' };
}
/* ENTSCHEIDUNGSGRUNDLAGE (Auftrag Ondo 29.12.2026, festgelegt vor dem ersten Tipp dieser Gruppe): nur Tipps, die ab PLAN.beginn mit Uhrzeit abgelegt wurden.
   Versiegelte Spiele (bis 20.12.2026) und die Uebergangsspiele davor werden hier nur gezaehlt, nie gerechnet.
   Wiederholte Pruefung: Zwischen den Blicken nennt der Bericht zu den Freigabekriterien nur Anzahlen. Geblickt wird nach je SCHRITT Wetten, hoechstens BLICKE Mal,
   mit den exakten gruppensequenziellen Grenzen aus bestaetigung.js (Alpha 1 % Schlussquote, 5 % Gewinn; alle Punkte muessen im SELBEN Blick erfuellt sein).
   Die Grenzen liegen immer ueber den alten Werten 2,33 und 1,645. Ein Blick wird mit seinen Spielen (Kurzschluessel) festgehalten und nie neu gerechnet. */
var PLAN={ beginn:'2026-12-30', schritt:B.SCHRITT, blicke:B.BLICKE, alphaClv:0.01, alphaGewinn:0.05 };
var HAUPT={ tipp:'kombi', quote:'deutschland', steuer:STEUER, schwelle:SCHWELLE };
function kurz(t){ return require('crypto').createHash('sha256').update(t).digest('hex').slice(0,12); }
function entscheidung(paare, alt){
  var e=alt&&alt.plan&&JSON.stringify(alt.plan)===JSON.stringify(PLAN)?JSON.parse(JSON.stringify(alt)):{ plan:PLAN, blicke:[], pruefdaten:[], status:'sammelt' };
  var w=paare.filter(function(x){ return spielen([x],HAUPT).wetten===1; }), je={}, fest={}; w.forEach(function(x){ je[kurz(x.k)]=x; }); e.pruefdaten.forEach(function(k){ fest[k]=1; });
  e.spiele=paare.length; e.wetten=w.length; delete e.grund;
  if(e.status==='sammelt'){
    var fehlt=e.pruefdaten.filter(function(k){ return !je[k]; });
    if(fehlt.length) e.grund='Spiele frueherer Blicke unvollstaendig ('+fehlt.length+' fehlen) - kein neuer Blick';
    else { var l=e.pruefdaten.map(function(k){ return je[k]; }).concat(w.filter(function(x){ return !fest[kurz(x.k)]; }));
      for(var j=e.blicke.length+1; j<=PLAN.blicke && j*PLAN.schritt<=l.length && e.status==='sammelt'; j++){
        var t=l.slice(0,j*PLAN.schritt), h=spielen(t.slice().sort(nachDatum),HAUPT), a=abnahme(h,j); e.pruefdaten=t.map(function(x){ return kurz(x.k); });
        e.blicke.push({ blick:j, hauptregel:h, abnahme:a }); if(a.erfuellt) e.status='Kriterien erfuellt'; else if(j===PLAN.blicke) e.status='beendet, Nutzen nicht belegt';
      } }
  }
  e.naechsterBlickBei=e.status==='sammelt'?(e.blicke.length+1)*PLAN.schritt:null; return e;
}
function bericht(quoten, tipps, regel, vers, alt){
  var q=paaren(quoten, tipps, regel, vers), P=q.paare.filter(function(x){ return x.gruppe==='entscheidung'; }), e=entscheidung(P, alt&&alt.entscheidung), lb=e.blicke[e.blicke.length-1];
  var o={ schema:2, art:'NUR SIMULIERT, ohne Geldeinsatz, keine Wettempfehlung', hauptregelFestgelegtAm:'2026-12-28', zaehlung:q.zaehlung, abstandNeueSpiele:abstand(P), entscheidung:e,
    abnahmeEchtgeld:{ erfuellt:e.status==='Kriterien erfuellt', geprueftBeiBlick:lb?lb.blick:null, hinweis:'Wird nur an den festen Blicken geprueft. Auch dann entscheidet allein Ondo ueber echtes Geld.' },
    hinweis:'Versiegelte und Uebergangsspiele sind nur gezaehlt. Der Abstand zu Pinnacle ist beschreibend und kein Freigabekriterium. Summenzahlen, keine einzelne Quote.' };
  o.text=text(o); return o;
}
function text(o){ var a=o.abstandNeueSpiele.coreGegenMarkt, e=o.entscheidung;
  return 'Wirtschaftlichkeit (nur simuliert): '+(e.spiele?'An '+e.spiele+' neuen Spielen seit '+PLAN.beginn+' liegt mein Fehler um '+a.abstand+' ueber dem von Pinnacle (Standardfehler '+a.standardfehler+').':'Ich habe noch keine ausgewerteten neuen Spiele mit Tipp und Quote seit '+PLAN.beginn+'.')+' Wetten nach meiner festen Regel: '+e.wetten+(e.naechsterBlickBei?', naechste Pruefung bei '+e.naechsterBlickBei:'')+'. '+(e.grund?e.grund+'. ':'')+(o.abnahmeEchtgeld.erfuellt?'Die messbaren Voraussetzungen sind erfuellt; ueber echtes Geld entscheidet Ondo.':'Die Voraussetzungen fuer echtes Geld sind nicht erfuellt.'); }
module.exports={ STEUER:STEUER, SCHWELLE:SCHWELLE, ABNAHME:ABNAHME, PLAN:PLAN, steht:steht, paaren:paaren, spielen:spielen, abstand:abstand, abnahme:abnahme, entscheidung:entscheidung, bericht:bericht, text:text };

if(require.main===module){
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }, qf=process.env.WERT_ARCHIV_NEU, pa=path.join(hier,'generated','prognose_archiv.json'), ziel=process.env.WIRTSCHAFT_ZIEL||path.join(hier,'generated','wirtschaft_bericht.json');
  if(!qf || !fs.existsSync(qf) || !fs.existsSync(pa)){ console.log('Wirtschaftlichkeit: kein Quoten-Archiv in diesem Lauf - uebersprungen.'); process.exit(0); }
  var b=bericht(lies(qf), lies(pa), lies(path.join(hier,'markt_regel.json')), lies(path.join(hier,'versiegelt.json')), fs.existsSync(ziel)?lies(ziel):null);
  fs.writeFileSync(ziel, JSON.stringify(b,null,1)+'\n'); console.log(b.text);
}
