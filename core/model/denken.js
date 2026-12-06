/* ONDO CORE - Denkschleife (Ondo 4.12.2026, "Ja" um 18:05): Plan -> Werkzeug -> Nachpruefung -> Antwort mit Vertrauensstufe.
   Gilt fuer jede freie Frage, nicht fuer einzelne Themen. Grundsatz aus dem Denk-Konzept: Die KI darf vorschlagen und formulieren, sie urteilt nie.
   Ob etwas stimmt, entscheidet der Core ueber einen zweiten, unabhaengigen Weg:
   - Weg "programm": die KI schreibt ein kleines Programm, der Core fuehrt es abgeschottet aus (laeufer.js). Ein zweites Programm auf anderem Weg
     (nach Moeglichkeit von einer anderen KI) muss dasselbe Ergebnis liefern. Gleich -> HOCH. Verschieden -> NIEDRIG, beide Ergebnisse werden gezeigt.
     Nur ein Weg gelungen -> MITTEL.
   - Weg "suche": Websuche; die Antwort zaehlt nur als bestaetigt (MITTEL), wenn mindestens zwei Treffer verschiedener Webseiten sie stuetzen
     und jede Zahl der Antwort in mindestens zwei dieser Treffer steht. Sonst NIEDRIG. Nie HOCH, weil es nicht vom Core gemessen ist.
   - Weg "kern"/"gespraech": keine Schleife, der Core antwortet aus eigenem Wissen (frageOffen in sprache_ki.js).
   Alles Fremde bekommt eine Vertrauensstufe mit Begruendungszeilen (HOCH/MITTEL/NIEDRIG, Architektur-Entwurf Abschnitt 3), nie eine Prozentzahl. */
