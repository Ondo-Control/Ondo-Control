/* ===================================================================================
   ONDO CORE - Merkmale aus den Bzzoiro-Aufstellungen (Rohdaten nur im verschluesselten Zwischenspeicher, siehe
   core/data/bsd_sammeln.js) und Pruefung mit derselben Huerde wie jedes andere Merkmal.

   Stammspieler einer Mannschaft = hat in mindestens 6 ihrer letzten 10 Spiele VOR diesem Spiel in der Startelf
   gestanden (nur bestaetigte Aufstellungen zaehlen als Geschichte; mindestens 5 Vorspiele, sonst kein Wert).
     dq_bsd_stamm = Stammspieler in der Startelf (Heim) minus (Gast)
     dq_bsd_fehlt = als nicht verfuegbar gemeldete Stammspieler (Heim) minus (Gast); fehlt die Meldung einer Seite: kein Wert (nicht 0)
   Zeitpunkt-Treue: Fuer das Spiel selbst gilt nur eine vorab vorausgesagte Elf (laut Test 64-90 Stunden vor Anstoss), fuer vergangene Spiele
   die letzte vorausgesagte aus dem Verlauf. Bestaetigte Aufstellungen gehen nur in die Stammspieler-Geschichte spaeterer Spiele ein.
   Aufruf: node core/model/bsd_merkmale.js --cache <ordner>
   =================================================================================== */
var fs=require('fs'), path=require('path');
var AU=require('./aufnahme.js'), LL=require('./lagen_lauf.js'), LA=require('./lagen.js');
var NAMEN=['dq_bsd_stamm','dq_bsd_fehlt'], QUELLE='Bzzoiro Sports Data', DATEI='bsd-aufstellungen', LETZTE=10, MIN_STARTS=6, MIN_VORSPIELE=5;

