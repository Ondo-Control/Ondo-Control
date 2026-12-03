/* ONDO CORE - Sprache Stufe 2: Uebersetzerkette. Freie Sprache -> feste Frageart, nie mehr.
   Reihenfolge (Ondo 3.12.): 1) Stufe 1 (eigene Regeln, kostenlos, sofort) versteht sicher -> fertig, keine KI.
   2) Sonst Kette der Uebersetzer in gegebener Reihenfolge (z. B. Google Gemini, Groq, OpenRouter, dann KI in der App).
   3) Fallen alle aus oder liefern Unbrauchbares -> Ergebnis von Stufe 1 (Rueckfrage / unklar).
   Die KI waehlt NUR eine Frageart aus der festen Liste (+ Spielnummer/Teamwort). Die ANTWORT kommt immer aus den eigenen Zahlen des Core.
   Jede Uebersetzung wird mit "Ich habe verstanden: ..." und dem Namen des Uebersetzers angezeigt. */
(function(){
  var S=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./sprache.js'):window.OndoSprache;
  function auftrag(text){
    var liste=Object.keys(S.ARTEN).map(function(a){ return a+' = '+S.ARTEN[a].frage; }).join('\n');
    return 'Ordne die Frage genau einer Frageart zu. Antworte NUR mit JSON: {"art":"<Schluessel oder keine>","spiel":"<Spielnummer oder leer>","team":"<Teamname oder leer>"}.\n'+
      'Wenn keine Art passt, nimm "keine". Erfinde nichts, beantworte die Frage nicht. Wird eine Spielnummer oder ein Team genannt, ist es meist "tipp".\nFragearten:\n'+liste+'\nFrage: '+String(text).slice(0,300);
  }
  /* Antwort der KI pruefen: nur Schluessel aus der festen Liste, Spielnummer nur Ziffern. Sonst null. */
  function pruefen(roh){
    var t=String(roh==null?'':roh), m=/\{[\s\S]*\}/.exec(t); if(!m) return null;
    var o; try{ o=JSON.parse(m[0]); }catch(e){ return null; }
    if(!o||typeof o.art!=='string') return null;
    var art=o.art.toLowerCase().trim();
    if(art==='keine') return { art:null };
    if(!S.ARTEN[art]) return null;
    var sp=(o.spiel!=null&&/^\d{1,6}$/.test(String(o.spiel).trim()))?String(o.spiel).trim():null;
    var tm=(typeof o.team==='string'&&o.team.length<=60)?S.norm(o.team):'';
    return { art:art, spiel:sp, team:tm };
  }
  function mitZeit(p, ms){ return new Promise(function(ok,fehl){ var t=setTimeout(function(){ fehl(new Error('Zeitueberschreitung')); }, ms); p.then(function(v){ clearTimeout(t); ok(v); }, function(e){ clearTimeout(t); fehl(e); }); }); }
  /* Formulierung: die KI bekommt NUR die Fakten (die fertige Antwort aus den eigenen Zahlen) und formuliert sie freier.
     Pruefung: jede Zahl der Formulierung muss in den Fakten stehen, mindestens eine Zahl der Fakten muss vorkommen (wenn es welche gibt),
     keine JSON-/Code-/Link-Ausgabe, hoechstens 700 Zeichen. Sonst wird verworfen und die Vorlage genommen. */
  function zahlen(t){ return (String(t).match(/\d+(?:[.,]\d+)?/g)||[]).map(function(z){ return z.replace(',','.'); }); }
  function formulierungAuftrag(frage, fakten){
    return 'Beantworte die Frage in einfachem Deutsch, kurz (hoechstens 4 Saetze). Beginne mit der direkten Antwort. Sage Ja oder Nein nur, wenn die Frage eine Ja/Nein-Frage ist und die Fakten sie eindeutig beantworten.\n'+
      'Benutze NUR Zahlen und Aussagen aus den Fakten. Erfinde nichts, rechne nichts aus, gib keine Empfehlung und keine Prognose, die nicht in den Fakten steht.\n'+
      'Frage: '+String(frage).slice(0,300)+'\nFakten: '+fakten;
  }
  function formulierungPruefen(roh, fakten){
    var t=String(roh==null?'':roh).trim();
    if(!t || t.length>700 || /^[\[{`]/.test(t) || /https?:\/\//i.test(t)) return null;
    var erlaubt={}, fz=zahlen(fakten); fz.forEach(function(z){ erlaubt[z]=1; });
    var tz=zahlen(t), i;
    for(i=0;i<tz.length;i++) if(!erlaubt[tz[i]]) return null;
    if(fz.length && !tz.length) return null;
    return t;
  }
  async function formulieren(kette, ab, frage, fakten, ms, bericht){
    for(var i=ab;i<kette.length;i++){
      try{
        var roh;
        try{ roh=await mitZeit(Promise.resolve(kette[i].uebersetzen(formulierungAuftrag(frage,fakten))), ms); }
        catch(e1){ if(/\b503\b/.test(String(e1&&e1.message))){ await new Promise(function(ok){ setTimeout(ok, 1500); }); roh=await mitZeit(Promise.resolve(kette[i].uebersetzen(formulierungAuftrag(frage,fakten))), ms); } else throw e1; }
        var t=formulierungPruefen(roh,fakten);
        if(t) return { text:t, name:kette[i].name };
        bericht.push({ name:kette[i].name, ergebnis:'Formulierung verworfen (Zahl nicht aus den Fakten oder unbrauchbar)' });
      }catch(e){ bericht.push({ name:kette[i].name, ergebnis:'Formulierung ausgefallen: '+(e&&e.message||e) }); }
    }
    return null;
  }
  /* kette: [{ name, uebersetzen: async (aufgabentext) => Rohtext }]  Rueckgabe wie frageStellen, plus bericht:[{name,ergebnis}]
     opt.immerKI (Standard an): bei vorhandener Kette wird die KI zuerst gefragt, Stufe 1 ist der Rueckfall; Folgeantworten auf eine Rueckfrage bleiben bei Stufe 1.
     opt.formulieren (Standard an): die KI formuliert die Antwort aus den Fakten, mit Zahlenpruefung. */
  async function frageStellenKI(text, daten, zustand, kette, opt){
    opt=opt||{}; var ms=opt.timeoutMs||12000, bericht=[];
    zustand=zustand||{ lexikon:S.neuesLexikon(), offen:null };
    var v=S.verstehen(text, zustand.lexikon);
    if(zustand.offen || zustand.erwartet==='tipp' || (v.status==='verstanden' && opt.immerKI===false) || !kette || !kette.length){
      var r=S.frageStellen(text, daten, zustand); r.bericht=bericht; return r; }
    for(var i=0;i<kette.length;i++){
      var u=kette[i];
      try{
        var roh=await mitZeit(Promise.resolve(u.uebersetzen(auftrag(text))), ms), g=pruefen(roh);
        if(!g){ bericht.push({ name:u.name, ergebnis:'unbrauchbare Antwort' }); continue; }
        if(g.art===null){ bericht.push({ name:u.name, ergebnis:'keine passende Frageart' }); break; }
        if(g.art==='stand' && v.slots.spiel) g.art='tipp';   /* Spielnummer in der Frage: gemeint ist der Tipp zu diesem Spiel */
        bericht.push({ name:u.name, ergebnis:'ok: '+g.art });
        var sl={ spiel:g.spiel||v.slots.spiel, text:g.team||v.slots.text }, aw=S.antwort(g.art, daten, sl);
        var nachfrage=/^(Fuer welches Spiel\?|Dazu passen |Dazu habe ich gerade keine)/.test(aw);
        var neu={ lexikon:zustand.lexikon, offen:null, erwartet:(g.art==='tipp'&&/^Fuer welches Spiel\?/.test(aw))?'tipp':null };
        var f=(opt.formulieren!==false && !nachfrage && g.art!=='hilfe')?await formulieren(kette, i, text, aw, ms, bericht):null;
        if(f) return { text:f.text+'\n[verstanden als: '+S.ARTEN[g.art].frage+' | uebersetzt und formuliert von '+f.name+', Zahlen aus dem Core geprueft]', zustand:neu, art:g.art, bericht:bericht, formuliert:true };
        return { text:'Ich habe verstanden (uebersetzt von '+u.name+'): '+S.ARTEN[g.art].frage+' '+aw, zustand:neu, art:g.art, bericht:bericht };
      }catch(e){ bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
    }
    var r2=S.frageStellen(text, daten, zustand); r2.bericht=bericht; return r2;
  }
  /* Adapter fuer Dienste mit OpenAI-kompatibler Schnittstelle. senden(url, kopf, koerper) -> geparste JSON-Antwort
     (in der Seite: fetch, in Tests: Attrappe). Google live getestet 3.12.2026 (Modell gemini-3.5-flash-lite, gemini-2.5-flash ist fuer neue Nutzer gesperrt); Groq/OpenRouter-Modellnamen NICHT getestet; Browser-Zugriff (CORS) aller drei per Vorabfrage bestaetigt.
     GitHub Models ist seit 30.7.2026 eingestellt und deshalb entfernt. */
  var DIENSTE={
    google:{ name:'Google Gemini', url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', modell:'gemini-3.5-flash-lite' },
    groq:{ name:'Groq', url:'https://api.groq.com/openai/v1/chat/completions', modell:'openai/gpt-oss-20b' },
    openrouter:{ name:'OpenRouter', url:'https://openrouter.ai/api/v1/chat/completions', modell:'openrouter/free' }
  };
  function dienstUebersetzer(dienst, senden, token, modell){
    var d=DIENSTE[dienst]; if(!d) throw new Error('unbekannter Dienst: '+dienst);
    return { name:d.name, uebersetzen:async function(t){
      var a=await senden(d.url, { Authorization:'Bearer '+token, 'Content-Type':'application/json' },
        { model:modell||d.modell, temperature:0, messages:[{ role:'user', content:t }] });
      var c=a&&a.choices&&a.choices[0]&&a.choices[0].message&&a.choices[0].message.content; if(typeof c!=='string') throw new Error('Antwort ohne Text'); return c; } };
  }
  /* KI in der App: die App reicht eine Funktion text -> Rohtext herein (ihr eigener Aufruf mit eigenem Schluessel) */
  function appKIUebersetzer(name, aufruf){ return { name:name||'KI in der App', uebersetzen:aufruf }; }
  var API={ formulierungPruefen:formulierungPruefen, auftrag:auftrag, pruefen:pruefen, frageStellenKI:frageStellenKI, dienstUebersetzer:dienstUebersetzer, DIENSTE:DIENSTE, appKIUebersetzer:appKIUebersetzer };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoSpracheKI=API;
})();
