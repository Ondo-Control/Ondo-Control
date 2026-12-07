/* ===================================================================================
   ONDO CORE - Lehren (Ondo 7.12.2026: "Gedaechtnis ist fuer das Lernen essenziell").
   Eine Lehre haelt fest: Fehler, Ursache, Lehre, Verhalten danach, Beleg und Status (kandidat | gilt | verworfen).
   Zwei Quellen: "spiele" (aus sicher bewerteten Spielen, Wirkung erst nach Pruefung an neuen Spielen) und
   "core" (aus Fehlern des Core selbst, Ondo entscheidet im Menue ueber den Status).
   Der Core sucht passende Lehren vor einer Antwort selbst heraus (passende), wendet nur Lehren mit Status "gilt" an
   und meldet Rueckfaelle (derselbe Fehler trotz Lehre). Kalibrierung in Baendern und der Vergleich mit/ohne Lehre sind feste Rechnung im Code.
   Die Lehren liegen im Gedaechtnis (Typ "lehre", gedaechtnis.js), mit dessen Pruefsummen-Kette.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik();
  else wurzel.OndoLehren=fabrik();
})(this, function(){
  var STATUS=['kandidat','gilt','verworfen'], QUELLEN=['spiele','core'];
  var BAENDER=[[1,49],[50,59],[60,69],[70,79],[80,89],[90,99]];
  var Z={ 90:1.2816, 95:1.6449, 99:2.3263 };
  function norm(s){ return String(s==null?'':s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/\s+/g,' ').trim(); }
  function woerter(w){ if(Array.isArray(w)) return w.map(norm).filter(Boolean); return String(w==null?'':w).split(/[;,\n]/).map(norm).filter(Boolean); }
  /* Eine Bewertung zaehlt nur, wenn sie sicher ist: nicht geparkt und von den Schiedsrichtern einstimmig (Architektur 1c, Auflage Observation Layer). */
  function istSicher(e){ return !!e && !e.geparkt && !e.refEinigkeit; }

  /* Kalibrierung in Baendern (wie Beta, STAND.md): je Band behauptet gegen echt; Abweichung gewichtet; dazu Brier. aussagen: [{p:0..100, eingetroffen:bool, geparkt?, refEinigkeit?}] */
  function kalibrierung(aussagen){
    var l=(aussagen||[]).filter(function(a){ return istSicher(a) && typeof a.p==='number' && a.p>=1 && a.p<=99 && typeof a.eingetroffen==='boolean'; });
    var b=BAENDER.map(function(r){ return { von:r[0], bis:r[1], n:0, behauptet:0, echt:0 }; }), brier=0;
    l.forEach(function(a){ var i=BAENDER.findIndex(function(r){ return a.p>=r[0] && a.p<=r[1]+0.999; }); if(i<0) return; b[i].n++; b[i].behauptet+=a.p; b[i].echt+=a.eingetroffen?1:0; brier+=Math.pow(a.p/100-(a.eingetroffen?1:0),2); });
    var summe=0;
    b.forEach(function(x){ if(x.n){ x.behauptet=x.behauptet/x.n; x.echt=100*x.echt/x.n; summe+=x.n*Math.abs(x.behauptet-x.echt); } });
    return { n:l.length, baender:b, abweichung:l.length?summe/l.length:null, brier:l.length?brier/l.length:null, ausgeschlossen:(aussagen||[]).length-l.length };
  }

  /* Pruefung an neuen Spielen: events [{lage:bool, sicher:bool, fehlerMit, fehlerOhne}] (Fehler = Brier-Anteil des Spiels). Nur Spiele, in denen die Lage vorlag und die sicher bewertet sind. */
  function bewerten(events, opt){
    opt=opt||{}; var min=opt.min||20, sich=opt.sicherheit||95, krit=Z[sich]||Z[95];
    var d=(events||[]).filter(function(e){ return e && e.lage && e.sicher!==false && typeof e.fehlerMit==='number' && typeof e.fehlerOhne==='number'; }).map(function(e){ return e.fehlerOhne-e.fehlerMit; });
    var n=d.length, m=n?d.reduce(function(a,x){ return a+x; },0)/n:0;
    var v=n>1?d.reduce(function(a,x){ return a+Math.pow(x-m,2); },0)/(n-1):0, sd=Math.sqrt(v), z=sd>0?m/(sd/Math.sqrt(n)):(m>0?Infinity:0);
    var urteil='offen';
    if(n>=min){ if(m<=0) urteil='verworfen'; else if(z>=krit) urteil='gilt'; }
    return { n:n, differenz:m, z:isFinite(z)?z:null, min:min, sicherheit:sich, urteil:urteil, hinweis:n<min?('erst '+n+' von '+min+' noetigen Spielen mit dieser Lage'):null };
  }

  function lesen(g){ /* neueste Fassung je Nummer, geordnet */ return g.lesen('lehre'); }
  function zeile(e){ var i=e.inhalt; return { nr:e.id, fehler:i.fehler, ursache:i.ursache, lehre:i.lehre, verhalten:i.verhalten, wenn:woerter(i.wenn), schluessel:i.schluessel||'', quelle:i.quelle, status:i.status, beleg:i.beleg||{}, rueckfaelle:i.rueckfaelle||0, automatisch:!!i.automatisch, lage:i.lage||null, schwaeche:i.schwaeche||null, ursachenart:i.ursachenart||'', pruefauftrag:i.pruefauftrag||null, beispiele:i.beispiele||[], parameter:i.parameter||'' }; }
  function alle(g){ return lesen(g).map(zeile); }
  function inhaltNeu(f){
    ['fehler','ursache','lehre','verhalten'].forEach(function(k){ if(f[k]==null||String(f[k]).trim()==='') throw new Error('Feld fehlt: '+k+' (lehre)'); });
    var q=f.quelle||'core'; if(QUELLEN.indexOf(q)<0) throw new Error('Quelle muss spiele oder core sein');
    return { fehler:String(f.fehler).trim(), ursache:String(f.ursache).trim(), lehre:String(f.lehre).trim(), verhalten:String(f.verhalten).trim(), wenn:woerter(f.wenn).join('; '), schluessel:norm(f.schluessel||''), quelle:q, status:'kandidat', beleg:{ anzahl:Number(f.anzahl)||1, geprueft:0, differenz:null, z:null }, rueckfaelle:0, automatisch:!!f.automatisch, lage:f.lage||null, schwaeche:f.schwaeche||null, ursachenart:String(f.ursachenart||''), pruefauftrag:f.pruefauftrag||null, beispiele:f.beispiele||[], parameter:String(f.parameter||'') };
  }
  function eintragen(g, f){ return g.schreiben('lehre', inhaltNeu(f||{})); }
  /* Lehre aus Spielen: nur aus sicher bewerteten. Ohne ein sicheres Spiel entsteht nichts. */
  function ausSpielen(g, f, spiele){
    var sicher=(spiele||[]).filter(istSicher); if(!sicher.length) throw new Error('Keine sicher bewertete Grundlage (geparkte oder uneinige Bewertungen zaehlen nicht)');
    return eintragen(g, Object.assign({}, f, { quelle:'spiele', anzahl:sicher.length }));
  }
  function suchen(g, nr){ var r=null; lesen(g).forEach(function(e){ if(e.id===Number(nr)) r=e; }); if(!r) throw new Error('Lehre Nr. '+nr+' gibt es nicht'); return r; }
  function aendernInhalt(g, nr, f){ var e=suchen(g, nr); return g.aendern(e.id, Object.assign({}, e.inhalt, f)); }
  /* Status setzt Ondo (Menue). Lehren aus Spielen duerfen nur ueber die Pruefung auf "gilt" -- ausser Ondo setzt es ausdruecklich (mitOndo). */
  function statusSetzen(g, nr, status, mitOndo){
    if(STATUS.indexOf(status)<0) throw new Error('Status: kandidat, gilt oder verworfen');
    var e=suchen(g, nr);
    if(status==='gilt' && e.inhalt.quelle==='spiele' && !mitOndo && !(e.inhalt.beleg&&e.inhalt.beleg.urteil==='gilt')) throw new Error('Diese Lehre stammt aus Spielen und wirkt erst nach bestandener Pruefung an neuen Spielen');
    return aendernInhalt(g, nr, { status:status });
  }
  /* Pruefung an neuen Spielen anwenden: schreibt das Ergebnis in den Beleg und setzt den Status (nur bei Lehren aus Spielen). */
  function pruefenAnNeuen(g, nr, events, opt){
    var e=suchen(g, nr); if(e.inhalt.quelle!=='spiele') throw new Error('Nur Lehren aus Spielen werden an Spielen geprueft; ueber Lehren aus Core-Fehlern entscheidest du im Menue');
    var r=bewerten(events, opt), st=r.urteil==='gilt'?'gilt':(r.urteil==='verworfen'?'verworfen':e.inhalt.status);
    if(r.urteil==='offen' && e.inhalt.status==='gilt') st='kandidat';   /* Messlatte nicht mehr gehalten */
    aendernInhalt(g, nr, { status:st, beleg:Object.assign({}, e.inhalt.beleg, { geprueft:r.n, differenz:r.differenz, z:r.z, urteil:r.urteil }) });
    return r;
  }
  /* Fehler gemeldet: gleicher Schluessel wie eine vorhandene Lehre -> Beleg zaehlt hoch; trat sie trotz Status "gilt" wieder auf: Rueckfall (sichtbar, Status aendert nur Ondo). */
  function fehlerMelden(g, f){
    var k=norm(f.schluessel||''), vorh=null;
    if(k) lesen(g).forEach(function(e){ if(norm(e.inhalt.schluessel||'')===k) vorh=e; });
    if(!vorh) return { neu:true, eintrag:eintragen(g, f) };
    var b=Object.assign({}, vorh.inhalt.beleg||{}); b.anzahl=(b.anzahl||0)+1;
    var rf=vorh.inhalt.status==='gilt', n=(vorh.inhalt.rueckfaelle||0)+(rf?1:0);
    aendernInhalt(g, vorh.id, Object.assign({ beleg:b, rueckfaelle:n }, f.detail!=null?{ ursache:f.ursache }:{}));
    return { neu:false, rueckfall:rf, nr:vorh.id, hinweis:rf?('Rueckfall: Fehler "'+vorh.inhalt.fehler+'" trat trotz Lehre Nr. '+vorh.id+' wieder auf. Die Lehre war zu schwach oder falsch; du entscheidest im Menue.'):null };
  }
  /* Fehler, die der Core SELBST erkennt (Ondo 7.12.: das System soll Fehler selbst merken und eintragen). Jede Art hat ihre Ursache, Lehre und ihr Verhalten fest im Code beschrieben;
     der Core traegt nur ein, was er selbst gemessen hat (Art + Beispiel), und rechnet nichts hinein. Eintrag immer als Kandidat; wirken (gilt) darf nur, was Ondo im Menue bestaetigt. */
  var FEHLERARTEN={
    'zahl-fremd':{ fehler:'Meine Antwort enthielt eine Zahl, die ich nicht belegen kann', ursache:'Mein Formulierungsweg lieferte eine Zahl ohne Beleg; erst meine Zahlenpruefung im Code hat es gefangen', lehre:'Ich zeige nur Zahlen, die ich aus meinem Wissen oder der Websuche belegen kann', verhalten:'Ich verwerfe die Antwort; bei Empfehlungen zeige ich ohne Beleg keine Empfehlung' },
    'vertrag-nicht-erfuellt':{ fehler:'Ich konnte keine Antwort liefern, die meinen Denk-Vertrag erfuellt', ursache:'Mein Formulierungsweg lieferte keine vollstaendigen Pflichtfelder oder Pflichtschritte; meine Schema-Pruefung im Code hat es gefangen', lehre:'Ich zeige nur Antworten, die meinen Vertrag erfuellen', verhalten:'Ich fordere nach, danach antworte ich auf dem Rueckfallweg mit Vertrauen NIEDRIG' },
    'keine-daten-trotz-suche':{ fehler:'Ich habe trotz gefundener Websuche-Fakten gemeldet, dass ich keine Daten habe', ursache:'Meine Fakten kamen im Formulierungsweg nicht an oder wurden nicht genutzt', lehre:'Websuche-Fakten stehen vorne in dem, was ich mitgebe, und zaehlen als Wissen', verhalten:'Ich gebe die Websuche-Antwort aus und nenne den Grund im Bericht' },
    'quote-fehlt':{ fehler:'Ich habe eine Wett-Empfehlung ohne geprueftes Quote abgegeben', ursache:'Meine Seite lieferte mir keine Quote mit Quelle und Zeitstempel', lehre:'Ohne geprueftes Quote kann ich den Wert nicht pruefen', verhalten:'Ich weise in der Antwort darauf hin und sperre nichts' },
    'spiel-ueberraschung':{ fehler:'Ich habe einem Spielausgang weniger als 20 Prozent gegeben, und er ist eingetreten', ursache:'In dieser Lage fehlte mir Information, oder es war Zufall; ein einzelnes Spiel unterscheidet das nicht', lehre:'Ein einzelnes Spiel beweist nichts; erst viele aehnliche Spiele mit derselben Abweichung zeigen eine Schwaeche', verhalten:'Ich zaehle den Fall, suche aehnliche bewertete Spiele und leite nur bei belegter Abweichung eine Lehre mit Korrektur ab' },
    'spiel-sicher-falsch':{ fehler:'Ich war mir bei einem Spiel zu 60 Prozent oder mehr sicher, und der Ausgang ist nicht eingetreten', ursache:'Meine Sicherheit in dieser Lage war groesser als die Wirklichkeit hergibt, oder es war Zufall', lehre:'Hohe Sicherheit muss sich in vielen Spielen bewaehren; sonst ist sie zu hoch', verhalten:'Ich zaehle den Fall und pruefe im Kalibrierungsband, ob meine Sicherheit insgesamt zu hoch liegt' },
    'spiel-tore-daneben':{ fehler:'Meine erwarteten Tore lagen in der Summe um 2,5 oder mehr neben dem Ergebnis', ursache:'Mein Torniveau fuer diese Paarung war zu niedrig oder zu hoch, oder es war Zufall', lehre:'Das Torniveau gehoert getrennt vom Ausgang geprueft', verhalten:'Ich zaehle den Fall und pruefe, ob dieselbe Richtung in aehnlichen Spielen oefter vorkommt' },
    'kalibrierung-band-abweicht':{ fehler:'Meine Prozentangaben in einem Band weichen um mehr als 10 Punkte von der Wirklichkeit ab (mindestens 30 Aussagen)', ursache:'Meine Wahrscheinlichkeiten in diesem Band sind systematisch zu hoch oder zu niedrig', lehre:'Ein Band mit belegter Abweichung muss korrigiert werden, bevor ich dort Prozent nenne', verhalten:'Ich melde das Band mit Zahlen und nenne dort keine Prozent ohne Hinweis, bis die Abweichung unter 10 Punkten liegt' },
    'ergebnis-nicht-zuordenbar':{ fehler:'Zu einem Spiel, das mehr als 7 Tage zurueckliegt, habe ich kein Ergebnis zugeordnet', ursache:'Das Ergebnis fehlt in meinen Daten, oder die Mannschaftsnamen passen nicht zusammen', lehre:'Ohne Ergebnis kann ich aus dem Spiel nichts lernen', verhalten:'Ich melde das Spiel mit Liga und Datum, damit Namen oder Datenquelle geprueft werden' },
    'prognose-nicht-moeglich':{ fehler:'Fuer ein kommendes Spiel konnte ich keine Prognose rechnen', ursache:'Es fehlten Daten zu einer der Mannschaften', lehre:'Spiele ohne Prognose lerne ich nicht, deshalb muss ich die Luecke zeigen', verhalten:'Ich nenne Spiel und Grund und rechne nichts hinzu' },
    'zeitueberschreitung':{ fehler:'Ein Anbieter hat in der Zeit, die ich ihm gebe, nicht geantwortet', ursache:'Der Anbieter war zu langsam oder nicht erreichbar', lehre:'Ein Anbieter, der oft zu spaet kommt, soll in der Reihenfolge weiter hinten stehen', verhalten:'Ich nehme die naechste Quelle und zaehle die Zeitueberschreitung je Anbieter' },
    'anbieter-ausfall':{ fehler:'Ein Anbieter ist bei meiner Anfrage ausgefallen', ursache:'Der Anbieter lieferte einen Fehler, keine Antwort oder war gesperrt', lehre:'Ausfaelle je Anbieter gehoeren gezaehlt, damit ich sehe, auf wen ich mich verlassen kann', verhalten:'Ich nehme die naechste Quelle und vermerke den Ausfall' },
    /* Ondo 7.12. 13:17: weitere Fehlerarten. Je Art steht die LOGIK, nie eine Zahl; Zahlen nur als Beleg im Detail. */
    'regel-missachtet':{ fehler:'Eine Regel, die ich im Code pruefen kann, hat meine Antwort veraendert oder verboten', ursache:'Mein Formulierungsweg hat die Regel nicht von sich aus eingehalten; erst meine Regelpruefung im Code hat es gefangen', lehre:'Regeln gelten vor meiner Antwort, nicht erst danach', verhalten:'Ich lasse die Regel im Code wirken, nenne sie in der Antwort und zaehle den Fall je Regelart' },
    'denkschritt-fehlt':{ fehler:'In meiner Antwort fehlte ein Schritt aus meinem Denkprozess', ursache:'Mein Formulierungsweg hat diesen Schritt ausgelassen; erst meine Schema-Pruefung im Code hat es gefangen', lehre:'Jeder Schritt meines Denkprozesses muss in der Antwort stehen, sonst zeige ich sie nicht', verhalten:'Ich verlange den fehlenden Schritt nach oder zeige die Antwort nicht, und zaehle den Fall je Schritt' },
    'nachpruefung-widerspruch':{ fehler:'Mein zweiter Weg hat einer Antwort widersprochen, die der erste Weg mit hoher Sicherheit gegeben hat', ursache:'Der erste Weg war sicherer, als seine Begruendung hergibt, oder der zweite Weg hat etwas uebersehen', lehre:'Eine hohe Sicherheit gilt erst, wenn ein zweiter Weg sie bestaetigt', verhalten:'Ich senke das Vertrauen auf NIEDRIG und zaehle den Widerspruch' },
    'selbsttest-schlaegt-an':{ fehler:'Einer meiner Selbsttests ist fehlgeschlagen', ursache:'Ein Teil von mir verhaelt sich anders, als ich es von ihm erwarte', lehre:'Ein fehlgeschlagener Selbsttest ist ein Fehler in mir, bis das Gegenteil belegt ist', verhalten:'Ich nenne den Test und zaehle, wie oft er fehlschlaegt' },
    'fehler-uebersehen':{ fehler:'Ich habe einen Fehler nicht bemerkt, den du mir danach gezeigt hast', ursache:'Mir fehlt fuer diese Fehlerart eine eigene Pruefung im Code', lehre:'Was ich nicht selbst messen kann, muss ich als Luecke fuehren, bis es eine Pruefung dafuer gibt', verhalten:'Ich trage die Fehlerart ein und schlage eine Pruefung vor, die sie kuenftig selbst findet' },
    'geldverlust':{ fehler:'Eine Wette, die auf meiner Einschaetzung beruhte, hat Geld verloren', ursache:'Ich muss pruefen, welche meiner Pruefungen gefehlt oder nicht gegriffen hat; ein einzelner Verlust beweist noch keinen Denkfehler', lehre:'Verluste zaehle ich je Ursache der Logik (Quote nicht geprueft, Vertrauen niedrig, Regel gekappt, bekannte Schwaeche), nie nach Betrag', verhalten:'Ich nenne bei jedem gemeldeten Verlust, welche Pruefung gefehlt hat, und handle nie selbst' }
  };

  function automatisch(g, art, detail, unterart){
    var k=FEHLERARTEN[art]; if(!k) throw new Error('unbekannte Fehlerart '+art);
    var d=String(detail==null?'':detail).replace(/\s+/g,' ').trim().slice(0,200);
    var u=unterart?String(unterart).replace(/\s+/g,' ').trim().slice(0,60):'';
    return fehlerMelden(g, { fehler:k.fehler+(u?' ('+u+')':''), ursache:k.ursache+(d?' (zuletzt: '+d+')':''), lehre:k.lehre, verhalten:k.verhalten, wenn:'', schluessel:'auto:'+art+(u?':'+norm(u):''), quelle:'core', automatisch:true, detail:d });
  }
  /* Ondo 7.12.2026: Der Core darf "gilt" selbst setzen, aber nur fuer Fehler, die er selbst im Code misst (automatisch, Quelle core), nach N Belegen.
     Nie fuer Lehren aus Spielen (die brauchen die Pruefung an neuen Spielen). Jede Befoerderung kommt als Meldung zurueck; im Menue jederzeit zurueckzusetzen. */
  function befoerdern(g, n){
    var min=n||3, meldungen=[];
    alle(g).forEach(function(l){
      if(l.status==='kandidat' && l.quelle==='core' && l.automatisch && !/^auto:spiel-/.test(l.schluessel) && (l.beleg.anzahl||0)>=min){   /* Spiel-Faelle sind Zufall oder Schwaeche, das entscheidet erst die Pruefung an neuen Spielen */
        aendernInhalt(g, l.nr, { status:'gilt', beleg:Object.assign({}, l.beleg, { durch:'core-automatisch ab '+min+' Belegen' }) });
        meldungen.push('Lehre Nr. '+l.nr+' ("'+l.fehler+'") gilt jetzt, weil ich den Fehler '+(l.beleg.anzahl)+' Mal selbst gemessen habe. Du kannst das im Menue zuruecksetzen.');
      }
    });
    return meldungen;
  }

  /* Vor einer Antwort: Lehren mit Status "gilt", deren Stichwoerter im Text vorkommen. */
  function passende(g, text){
    if(!g||!g.lesen) return []; var t=' '+norm(text).replace(/[^a-z0-9]+/g,' ')+' ';   /* ganze Woerter, damit "wette" nicht in "Wetter" steckt; Ondo nennt Formen einzeln (wette; wetten) */
    return alle(g).filter(function(l){ return l.status==='gilt' && l.wenn.length && l.wenn.some(function(w){ return t.indexOf(' '+w.replace(/[^a-z0-9]+/g,' ').trim()+' ')>=0; }); });
  }
  return { STATUS:STATUS, BAENDER:BAENDER, kalibrierung:kalibrierung, bewerten:bewerten, istSicher:istSicher, alle:alle, eintragen:eintragen, ausSpielen:ausSpielen, statusSetzen:statusSetzen, pruefenAnNeuen:pruefenAnNeuen, fehlerMelden:fehlerMelden, passende:passende, automatisch:automatisch, befoerdern:befoerdern, istSicher:istSicher, FEHLERARTEN:FEHLERARTEN, aendernInhalt:aendernInhalt, woerter:woerter };
});