/* spiele: Liste { datum, hk, gk, aufst:{ status, elf_h, elf_a, fehlt_h, fehlt_a } } -> { jeSpiel:{ 'datum|hk|gk':{n:v} }, kommend:{...}, vorspieleFehlen } */
function bauen(spiele, heute){
  var liste=spiele.filter(function(s){ return s && s.aufst && s.datum && s.hk && s.gk; }).sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:0; });
  var geschichte={}, jeSpiel={}, kommend={}, ohne=0;
  function stamm(team){ var g=(geschichte[team]||[]).slice(-LETZTE); if(g.length<MIN_VORSPIELE) return null; var n={}; g.forEach(function(elf){ elf.forEach(function(id){ n[id]=(n[id]||0)+1; }); }); var s={}; Object.keys(n).forEach(function(id){ if(n[id]>=MIN_STARTS) s[id]=1; }); return s; }
  /* Zeitpunkt-Treue (18.12.2026): Fuer das Spiel selbst zaehlt nur eine VORAB vorausgesagte Elf (so wie sie bei einer Prognose vor dem Spiel bekannt war):
     die aktuelle, wenn sie noch nicht bestaetigt ist, sonst die letzte vorausgesagte aus dem Verlauf. Eine bestaetigte Elf (etwa 1 h vor Anstoss) wird fuer
     das Spiel selbst NICHT benutzt; fuer die Stammspieler-Geschichte der spaeteren Spiele schon (sie lag dann vor). */
  /* Zusaetzlich (Zeitpunkt-Treue, Abrufzeit): eine vorausgesagte Elf zaehlt nur, wenn sie STRENG VOR dem Anstoss abgerufen wurde
     (geholt < anstoss; ohne Anstosszeit: vor Mitternacht UTC des Spieltags). Ein nach dem Anstoss abgerufener Stand kann schon
     die tatsaechliche Elf enthalten. Unlesbare Zeiten = nicht verwendbar. Ein Stand OHNE nachweisbare Abrufzeit wird nie verwendet (Pruefbefund 19.12.2026): ohne Zeitpunkt ist
     nicht belegt, dass er vor dem Spiel bekannt war. bsd_sammeln.js schreibt die Abrufzeit bei jedem Stand. */
  function vorAnstoss(a, s){ if(!a.geholt) return false; var g=Date.parse(a.geholt), z=Date.parse(s.anstoss||(s.datum+'T00:00:00Z')); return isFinite(g) && isFinite(z) && g<z; }
  function vorab(s){ if(s.aufst && s.aufst.status!=='confirmed' && vorAnstoss(s.aufst, s)) return s.aufst; var v=(s.verlauf||[]).filter(function(a){ return a && a.status!=='confirmed' && vorAnstoss(a, s); }); return v.length?v[v.length-1]:null; }
  function werte(s){
    var sh=stamm(s.hk), sa=stamm(s.gk); if(!sh || !sa) return null;
    var vo=vorab(s); if(!vo) return null; s={ hk:s.hk, gk:s.gk, aufst:vo };
    function imElf(st, elf){ return (elf||[]).filter(function(id){ return st[id]; }).length; }
    function fehlt(st, f){ return Array.isArray(f) ? f.filter(function(u){ return u && st[u.id]; }).length : null; }
    var fh=fehlt(sh, s.aufst.fehlt_h), fa=fehlt(sa, s.aufst.fehlt_a);
    var o={ dq_bsd_stamm:imElf(sh, s.aufst.elf_h)-imElf(sa, s.aufst.elf_a) }; if(fh!==null && fa!==null) o.dq_bsd_fehlt=fh-fa;   /* gemessene 0 = Meldung da, gleich viele Ausfaelle */
    return (s.aufst.elf_h||[]).length===11 && (s.aufst.elf_a||[]).length===11 ? o : null;
  }
  liste.forEach(function(s){
    var k=s.datum+'|'+s.hk+'|'+s.gk, w=werte(s);
    if(s.datum>=heute){ if(w) kommend[k]=w; else ohne++; return; }       /* kommend: keine Geschichte daraus */
    if(w) jeSpiel[k]=w; else ohne++;
    if(s.aufst.status==='confirmed'){ [['hk','elf_h'],['gk','elf_a']].forEach(function(p){ var e=s.aufst[p[1]]; if(e && e.length===11) (geschichte[s[p[0]]]=geschichte[s[p[0]]]||[]).push(e); }); }
  });
  return { jeSpiel:jeSpiel, kommend:kommend, ohneWert:ohne };
}

/* Zaehlung je Monat (nur Zahlen, keine Rohdaten): wie viele gesammelte Spiele, wie viele mit voller Elf auf beiden Seiten, wie viele mit Wert,
   wie viele Core-Spiele es im Monat gibt und wie viele davon einen Bzzoiro-Wert bekommen. Spiele ab dem Stichtag stehen getrennt ("versiegelt"),
   weil sie nicht zum Lernen dienen duerfen. So sieht man, WO die Luecke zwischen gesammelt und zugeordnet entsteht. */
function monatsZaehlung(spiele, bau, coreZeilen, stichtag){
  var m={};
  function z(mon){ return m[mon]||(m[mon]={ monat:mon, gesammelt:0, elfVoll:0, mitWert:0, coreSpiele:0, zugeordnet:0, davonVersiegelt:0, davonFrei:0 }); }
  spiele.forEach(function(s){
    if(!s || !s.aufst || !s.datum || !s.hk || !s.gk) return;
    var e=z(s.datum.slice(0,7)); e.gesammelt++;
    if((s.aufst.elf_h||[]).length===11 && (s.aufst.elf_a||[]).length===11) e.elfVoll++;
    var k=s.datum+'|'+s.hk+'|'+s.gk; if(bau.jeSpiel[k] || bau.kommend[k]) e.mitWert++;
  });
  (coreZeilen||[]).forEach(function(r){
    var e=z(r.r.datum.slice(0,7)); e.coreSpiele++;
    if(bau.jeSpiel[r.r.datum+'|'+r.r.heimKey+'|'+r.r.gastKey]){ e.zugeordnet++; if(stichtag && r.r.datum>=stichtag) e.davonVersiegelt++; else if(r.r.rolle==='lernen'||r.r.rolle==='pruefen') e.davonFrei++; }   /* davonFrei = so zaehlt auch die Pruefung (Lern- und Pruefbestand vor dem Stichtag) */
  });
  return Object.keys(m).sort().map(function(k){ return m[k]; });
}

