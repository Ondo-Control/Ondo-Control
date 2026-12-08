/* ===================================================================================
   ONDO CORE - Wikipedia-Aufmerksamkeit (Ersatz fuer GDELT, Ondo 8.12.2026: "suche eine Alternative").
   Quelle: Wikimedia Pageviews (taegliche Seitenaufrufe je Artikel, ab Juli 2015). Lizenz CC0 (Wikimedia Analytics-API-Zugangsregeln:
   "Data provided by the API is available under the CC0 1.0 license"); verlangt einen erkennbaren User-Agent, eine Anfrage nach der anderen.
   Es misst AUFMERKSAMKEIT, nicht Stimmung. Merkmale je Spiel, nur aus Tagen STRENG VOR dem Spieltag:
     dq_wiki_stand = ln(1+Mittel 7 Tage Heim) - ln(1+Mittel 7 Tage Gast)
     dq_wiki_stoss = ln((1+Mittel 7 Tage)/(1+Mittel 90 Tage)) Heim - Gast   (Aufmerksamkeit gegenueber dem Normalen der Mannschaft)
   Pruefung wie jedes Merkmal (aufnahme.js pruefen, Huerde mit allen bisherigen Versuchen). Rohverlaeufe bleiben im Lauf, ins Repo nur
   Titel-Zuordnung (generated/wiki_titel.json) und abgeleitete Mannschaftsstaende. Seitenaufrufe gibt es nur fuer englischsprachige Artikel (en.wikipedia).
   NICHT GEGEN DIE ECHTE SCHNITTSTELLE GEPRUEFT: Antwortformen von Suche, Zusammenfassung und Pageviews sind aus der Dokumentation abgeleitet;
   der erste echte Lauf zeigt, ob sie stimmen. Jeder Fehler wird gezaehlt, nichts wird erfunden.
   Aufruf: node core/model/wiki_aufmerksamkeit.js
   =================================================================================== */
var fs=require('fs'), path=require('path');
var AU=require('./aufnahme.js'), LA=require('./lagen.js'), LL=require('./lagen_lauf.js');
var UA='OndoControl-Aufmerksamkeit/1.0 (https://github.com/Ondo-Control/Ondo-Control; Forschungsprojekt, eine Anfrage nach der anderen)';
var QUELLE='https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html';
var ANFANG='20150701', MIN_TAGE=5, NAMEN=['dq_wiki_stand','dq_wiki_stoss'];
function warte(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function tag(ts){ var m=/^(\d{4})(\d{2})(\d{2})/.exec(String(ts||'')); return m?m[1]+'-'+m[2]+'-'+m[3]:null; }

/* Artikel zu einem Vereinsnamen finden: erster Suchtreffer, dessen Kurzbeschreibung nach Fussballverein klingt. Sonst keiner (kein Raten). */
async function titelFinden(name, holerJson){
  var s=await holerJson('https://en.wikipedia.org/w/rest.php/v1/search/title?q='+encodeURIComponent(name+' football club')+'&limit=4');
  var treffer=(s&&s.pages)||[];
  for(var i=0;i<treffer.length;i++){
    var t=treffer[i], d=String(t.description||'');
    if(/football (club|team)|soccer (club|team)|association football/i.test(d) && !/women|ladies|youth|academy|reserve|u-?\d\d/i.test(String(t.title||'')+' '+d)) return { titel:String(t.key||t.title||'').replace(/ /g,'_'), beschreibung:d.slice(0,80) };
  }
  return null;
}
/* Pageviews -> { 'JJJJ-MM-TT': aufrufe } */
function aufrufeAus(antwort){
  var it=antwort&&antwort.items; if(!Array.isArray(it)) return null;
  var o={}; it.forEach(function(p){ var d=tag(p.timestamp), v=Number(p.views); if(d&&isFinite(v)) o[d]=v; }); return o;
}
function aufrufeUrl(titel, bis){ return 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/'+encodeURIComponent(titel)+'/daily/'+ANFANG+'/'+bis; }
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
  NAMEN.forEach(function(n,i){
    var r=AU.pruefen(zu.zeilen, ctx.basis.concat(b.gewaehlt), n, LL.zFuer(0.05/(anz+zaehl+i+1)), ctx.stichtag, opt); r.name=n; b.versuche.push(r);
    if(r.entscheidung==='angenommen') b.gewaehlt.push(n);
  });
  var aufg=Object.assign({}, vorher, { merkmale:(vorher.merkmale||[]).filter(function(m){ return NAMEN.indexOf(m.name)<0; }), modelle:(vorher.modelle||[]).filter(function(m){ return m.datei!=='wikimedia-pageviews'; }), versucheGesamt:zaehl+NAMEN.length });
  if(b.gewaehlt.length){
    var ts=mannschaftsstaende(reihen, heute), tsAuswahl={}; b.gewaehlt.forEach(function(n){ tsAuswahl[n]=ts[n]; });
    var lern=zu.zeilen.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<ctx.stichtag; }), sp=LL.teile(lern), M=Object.assign({}, LA.MERKMALE);
    b.gewaehlt.forEach(function(n){ M[n]=[n]; });
    var mm=LA.trainieren(sp.training, sp.stopp, ctx.basis.concat(b.gewaehlt), Object.assign({ merkmale:M }, opt));
    var stDatum=tageDavor(heute,1);
    b.gewaehlt.forEach(function(n){ aufg.merkmale.push({ name:n, quelle:QUELLE, datei:'wikimedia-pageviews', lizenz:'CC0', stand:stDatum, zugeordnet:zu.zugeordnet, z:(b.versuche.filter(function(v){ return v.name===n; })[0]||{}).z, teamStand:tsAuswahl[n] }); });
    aufg.modelle.push({ quelle:QUELLE, datei:'wikimedia-pageviews', lizenz:'CC0', stand:stDatum, merkmale:b.gewaehlt.slice(), teamStand:tsAuswahl,
      modell:{ namen:mm.namen, standardisierung:mm.standardisierung, gewichte:mm.gewichte.map(function(r){ return r.map(function(v){ return Math.round(v*1e5)/1e5; }); }), trainingsspiele:lern.length, pruefsumme:mm.pruefsumme } });
  }
  return { bericht:b, aufgenommen:aufg, versucheNeu:NAMEN.length };
}

