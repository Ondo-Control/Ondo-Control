/* ===================================================================================
   ONDO CORE - Wikipedia-Aufmerksamkeit (Ersatz fuer GDELT, Ondo 8.12.2026: "suche eine Alternative").
   Quelle: Wikimedia Pageviews (taegliche Seitenaufrufe je Artikel, ab Juli 2015). Lizenz CC0 (Wikimedia Analytics-API-Zugangsregeln:
   "Data provided by the API is available under the CC0 1.0 license"); verlangt einen erkennbaren User-Agent, eine Anfrage nach der anderen.
   Es misst AUFMERKSAMKEIT, nicht Stimmung. Merkmale je Spiel, nur aus Tagen STRENG VOR dem Spieltag:
     dq_wiki_stand = ln(1+Mittel 7 Tage Heim) - ln(1+Mittel 7 Tage Gast)
     dq_wiki_stoss = ln((1+Mittel 7 Tage)/(1+Mittel 90 Tage)) Heim - Gast   (Aufmerksamkeit gegenueber dem Normalen der Mannschaft)
   Pruefung wie jedes Merkmal (aufnahme.js pruefen, Huerde mit allen bisherigen Versuchen). Rohverlaeufe bleiben im Lauf, ins Repo nur
   Zuordnung (generated/wiki_zuordnung.json, Wikidata) und abgeleitete Mannschaftsstaende. Aufrufe aus der Wikipedia des Landes, sonst der englischen.
   Pageviews-Antwort im Lauf 8.12. echt geprueft (120 Verlaeufe, 0 Fehler); Wikidata-Abfrage am 11.12. echt geprueft (8 Laender, 366 von 399 eindeutig).
   Jeder Fehler wird gezaehlt, nichts wird erfunden.
   Aufruf: node core/model/wiki_aufmerksamkeit.js
   =================================================================================== */
