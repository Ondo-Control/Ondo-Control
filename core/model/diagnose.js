/* ONDO CORE - Diagnose (Ondo 6.12.2026: "detaillierte Diagnose ueber alle Funktionen und alles was zum Core gehoert, mit Selbsttest, damit ich am Ende einfach einen Bericht kopiere").
   Drei Teile, alle ohne etwas am echten Gedaechtnis zu aendern:
   1) selbsttest(env): prueft jedes Modul der Seite (da? alle Funktionen?) und fuehrt je Modul eine kleine echte Rechnung mit Attrappen aus (keine KI, kein Netz,
      eigenes Gedaechtnis im Arbeitsspeicher). Jede Pruefung steht einzeln mit OK/FEHLER im Bericht.
   2) live(env): ein kurzer echter Aufruf je Anbieter (Google, Groq, OpenRouter, Tavily, Wikipedia) mit Zeit und Fehlertext, danach zwei echte Core-Laeufe
      ("Tiefenanalyse:" und "Entscheidung:") mit dem GANZEN Bericht der Schritte (nichts wird weggefiltert).
   3) protokoll: die letzten Antworten der Seite mit allem, was der Core dabei getan hat.
   Der Bericht ist reiner Text. Schluessel stehen NIE darin: nur "ja/nein gespeichert", und der fertige Text wird noch einmal von Schluesseln gereinigt. */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoDiagnose=fabrik();
})(this, function(){
  var VERSION='1';
  /* Was jedes Modul der Seite mindestens koennen muss (Name in env -> Funktionen) */
  var ERWARTET={
    Sprache:['verstehen','antwort','frageStellen','neuesLexikon'], SprechenDaten:['bauen'], Rechnen:['rechne'], Grundsaetze:['pruefen','bericht'], Zeit:['rechne','verstehen','antwort'],
    Laeufer:['laufen'], CoreRegeln:['lesen','standard','uebersicht'], AskBrain:['fragen','nachpruefen','anzeigen','empfehlungFrage','empfehlungAntwort','pruefenAntwort'],
    Freigabe:['anfrage','entscheiden','istJa','istNein','zaehlregeln','tagesStand'], Anbieter:['dienstUebersetzer','tavilyQuelle','wikipediaQuelle'],
    QuellenRegister:['neu'], Gedaechtnis:['neu','bestes'], Regelschreiber:['vorschlagen','uebernehmen','zurueckziehen','laden','aktiveZeilen'],
    Denken:['schleife','sucheWeg','planPruefen','quellenPruefen'], SpracheKI:['frageStellenKI','formulierungPruefen','frageOffen'],
    Handeln:['neu'], Anbindung:['pruefen','behandeln'], Sync:['abgleichen']
  };
  var DIENSTE=['google','groq','openrouter','tavily'];
  function kurz(x, n){ x=String(x==null?'':x).replace(/\s+/g,' ').trim(); return x.length>n?x.slice(0,n-1)+'…':x; }
  function jetzt(){ return Date.now(); }
  function mitZeit(p, ms, was){ var t; return Promise.race([ Promise.resolve(p), new Promise(function(_, rej){ t=setTimeout(function(){ rej(new Error('Zeitgrenze '+Math.round(ms/1000)+' s ueberschritten ('+was+')')); }, ms); }) ]).then(function(v){ clearTimeout(t); return v; }, function(e){ clearTimeout(t); throw e; }); }
  /* Eine Pruefung: fn liefert true/false oder { ok, detail }; Ausnahmen werden zu FEHLER mit Text. */
  async function pruef(erg, gruppe, name, fn, ms){
    var t0=jetzt(), r;
    try{ r=await mitZeit(fn(), ms||15000, name); }catch(e){ r={ ok:false, detail:'Ausnahme: '+(e&&e.message||e) }; }
    if(typeof r==='boolean') r={ ok:r };
    erg.push({ gruppe:gruppe, name:name, ok:!!(r&&r.ok), detail:r&&r.detail?String(r.detail):'', ms:jetzt()-t0 });
  }
  var uhrFest=function(){ return '2026-12-06T10:00:00Z'; };
  /* Attrappen-KI: antwortet mit dem, was die Funktion liefert; zaehlt die Auftraege */
  function attrappe(name, antwort){ var n={ c:0, auftraege:[] }; return { name:name, n:n, uebersetzen:async function(a){ n.auftraege.push(a); n.c++; var r=typeof antwort==='function'?antwort(a,n.c):antwort; return typeof r==='string'?r:JSON.stringify(r); } }; }
  function vertragsAntwort(x){ return Object.assign({ ergebnis:'Antwort aus dem Kontext.', fakten:['a'], annahmen:[], gegenargumente:['Gegenargument'], risiken:['Risiko'], vertrauen:'MITTEL', vertrauen_gruende:['+ im Kontext','- eine KI'], quellen:['Kontext'] }, x||{}); }
  var ENT={ empfehlung:'abwarten', begruendung:'Datenlage duenn', chance:'kleine Quote', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
  var PERS=[{ name:'statistisch', aussage:'Die Treffer nennen 3.866.385 Einwohner.' },{ name:'langfristig', aussage:'Die Zahl aendert sich mit der Zeit.' }];

  /* ---------------------------------------------------------------- Selbsttest (ohne KI, ohne Netz) */
  async function selbsttest(env){
    env=env||{}; var E=[], M=function(n){ return env[n]; };
    /* 1) Module da und vollstaendig */
    Object.keys(ERWARTET).forEach(function(n){
      var m=M(n);
      if(!m){ E.push({ gruppe:'Module', name:n, ok:false, detail:'NICHT GELADEN (Skript fehlt oder ist nicht angekommen)', ms:0 }); return; }
      var fehlt=ERWARTET[n].filter(function(f){ return typeof m[f]!=='function'; });
      E.push({ gruppe:'Module', name:n, ok:!fehlt.length, detail:fehlt.length?('es fehlen Funktionen: '+fehlt.join(', ')+' (aelteres Skript im Zwischenspeicher?)'):(ERWARTET[n].length+' Funktionen da'), ms:0 });
    });
    var S=M('Sprache'), RE=M('Rechnen'), GS=M('Grundsaetze'), K=M('SpracheKI'), AB=M('AskBrain'), GD=M('Gedaechtnis'), QR=M('QuellenRegister'), DK=M('Denken'), FG=M('Freigabe'), RS=M('Regelschreiber'), HA=M('Handeln'), AN=M('Anbindung'), SY=M('Sync'), AP=M('Anbieter');
    var daten={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' } } };
    /* 2) Rechnen und Zeit (eigene Rechnung, ohne KI) */
    if(RE) await pruef(E,'Rechnen','17+25 und 7*8 rechnet der Core selbst, Nicht-Rechnung bleibt unberuehrt', function(){ var a=RE.rechne('17+25'), b=RE.rechne('7*8'); return { ok:!!a&&/42/.test(a.text)&&!!b&&/56/.test(b.text)&&RE.rechne('Hallo wie geht es dir')===null, detail:a?kurz(a.text,80):'keine Antwort' }; });
    if(K) await pruef(E,'Zeit','"heute + 1000 Tage" am 4.12.2026 = Donnerstag, 30. August 2029 (eigene Rechnung)', async function(){ var r=await K.frageStellenKI('Was ist heute + 1000 Tage?',{},null,[],{ jetzt:new Date(2026,11,4,19,59) }); return { ok:/Donnerstag, 30\. August 2029/.test(r.text), detail:kurz(r.text,100) }; });
    if(GS) await pruef(E,'Grundsaetze','Verstoss erkannt ("1900 war ein Schaltjahr"), unauffaelliger Text bleibt frei', function(){ return GS.pruefen('Das Jahr 1900 war ein Schaltjahr.').verstoesse.length>=1 && GS.pruefen('Hallo').verstoesse.length===0; });
    /* 3) Sprache Stufe 1 und Stufe 2 ohne Schluessel */
    if(S) await pruef(E,'Sprache','Stufe 1: "Tipp fuer Spiel 1" liest den Tipp aus den Daten, "hilfe" antwortet', function(){ var a=S.frageStellen('Tipp fuer Spiel 1',daten,{ lexikon:S.neuesLexikon(), offen:null }), b=S.frageStellen('hilfe',daten,{ lexikon:S.neuesLexikon(), offen:null }); return { ok:/A - B/.test(a.text)&&/Du kannst mich fragen/.test(b.text), detail:kurz(a.text,100) }; });
    if(K) await pruef(E,'Sprache','Ohne KI: "hilfe" nennt Merken, Gedaechtnis, Regeln, Tiefenanalyse, Entscheidung, Rechnen', async function(){ var r=await K.frageStellenKI('hilfe',{},null,[],{}); return /Merke Entscheidung/.test(r.text)&&/Gedaechtnis/.test(r.text)&&/Regeln/.test(r.text)&&/Tiefenanalyse:/.test(r.text)&&/Entscheidung:/.test(r.text)&&/Rechenaufgaben/.test(r.text); });
    if(K){
      var kh=attrappe('Attrappe', '{"art":"hilfe"}');
      await pruef(E,'Sprache','Mit Schluesseln: "hilfe" beantwortet der Core selbst, ohne KI-Aufruf', async function(){ var r=await K.frageStellenKI('hilfe',{},null,[kh],{ offen:true }); return { ok:kh.n.c===0 && r.art==='hilfe', detail:'KI-Aufrufe: '+kh.n.c }; });
    }
    /* 4) Gedaechtnis (Testinstanz im Arbeitsspeicher, nie das echte) */
    if(GD) await pruef(E,'Gedaechtnis','schreiben, lesen, neueste Version, Export, Import, Doppelte uebersprungen (Testinstanz)', function(){
      var A=GD.neu(null,uhrFest), B=GD.neu(null,uhrFest);
      A.schreiben('entscheidung',{ text:'t', begruendung:'b' }); A.schreiben('strategie',{ name:'x', text:'v1' }); A.schreiben('strategie',{ name:'x', text:'v2' });
      var ex=A.exportieren(), i1=B.importieren(ex), i2=B.importieren(ex), v=B.aktuell('strategie','x');
      return { ok:A.lesen('entscheidung').length===1 && A.lesen('strategie').length===2 && !!v && v.version===2 && i1.neu===3 && i2.neu===0, detail:'neu eingelesen: '+i1.neu+' dann '+i2.neu+', neueste Version '+(v&&v.version) };
    });
    if(RS && GD) await pruef(E,'Regeln','Regeldatei lesbar und Voreinstellung vorhanden', function(){ var l=RS.laden(env.regelText||'', GD.neu(null,uhrFest)); return { ok:env.regelText?l.ok:true, detail:env.regelText?(l.ok?'REGELN.md gelesen ('+String(env.regelText).length+' Zeichen)':'FEHLER in REGELN.md: '+kurz((l.fehler||[]).join(' | '),200)):'REGELN.md nicht geladen: Voreinstellung gilt' }; });
    if(FG) await pruef(E,'Freigabe','Ja/Nein-Erkennung ("Freigabe Ja", "nein", "vielleicht")', function(){ return FG.istJa('Freigabe Ja') && FG.istNein('nein') && !FG.istJa('vielleicht') && !FG.istNein('vielleicht'); });
    /* 5) Vertrag und Decision Layer mit Attrappen-KI */
    if(AB){
      await pruef(E,'Vertrag','gute Vertragsantwort wird angenommen, Antwort ohne Gegenargumente abgelehnt', async function(){
        var g=await AB.fragen([attrappe('G',vertragsAntwort())],{ aufgabe:'x' },{ ms:1000, pause:0 });
        var s=await AB.fragen([attrappe('S',vertragsAntwort({ gegenargumente:[] }))],{ aufgabe:'x' },{ ms:1000, pause:0 });
        return { ok:g.ok===true && s.ok===false, detail:'gut: '+g.ok+', ohne Gegenargumente: '+s.ok };
      });
      await pruef(E,'Vertrag','Decision Layer erkennt "Soll ich ...?" selbst, normale Fragen bleiben normal', function(){ return AB.empfehlungFrage('Soll ich auf Bayern wetten?') && !AB.empfehlungFrage('Wie viele Einwohner hat Berlin?'); });
    }
    if(K){
      await pruef(E,'Decision Layer','Empfehlung mit allen Pflichtfeldern wird gezeigt, ohne Pflichtfelder NICHT', async function(){
        var ok1=attrappe('A',vertragsAntwort(ENT)), r1=await K.frageStellenKI('Soll ich das kaufen?',{},null,[ok1],{ offen:true, immerKI:true, nachpruefen:false });
        var ok2=attrappe('B',vertragsAntwort()), r2=await K.frageStellenKI('Soll ich das kaufen?',{},null,[ok2],{ offen:true, immerKI:true, nachpruefen:false });
        return { ok:/Empfehlung: abwarten/.test(r1.text) && !/Empfehlung: abwarten/.test(r2.text) && /keine Empfehlung/.test(r2.text), detail:'mit Feldern: '+kurz(r1.text,60)+' | ohne: '+kurz(r2.text,60) };
      });
      await pruef(E,'Tiefenanalyse','Luecke + Websuche: Sichtweisen bleiben, Vertrauen nie ueber dem der Websuche (Attrappen)', async function(){
        var k=attrappe('T',function(a){
          if(/Du bist das Gehirn hinter dem Ondo Core/.test(a)){
            if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(a)) return vertragsAntwort({ ergebnis:'Berlin hat nach den Treffern 3.866.385 Einwohner.', vertrauen:'HOCH', perspektiven:PERS });
            return vertragsAntwort({ ergebnis:'KEINE_DATEN Das habe ich nicht gemessen.', perspektiven:[{ name:'statistisch', aussage:'Ohne Daten keine Aussage.' },{ name:'langfristig', aussage:'Unklar.' }] });
          }
          return 'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2';
        });
        var tr=[{ titel:'A', text:'Berlin hatte 3.866.385 Einwohner.', url:'https://a.de/x' },{ titel:'B', text:'Es waren 3.866.385 Menschen.', url:'https://b.de/y' }];
        var r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',{},null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return tr; } });
        return { ok:/statistisch: Die Treffer/.test(r.text) && /Vertrauen: MITTEL/.test(r.text) && !/Vertrauen: HOCH/.test(r.text), detail:'Stufe '+r.vertrauen+', '+kurz(r.text,90) };
      });
    }
    /* 6) Quellenregister, Denken, Anbieter-Adapter (ohne Netz) */
    if(QR) await pruef(E,'Quellenregister','Rueckfall: erste Quelle faellt aus, zweite liefert; Herkunft und Versuche stehen im Ergebnis', async function(){
      var R=QR.neu().eintragen({ name:'A', typ:'treffer', vertrauen:'hoch', kosten:0, holen:async function(){ throw new Error('HTTP 500'); } }).eintragen({ name:'B', typ:'treffer', vertrauen:'mittel', kosten:0, holen:async function(){ return [{ t:1 }]; } });
      var r=await R.holen('f',{}); return { ok:r.ok && r.herkunft==='B' && r.versucht.length===2, detail:'Herkunft '+r.herkunft+', Versuche '+r.versucht.length };
    });
    if(DK) await pruef(E,'Denken','Plan "suche" wird gelesen, Unsinn abgelehnt', function(){ var p=DK.planPruefen('{"weg":"suche","grund":"x"}'); return !!p && p.weg==='suche' && DK.planPruefen('Quatsch')===null && DK.planPruefen('{"weg":"zauber"}')===null; });
    if(AP) await pruef(E,'Anbieter','Adapter Google/Groq/OpenRouter bauen die Anfrage und lesen die Antwort (Attrappe, kein Netz)', async function(){
      var bad=[]; for(var i=0;i<3;i++){ var d=['google','groq','openrouter'][i];
        try{ var a=AP.dienstUebersetzer(d, async function(u,h,b){ if(!/^https:\/\//.test(u)) throw new Error('keine https-Adresse'); return { choices:[{ message:{ content:'{"art":"hilfe"}' } }] }; }, 'TESTWERT-KEIN-ECHTER-SCHLUESSEL');
          var raw=await AB.einzeln(a,'x',5000,0); if(String(raw).indexOf('hilfe')<0) bad.push(d+': Antwort nicht gelesen'); }catch(e){ bad.push(d+': '+(e&&e.message||e)); } }
      return { ok:!bad.length, detail:bad.join(' | ')||'3 Adapter ok' };
    });
    /* 7) Handeln, Anbindung, Sync (alles ausgeschaltet bzw. Attrappen) */
    if(HA && GD) await pruef(E,'Handeln','Voreinstellung AUS: nichts wird ausgefuehrt, auch nicht mit Freigabe-Nummer', async function(){ var g=GD.neu(null,uhrFest), h=HA.neu({ gedaechtnis:g }), s=h.status(), r=await h.ausfuehren(1); return { ok:s.ein===false && r.ok===false && /ausgeschaltet/.test(r.grund||''), detail:'ein='+s.ein+', Antwort: '+kurz(r.grund,80) }; });
    if(AN) await pruef(E,'Anbindung','Nachrichtenvertrag: gueltige Nachricht beantwortet, ungueltige mit Grund abgelehnt', async function(){
      var B={ frage:async function(x){ return { text:'ok '+x }; }, status:function(){ return { ok:1 }; }, gedaechtnis:function(){ return { n:0 }; } };
      var a=await AN.behandeln({ v:1, id:'a', art:'frage', text:'x' },B), b=await AN.behandeln({ v:9, id:'b', art:'frage', text:'x' },B); return a.ok===true && b.ok===false && !!b.fehler; });
    if(SY && GD) await pruef(E,'Sync','Abgleich mit Attrappen-Speicher: hin, zurueck, Marke veraltet wird bemerkt', async function(){
      var s={ text:null, marke:null, n:0 }, fern={ holen:async function(){ return { text:s.text, marke:s.marke }; }, ablegen:async function(t,m){ if(m!==s.marke) throw new Error('Marke veraltet'); s.n++; s.text=t; s.marke='m'+s.n; } };
      var A=GD.neu(null,uhrFest); A.schreiben('entscheidung',{ text:'t', begruendung:'b' }); var r=await SY.abgleichen(A,fern); var B2=GD.neu(null,uhrFest), r2=await SY.abgleichen(B2,fern);
      return { ok:r.ok===true && r2.ok===true && B2.lesen('entscheidung').length===1, detail:'Abgleich 1: '+r.ok+', Abgleich 2: '+r2.ok };
    });
    return E;
  }

  /* ---------------------------------------------------------------- Live (echte Anbieter, echte Laeufe) */
  async function live(env, o){
    o=o||{}; var E=[], K=env.SpracheKI, AP=env.Anbieter, tok=o.tokens||{}, senden=o.senden, holenJson=o.holenJson, kette=[], quellen=env.QuellenRegister?env.QuellenRegister.neu():null;
    var DN=['google','groq','openrouter'];
    for(var i=0;i<DN.length;i++){ var d=DN[i];
      if(!tok[d]){ E.push({ gruppe:'Live Anbieter', name:d, ok:true, info:true, detail:'kein Schluessel gespeichert, uebersprungen', ms:0 }); continue; }
      var ad=AP.dienstUebersetzer(d, senden, tok[d]); kette.push(ad);
      await pruef(E,'Live Anbieter',ad.name||d, async function(){ var raw=await env.AskBrain.einzeln(ad,'Antworte nur mit dem Wort OK.',25000,0); return { ok:String(raw||'').trim().length>0, detail:'Antwort: '+kurz(raw,60) }; }, 30000);
    }
    var wq=AP.wikipediaQuelle(holenJson), tq=tok.tavily?AP.tavilyQuelle(senden, tok.tavily):null;
    if(tq){ quellen.eintragen(tq); await pruef(E,'Live Quellen','Tavily (Websuche)', async function(){ var r=await tq.holen('Berlin Einwohner'); var h=(r||[]).map(function(x){ return String(x.url||'').replace(/^https?:\/\/(www\.)?/,'').split('/')[0]; }); return { ok:Array.isArray(r)&&r.length>0, detail:(r?r.length:0)+' Treffer: '+kurz(h.join(', '),160) }; }, 30000); }
    else E.push({ gruppe:'Live Quellen', name:'Tavily (Websuche)', ok:true, info:true, detail:'kein Schluessel gespeichert, uebersprungen', ms:0 });
    quellen.eintragen(wq);
    await pruef(E,'Live Quellen','Wikipedia', async function(){ var r=await wq.holen('Berlin Einwohner'); return { ok:Array.isArray(r)&&r.length>0, detail:(r?r.length:0)+' Treffer' }; }, 30000);
    /* zwei echte Core-Laeufe mit dem GANZEN Bericht */
    var laeufe=[], laufDetails=[];
    if(!kette.length) E.push({ gruppe:'Live Core', name:'echte Core-Laeufe', ok:true, info:true, detail:'keine KI-Schluessel gespeichert, uebersprungen', ms:0 });
    else [ 'Tiefenanalyse: Wie viele Einwohner hat Berlin?', 'Entscheidung: Soll ich heute Abend auf Bayern wetten?' ].forEach(function(f){ laeufe.push(f); });
    for(var j=0;j<laeufe.length;j++){
      var frage=laeufe[j], t0=jetzt(), r=null, fehler=null;
      try{ r=await mitZeit(K.frageStellenKI(frage, o.daten||{}, null, kette, { quellen:quellen, gedaechtnis:o.gedaechtnis||undefined, regelText:o.regelText||undefined }), 120000, frage); }catch(e){ fehler=e&&e.message||e; }
      var ms=jetzt()-t0, b=(r&&r.bericht)||[];
      var sicht=r&&r.vertrag&&r.vertrag.perspektiven&&r.vertrag.perspektiven.length||0;
      E.push({ gruppe:'Live Core', name:frage, ok:!fehler&&!!r, detail:fehler?('FEHLER: '+fehler):('Art '+(r.art||'?')+', Vertrauen '+(r.vertrauen||(r.vertrag&&r.vertrag.vertrauen)||'?')+(/^Tiefenanalyse/i.test(frage)?', Sichtweisen '+sicht:'')+', Luecke '+(r.luecke?'ja':'nein')), ms:ms });
      if(r) laufDetails.push({ frage:frage, ms:ms, text:r.text, bericht:b });
    }
    return { eintraege:E, laeufe:laufDetails };
  }

  /* ---------------------------------------------------------------- Protokoll der letzten Antworten */
  function protokoll(max, speicher, schluessel){
    max=max||12; var liste=[];
    try{ if(speicher){ var s=JSON.parse(speicher.getItem(schluessel||'ondoCoreProtokoll')||'[]'); if(Array.isArray(s)) liste=s.slice(-max); } }catch(e){}
    function sichern(){ try{ if(speicher) speicher.setItem(schluessel||'ondoCoreProtokoll', JSON.stringify(liste)); }catch(e){} }
    return {
      eintragen:function(frage, r, ms, fehler){
        var e={ zeit:new Date().toISOString(), frage:kurz(frage,200), ms:ms==null?null:ms };
        if(fehler) e.fehler=kurz(fehler,300);
        if(r){ e.art=r.art||null; e.vertrauen=r.vertrauen||r.stufe||(r.vertrag&&r.vertrag.vertrauen)||null; e.luecke=!!r.luecke; e.formuliert=!!r.formuliert; e.text=kurz(r.text,500);
          e.bericht=(r.bericht||[]).map(function(b){ return kurz(b.name+': '+b.ergebnis,300); }); if(r.vertrag&&r.vertrag.perspektiven) e.sichtweisen=r.vertrag.perspektiven.length; }
        liste.push(e); if(liste.length>max) liste=liste.slice(-max); sichern(); return e;
      },
      liste:function(){ return liste.slice(); }, leeren:function(){ liste=[]; sichern(); }
    };
  }

  /* ---------------------------------------------------------------- Bericht */
  function schwaerzen(text, geheimnisse){
    var t=String(text==null?'':text);
    (geheimnisse||[]).forEach(function(g){ g=String(g||''); if(g.length>=6) t=t.split(g).join('[Schluessel entfernt]'); });
    return t.replace(/AIza[0-9A-Za-z_\-]{20,}/g,'[Schluessel entfernt]').replace(/gsk_[0-9A-Za-z]{20,}/g,'[Schluessel entfernt]').replace(/sk-or-[0-9A-Za-z_\-]{10,}/g,'[Schluessel entfernt]').replace(/tvly-[0-9A-Za-z_\-]{10,}/g,'[Schluessel entfernt]').replace(/(Bearer|key=)\s*[0-9A-Za-z_\-\.]{12,}/gi,'$1 [Schluessel entfernt]');
  }
  function zeile(x){ return (x.info?'INFO   ':(x.ok?'OK     ':'FEHLER ')) + x.name + (x.detail?'  —  '+kurz(x.detail,400):'') + (x.ms>=1000?'  ['+Math.round(x.ms/100)/10+' s]':''); }
  /* teile: { info:{...}, selbst:[...], live:{eintraege,laeufe}|null, protokoll:[...] } */
  function bericht(teile, geheimnisse){
    teile=teile||{}; var i=teile.info||{}, z=[], alle=(teile.selbst||[]).concat(teile.live?teile.live.eintraege:[]), pf=alle.filter(function(x){ return !x.info; }), fe=pf.filter(function(x){ return !x.ok; });
    z.push('=== ONDO CORE DIAGNOSE v'+VERSION+' ===');
    z.push('Zeit: '+(i.zeit||new Date().toISOString())+'  |  Seite: '+(i.seite||'?'));
    z.push('Geraet: '+kurz(i.geraet||'?',200)+'  |  online: '+(i.online==null?'?':i.online));
    z.push('ERGEBNIS: '+(pf.length-fe.length)+' von '+pf.length+' Pruefungen bestanden'+(fe.length?', '+fe.length+' FEHLER':'')+(teile.live?'':'  (nur Selbsttest, ohne KI und Netz)'));
    if(fe.length){ z.push(''); z.push('--- FEHLER (zuerst) ---'); fe.forEach(function(x){ z.push('['+x.gruppe+'] '+zeile(x)); }); }
    z.push(''); z.push('--- Umgebung ---');
    ['gedaechtnis','speicher','daten','regeln','schluessel','luecken','stand','skripte'].forEach(function(k){ if(i[k]!=null) z.push(k+': '+i[k]); });
    var grp=null;
    (teile.selbst||[]).forEach(function(x){ if(x.gruppe!==grp){ grp=x.gruppe; z.push(''); z.push('--- '+grp+' ---'); } z.push(zeile(x)); });
    if(teile.live){
      grp=null; teile.live.eintraege.forEach(function(x){ if(x.gruppe!==grp){ grp=x.gruppe; z.push(''); z.push('--- '+grp+' ---'); } z.push(zeile(x)); });
      (teile.live.laeufe||[]).forEach(function(l){ z.push(''); z.push('--- Core-Lauf im Detail: '+l.frage+' ('+Math.round(l.ms/100)/10+' s) ---'); z.push('Antwort: '+kurz(l.text,700)); z.push('Schritte (ungefiltert):'); (l.bericht||[]).forEach(function(b,n){ z.push('  '+(n+1)+'. '+kurz(b.name+': '+b.ergebnis,400)); }); });
    }
    var p=teile.protokoll||[];
    z.push(''); z.push('--- Letzte Antworten der Seite ('+p.length+') ---');
    p.forEach(function(e){ z.push('* '+String(e.zeit||'').slice(11,19)+' | '+e.frage+(e.fehler?' | FEHLER: '+e.fehler:'')+' | Art '+(e.art||'?')+' | Vertrauen '+(e.vertrauen||'-')+' | Luecke '+(e.luecke?'ja':'nein')+(e.sichtweisen!=null?' | Sichtweisen '+e.sichtweisen:'')+(e.ms!=null?' | '+Math.round(e.ms/100)/10+' s':'')); if(e.text) z.push('    Antwort: '+kurz(e.text,300)); (e.bericht||[]).forEach(function(b){ z.push('    - '+b); }); });
    z.push(''); z.push('Schluessel stehen nicht in diesem Bericht (nur ja/nein).'); z.push('=== ENDE ===');
    return schwaerzen(z.join('\n'), geheimnisse);
  }
  return { VERSION:VERSION, ERWARTET:ERWARTET, selbsttest:selbsttest, live:live, protokoll:protokoll, bericht:bericht, schwaerzen:schwaerzen, kurz:kurz };
});
