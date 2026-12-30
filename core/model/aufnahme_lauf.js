/* ===================================================================================
   ONDO CORE - Lauf der Aufnahme (Ondo 7.12.2026: Core nimmt gefundene Daten selbst auf, ohne Ja je Datensatz). Regeln und Pruefung: aufnahme.js.
   1. Kandidaten aus generated/suche.json, NUR mit "auf der Seite bestaetigter" Lizenz; Zenodo (Dateien des Datensatzes) und GitHub (CSV im Repo).
   2. CSV wird im Lauf geladen (hoechstens 25 MB, 2 Dateien je Quelle, 4 Quellen je Lauf) und NIE ins Repo geschrieben.
   3. Je Datei: aufnahme.datei (Zeitpruefung, Zuordnung zu den Core-Spielen, Huerde mit ALLEN bisherigen Ideen + allen bisherigen Aufnahme-Versuchen).
   4. Ergebnis: generated/aufnahme.json (Bericht) und generated/aufgenommen.json (uebernommene Merkmale mit Mannschaftsstaenden, Summenzahlen; Versuchszaehler).
   5. Dazu die eigene Sammlung gemessener Torchancen (core/data/bsd_xg.js, nur aus dem verschluesselten Zwischenspeicher): gleiches Verfahren, gleiche Huerde.
   Aufruf: node core/model/aufnahme_lauf.js [--bsd-cache <ordner>] (Netz noetig, rechnet einige Minuten); faellt etwas aus, laeuft der Core weiter (Exit 0).
   =================================================================================== */