var fs=require('fs'), path=require('path');
var AU=require('./aufnahme.js'), LA=require('./lagen.js'), LL=require('./lagen_lauf.js');
var UA='OndoControl-Aufmerksamkeit/1.0 (https://github.com/Ondo-Control/Ondo-Control; Forschungsprojekt, eine Anfrage nach der anderen)';
var QUELLE='https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html';
var ANFANG='20150701', MIN_TAGE=5, NAMEN=['dq_wiki_stand','dq_wiki_stoss'];
function warte(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function tag(ts){ var m=/^(\d{4})(\d{2})(\d{2})/.exec(String(ts||'')); return m?m[1]+'-'+m[2]+'-'+m[3]:null; }

/* Zuordnung Mannschaft -> Artikel ueber Wikidata (CC0), wie bei den Trainerwechseln (trainer_bauen.js): je Land alle Fussballvereine
   (P31 Q476028, P17 Land) mit Artikel in der Landes-Wikipedia oder der englischen, Namen und Zweitnamen. Zugeordnet wird nur bei EINDEUTIGEM
   Verein (gleicher normalisierter Name oder Mannschaftsschluessel); dabei werden Frauen-, Reserve- und Jugendmannschaften
   ausgeschlossen (Frauen immer, Reserve/Jugend wenn unser Name keine ist), bleibt dann nicht genau einer, gilt: keiner (kein Raten). Aufrufe aus der Landes-Wikipedia, sonst aus der englischen.
   (Bis 11.12. lief hier eine Titelsuche ueber en.wikipedia; sie verglich nur Titelanfaenge und fand z. B. Bayern Muenchen nicht.) */
var LAENDER=[['Q183','de','de'],['Q145','en','en'],['Q25','en','en'],['Q29','es','es'],['Q142','fr','fr'],['Q38','it','it'],['Q55','nl','nl'],['Q45','pt','pt']];
var FRAUEN=/women|frauen|f\u00e9minin|feminin|femen|ladies|vrouwen/i, NEBEN=/reserve|\bII\b|\bB\b|youth|jugend|academy|u-?\d\d|primavera|castilla|juvenil/i;
function abfrageUrl(qid, w){
  var q='SELECT ?c ?lab ?alt ?th ?te WHERE { ?c wdt:P31 wd:Q476028; wdt:P17 wd:'+qid+'. OPTIONAL{ ?a schema:about ?c; schema:isPartOf <https://'+w+'.wikipedia.org/>; schema:name ?th. } OPTIONAL{ ?b schema:about ?c; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?te. } FILTER(BOUND(?th)||BOUND(?te)) ?c rdfs:label ?lab. FILTER(LANG(?lab) IN ("'+w+'","en")) OPTIONAL{ ?c skos:altLabel ?alt. FILTER(LANG(?alt) IN ("'+w+'","en")) } }';
  return 'https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q);
}
/* jeLand: { land:[SPARQL-Zeilen] }; mannschaften: [{ land, name, key }] -> { zuordnung:{ key:{ qid, titel, projekt } }, keiner:[...], mehrdeutig:[...] } */
function zuordnen(jeLand, mannschaften){
  var ident=require('../data/identity.js'), verein={}, a={}, b={}, sprache={};
  LAENDER.forEach(function(l){ sprache[l[1]]=l[2]; });
  Object.keys(jeLand).forEach(function(land){
    var A=a[land]=a[land]||{}, B=b[land]=b[land]||{};
    (jeLand[land]||[]).forEach(function(x){
      if(!x||!x.c) return; var id=x.c.value, v=verein[id]=verein[id]||{};
      if(x.th) v.th=x.th.value; if(x.te) v.te=x.te.value;
      [x.lab&&x.lab.value, x.alt&&x.alt.value].forEach(function(n){ if(!n) return;
        (A[ident.fxNorm(n)]=A[ident.fxNorm(n)]||{})[id]=1; (B[ident.teamSchluessel(n)]=B[ident.teamSchluessel(n)]||{})[id]=1; });
    });
  });
  /* Unsere Spiele sind Maennerspiele: Frauenmannschaften fallen immer heraus; Reserve/Jugend nur, wenn unser Name selbst keine ist. */
  function eindeutig(t, name){ var neben=NEBEN.test(name||''); var l=Object.keys(t||{}).filter(function(id){ var x=(verein[id].th||'')+' '+(verein[id].te||''); return !FRAUEN.test(x) && (neben || !NEBEN.test(x)); }); return l.length===1?l[0]:null; }
  function viele(t){ return Object.keys(t||{}).length>1; }
  var zu={}, keiner=[], mehr=[];
  mannschaften.forEach(function(t){
    var A=a[t.land]||{}, B=b[t.land]||{}, kn=[A[ident.fxNorm(t.name)], B[ident.teamSchluessel(t.name)], B[t.key]];
    var id=eindeutig(kn[0],t.name)||eindeutig(kn[1],t.name)||eindeutig(kn[2],t.name);
    if(!id){ (kn.some(viele)?mehr:keiner).push(t.land+': '+t.name); return; }
    var v=verein[id], heim=sprache[t.land]||'en';
    zu[t.key]=v.th ? { qid:id.split('/').pop(), titel:v.th.replace(/ /g,'_'), projekt:heim+'.wikipedia' } : { qid:id.split('/').pop(), titel:v.te.replace(/ /g,'_'), projekt:'en.wikipedia' };
  });
  return { zuordnung:zu, keiner:keiner.sort(), mehrdeutig:mehr.sort() };
}
/* Pageviews -> { 'JJJJ-MM-TT': aufrufe } */
function aufrufeAus(antwort){
  var it=antwort&&antwort.items; if(!Array.isArray(it)) return null;
  var o={}; it.forEach(function(p){ var d=tag(p.timestamp), v=Number(p.views); if(d&&isFinite(v)) o[d]=v; }); return o;
}
function aufrufeUrl(titel, bis, projekt){ return 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/'+(projekt||'en.wikipedia')+'/all-access/user/'+encodeURIComponent(titel)+'/daily/'+ANFANG+'/'+bis; }
function tageDavor(datum,n){ var t=new Date(datum+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()-n); return t.toISOString().slice(0,10); }
/* Mittel der letzten n Tage STRENG VOR datum (>= MIN_TAGE Tage da), sonst null */
function mittelVor(reihe, datum, n){
  var s=0, c=0; for(var i=1;i<=n;i++){ var v=reihe[tageDavor(datum,i)]; if(v!==undefined){ s+=v; c++; } }
  return c>=Math.min(MIN_TAGE,n)?s/c:null;
}
function stand(reihe, datum){ var a=mittelVor(reihe,datum,7), b=mittelVor(reihe,datum,90); if(a===null||b===null) return null; return { stand:Math.log(1+a), stoss:Math.log((1+a)/(1+b)) }; }
function merkmale(zeilen, reihen){
  var out=[], imBereich=0;
  zeilen.forEach(function(z){
    if(z.r.datum<'2015-10-01') return; imBereich++;
    var h=reihen[z.r.heimKey], g=reihen[z.r.gastKey]; if(!h||!g) return;
    var a=stand(h,z.r.datum), b=stand(g,z.r.datum); if(!a||!b) return;
    var x=Object.assign({}, z.x); x.dq_wiki_stand=a.stand-b.stand; x.dq_wiki_stoss=a.stoss-b.stoss;
    var st=Object.assign({}, z.stand||{}); NAMEN.forEach(function(n){ st[n]=tageDavor(z.r.datum,1); });
    out.push(Object.assign({}, z, { x:x, stand:st }));
  });
  return { zeilen:out, zugeordnet:out.length, imBereich:imBereich, abdeckung:imBereich?out.length/imBereich:0 };
}
function mannschaftsstaende(reihen, heute){ var t={ dq_wiki_stand:{}, dq_wiki_stoss:{} }; Object.keys(reihen).forEach(function(k){ var s=stand(reihen[k], heute); if(s){ t.dq_wiki_stand[k]=Math.round(s.stand*1000)/1000; t.dq_wiki_stoss[k]=Math.round(s.stoss*1000)/1000; } }); return t; }

/* Auswertung: ctx = { zeilen, basis, stichtag }, reihen = { teamKey: { datum: aufrufe } }, vorher = aufgenommen.json, heute = JJJJ-MM-TT (Tag NACH dem letzten Abruf-Tag) */
function auswerten(ctx, reihen, vorher, heute, opt){
  opt=opt||LL.TRAINING; vorher=vorher||{}; var anz=LL.anzahlIdeen(__dirname), zaehl=vorher.versucheGesamt||0;
  var zu=merkmale(ctx.zeilen, reihen), b={ zugeordnet:zu.zugeordnet, abdeckung:Math.round(zu.abdeckung*100)/100, versuche:[], gewaehlt:[] };
  if(zu.zugeordnet<AU.MIN_ZUGEORDNET || zu.abdeckung<0.6){ b.grund='nur '+zu.zugeordnet+' Spiele zugeordnet ('+Math.round(zu.abdeckung*100)+' % im Zeitraum); verlangt '+AU.MIN_ZUGEORDNET+' und 60 %'; return { bericht:b, aufgenommen:vorher, versucheNeu:0 }; }
  /* Pruefbuch: ein Versuch je neuem Stand (zugeordnete freie Spiele, ihre Werte, Basis, Modellversion); gleicher Stand = Wiederholung */
  var pb={ buch:ctx.buch||(ctx.buch=require('./pruefbuch.js').leer()), art:'aufnahme:wikipedia', heute:heute }, pv=AU.versuchAnmelden(pb, zu.zeilen, ctx.basis, NAMEN, ctx.stichtag);
  if(pv.anm.wiederholung){ b.grund='Wiederholung von Pruefbuch-Versuch '+pv.anm.versuch.nr+' (gleicher Stand), die Entscheidung von damals gilt'; b.pruefbuchVersuch=pv.anm.versuch.nr; return { bericht:b, aufgenommen:vorher, versucheNeu:0 }; }
  NAMEN.forEach(function(n,i){
    var r=AU.pruefen(zu.zeilen, ctx.basis.concat(b.gewaehlt), n, pv.huerde, ctx.stichtag, opt); r.name=n; b.versuche.push(r);
    if(r.entscheidung==='angenommen') b.gewaehlt.push(n);
  });
  AU.versuchEintragen(pb, pv, b.versuche); b.pruefbuchVersuch=pv.anm.nr;
  var aufg=Object.assign({}, vorher, { merkmale:(vorher.merkmale||[]).filter(function(m){ return NAMEN.indexOf(m.name)<0; }), modelle:(vorher.modelle||[]).filter(function(m){ return m.datei!=='wikimedia-pageviews'; }), versucheGesamt:zaehl+NAMEN.length });
  if(b.gewaehlt.length){
    var ts=mannschaftsstaende(reihen, heute), tsAuswahl={}; b.gewaehlt.forEach(function(n){ tsAuswahl[n]=ts[n]; });
    var lern=zu.zeilen.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<ctx.stichtag; }), sp=LL.teile(lern), M=Object.assign({}, LA.MERKMALE);
    b.gewaehlt.forEach(function(n){ M[n]=[n]; });
    var mm=LA.trainieren(sp.training, sp.stopp, ctx.basis.concat(b.gewaehlt), Object.assign({ merkmale:M }, opt));
    var stDatum=tageDavor(heute,1);
    b.gewaehlt.forEach(function(n){ aufg.merkmale.push({ name:n, quelle:QUELLE, datei:'wikimedia-pageviews', lizenz:'CC0', stand:stDatum, zugeordnet:zu.zugeordnet, z:(b.versuche.filter(function(v){ return v.name===n; })[0]||{}).z, teamStand:tsAuswahl[n] }); });
    aufg.modelle.push({ status:'kandidat', unbekanntAb:ctx.stichtag, quelle:QUELLE, datei:'wikimedia-pageviews', lizenz:'CC0', stand:stDatum, merkmale:b.gewaehlt.slice(), teamStand:tsAuswahl,
      modell:{ namen:mm.namen, standardisierung:mm.standardisierung, gewichte:mm.gewichte.map(function(r){ return r.map(function(v){ return Math.round(v*1e5)/1e5; }); }), trainingsspiele:lern.length, pruefsumme:mm.pruefsumme } });
  }
  return { bericht:b, aufgenommen:aufg, versucheNeu:NAMEN.length };
}

