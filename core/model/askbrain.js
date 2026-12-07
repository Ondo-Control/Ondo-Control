/* ===================================================================================
   ONDO CORE - askBrain: die EINE Tuer zur KI (Architektur Abschnitt 0, 1, 2, 3, 5 und 7).
   - Provider-Register: eine Kette von Anbietern { name, uebersetzen(text) -> Rohtext }. Wer das Modell wechselt, tauscht den Anbieter.
     Kein anderes Modul ruft einen Anbieter direkt auf (Test t58 prueft das am Quelltext). Modul -> Core -> askBrain -> Anbieter -> Core -> Modul.
   - roh(): einfache Frage mit Zeitgrenze, einer Wiederholung bei 503 und Rueckfall auf den naechsten Anbieter.
   - aufgabe(): der Aufgaben-Vertrag fuer feste Aufgaben (Plan, Programm, Uebersetzung, Formulierung, Regelzeile): der Core prueft die Antwort mit einem Pruefer,
     fordert einmal mit dem gefundenen Mangel nach, faellt auf die naechste KI zurueck, lehnt am Ende ab. Alle Aufrufer ausser roh() gehen hierueber (Test t58).
   - fragen(): der Denk-Vertrag. Der Core baut die Anfrage (Aufgabe, Pflichtprozess Verstaendnis -> Datenlage -> Analyse -> interner Kritiker -> Risiko,
     Pflicht-Ausgabeformat, Regeln aus REGELN.md), prueft die Antwort maschinell (Pflichtfelder, Gegenargumente nicht leer, Vertrauensstufe mit Begruendung),
     fordert einmal nach, faellt sonst auf den naechsten Anbieter zurueck und lehnt am Ende ab.
   - Vertrauen: eine KI kann ihr eigenes Vertrauen nicht belegen (Artikel 14). Ihre Angabe ist nur eine Behauptung; ohne Nachpruefung begrenzt der Core auf MITTEL.
   - Regeln nach der Antwort: Einsatz wird gekappt, jede Aktion braucht Freigabe durch den Menschen (der Core handelt nie selbst).
   - Zwei Denkmodi: "schnell" und "tiefenanalyse" (zusaetzlich mindestens zwei Perspektiven). Art "entscheidung" verlangt zusaetzlich die Felder des Decision Layers.
   Kein Netz, kein Schluessel im Core selbst: die Anbieter kommen von aussen. Laeuft in Node und im Browser.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('../regeln.js'));
  else wurzel.OndoAskBrain=fabrik(wurzel.OndoCoreRegeln);
})(this, function(RG){
  var STUFEN=['HOCH','MITTEL','NIEDRIG'];
  var PERSPEKTIVEN='finanziell, statistisch, strategisch, langfristig';

  function mitZeit(p, ms){
    return new Promise(function(ok, fehl){
      var t=setTimeout(function(){ fehl(new Error('Zeitueberschreitung')); }, ms);
      p.then(function(v){ clearTimeout(t); ok(v); }, function(e){ clearTimeout(t); fehl(e); });
    });
  }
  /* Ein Anbieter, eine Anfrage: Zeitgrenze, bei 503 einmal nach kurzer Pause wiederholen. Das ist die einzige Stelle, die einen Anbieter aufruft. */
  async function einzeln(u, auftrag, ms, pause){
    try{ return await mitZeit(Promise.resolve(u.uebersetzen(auftrag)), ms); }
    catch(e1){
      if(/\b503\b/.test(String(e1&&e1.message))){
        await new Promise(function(ok){ setTimeout(ok, pause==null?1500:pause); });
        return await mitZeit(Promise.resolve(u.uebersetzen(auftrag)), ms);
      }
      throw e1;
    }
  }
  /* Reihenfolge der Kette; "ausser" kommt nur zuletzt dran (zweiter, unabhaengiger Weg). */
  function reihenfolge(kette, ausser){
    var reihe=(kette||[]).slice();
    if(ausser){
      var rest=reihe.filter(function(u){ return u.name!==ausser; }), gleich=reihe.filter(function(u){ return u.name===ausser; });
      if(rest.length) reihe=rest.concat(gleich);
    }
    return reihe;
  }
  /* Einfache Frage an die Kette. Rueckgabe { roh, name } oder null. */
  async function roh(kette, auftrag, o){
    o=o||{}; var ms=o.ms||12000, bericht=o.bericht||[], reihe=reihenfolge(kette, o.ausser);
    for(var i=0;i<reihe.length;i++){
      var u=reihe[i];
      try{
        var r=await einzeln(u, auftrag, ms, o.pause);
        if(r!=null) return { roh:String(r), name:u.name };
      }catch(e){ bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
    }
    return null;
  }

  /* ---------- Aufgaben-Vertrag (Architektur Abschnitt 2, fuer feste Aufgaben) ----------
     Plan, Programm, Uebersetzung, Formulierung, Regelzeile: Die KI soll hier nichts "begruenden", sondern ein festes Format liefern. Der Vertrag ist derselbe:
     der Core baut den Auftrag, PRUEFT die Antwort maschinell (pruefer), fordert mit den gefundenen Maengeln EINMAL nach, faellt auf die naechste KI zurueck
     und lehnt am Ende ab. pruefer(rohtext) -> { ok:true, wert } oder { ok:false, fehlt:[Text] }.
     Rueckgabe { ok:true, roh, wert, name, nachgefordert } oder { ok:false, abgelehnt:true, gruende:[...] }. */
  async function aufgabe(kette, auftrag, pruefer, o){
    o=o||{}; var ms=o.ms||12000, bericht=o.bericht||[], reihe=reihenfolge(kette, o.ausser), gruende=[], aus=false;
    function fehltText(p){ var f=p&&p.fehlt; return (Array.isArray(f)?f:[f||'Antwort nicht im geforderten Format']).filter(Boolean).join('; '); }
    for(var i=0;i<reihe.length;i++){
      var u=reihe[i];
      try{
        var roh=await einzeln(u, auftrag, ms, o.pause); roh=String(roh==null?'':roh);
        var p=pruefer(roh), nach=false;
        if(!(p&&p.ok)){
          var f1=fehltText(p);
          roh=await einzeln(u, auftrag+'\n\nDEINE LETZTE ANTWORT ERFUELLTE DEN AUFTRAG NICHT. Der Core hat gepruefte Maengel gefunden:\n- '+f1+'\nLetzte Antwort:\n'+roh.slice(0,2000)+'\nAntworte jetzt nur genau so, wie der Auftrag es verlangt.', ms, o.pause);
          roh=String(roh==null?'':roh); p=pruefer(roh); nach=true;
          if(!(p&&p.ok)){ gruende.push(u.name+': '+fehltText(p)); continue; }
        }
        return { ok:true, roh:roh, wert:p.wert, name:u.name, nachgefordert:nach };
      }catch(e){ aus=true; gruende.push(u.name+': ausgefallen ('+(e&&e.message||e)+')'); bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
    }
    return { ok:false, abgelehnt:true, ausgefallen:aus, gruende:gruende.length?gruende:['keine KI in der Kette'] };
  }

  /* ---------- Denk-Vertrag ---------- */
  function eigeneText(eg){
    if(!eg) return '';
    var z=[], st=Object.keys(eg.aktionen||{}).map(function(k){ return k+' ('+eg.aktionen[k]+')'; });
    if(st.length) z.push('Handlungen, die du vorschlagen darfst, mit ihrer Stufe: '+st.join(', ')+'; alle anderen: '+(eg.sonst||'mit Freigabe')+'. Schlage eine Handlung nur im Feld "aktion" vor, mit genau einem dieser Namen. "verboten" nie vorschlagen.');
    if(eg.woerter&&eg.woerter.length) z.push('Diese Woerter darfst du in der Antwort nie verwenden: '+eg.woerter.join(', ')+' (der Core lehnt die Antwort sonst ab).');
    if(eg.hinweise&&eg.hinweise.length) z.push('Hinweise von Ondo (der Core prueft sie NICHT, halte dich trotzdem daran):\n'+eg.hinweise.map(function(h){ return '- '+h; }).join('\n'));
    return z.length?(z.join('\n')+'\n'):'';
  }
  function regelnText(regeln, eigene){
    if(!regeln) return eigeneText(eigene);
    var z=[];
    if(Array.isArray(regeln)) regeln.forEach(function(r){ if(r&&r.text!=null) z.push('- '+r.text+': '+r.wert); });
    else Object.keys(regeln).forEach(function(k){ z.push('- '+k+': '+regeln[k]); });
    return (z.length?('Regeln, an die du dich halten musst (der Core setzt sie nach deiner Antwort selbst durch):\n'+z.join('\n')+'\n'):'')+eigeneText(eigene);
  }
  function feldListe(anf){
    var f=['ergebnis','fakten','annahmen','gegenargumente','risiken','vertrauen','vertrauen_gruende','quellen'];
    if(anf.modus==='tiefenanalyse') f.push('perspektiven');
    if(anf.art==='entscheidung') f.push('empfehlung','begruendung','chance','alternativen','quellenlage');
    return f;
  }
  function vertragAuftrag(anf){
    var tief=anf.modus==='tiefenanalyse', ent=anf.art==='entscheidung';
    var schema='{"ergebnis":"<die Antwort in hoechstens '+(anf.maxZeichen||600)+' Zeichen>","fakten":["<was sicher ist>"],"annahmen":["<was du nur annimmst>"],'+
      '"gegenargumente":["<mindestens ein ernstes Argument gegen dein Ergebnis>"],"risiken":["<was schiefgehen kann>"],'+
      '"vertrauen":"HOCH|MITTEL|NIEDRIG","vertrauen_gruende":["+ <Grund dafuer>","- <Grund dagegen>"],"quellen":["<Quelle oder leer>"],"aktion":"<nur wenn du eine Handlung vorschlaegst, sonst leer>","einsatz":"<nur wenn du einen Geldeinsatz in Euro vorschlaegst, als Zahl, sonst leer>"'+
      (tief?',"perspektiven":[{"name":"<finanziell|statistisch|strategisch|langfristig>","aussage":"<ein Satz>"}]':'')+
      (ent?',"empfehlung":"<was zu tun ist>","begruendung":"<warum>","chance":"<was dafuer spricht>","alternativen":["<andere Wege>"],"quellenlage":"<wie gut belegt>"':'')+'}';
    return 'Du bist das Gehirn hinter dem Ondo Core und arbeitest nach einem festen Vertrag. Gehe in dieser Reihenfolge vor: (1) Verstaendnis: was wird wirklich gefragt? (2) Datenlage: was ist gesichert, was fehlt? (3) Analyse. '+
      '(4) Interner Kritiker: nenne die staerksten Gegenargumente gegen dein eigenes Ergebnis. (5) Risiko. Dein Vertrauen ist nur eine Behauptung, der Core prueft sie.\n'+
      (tief?'Tiefenanalyse: betrachte die Frage aus mindestens zwei dieser Perspektiven: '+PERSPEKTIVEN+'.\n':'')+
      regelnText(anf.regeln, anf.eigene)+
      'Erfinde keine Zahlen und keine Quellen. Antworte NUR mit JSON in genau diesem Schema, ohne Text davor oder danach:\n'+schema+'\n'+
      'Aufgabe: '+String(anf.aufgabe).slice(0,1500)+(anf.kontext?('\nKontext:\n'+String(anf.kontext)):'');
  }
  function antwortLesen(text){
    var t=String(text==null?'':text), a=t.indexOf('{'), b=t.lastIndexOf('}'); if(a<0||b<a) return null;
    try{ var o=JSON.parse(t.slice(a,b+1)); return (o&&typeof o==='object'&&!Array.isArray(o))?o:null; }catch(e){ return null; }
  }
  function nichtLeer(s){ return typeof s==='string' && s.trim().length>0; }
  /* Decision Layer (Architektur Abschnitt 7): Was eine Empfehlung ist, entscheidet der CORE, nicht die KI. Frage-Seite: Wer um Rat bittet (soll ich, empfiehlst du, ...).
     Antwort-Seite: Die KI schlaegt eine Aktion oder einen Einsatz vor, oder das Ergebnis sagt selbst "ich empfehle / du solltest". Beides macht aus der Antwort eine Empfehlung. */
  var FRAGE_RAT=/\b(soll(?:te)?\s+(?:ich|wir)|sollen\s+wir|empfiehl(?:st|t)?\b|empfehl(?:e|en|ung)\b|r(?:ae|ä)t(?:st)?\s+(?:du|man|mir)|rat\s+(?:du|mir)|lohnt\s+(?:es\s+)?sich|ist\s+es\s+(?:klug|ratsam|sinnvoll)|was\s+(?:soll|sollte)\s+ich|should\s+(?:i|we)\b|do\s+you\s+(?:recommend|advise|suggest)|would\s+you\s+(?:recommend|advise)|is\s+it\s+(?:worth|wise|a\s+good\s+idea)|dois-je|devrais-je|me\s+conseill|recommandes?-tu|conseilles-tu)/i;
  var ANTWORT_RAT=/\b(ich\s+empfehle|ich\s+(?:rate|raete)\s+(?:dir|ihnen|dazu)|ich\s+w(?:ue|ü)rde\s+(?:dir\s+)?(?:raten|empfehlen)|du\s+solltest|sie\s+sollten|ich\s+schlage\s+vor|am\s+besten\s+(?:setzt|wettest|kaufst|verkaufst|wartest)|i\s+recommend|i\s+(?:would\s+)?advise|you\s+should|je\s+(?:te|vous)\s+(?:recommande|conseille)|tu\s+devrais|vous\s+devriez)/i;
  function empfehlungFrage(text){ return FRAGE_RAT.test(String(text==null?'':text)); }
  function empfehlungAntwort(o){
    if(!o||typeof o!=='object') return false;
    if(nichtLeer(o.aktion) && !/^\s*(keine?|nichts|none|n\/a|-|–|entf(?:ae|ä)llt)\.?\s*$/i.test(o.aktion)) return true;   /* "keine" ist keine Aktion */
    if(o.einsatz!=null && String(o.einsatz).trim()!=='' && Number(o.einsatz)!==0) return true;
    return ANTWORT_RAT.test([o.ergebnis,o.empfehlung].filter(function(x){ return typeof x==='string'; }).join(' '));
  }
  function liste(a){ return Array.isArray(a) && a.every(function(x){ return nichtLeer(x); }); }
  /* Maschinelle Pruefung der Pflichtfelder. Rueckgabe { ok, fehlt:[Text] } */
  function pruefenAntwort(o, anf){
    var fehlt=[]; anf=anf||{};
    if(!o||typeof o!=='object') return { ok:false, fehlt:['keine auswertbare JSON-Antwort'] };
    if(!nichtLeer(o.ergebnis)) fehlt.push('ergebnis fehlt');
    else if(o.ergebnis.length>(anf.maxZeichen||600)) fehlt.push('ergebnis ist zu lang (hoechstens '+(anf.maxZeichen||600)+' Zeichen)');
    ['fakten','annahmen','risiken','quellen'].forEach(function(k){
      if(!Array.isArray(o[k])) fehlt.push(k+' fehlt (Liste, darf leer sein)'); else if(!liste(o[k].filter(function(x){ return x!==''; }))) fehlt.push(k+' enthaelt Unbrauchbares');
    });
    if(!Array.isArray(o.gegenargumente)||!o.gegenargumente.length||!liste(o.gegenargumente)) fehlt.push('gegenargumente duerfen nicht leer sein');
    if(STUFEN.indexOf(o.vertrauen)<0) fehlt.push('vertrauen muss HOCH, MITTEL oder NIEDRIG sein');
    if(!Array.isArray(o.vertrauen_gruende)||!o.vertrauen_gruende.length||!o.vertrauen_gruende.every(function(g){ return nichtLeer(g)&&/^[+\-−]/.test(g.trim()); }))
      fehlt.push('vertrauen_gruende braucht mindestens eine Zeile, die mit + oder - beginnt');
    if(anf.modus==='tiefenanalyse'){
      var p=o.perspektiven;
      if(!Array.isArray(p)||p.length<2||!p.every(function(x){ return x&&nichtLeer(x.name)&&nichtLeer(x.aussage); })) fehlt.push('perspektiven braucht mindestens zwei Eintraege mit name und aussage');
    }
    if(anf.art==='entscheidung'){
      ['empfehlung','begruendung','chance','quellenlage'].forEach(function(k){ if(!nichtLeer(o[k])) fehlt.push(k+' fehlt'); });
      if(!Array.isArray(o.risiken)||!o.risiken.length||!liste(o.risiken)) fehlt.push('risiken duerfen bei einer Empfehlung nicht leer sein (Pflichtfeld Risiko)');
      if(!Array.isArray(o.alternativen)||!o.alternativen.length||!liste(o.alternativen)) fehlt.push('alternativen fehlen');
    }
    if(RG&&anf.eigene&&anf.eigene.woerter&&anf.eigene.woerter.length){
      var sichtbar=[o.ergebnis,o.empfehlung,o.begruendung,o.chance,o.quellenlage,Array.isArray(o.alternativen)?o.alternativen.join(' '):'',o.aktion||''].filter(function(x){ return typeof x==='string'; }).join(' \n ');
      var bad=RG.verboteneWoerter(anf.eigene, sichtbar);
      if(bad.length) fehlt.push('die Antwort enthaelt verbotene Woerter ('+bad.join(', ')+'): formuliere ohne sie, so verlangt es die Regel von Ondo');
    }
    return { ok:fehlt.length===0, fehlt:fehlt };
  }
  function nachforderung(anf, vorher, fehlt){
    return vertragAuftrag(anf)+'\n\nDEINE LETZTE ANTWORT ERFUELLTE DEN VERTRAG NICHT. Der Core hat gepruefte Maengel gefunden:\n- '+fehlt.join('\n- ')+
      '\nLetzte Antwort:\n'+String(vorher).slice(0,2000)+'\nAntworte jetzt vollstaendig im geforderten JSON-Schema.';
  }
  /* Vertrauen: die Angabe der KI ist nur eine Behauptung. Ohne Nachpruefung hoechstens MITTEL; mit Aussetzer in der Pruefung nicht hoeher als die KI selbst sagt. */
  function deckeln(o, anf){
    var gruende=o.vertrauen_gruende.map(function(g){ var t=String(g).trim().replace(/^−/,'-'); return t.charAt(0)+' (Angabe der KI)'+t.slice(1); });
    var stufe=o.vertrauen, nachgeprueft=!!(anf&&anf.nachgeprueft);
    if(!nachgeprueft && stufe==='HOCH'){ stufe='MITTEL'; gruende.push('- nur eine KI, vom Core nicht auf einem zweiten Weg nachgeprueft: hoechstens MITTEL'); }
    if(!nachgeprueft && (!o.quellen||!o.quellen.filter(Boolean).length) && stufe==='MITTEL' && !(o.fakten&&o.fakten.length)){ stufe='NIEDRIG'; gruende.push('- weder Fakten noch Quellen genannt'); }
    gruende.unshift('+ Pflichtfelder vollstaendig, Gegenargumente genannt (vom Core geprueft)');
    return { stufe:stufe, gruende:gruende };
  }
  /* Regeln NACH der Antwort (Architektur Abschnitt 5): Code, nicht Prompt. Einsatz kappen; jede Aktion braucht Freigabe durch den Menschen. */
  function regelnPruefen(o, werte, eigene){
    var hinweise=[], freigabe=false, verboten=false;
    if(o&&o.einsatz!=null && String(o.einsatz).trim()!=='' && werte && RG){
      var e=Number(o.einsatz), neu=RG.einsatzBegrenzen(werte, e);
      if(neu!==e){ hinweise.push('Einsatz von '+o.einsatz+' auf '+neu+' gekappt (Regel: Hoechster Einsatz je Wette '+werte.maxEinsatz+')'); o.einsatz=neu; }
    }
    if(o&&nichtLeer(o.aktion)){
      var stufe=RG?RG.aktionStufe(eigene, o.aktion):'mit Freigabe';
      if(stufe==='verboten'){ verboten=true; hinweise.push('Die Aktion "'+o.aktion+'" ist nach deinen Regeln verboten: der Core schlaegt sie nicht vor'); o.aktion=null; }
      else if(stufe==='mit Freigabe'){ freigabe=true; hinweise.push('Die Aktion "'+o.aktion+'" fuehrt der Core nicht selbst aus: sie braucht deine Freigabe'); }
      /* frei: der Core zeigt sie ohne Freigabe-Hinweis. Er fuehrt trotzdem nichts selbst aus, ausser ein Fachmodul haengt sich ausdruecklich daran. */
    }
    return { hinweise:hinweise, freigabeNoetig:freigabe, aktionVerboten:verboten };
  }
  /* Nachpruefung durch den Core auf einem ZWEITEN Weg (Architektur Abschnitt 3): Nur wenn die KI HOCH behauptet und der Core es wegen fehlender Nachpruefung auf MITTEL gedeckelt hat,
     fragt der Core eine ANDERE KI nach demselben Vertrag und vergleicht selbst: dieselben Zahlen (mindestens eine) und dieselbe Aktion -> HOCH ist erlaubt. Verschieden -> NIEDRIG
     (meine zwei Wege widersprechen sich). Ohne Zahlen kann der Core Text nicht selbst vergleichen: dann bleibt es bei MITTEL. Keine zweite KI oder Vertrag nicht erfuellt: MITTEL, Grund genannt.
     Rueckgabe { gemacht, ergebnis:'bestaetigt'|'widerspruch', grund }. Veraendert a. */
  function zahlenMenge(a){
    var t=[a.ergebnis,a.empfehlung].filter(function(s){ return typeof s==='string'; }).join(' '), o={};
    (String(t).replace(/\d+(?:\.\d{3})+(?!\d)/g, function(m){ return /^[1-9]\d{0,2}(?:\.\d{3})+$/.test(m)?m.replace(/\./g,''):m; }).match(/\d+(?:[.,]\d+)?/g)||[]).forEach(function(z){ o[z.replace(',','.')]=1; });  /* Tausenderpunkt wie in sprache_ki.js zahlTausender */
    return Object.keys(o).sort();
  }
  function aktionNorm(a){ return nichtLeer(a.aktion)?String(a.aktion).trim().toLowerCase():''; }
  async function nachpruefen(kette, anf, a, name, o){
    if(!a||a.vertrauenKI!=='HOCH'||a.vertrauen==='HOCH'||a.nachgeprueft) return { gemacht:false, grund:'nicht noetig' };
    var za=zahlenMenge(a); if(!za.length) return { gemacht:false, grund:'keine Zahlen: Text kann der Core nicht selbst vergleichen' };
    var andere=(kette||[]).filter(function(u){ return u.name!==name; });
    if(!andere.length) return { gemacht:false, grund:'keine zweite KI in der Kette' };
    var v2=await fragen(andere, Object.assign({}, anf, { nachgeprueft:false }), o);
    if(!v2.ok) return { gemacht:false, grund:'keine zweite KI hat den Vertrag erfuellt' };
    var zb=zahlenMenge(v2.antwort), gleich=(za.join('|')===zb.join('|')&&aktionNorm(a)===aktionNorm(v2.antwort));
    if(gleich){
      a.vertrauen='HOCH'; a.nachgeprueft=true;
      a.vertrauenGruende=a.vertrauenGruende.filter(function(g){ return !/^- nur eine KI, vom Core nicht auf einem zweiten Weg/.test(g); });
      a.vertrauenGruende.push('+ zweite KI ('+v2.name+') hat unabhaengig nach demselben Vertrag geantwortet und nennt dieselben Zahlen'+(aktionNorm(a)?' und dieselbe Aktion':'')+' (vom Core verglichen)');
      return { gemacht:true, ergebnis:'bestaetigt', name:v2.name };
    }
    a.vertrauen='NIEDRIG';
    a.vertrauenGruende.push('- meine zwei Wege widersprechen sich: '+name+' nennt '+(za.join(', ')||'keine Zahl')+', '+v2.name+' nennt '+(zb.join(', ')||'keine Zahl')+(aktionNorm(a)!==aktionNorm(v2.antwort)?' (und eine andere Aktion)':''));
    return { gemacht:true, ergebnis:'widerspruch', name:v2.name };
  }
  /* Begruendung aus Dingen, die der Core selbst im Code festgestellt hat; keine Zahl und kein Urteil von der KI uebernommen. */
  function coreBegruendung(a){
    var z=[];
    z.push('Vertrauen '+a.vertrauen+(a.vertrauenKI&&a.vertrauenKI!==a.vertrauen?' (die KI sagte '+a.vertrauenKI+', ich habe es begrenzt)':''));
    z.push(a.nachgeprueft?'ein zweiter Weg hat dieselben Zahlen geliefert':'ein zweiter Weg hat es nicht bestaetigt');
    z.push('alle Zahlen im Text stammen aus meinem Wissen');
    if(a.quoteOffen) z.push('die Quote ist nicht geprueft, den Wert kann ich nicht beurteilen');
    var r=(a.regelHinweise||[]).length; z.push(r?(r+' Regel-Hinweis'+(r>1?'e':'')+' (siehe unten)'):'keine Regel hat eingegriffen');
    return z;
  }
  /* Antwort fuer den Menschen: Ergebnis, Vertrauensstufe mit Begruendungszeilen, Gegenargumente, Risiken */
  function anzeigen(a){
    var z=[a.ergebnis];
    if(a.perspektiven&&a.perspektiven.length) a.perspektiven.forEach(function(p){ z.push(p.name+': '+p.aussage); });
    if(a.empfehlung){   /* Ondo 7.12.: der Core denkt, die KI formuliert. Die Begruendung des Core steht aus Gemessenem, der Text der KI ist gekennzeichnet. */
      z.push('Empfehlung: '+a.empfehlung);
      z.push('Meine Begruendung (nur aus dem, was ich selbst geprueft habe): '+coreBegruendung(a).join('; '));
      z.push('Sichtweise der KI (ich habe nur ihre Zahlen geprueft): '+a.begruendung+' | Chance: '+a.chance+' | Quellenlage: '+a.quellenlage);
    }
    z.push('Gegenargumente: '+a.gegenargumente.join('; '));
    if(a.risiken&&a.risiken.length) z.push('Risiken: '+a.risiken.join('; '));
    if(a.alternativen&&a.alternativen.length) z.push('Alternativen: '+a.alternativen.join('; '));
    z.push('Vertrauen: '+a.vertrauen);
    a.vertrauenGruende.forEach(function(g){ z.push(g); });
    (a.regelHinweise||[]).forEach(function(h){ z.push('! '+h); });
    return z.join('\n');
  }
  /* Der Vertrag. anf: { aufgabe, kontext, regeln, regelwerte, modus:'schnell'|'tiefenanalyse', art:'antwort'|'entscheidung', maxZeichen, nachgeprueft, ausser }.
     o: { ms, bericht, pause }. Rueckgabe { ok:true, antwort, name, text } oder { ok:false, abgelehnt:true, gruende:[...] }. */
  async function fragen(kette, anf, o){
    o=o||{}; anf=Object.assign({ modus:'schnell', art:'antwort' }, anf||{}); if(!anf.eigene&&RG) anf.eigene=RG.eigeneStandard();
    var ms=o.ms||12000, bericht=o.bericht||[], reihe=reihenfolge(kette, anf.ausser), gruende=[];
    var erkannt=false;   /* Decision Layer: der Core hat in der ANTWORT eine Empfehlung erkannt, die nicht als Entscheidung angefragt war */
    for(var i=0;i<reihe.length;i++){
      var u=reihe[i], letzte='', ob=null, pr=null, versuch=0;
      try{
        for(versuch=0; versuch<2; versuch++){
          var text=await einzeln(u, versuch===0?vertragAuftrag(anf):nachforderung(anf, letzte, pr.fehlt), ms, o.pause);
          letzte=String(text==null?'':text); ob=antwortLesen(letzte); pr=pruefenAntwort(ob, anf);
          if(pr.ok && anf.art!=='entscheidung' && empfehlungAntwort(ob)){
            anf=Object.assign({}, anf, { art:'entscheidung' }); erkannt=true; pr=pruefenAntwort(ob, anf);
            if(!pr.ok) pr.fehlt.unshift('das ist eine Empfehlung: sie braucht alle Pflichtfelder des Decision Layers (empfehlung, begruendung, chance, risiken, alternativen, quellenlage)');
          }
          if(pr.ok) break;
        }
        if(!pr.ok){ var g=u.name+': Vertrag nicht erfuellt ('+pr.fehlt.join('; ')+')'; gruende.push(g); bericht.push({ name:u.name, ergebnis:'Vertrag nicht erfuellt nach Nachforderung: '+pr.fehlt.join('; ') }); continue; }
        var d=deckeln(ob, anf), rp=regelnPruefen(ob, anf.regelwerte, anf.eigene);
        var a={ ergebnis:ob.ergebnis.trim(), fakten:ob.fakten, annahmen:ob.annahmen, gegenargumente:ob.gegenargumente, risiken:ob.risiken, quellen:ob.quellen,
          vertrauen:d.stufe, vertrauenKI:ob.vertrauen, nachgeprueft:!!anf.nachgeprueft, vertrauenGruende:d.gruende, perspektiven:ob.perspektiven||null, einsatz:(ob.einsatz!=null&&String(ob.einsatz).trim()!=='')?ob.einsatz:null, aktion:nichtLeer(ob.aktion)?ob.aktion:null,
          regelHinweise:rp.hinweise, freigabeNoetig:rp.freigabeNoetig, aktionVerboten:rp.aktionVerboten, nachgefordert:versuch>0 };
        a.decisionLayer=(anf.art==='entscheidung'); a.empfehlungErkannt=erkannt;
        if(anf.art==='entscheidung'){ a.empfehlung=ob.empfehlung; a.begruendung=ob.begruendung; a.chance=ob.chance; a.alternativen=ob.alternativen; a.quellenlage=ob.quellenlage; }
        bericht.push({ name:u.name, ergebnis:'Vertrag erfuellt'+(versuch>0?' (nach Nachforderung)':'')+(erkannt?' | Empfehlung in der Antwort erkannt, Decision-Layer-Pflichtfelder geprueft':'') });
        return { ok:true, antwort:a, name:u.name, text:anzeigen(a) };
      }catch(e){ gruende.push(u.name+': ausgefallen ('+(e&&e.message||e)+')'); bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
    }
    return { ok:false, abgelehnt:true, gruende:gruende.length?gruende:['keine KI in der Kette'] };
  }

  return { STUFEN:STUFEN, mitZeit:mitZeit, einzeln:einzeln, roh:roh, aufgabe:aufgabe, reihenfolge:reihenfolge, vertragAuftrag:vertragAuftrag, antwortLesen:antwortLesen,
           pruefenAntwort:pruefenAntwort, empfehlungFrage:empfehlungFrage, empfehlungAntwort:empfehlungAntwort, deckeln:deckeln, regelnPruefen:regelnPruefen, regelnText:regelnText, anzeigen:anzeigen, coreBegruendung:coreBegruendung, fragen:fragen, nachpruefen:nachpruefen, zahlenMenge:zahlenMenge, feldListe:feldListe };
});