/* Titel je Mannschaft (mit Zwischenspeicher), dann Verlaeufe holen. holerJson: url -> Objekt. namen: { teamKey: Vereinsname }. */
async function sammeln(opt){
  var namen=opt.namen, cache=opt.cache||{}, hol=opt.holerJson, bis=opt.bis, pause=opt.pause||0, reihen={}, b={ mannschaften:Object.keys(namen).length, titelNeu:0, ohneTitel:0, ohneVerlauf:0, fehler:0 };
  var keys=Object.keys(namen);
  for(var i=0;i<keys.length;i++){
    var k=keys[i], c=cache[k];
    try{
      if(!c){ var t=await titelFinden(namen[k], hol); c=cache[k]=t||{ keiner:true }; b.titelNeu++; if(pause) await warte(pause); }
      if(c.keiner){ b.ohneTitel++; continue; }
      var r=aufrufeAus(await hol(aufrufeUrl(c.titel, bis))); if(!r||!Object.keys(r).length){ b.ohneVerlauf++; } else reihen[k]=r;
      if(pause) await warte(pause);
    }catch(e){ b.fehler++; }
  }
  return { reihen:reihen, cache:cache, bericht:b };
}
function text(s, a){
  if(!s) return 'Wikipedia-Aufmerksamkeit: noch nicht gelaufen.';
  var t='Wikipedia-Aufmerksamkeit (CC0): '+Object.keys(s.reihen).length+' von '+s.bericht.mannschaften+' Mannschaften mit Aufrufen ('+s.bericht.ohneTitel+' ohne sicheren Artikel, '+s.bericht.fehler+' Abruffehler). ';
  if(!a) return t+'Noch nicht ausgewertet.';
  if(a.grund) return t+'Nicht ausgewertet: '+a.grund+'.';
  return t+a.versuche.map(function(v){ return v.name+': '+v.entscheidung+' (z '+v.z+')'; }).join('; ')+'.';
}
module.exports={ titelFinden:titelFinden, aufrufeAus:aufrufeAus, mittelVor:mittelVor, stand:stand, merkmale:merkmale, auswerten:auswerten, sammeln:sammeln, text:text, NAMEN:NAMEN };

if(require.main===module){ (async function(){
  var g=path.join(__dirname,'generated'), lies=function(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } };
  var heute=new Date().toISOString().slice(0,10), bis=tageDavor(heute,1).replace(/-/g,'');
  var ctx=require('./aufnahme_lauf.js').kontextLaden(), namen={}; ctx.zeilen.forEach(function(z){ namen[z.r.heimKey]=z.r.heim; namen[z.r.gastKey]=z.r.gast; });
  var holerJson=async function(u){ var r=await fetch(u,{ headers:{ 'User-Agent':UA, Accept:'application/json' } }); if(r.status===429){ await warte(30000); r=await fetch(u,{ headers:{ 'User-Agent':UA, Accept:'application/json' } }); } if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); };
  var cf=path.join(g,'wiki_titel.json'), s=await sammeln({ namen:namen, cache:lies(cf)||{}, holerJson:holerJson, bis:bis, pause:1200 });
  fs.writeFileSync(cf, JSON.stringify(s.cache,null,1)+'\n');
  var a=auswerten(ctx, s.reihen, lies(path.join(g,'aufgenommen.json')), heute);
  if(!a.bericht.grund) fs.writeFileSync(path.join(g,'aufgenommen.json'), JSON.stringify(a.aufgenommen,null,1)+'\n');
  var bericht={ schema:1, sammeln:s.bericht, auswertung:a.bericht, text:text(s, a.bericht) };
  fs.writeFileSync(path.join(g,'wiki_aufmerksamkeit.json'), JSON.stringify(bericht,null,1)+'\n'); console.log(bericht.text);
})(); }