var fs=require('fs'), path=require('path');
var AU=require('./aufnahme.js'), LL=require('./lagen_lauf.js');
var EIGEN='eigene-sammlung:', MAX_QUELLEN=4, MAX_DATEIEN=2, MAX_BYTES=25*1024*1024;
function lesen(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } }
/* Dateien einer Quelle finden. holerJson(url)->Objekt. Rueckgabe: [{ name, url, bytes }] nur .csv, klein genug, groesste zuerst */
async function dateienFinden(quelle, holerJson){
  var m, out=[];
  if((m=String(quelle).match(/zenodo\.org\/(?:records?|deposit)\/(\d+)/))){
    var d=await holerJson('https://zenodo.org/api/records/'+m[1]);
    ((d&&d.files)||[]).forEach(function(f){ if(/\.csv$/i.test(f.key||'')) out.push({ name:f.key, url:(f.links&&f.links.self)||('https://zenodo.org/records/'+m[1]+'/files/'+encodeURIComponent(f.key)+'?download=1'), bytes:f.size||0 }); });
  } else if((m=String(quelle).match(/github\.com\/([^\/]+)\/([^\/#?]+)/))){
    var repo=m[1]+'/'+m[2].replace(/\.git$/,''), t=await holerJson('https://api.github.com/repos/'+repo+'/git/trees/HEAD?recursive=1');
    ((t&&t.tree)||[]).forEach(function(f){ if(f.type==='blob' && /\.csv$/i.test(f.path)) out.push({ name:f.path, url:'https://raw.githubusercontent.com/'+repo+'/HEAD/'+f.path.split('/').map(encodeURIComponent).join('/'), bytes:f.size||0 }); });
  }
  return out.filter(function(f){ return f.bytes>0 && f.bytes<=MAX_BYTES; }).sort(function(a,b){ return b.bytes-a.bytes; }).slice(0,MAX_DATEIEN);
}
function schluesselFuer(zeilen, aliasIdx, ident){
  var bekannt={}, laender={}; zeilen.forEach(function(z){ bekannt[z.r.heimKey]=1; bekannt[z.r.gastKey]=1; laender[String(z.r.liga).split('.')[0]]=1; });
  return function(name){
    var plain=ident.teamSchluessel(name); if(bekannt[plain]) return [plain];
    var ls=Object.keys(laender); for(var i=0;i<ls.length;i++){ var k=aliasIdx(ls[i], name).schluessel; if(bekannt[k]) return [k]; }
    return [plain];
  };
}
async function lauf(opt){
  opt=opt||{}; var hier=opt.hier||path.join(__dirname,'generated'), such=lesen(path.join(hier,'suche.json')), vorher=lesen(path.join(hier,'aufgenommen.json'))||{ schema:1, versucheGesamt:0, merkmale:[] };
  var bericht={ schema:1, quellen:[], angenommen:0, abgelehnt:0, verworfeneQuellen:0, fehlerSumme:0 };
  var kand=((such&&such.kandidaten)||[]).filter(function(k){ return k.lizenzSeite==='auf der Seite bestaetigt' && /zenodo\.org|github\.com/.test(k.quelle); }).slice(0,MAX_QUELLEN);
  if(opt.eigene) kand.push({ name:opt.eigene.name, quelle:opt.eigene.quelle, lizenz:opt.eigene.lizenz, lizenzSeite:'auf der Seite bestaetigt' });
  var offen=((vorher.modelle)||[]).filter(kreisOffen);
  if(!kand.length && !offen.length){ bericht.text='Keine Quelle mit auf der Seite bestaetigter Lizenz zur Aufnahme vorhanden.'; return { bericht:bericht, aufgenommen:vorher }; }
  var ctx=opt.kontext||kontextLaden(), holerJson=opt.holerJson||jsonHoler, holerText=opt.holerText||textHoler, finden=function(q){ return opt.eigene && q===opt.eigene.quelle?Promise.resolve([{ name:opt.eigene.datei, url:EIGEN }]):dateienFinden(q, holerJson); }, netzText=holerText; holerText=function(u){ return u===EIGEN?Promise.resolve(opt.eigene.text):netzText(u); };
  var basis=ctx.basis, anz=LL.anzahlIdeen(path.join(__dirname)), zaehl=vorher.versucheGesamt||0, aufg=Object.assign({}, vorher, { merkmale:(vorher.merkmale||[]).slice(), modelle:(vorher.modelle||[]).slice() });
  for(var i=0;i<kand.length;i++){
    var k=kand[i], q={ name:k.name, quelle:k.quelle, lizenz:k.lizenz, dateien:[] }; bericht.quellen.push(q);
    var dateien; try{ dateien=await finden(k.quelle); }catch(e){ bericht.fehlerSumme++; q.grund='Dateiliste nicht abrufbar: '+String(e&&e.message||e).slice(0,60); continue; }
    if(!dateien.length){ bericht.verworfeneQuellen++; q.grund='keine passende CSV-Datei (bis 25 MB) gefunden'; continue; }
    for(var j=0;j<dateien.length;j++){
      var f=dateien[j], rec={ datei:f.name }, text;
      try{ text=await holerText(f.url); }catch(e){ bericht.fehlerSumme++; rec.grund='Download fehlgeschlagen: '+String(e&&e.message||e).slice(0,60); q.dateien.push(rec); continue; }
      var PBa=require('./pruefbuch.js'), buchA=opt.buch||ctx.buch||(ctx.buch=PBa.leer());   /* das echte Pruefbuch reicht der Aufruf (CLI) herein */
      var zeilenA=ctx.zeilen.concat(ctx.freiNeu||[]), endeA=ctx.ende||ctx.stichtag;   /* Auftrag 2: auch freigegebene neue Spiele (ganze Bloecke); Kandidat gilt erst ab endeA als unbekannt */
      if(ctx.vers) require('./lernfreigabe.js').sperre([zeilenA], ctx.vers, require('./lernfreigabe.js').archivIndex(lesen(path.join(__dirname,'generated','prognose_archiv.json'))));
      var r=AU.datei(text, zeilenA, ctx.schluessel, basis, { buch:buchA, art:'aufnahme:'+k.quelle+'/'+f.name, heute:ctx.heute||new Date().toISOString().slice(0,10) }, endeA, opt.training||LL.TRAINING);
      if(!r.ok){ if(!r.wiederholung) bericht.verworfeneQuellen++; rec.grund=r.grund; q.dateien.push(rec); continue; }
      zaehl+=r.versuche.length; rec.zugeordnet=r.zugeordnet; rec.abdeckung=r.abdeckung; rec.stand=r.stand; rec.versuche=r.versuche; rec.gewaehlt=r.gewaehlt; q.dateien.push(rec);
      q.gewaehlt=(q.gewaehlt||[]).concat(r.gewaehlt);
      r.versuche.forEach(function(v){ if(v.entscheidung==='angenommen') bericht.angenommen++; else bericht.abgelehnt++; });
      /* 1.4: eine schon bekannte Quelle (Kandidat, bestaetigt oder verworfen) wird NICHT durch einen neuen Fund ersetzt - ihr Weg laeuft im Quellenkreislauf weiter */
      var schonDa=aufg.modelle.some(function(m){ return m.quelle===k.quelle && m.datei===f.name; });
      if(r.modell && r.gewaehlt.length && !schonDa){ aufg.modelle.push({ status:'kandidat', unbekanntAb:ctx.ende||ctx.stichtag, quelle:k.quelle, datei:f.name, lizenz:k.lizenz, lizenzSeite:k.lizenzSeite, gefundenAm:ctx.heute||null, stand:r.stand, merkmale:r.gewaehlt.slice(), teamStand:r.teamStand, modell:r.modell }); }
      r.gewaehlt.forEach(function(n){ aufg.merkmale=aufg.merkmale.filter(function(m){ return !(m.name===n && m.quelle===k.quelle); }); aufg.merkmale.push({ name:n, quelle:k.quelle, datei:f.name, lizenz:k.lizenz, stand:r.stand, zugeordnet:r.zugeordnet, z:(r.versuche.filter(function(v){ return v.name===n; })[0]||{}).z, teamStand:r.teamStand[n]||{} }); });
    }
  }
  aufg.versucheGesamt=zaehl; bericht.versucheGesamt=zaehl; bericht.text=AU.text(bericht);
  /* 1.4 Quellenkreislauf: jede offene Quelle (Kandidat oder bestaetigt) in jedem Lauf neu abrufen, Werte vorab archivieren, unabhaengig bestaetigen,
     anwenden und ihre Wirkung kontrollieren (quellen_kreis.js). Faellt der Abruf aus, bleibt alles Gespeicherte, wie es ist. */
  var kreis=await quellenKreis(aufg, ctx, opt, holerJson, holerText, finden);
  bericht.quellenKreis=kreis.berichte; if(kreis.berichte.length) bericht.text+=' Quellenkreislauf: '+kreis.berichte.map(function(b){ return b.quelle.split('|').pop()+' '+(b.status||b.statusVorher)+(b.grund?' ('+b.grund+')':''); }).join('; ')+'.';
  return { bericht:bericht, aufgenommen:aufg, buch:opt.buch||ctx.buch||null, quellenArchiv:kreis.archiv };
}
/* Im Kreislauf: selbst gefundene Quellen (Zenodo, GitHub) mit Status kandidat oder bestaetigt. Bzzoiro und Wikimedia bauen ihre Modelle in eigenen Schritten. */
function kreisOffen(m){ return (m.status==='kandidat' || m.status==='bestaetigt') && /zenodo\.org|github\.com|^Bzzoiro gemessene Torchancen$/.test(String(m.quelle)); }
async function quellenKreis(aufg, ctx, opt, holerJson, holerText, finden){
  finden=finden||function(q){ return dateienFinden(q, holerJson); };
  var QK=require('./quellen_kreis.js'), LFq=require('./lernfreigabe.js'), hier=opt.hier||path.join(__dirname,'generated');
  var qa=opt.quellenArchiv||lesen(path.join(hier,'quellen_archiv.json'))||QK.leer(), berichte=[];
  var offen=aufg.modelle.filter(kreisOffen);
  if(!offen.length || !ctx.vers || !ctx.alleZeilen) return { berichte:berichte, archiv:qa };
  var buch=opt.buch||ctx.buch||(ctx.buch=require('./pruefbuch.js').leer()), heute=ctx.heute;
  var idx=ctx.idx||LFq.archivIndex(opt.archiv||lesen(path.join(hier,'prognose_archiv.json'))), erk=opt.erkenntnisse||lesen(path.join(hier,'erkenntnisse.json'));
  var pr=opt.prognose||lesen(path.join(hier,'prognose.json')), kommende=((pr&&pr.spiele)||[]).map(function(s){ return { liga:s.liga, datum:s.datum, heimKey:s.schluessel&&s.schluessel.heim, gastKey:s.schluessel&&s.schluessel.gast }; });
  var ctxK=Object.assign({}, ctx, { idx:idx });
  for(var i=0;i<offen.length;i++){
    var m=offen[i], text=null;
    try{ var fs2=await finden(m.quelle), f=fs2.filter(function(x){ return x.name===m.datei; })[0]; if(f) text=await holerText(f.url); }catch(e){ text=null; }
    var alt=JSON.stringify(m);
    try{ berichte.push(QK.schritt(m, text, ctxK, qa, buch, heute, kommende, erk, opt.training)); }
    catch(e){ var w=JSON.parse(alt); Object.keys(m).forEach(function(k){ delete m[k]; }); Object.assign(m, w); berichte.push({ quelle:QK.schluessel(m), statusVorher:m.status, grund:'Fehler im Kreislauf, nichts veraendert: '+String(e&&e.message||e).slice(0,80) }); }
  }
  return { berichte:berichte, archiv:qa };
}
async function jsonHoler(url){ var r=await fetch(url,{ headers:{ 'User-Agent':'ondo-control/1.0 (Forschungsprojekt)', Accept:'application/json', Authorization:process.env.GITHUB_TOKEN&&/api\.github\.com/.test(url)?'Bearer '+process.env.GITHUB_TOKEN:undefined } }); if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }
async function textHoler(url){ var r=await fetch(url,{ headers:{ 'User-Agent':'ondo-control/1.0 (Forschungsprojekt)' } }); if(!r.ok) throw new Error('HTTP '+r.status); var b=Buffer.from(await r.arrayBuffer()); if(b.length>MAX_BYTES) throw new Error('Datei zu gross'); return b.toString('utf8'); }
/* Spiele des Core wie lagen_lauf: Lernen und Pruefen vor dem Stichtag; Basis = die dort gewaehlten Gruppen */
function kontextLaden(){
  var hier=__dirname, L=require('./lauf.js'), LA=require('./lagen.js'), FM=require('./fachmodul.js').aktiv(), ident=require('../data/identity.js');
  var aliases=JSON.parse(fs.readFileSync(path.join(hier,'..','data','aliases.json'),'utf8')), modell=JSON.parse(fs.readFileSync(path.join(hier,'generated','modell.json'),'utf8')), vers=JSON.parse(fs.readFileSync(path.join(hier,'versiegelt.json'),'utf8'));
  var af=path.join(hier,'..','data','generated','aufstellung.json'), aufst=fs.existsSync(af)?JSON.parse(fs.readFileSync(af,'utf8')):null;
  var bestand=L.bestandLaden(path.join(hier,'..','data','generated'), aliases), alle=FM.faelleBauen(bestand, modell.parameter, aufst).filter(function(z){ return !z.r.zusatz; }), zeilen=alle.filter(function(z){ return z.r.datum<vers.stichtag && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); });   /* alle: auch versiegelte und spaetere Spiele, nur fuer Zaehlungen */
  /* Zeitpunkt-Treue: Spalten, die vor dem Spiel nicht bekannt sind (Wetter des Spieltags, Aufstellung), kommen gar nicht erst in den Kontext */
  var QAk=require('./quellenarchiv.js'); alle=QAk.ohneNichtVorab(alle, LA.MERKMALE); zeilen=QAk.ohneNichtVorab(zeilen, LA.MERKMALE);
  var lg=lesen(path.join(hier,'generated','lagen.json')), basis=((lg&&lg.mengen&&lg.mengen[0]&&lg.mengen[0].gewaehlt)||[]).filter(function(g){ return !QAk.NICHT_VORAB[g]; });
  /* Auftrag 2 (20.12.2026): freigegebene neue Spiele in ganzen Bloecken (lernfreigabe.freiBlock) fuer Fehleranalyse, Hypothesen und Aufnahme. Sie bekommen die
     Rolle 'pruefen' (neue Pruefspiele); ende = unbekanntAb: Kandidaten aus diesem Stand werden nur an Spielen danach bestaetigt. */
  var LFk=require('./lernfreigabe.js'), blk=LFk.pruefen(vers).gueltig?LFk.freiBlock(alle, vers, LFk.archivIndex(lesen(path.join(hier,'generated','prognose_archiv.json'))), require('./bestaetigung.js').SCHRITT):{ zeilen:[], n:0, bis:null, unbekanntAb:vers.stichtag };
  var freiNeu=blk.zeilen.map(function(z){ return Object.assign({}, z, { r:Object.assign({}, z.r, { rolle:'pruefen', freigegeben:true }) }); });
  return { zeilen:zeilen, alleZeilen:alle, freiNeu:freiNeu, freiBlock:{ n:blk.n, bis:blk.bis }, ende:blk.unbekanntAb, heute:bestand.heute, basis:basis, stichtag:vers.stichtag, vers:vers, schluessel:schluesselFuer(zeilen.concat(freiNeu), ident.aliasIndex(aliases), ident) };
}
module.exports={ kontextLaden:kontextLaden, lauf:lauf, quellenKreis:quellenKreis, dateienFinden:dateienFinden, schluesselFuer:schluesselFuer };
if(require.main===module){
  var iC=process.argv.indexOf('--bsd-cache');
  lauf({ eigene:iC>=0?require('../data/bsd_xg.js').quelle(process.argv[iC+1]):null, buch:require('./pruefbuch.js').laden()||require('./pruefbuch.js').leer() }).then(function(r){
    var g=path.join(__dirname,'generated'); fs.writeFileSync(path.join(g,'aufnahme.json'), JSON.stringify(r.bericht,null,1)+'\n'); fs.writeFileSync(path.join(g,'aufgenommen.json'), JSON.stringify(r.aufgenommen,null,1)+'\n'); if(r.quellenArchiv && Object.keys(r.quellenArchiv.quellen||{}).length) fs.writeFileSync(path.join(g,'quellen_archiv.json'), JSON.stringify(r.quellenArchiv)+'\n'); if(r.buch) require('./pruefbuch.js').speichern(r.buch);
    console.log('Aufnahme: '+r.bericht.text);
  }).catch(function(e){ console.error('Aufnahme fehlgeschlagen: '+(e&&e.stack||e)); process.exit(0); });
}