(function(){
  var L=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./laeufer.js'):window.OndoLaeufer;
  var Z=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./zeit.js'):window.OndoZeit;
  function json(roh){ var m=/\{[\s\S]*\}/.exec(String(roh==null?'':roh)); if(!m) return null; try{ return JSON.parse(m[0]); }catch(e){ return null; } }
  function mitZeit(p, ms){ return new Promise(function(ok,fehl){ var t=setTimeout(function(){ fehl(new Error('Zeitueberschreitung')); }, ms); p.then(function(v){ clearTimeout(t); ok(v); }, function(e){ clearTimeout(t); fehl(e); }); }); }
  var WEGE={ zeit:1, programm:1, suche:1, kern:1, gespraech:1 };

  /* ---------- Plan ---------- */
  function planAuftrag(frage){
    return 'Du bist die Planung des Core. Entscheide, womit die Frage des Nutzers zuverlaessig beantwortet wird. Beantworte die Frage NICHT. Antworte NUR mit JSON: {"weg":"zeit|programm|suche|kern|gespraech","grund":"ein kurzer Satz"}.\n'+
      'zeit = Rechnung mit Datum, Wochentag, Uhrzeit oder Zeitraeumen (heute plus N Tage/Wochen/Monate/Jahre/Stunden, vor N Tagen, Tage bis oder seit einem Datum, welcher Wochentag ist ein Datum). Der Core hat dafuer eine eigene Zeitrechnung.\n'+
      'programm = die Antwort laesst sich ausrechnen und braucht nichts aus dem Netz (Umrechnungen von Einheiten, Zaehlen, Statistik, Logik, Textaufgaben mit Zahlen, alles Rechnerische, was nicht Datum/Uhrzeit ist).\n'+
      'suche = Sachfrage ueber die aktuelle Welt, die man nachschlagen muss (Wetter, Nachrichten, Preise, Personen, Orte, Ereignisse).\n'+
      'kern = Frage zu den eigenen Tipps, Messungen, Pruefungen, Luecken oder Daten des Core.\n'+
      'gespraech = Begruessung, Frage ueber dich selbst, Sprache, Gespraech.\n'+
      'Frage: '+String(frage).slice(0,300);
  }
  function planPruefen(roh){
    var o=json(roh); if(!o||typeof o.weg!=='string') return null;
    var w=o.weg.toLowerCase().trim(); if(!WEGE[w]) return null;
    return { weg:w, grund:typeof o.grund==='string'?o.grund.slice(0,200):'' };
  }

  /* ---------- Weg Programm ---------- */
  function programmAuftrag(frage, variante){
    return 'Du bist der Programmierer des Core. Schreibe ein kleines JavaScript-Programm (NUR den Funktionskoerper), das die Frage des Nutzers berechnet. Der Core fuehrt es selbst aus.\n'+
      'Regeln: Kein Netz, kein Import, keine Variablen von aussen. Erlaubt sind Date, Math, BigInt, Number, String, Array, JSON, Intl. Das Programm endet mit return und gibt ein Objekt zurueck:\n'+
      '{ "antwort": <der reine Wert, maschinenlesbar: Zahl, oder Datum als "JJJJ-MM-TT", oder kurzes Wort>, "anzeige": "<die fertige Antwort in einem kurzen Satz in der Sprache des Nutzers, mit allen berechneten Werten, auch Wochentag und Monatsname in dieser Sprache>" }\n'+
      'Kalender: Rechne Datumswerte mit Date.UTC(...) und den getUTC...-Methoden; benutze nie toISOString auf lokalen Mitternachtsdaten (das verschiebt den Tag). "Heute" ist das lokale Datum des Geraets: new Date() liefert getFullYear(), getMonth(), getDate(); daraus Date.UTC(jahr, monat, tag) bilden. '+
      'Wochentag und Monatsname: toLocaleDateString(<Sprachcode>, { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC" }).\n'+
      (variante==='B'
        ?'Variante B: Rechne bewusst auf einem ANDEREN Weg als der naheliegende (zum Beispiel Tage ueber Millisekunden-Zeitstempel statt setUTCDate, Schleife statt Formel, andere Reihenfolge), damit ein Fehler im ersten Weg auffaellt. '
        :'Variante A: Rechne direkt auf dem naheliegenden Weg. ')+
      'Erfinde keine Werte, die nicht in der Frage stehen oder sich aus dem Geraet (Datum/Uhrzeit) ergeben.\n'+
      'Antworte NUR mit dem Programm in einem ```js Block.\nFrage: '+String(frage).slice(0,300);
  }
  function codeAuszug(roh){
    var m=/```(?:js|javascript)?\s*([\s\S]*?)```/i.exec(String(roh==null?'':roh)); var c=(m?m[1]:String(roh==null?'':roh)).trim();
    return c.length&&c.length<=4000?c:null;
  }
  function norm(v){
    if(typeof v==='number') return v;
    if(typeof v==='string'){ var t=v.trim().toLowerCase(); if(/^-?\d+([.,]\d+)?$/.test(t)) return parseFloat(t.replace(',','.')); return t; }
    return JSON.stringify(v);
  }
  function gleich(a, b){
    var x=norm(a), y=norm(b);
    if(typeof x==='number'&&typeof y==='number') return Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(x),Math.abs(y));
    return x===y;
  }
  /* Ein Weg: KI schreibt Programm, Core fuehrt aus. ctx.ki(auftrag, ausser) -> { roh, name } | null */
  async function versuch(frage, variante, ctx, ausser){
    var k; try{ k=await ctx.ki(programmAuftrag(frage,variante), ausser, function(t){ var c=codeAuszug(t); if(!c) return { ok:false, fehlt:['kein Programm gefunden (ein Codeblock mit dem Programm, das ein Objekt mit "antwort" zurueckgibt)'] }; var vf=(L&&L.vorpruefen)?L.vorpruefen(c):null; return vf?{ ok:false, fehlt:['das Programm verstoesst gegen die Regeln des abgeschotteten Bereichs: '+vf] }:{ ok:true, wert:c }; }); }catch(e){ k=null; }
    if(!k){ ctx.bericht.push({ name:'Weg '+variante, ergebnis:'keine brauchbare Antwort (keine KI erreichbar oder das Programm erfuellt den Aufgaben-Vertrag nicht, auch nach einer Nachforderung: abgelehnt)' }); return { ok:false, variante:variante }; }
    var code=codeAuszug(k.roh);
    if(!code){ ctx.bericht.push({ name:'Weg '+variante, ergebnis:k.name+': kein Programm erhalten' }); return { ok:false, variante:variante, name:k.name }; }
    var r=await (ctx.laufen||L.laufen)(code, { ms:ctx.laufMs||3000 });
    if(!r.ok){ ctx.bericht.push({ name:'Weg '+variante, ergebnis:k.name+': Programm abgelehnt oder fehlgeschlagen ('+r.fehler+')' }); return { ok:false, variante:variante, name:k.name, fehler:r.fehler }; }
    var w=r.wert;
    if(!w || typeof w!=='object' || w.antwort===undefined || w.antwort===null){ ctx.bericht.push({ name:'Weg '+variante, ergebnis:k.name+': Ergebnis ohne "antwort"' }); return { ok:false, variante:variante, name:k.name }; }
    ctx.bericht.push({ name:'Weg '+variante, ergebnis:k.name+': ok' });
    return { ok:true, variante:variante, name:k.name, wert:w, code:code, uhr:/\bnew Date\(\s*\)|Date\.now/.test(code) };
  }
  function anzeigeText(w){ return (typeof w.anzeige==='string' && w.anzeige.trim() && w.anzeige.length<=300) ? w.anzeige.trim() : String(typeof w.antwort==='object'?JSON.stringify(w.antwort):w.antwort); }
  async function programmWeg(frage, ctx){
    var A=await versuch(frage,'A',ctx,null);
    var B=await versuch(frage,'B',ctx,A.name);
    if(!A.ok && !B.ok) return null;
    var stufe, zeilen=[], text, erster=A.ok?A:B;
    if(A.ok && B.ok){
      if(gleich(A.wert.antwort, B.wert.antwort)){
        stufe='HOCH'; zeilen.push('+ zwei unabhaengige Programme geben dasselbe Ergebnis ('+A.name+' und '+B.name+')');
      }else{
        stufe='NIEDRIG';
        zeilen.push('- meine zwei Rechenwege widersprechen sich: Weg A: '+anzeigeText(A.wert)+' | Weg B: '+anzeigeText(B.wert));
        return { text:'Ich bin nicht sicher. Meine zwei Rechenwege geben verschiedene Ergebnisse:\nWeg A ('+A.name+'): '+anzeigeText(A.wert)+'\nWeg B ('+B.name+'): '+anzeigeText(B.wert)+'\nIch nenne deshalb keines davon als Antwort.\nVertrauen: NIEDRIG\n'+zeilen.join('\n'),
          stufe:stufe, weg:'programm', luecke:{ frage:String(frage).slice(0,300) } };
      }
    }else{
      stufe='MITTEL'; zeilen.push('+ ein Programm lief im abgeschotteten Bereich ('+erster.name+')'); zeilen.push('- der zweite Weg zur Nachpruefung ist nicht gelungen');
    }
    if(erster.uhr) zeilen.push('- Basis ist die Uhr deines Geraets');
    var fakten='Ergebnis des Programms: '+JSON.stringify(erster.wert);
    var sage=ctx.formulieren?await ctx.formulieren(frage, fakten):null;
    text=sage||anzeigeText(erster.wert);
    return { text:text+'\n[berechnet von mir mit einem Programm im abgeschotteten Bereich, nicht von der KI geschaetzt]\nVertrauen: '+stufe+'\n'+zeilen.join('\n'), stufe:stufe, weg:'programm', wert:erster.wert.antwort };
  }

  /* ---------- Weg Suche ---------- */
  function trefferText(t){ return (t||[]).slice(0,4).map(function(x,i){ return (i+1)+'. '+String(x.titel||'').slice(0,120)+': '+String(x.text||'').slice(0,500); }).join('\n'); }
  function sucheAuftrag(frage, treffer){
    return 'Du bist der Core. Deine eigenen Daten beantworten die Frage nicht. Unten stehen Treffer einer Websuche. '+
      'Beantworte die Frage in der Sprache des Nutzers, in einfachen Worten, hoechstens 4 Saetze, direkt und nur mit dem, was in den Treffern steht. Benutze NUR Zahlen aus den Treffern, rechne nichts aus, erfinde nichts. '+
      'Sage nicht, dass du es gemessen hast. Geben die Treffer keine Antwort, beginne mit KEINE_DATEN.\n'+
      'Schreibe in die LETZTE Zeile "QUELLEN: " und die Nummern aller Treffer, die deine Antwort stuetzen (zum Beispiel "QUELLEN: 1,3").\n'+
      'Frage: '+String(frage).slice(0,300)+'\nTreffer:\n'+treffer;
  }
  function host(u){ var m=/^https?:\/\/([^\/?#]+)/i.exec(String(u||'')); return m?m[1].toLowerCase().replace(/^www\./,''):''; }
  /* Deutsche Tausenderpunkte: "3.878.100" ist EINE Zahl (3878100), nicht "3.878" und "100". Gleiche Regel in sprache_ki.js, denken.js und askbrain.js (Test haelt sie gleich). */
  function zahlTausender(t){ return String(t).replace(/\d+(?:\.\d{3})+(?!\d)/g, function(m){ return /^[1-9]\d{0,2}(?:\.\d{3})+$/.test(m)?m.replace(/\./g,''):m; }); }
  function zahlen(t){ return (zahlTausender(t).match(/\d+(?:[.,]\d+)?/g)||[]).map(function(z){ return z.replace(',','.'); }); }
  /* Pruefung der Quellen: gibt { stufe, zeilen, urls } zurueck. antwort = Text ohne QUELLEN-Zeile, zitiert = Nummern (1-basiert) */
  function quellenPruefen(antwort, zitiert, treffer){
    var zl=[], urls=[], hosts={}, tz=[], gute=[];
    zitiert.forEach(function(n){ var t=treffer[n-1]; if(t){ gute.push(t); if(t.url){ urls.push(t.url); if(host(t.url)) hosts[host(t.url)]=1; } } });
    var nh=Object.keys(hosts).length;
    if(nh<2){
      zl.push('- nur '+(nh===1?'eine Webseite':'keine nachpruefbare Webseite')+' stuetzt die Antwort, keine zweite unabhaengige Quelle');
      return { stufe:'NIEDRIG', zeilen:zl, urls:urls };
    }
    var zahlenAntwort=zahlen(antwort), fehlt=[];
    zahlenAntwort.forEach(function(z){
      var n=0; gute.forEach(function(t){ var inhalt=zahlen((t.titel||'')+' '+(t.text||'')); if(inhalt.indexOf(z)>=0) n++; });
      if(n<2) fehlt.push(z);
    });
    if(fehlt.length){
      zl.push('- die Zahl(en) '+fehlt.join(', ')+' stehen nicht in zwei verschiedenen Treffern, die Quellen bestaetigen sie nicht gegenseitig');
      return { stufe:'NIEDRIG', zeilen:zl, urls:urls };
    }
    zl.push('+ '+nh+' verschiedene Webseiten stuetzen die Antwort'+(zahlenAntwort.length?', jede Zahl steht in mindestens zwei Treffern':''));
    zl.push('- nicht vom Core gemessen, nur gelesen');
    return { stufe:'MITTEL', zeilen:zl, urls:urls };
  }
  async function sucheWeg(frage, ctx){
    var tr; try{ tr=await mitZeit(Promise.resolve(ctx.suche(frage)), ctx.ms||12000); }catch(e){ ctx.bericht.push({ name:'Websuche', ergebnis:'ausgefallen: '+(e&&e.message||e) }); return null; }
    if(!tr||!tr.length){ ctx.bericht.push({ name:'Websuche', ergebnis:'keine Treffer' }); return null; }
    var tt=trefferText(tr), k;
    try{ k=await ctx.ki(sucheAuftrag(frage,tt), null, function(t){ if(/^\s*KEINE_DATEN\b/.test(t)) return { ok:true, wert:null }; var r0=String(t).replace(/\n?\s*QUELLEN\s*:\s*[\d,\s]*\s*$/i,''); return ctx.formulierungPruefen(r0, tt, true)?{ ok:true, wert:r0 }:{ ok:false, fehlt:['Zahl nicht aus den Treffern oder Antwort unbrauchbar (nur Text, keine Links); letzte Zeile "QUELLEN: 1,2"'] }; }); }catch(e){ k=null; }
    if(!k){ ctx.bericht.push({ name:'Websuche', ergebnis:'Antwort verworfen: keine KI erreichbar, oder Zahl nicht aus den Treffern bzw. Aufgaben-Vertrag nicht erfuellt' }); return null; }
    var roh=String(k.roh==null?'':k.roh);
    if(/^\s*KEINE_DATEN\b/.test(roh)){ ctx.bericht.push({ name:'Websuche', ergebnis:'Treffer ohne Antwort' }); return null; }
    var qm=/\n?\s*QUELLEN\s*:\s*([\d,\s]*)\s*$/i.exec(roh), zit=[];
    if(qm){ qm[1].split(/[,\s]+/).forEach(function(s){ var n=parseInt(s,10); if(n>=1 && n<=Math.min(4,tr.length) && zit.indexOf(n)<0) zit.push(n); }); roh=roh.slice(0,qm.index); }
    var t=ctx.formulierungPruefen(roh, tt, true);
    if(!t){ ctx.bericht.push({ name:'Websuche', ergebnis:'Antwort verworfen (Zahl nicht aus den Treffern oder unbrauchbar)' }); return null; }
    var q=quellenPruefen(t, zit, tr);
    ctx.bericht.push({ name:'Websuche', ergebnis:'ok, Vertrauen '+q.stufe });
    var zeig=q.urls.length?q.urls:tr.filter(function(x){ return x.url; }).slice(0,2).map(function(x){ return x.url; });
    return { text:t+'\n[aus der Websuche, nicht vom Core gemessen'+(zeig.length?' | Quelle'+(q.urls.length?'':' (Treffer, nicht einzeln zugeordnet)')+': '+zeig.slice(0,2).join(' '):'')+' | Luecke gemerkt]\nVertrauen: '+q.stufe+'\n'+q.zeilen.join('\n'),
      stufe:q.stufe, weg:'suche', luecke:{ frage:String(frage).slice(0,300) }, name:k.name, antwort:t, zeilen:q.zeilen, quellen:zeig.slice(0,2) };
  }

  /* ---------- Schleife ----------
     ctx: { ki(auftrag, ausser)->{roh,name}|null, bericht:[], suche?, formulieren?(frage,fakten)->text|null, formulierungPruefen, laufen?, laufMs?, ms? }
     Rueckgabe: Ergebnis mit text/stufe/weg, oder null (dann antwortet der Core aus eigenem Wissen). */
  async function schleife(frage, ctx){
    var k; try{ k=await ctx.ki(planAuftrag(frage), null, function(t){ var q=planPruefen(t); return q?{ ok:true, wert:q }:{ ok:false, fehlt:['kein gueltiger Plan: die erste Zeile muss einer der erlaubten Wege sein'] }; }); }catch(e){ k=null; }
    var p=k?planPruefen(k.roh):null;
    if(!p){ ctx.bericht.push({ name:'Plan', ergebnis:k?'unbrauchbar, Core antwortet aus eigenem Wissen':'keine KI erreichbar' }); return null; }
    ctx.bericht.push({ name:'Plan', ergebnis:p.weg+(p.grund?' ('+p.grund+')':'') });
    if(p.weg==='zeit'){ var zw=Z?await Z.weg(frage, ctx):null; if(zw) return zw; ctx.bericht.push({ name:'Zeit', ergebnis:'Uebersetzung nicht gelungen, ich versuche es mit einem Programm' }); return await programmWeg(frage, ctx); }
    if(p.weg==='programm') return await programmWeg(frage, ctx);
    if(p.weg==='suche' && ctx.suche) return await sucheWeg(frage, ctx);
    return null;
  }
  var API={ schleife:schleife, programmWeg:programmWeg, sucheWeg:sucheWeg, planPruefen:planPruefen, planAuftrag:planAuftrag, programmAuftrag:programmAuftrag, codeAuszug:codeAuszug, gleich:gleich, quellenPruefen:quellenPruefen, sucheAuftrag:sucheAuftrag, trefferText:trefferText };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoDenken=API;
})();