/* Pruefung wie bei allen aufgenommenen Daten. ctx = { zeilen, basis, stichtag }. */
function auswerten(ctx, bau, vorher, heute, opt){
  opt=opt||LL.TRAINING; vorher=vorher||{}; var anz=LL.anzahlIdeen(__dirname), zaehl=vorher.versucheGesamt||0;
  var zu=AU.zuordnen(ctx.zeilen, bau, NAMEN), b={ zugeordnet:zu.zugeordnet, abdeckung:Math.round(zu.abdeckung*100)/100, kommend:Object.keys(bau.kommend).length, versuche:[], gewaehlt:[] };
  if(zu.zugeordnet<AU.MIN_ZUGEORDNET || zu.abdeckung<0.6){ b.grund='sammle noch: '+zu.zugeordnet+' Spiele mit Werten ('+Math.round(zu.abdeckung*100)+' % im gesammelten Zeitraum); verlangt '+AU.MIN_ZUGEORDNET+' und 60 %'; return { bericht:b, aufgenommen:vorher }; }
  /* Pruefbuch: ein Versuch je neuem Stand (zugeordnete freie Spiele, ihre Werte, Basis, Modellversion); gleicher Stand = Wiederholung */
  var pb={ buch:ctx.buch||(ctx.buch=require('./pruefbuch.js').leer()), art:'aufnahme:bzzoiro', heute:heute }, pv=AU.versuchAnmelden(pb, zu.zeilen, ctx.basis, NAMEN, ctx.stichtag);
  if(pv.anm.wiederholung){ b.grund='Wiederholung von Pruefbuch-Versuch '+pv.anm.versuch.nr+' (gleicher Stand), die Entscheidung von damals gilt'; b.pruefbuchVersuch=pv.anm.versuch.nr; return { bericht:b, aufgenommen:vorher }; }
  NAMEN.forEach(function(n,i){
    var r=AU.pruefen(zu.zeilen, ctx.basis.concat(b.gewaehlt), n, pv.huerde, ctx.stichtag, opt); r.name=n; b.versuche.push(r);
    if(r.entscheidung==='angenommen') b.gewaehlt.push(n);
  });
  AU.versuchEintragen(pb, pv, b.versuche); b.pruefbuchVersuch=pv.anm.nr;
  var aufg=Object.assign({}, vorher, { merkmale:(vorher.merkmale||[]).filter(function(m){ return NAMEN.indexOf(m.name)<0; }), modelle:(vorher.modelle||[]).filter(function(m){ return m.datei!==DATEI; }), versucheGesamt:zaehl+b.versuche.filter(function(v){ return v.entscheidung!=='zuwenig'; }).length });
  if(b.gewaehlt.length){
    var lern=zu.zeilen.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<ctx.stichtag; }), sp=LL.teile(lern), M=Object.assign({}, LA.MERKMALE);
    b.gewaehlt.forEach(function(n){ M[n]=[n]; });
    var mm=LA.trainieren(sp.training, sp.stopp, ctx.basis.concat(b.gewaehlt), Object.assign({ merkmale:M }, opt));
    var sw={}; Object.keys(bau.kommend).forEach(function(k){ sw[k]={}; b.gewaehlt.forEach(function(n){ sw[k][n]=bau.kommend[k][n]===undefined?0:bau.kommend[k][n]; }); });
    b.gewaehlt.forEach(function(n){ aufg.merkmale.push({ name:n, quelle:QUELLE, datei:DATEI, lizenz:'Bzzoiro Data licence 4.0', stand:heute, zugeordnet:zu.zugeordnet, z:(b.versuche.filter(function(v){ return v.name===n; })[0]||{}).z }); });
    aufg.modelle.push({ status:'kandidat', unbekanntAb:ctx.stichtag, quelle:QUELLE, datei:DATEI, lizenz:'Bzzoiro Data licence 4.0', stand:heute, merkmale:b.gewaehlt.slice(), spielWerte:sw,
      modell:{ namen:mm.namen, standardisierung:mm.standardisierung, gewichte:mm.gewichte.map(function(r){ return r.map(function(v){ return Math.round(v*1e5)/1e5; }); }), trainingsspiele:lern.length, pruefsumme:mm.pruefsumme } });
  }
  return { bericht:b, aufgenommen:aufg };
}
function text(b){
  if(!b) return 'Bzzoiro-Merkmale: noch nicht gelaufen.';
  if(b.grund) return 'Bzzoiro-Aufstellungen: '+b.grund+'.';
  var t='Bzzoiro-Aufstellungen: '+b.zugeordnet+' Spiele mit Werten geprueft. ';
  b.versuche.forEach(function(v){ t+=v.name+': '+v.entscheidung+(v.z!==undefined?' (z '+v.z+', Huerde '+v.huerde+')':'')+'. '; });
  return t+(b.gewaehlt.length?'Als Kandidat vermerkt: geht erst nach unabhaengiger Bestaetigung an Spielen, die diese Pruefung nicht gesehen hat, in die Tipps.':'Fliesst nicht in die Tipps ein.');
}
module.exports={ monatsZaehlung:monatsZaehlung, bauen:bauen, auswerten:auswerten, text:text, NAMEN:NAMEN, DATEI:DATEI };