/* Wikidata je Land holen (eine Anfrage nach der anderen). Faellt ein Land aus, fehlen nur dessen Vereine; Fehler werden gezaehlt. */
async function vereineHolen(hol, pause){
  var jeLand={}, fehler=[];
  for(var i=0;i<LAENDER.length;i++){ var l=LAENDER[i];
    try{ var d=await hol(abfrageUrl(l[0], l[2])); var z=d&&d.results&&d.results.bindings; if(!Array.isArray(z)) throw new Error('Antwort ohne results'); (jeLand[l[1]]=jeLand[l[1]]||[]).push.apply(jeLand[l[1]], z); }
    catch(e){ fehler.push(l[0]+': '+String(e&&e.message||e).slice(0,60)); }
    if(pause) await warte(pause);
  }
  return { jeLand:jeLand, fehler:fehler };
}
/* Verlaeufe holen. opt = { mannschaften:[{land,name,key}], holerJson, bis, pause, jeLand? (sonst von Wikidata) } */
async function sammeln(opt){
  var hol=opt.holerJson, bis=opt.bis, pause=opt.pause||0, reihen={};
  var wd=opt.jeLand?{ jeLand:opt.jeLand, fehler:[] }:await vereineHolen(hol, pause?3000:0);
  var z=zuordnen(wd.jeLand, opt.mannschaften), b={ mannschaften:opt.mannschaften.length, zugeordnet:Object.keys(z.zuordnung).length, ohneTitel:opt.mannschaften.length-Object.keys(z.zuordnung).length, mehrdeutig:z.mehrdeutig.length, ohneVerlauf:0, fehler:0, wikidataFehler:wd.fehler };
  var keys=Object.keys(z.zuordnung);
  for(var i=0;i<keys.length;i++){
    var k=keys[i], c=z.zuordnung[k];
    try{ var r=aufrufeAus(await hol(aufrufeUrl(c.titel, bis, c.projekt))); if(!r||!Object.keys(r).length) b.ohneVerlauf++; else reihen[k]=r; }
    catch(e){ b.fehler++; }
    if(pause) await warte(pause);
  }
  return { reihen:reihen, zuordnung:z, bericht:b };
}
function text(s, a){
  if(!s) return 'Wikipedia-Aufmerksamkeit: noch nicht gelaufen.';
  var t='Wikipedia-Aufmerksamkeit (CC0): '+Object.keys(s.reihen).length+' von '+s.bericht.mannschaften+' Mannschaften mit Aufrufen ('+s.bericht.ohneTitel+' ohne sicheren Artikel, davon '+s.bericht.mehrdeutig+' mehrdeutig; '+s.bericht.fehler+' Abruffehler'+(s.bericht.wikidataFehler&&s.bericht.wikidataFehler.length?', Wikidata: '+s.bericht.wikidataFehler.length+' Land/Laender fehlgeschlagen':'')+'). ';
  if(!a) return t+'Noch nicht ausgewertet.';
  if(a.grund) return t+'Nicht ausgewertet: '+a.grund+'.';
  return t+a.versuche.map(function(v){ return v.name+': '+v.entscheidung+' (z '+v.z+')'; }).join('; ')+'.';
}
module.exports={ zuordnen:zuordnen, abfrageUrl:abfrageUrl, vereineHolen:vereineHolen, aufrufeUrl:aufrufeUrl, aufrufeAus:aufrufeAus, mittelVor:mittelVor, stand:stand, merkmale:merkmale, auswerten:auswerten, sammeln:sammeln, text:text, NAMEN:NAMEN };