if(require.main===module){
  var args=process.argv.slice(2), i=args.indexOf('--cache'), cache=i>=0?args[i+1]:null, g=path.join(__dirname,'generated');
  var lies=function(f){ return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; };
  var heute=new Date().toISOString().slice(0,10), spiele=[];
  if(cache && fs.existsSync(cache)) fs.readdirSync(cache).filter(function(f){ return /^spiele_\d{4}-\d{2}\.json$/.test(f); }).forEach(function(f){ var M=lies(path.join(cache,f))||{}; Object.keys(M).forEach(function(k){ spiele.push(M[k]); }); });
  if(!spiele.length){ console.log('Keine Bzzoiro-Daten im Zwischenspeicher.'); fs.writeFileSync(path.join(g,'bsd_merkmale.json'), JSON.stringify({ schema:1, text:'Bzzoiro-Aufstellungen: noch keine Daten gesammelt.' },null,1)+'\n'); process.exit(0); }
  var bau=bauen(spiele, heute), ctx=require('./aufnahme_lauf.js').kontextLaden(); ctx.buch=require('./pruefbuch.js').laden()||require('./pruefbuch.js').leer();
  var a=auswerten(ctx, bau, lies(path.join(g,'aufgenommen.json')), heute);
  if(!a.bericht.grund) fs.writeFileSync(path.join(g,'aufgenommen.json'), JSON.stringify(a.aufgenommen,null,1)+'\n');
  require('./pruefbuch.js').speichern(ctx.buch);
  var out={ schema:1, stand:heute, gesammelt:spiele.length, ohneWert:bau.ohneWert, monate:monatsZaehlung(spiele, bau, ctx.alleZeilen||ctx.zeilen, ctx.stichtag), kommendKeys:Object.keys(bau.kommend), bericht:a.bericht, text:text(a.bericht) };
  fs.writeFileSync(path.join(g,'bsd_merkmale.json'), JSON.stringify(out,null,1)+'\n'); console.log(out.text);
}