if(require.main===module){ (async function(){
  var g=path.join(__dirname,'generated'), lies=function(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } };
  var heute=new Date().toISOString().slice(0,10), bis=tageDavor(heute,1).replace(/-/g,'');
  var ctx=require('./aufnahme_lauf.js').kontextLaden(), ms={}; ctx.buch=require('./pruefbuch.js').laden()||require('./pruefbuch.js').leer(); ctx.zeilen.forEach(function(z){ var l=String(z.r.liga||'').split('.')[0]; ms[z.r.heimKey]={ land:l, name:z.r.heim, key:z.r.heimKey }; ms[z.r.gastKey]={ land:l, name:z.r.gast, key:z.r.gastKey }; });
  var holerJson=async function(u){ var r=await fetch(u,{ headers:{ 'User-Agent':UA, Accept:'application/json' } }); if(r.status===429){ await warte(30000); r=await fetch(u,{ headers:{ 'User-Agent':UA, Accept:'application/json' } }); } if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); };
  var s=await sammeln({ mannschaften:Object.keys(ms).map(function(k){ return ms[k]; }), holerJson:holerJson, bis:bis, pause:1200 });
  fs.writeFileSync(path.join(g,'wiki_zuordnung.json'), JSON.stringify({ schema:1, quelle:'Wikidata (CC0), Fussballvereine je Land mit Artikel', zuordnung:s.zuordnung.zuordnung, keiner:s.zuordnung.keiner, mehrdeutig:s.zuordnung.mehrdeutig },null,1)+'\n');
  var a=auswerten(ctx, s.reihen, lies(path.join(g,'aufgenommen.json')), heute);
  if(!a.bericht.grund) fs.writeFileSync(path.join(g,'aufgenommen.json'), JSON.stringify(a.aufgenommen,null,1)+'\n');
  require('./pruefbuch.js').speichern(ctx.buch);
  var bericht={ schema:1, sammeln:s.bericht, auswertung:a.bericht, text:text(s, a.bericht) };
  fs.writeFileSync(path.join(g,'wiki_aufmerksamkeit.json'), JSON.stringify(bericht,null,1)+'\n'); console.log(bericht.text);
})(); }
