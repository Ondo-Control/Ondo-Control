/* ===================================================================================
   ONDO CORE - Spielfehler lernen (Ondo 7.12.2026: "Ich habe ein Spiel aus den Zahlen XX und Parameter YY falsch eingeschaetzt ...").
   Der Core vergleicht jede vorab abgelegte Prognose (prognose_archiv.js) mit dem Ergebnis und merkt Fehler SELBST, ohne KI:
     - Fehlerarten (fest im Code, lehren.js FEHLERARTEN): spiel-ueberraschung, spiel-sicher-falsch, spiel-tore-daneben,
       kalibrierung-band-abweicht, ergebnis-nicht-zuordenbar, prognose-nicht-moeglich.
     - Ein einzelnes Spiel beweist nichts. Darum sucht der Core aehnliche bewertete Spiele (Abstand der Zahlen in Streuungen)
       und leitet nur dann eine Lehre (Schwaeche der Logik) ab, wenn die Abweichung dort belegt ist (z >= 1,96, mindestens 8 Spiele).
     - Die Lehre haelt die LOGIK fest, nicht eine Zahl (Ondo 7.12. 13:01: sonst wuerde die falsche Logik nur versteckt): Fehlerart, die Merkmale,
       die die Lage ausmachen, die zwei moeglichen Ursachen (Gewichtung in dieser Lage falsch ODER es fehlt eine Information), das Verhalten und
       einen Pruefauftrag an die Luecken-Suche. Zahlen stehen nur als Beleg (wie viele Spiele, z-Wert). Die Prognose wird nie von Hand verschoben.
     - Kommt eine aehnliche Lage wieder, prueft der Core, ob die Zahlen passen oder ob es ein ganz anderer Fall ist.
       Passt sie und der Fehler ist gleich, meldet er "moegliches Muster"; ein anderer Ausgang in dieser Lage zaehlt als Gegenbeleg.
     - "gilt" heisst: Die Schwaeche ist an neuen Spielen (nach dem Anlegen der Lehre) in derselben Richtung wieder aufgetreten
       (lehren.js pruefenAnNeuen: mindestens 20 Spiele, z nach Sicherheitsstufe). Dann weist der Core bei jeder Prognose in dieser Lage darauf hin.
       Behoben ist die Schwaeche damit nicht: das Modell aendert nur ein BEWIESENER Ersatz der Luecken-Suche.
   Reine Funktionen: keine Uhr (heute kommt vom Aufrufer), kein Netz, deterministisch.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('./lehren.js'));
  else wurzel.OndoSpielfehler=fabrik(wurzel.OndoLehren);
})(this, function(LH){
  var AUSG=['Heimsieg','Remis','Auswaertssieg'];
  var K={ UEBERRASCHUNG:0.20, SICHER:0.60, TORE:2.5, BAND_PUNKTE:10, BAND_MIN:30, OFFEN_TAGE:7, AEHNLICH:0.6, MIN_NACHBARN:8, Z_LEHRE:1.96, KATEGORIEN_MAX:4 };
  function r3(x){ return Math.round(x*1000)/1000; }
  function de(x, st){ return (Math.round(x*Math.pow(10,st||1))/Math.pow(10,st||1)).toString().replace('.',','); }
  function tageDazu(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
  function ausgangIndex(e){ return e&&e.ergebnis?AUSG.indexOf(e.ergebnis.ausgang):-1; }
  function argmax(p){ return p[0]>=p[1]&&p[0]>=p[2]?0:(p[2]>=p[1]?2:1); }
  function pBasis(e){ return e.p; }                            /* die Prognose bleibt immer unverschoben (keine Zahlenkorrektur) */

  /* Pool: bewertete Archivspiele mit Zahlen (x) plus optional weitere bewertete Spiele { key, x, p, i } (z. B. Pruefspiele). */
  function pool(archiv, extra){
    var l=[]; Object.keys((archiv&&archiv.eintraege)||{}).forEach(function(k){ var e=archiv.eintraege[k], i=ausgangIndex(e); if(e.x && i>=0 && e.p) l.push({ key:k, x:e.x, p:pBasis(e), i:i, datum:e.datum }); });
    (extra||[]).forEach(function(z){ if(z&&z.x&&z.p&&z.i>=0) l.push(z); });
    return l;
  }
  function streuung(pl){
    var s={}, n={}; pl.forEach(function(z){ Object.keys(z.x).forEach(function(k){ var v=z.x[k]; if(typeof v!=='number'||!isFinite(v)) return; if(!s[k]) s[k]={ a:0, q:0, n:0 }; s[k].a+=v; s[k].q+=v*v; s[k].n++; }); });
    var m={}, sd={}; Object.keys(s).forEach(function(k){ var a=s[k].a/s[k].n, v=s[k].q/s[k].n-a*a; if(s[k].n>=10 && v>1e-12){ m[k]=a; sd[k]=Math.sqrt(v); } });
    return { mittel:m, streuung:sd };
  }
  /* Mittlerer Abstand in Streuungen ueber alle Zahlen, die beide haben und deren Streuung bekannt ist. */
  function abstand(a, b, sd){
    var sum=0, n=0; Object.keys(sd||{}).forEach(function(k){ if(typeof a[k]==='number'&&typeof b[k]==='number'){ sum+=Math.abs(a[k]-b[k])/sd[k]; n++; } });
    return n>=5?sum/n:Infinity;
  }
  /* die drei Merkmale, die diese Lage am staerksten vom Durchschnitt unterscheiden (nur Namen und Richtung, keine Rezeptzahlen) */
  function merkmale(x, st){
    return Object.keys(st.streuung).filter(function(k){ return typeof x[k]==='number'; }).map(function(k){ return { k:k, z:(x[k]-st.mittel[k])/st.streuung[k] }; })
      .sort(function(a,b){ return Math.abs(b.z)-Math.abs(a.z); }).slice(0,3).map(function(o){ return { name:o.k, richtung:o.z>=0?'hoch':'niedrig' }; });
  }
  function hervor(x, st){ return merkmale(x, st).map(function(m){ return m.name+' '+m.richtung; }).join(', '); }
  function kategorien(ms){ var KA=require('./fehleranalyse.js').KANDIDATEN, o=[]; ms.forEach(function(m){ var c=KA[m.name]; if(c&&o.indexOf(c)<0) o.push(c); }); return o.slice(0,K.KATEGORIEN_MAX); }

  /* Welche Fehlerarten treffen auf dieses bewertete Spiel zu? (nur Messung, kein Urteil) */
  function erkennen(e){
    var i=ausgangIndex(e), arten=[]; if(i<0||!e.p) return arten;
    var p=pBasis(e);
    if(p[i]<K.UEBERRASCHUNG) arten.push('spiel-ueberraschung');
    var t=argmax(p); if(p[t]>=K.SICHER && t!==i) arten.push('spiel-sicher-falsch');
    if(e.erwTore && e.ergebnis.tore){ var t2=e.ergebnis.tore.split(':'), ist=Number(t2[0])+Number(t2[1]), soll=Number(e.erwTore.heim)+Number(e.erwTore.gast); if(isFinite(ist)&&isFinite(soll)&&Math.abs(ist-soll)>=K.TORE) arten.push('spiel-tore-daneben'); }
    return arten;
  }
  /* Der Fall, an dem eine Lehre ansetzt: Ausgang i und die Richtung (+1: ich war zu niedrig, -1: ich war zu hoch). */
  function fall(art, e){ var p=pBasis(e), i=ausgangIndex(e); if(art==='spiel-ueberraschung') return { i:i, richtung:1 }; if(art==='spiel-sicher-falsch') return { i:argmax(p), richtung:-1 }; return null; }

  function statistik(pl, x, sd, i, ohneKey){
    var n=0, sp=0, sa=0, v=0; pl.forEach(function(z){ if(z.key===ohneKey) return; if(abstand(x, z.x, sd)>K.AEHNLICH) return; n++; sp+=z.p[i]; sa+=(z.i===i?1:0); v+=z.p[i]*(1-z.p[i]); });
    var diff=sa-sp; return { n:n, behauptet:n?sp/n:null, echt:n?sa/n:null, z:v>0?diff/Math.sqrt(v):0, richtung:diff>0?1:(diff<0?-1:0) };
  }

  function lehrenMitLage(g){ return LH.alle(g).filter(function(l){ return l.quelle==='spiele' && l.lage && l.schwaeche && l.status!=='verworfen'; }); }
  function runden(x){ var o={}; Object.keys(x).forEach(function(k){ if(typeof x[k]==='number') o[k]=r3(x[k]); }); return o; }

  function neueLehre(g, key, e, art, pl, st, heute){
    var f=fall(art, e); if(!f) return null;
    var s=statistik(pl, e.x, st.streuung, f.i, key);
    if(s.n<K.MIN_NACHBARN || Math.abs(s.z)<K.Z_LEHRE || s.richtung!==f.richtung) return { grund:'keine belegte Abweichung (aehnliche Spiele: '+s.n+', z='+de(s.z,2)+')' };
    var a=AUSG[f.i], pc=Math.round(pBasis(e)[f.i]*100), zu=f.richtung>0?'zu niedrig':'zu hoch', ms=merkmale(e.x, st), kat=kategorien(ms), mtxt=ms.map(function(m){ return m.name+' '+m.richtung; }).join(', ');
    var ursachenart=f.richtung>0?'ausgang-zu-niedrig':'sicherheit-zu-hoch';
    var spiel=e.heim+' gegen '+e.gast+' ('+e.liga+', '+e.datum+')';
    var neu=LH.ausSpielen(g, {
      fehler:'Ich habe das Spiel '+spiel+' falsch eingeschaetzt: '+a+' hatte bei mir '+pc+' Prozent'+(f.richtung>0?', trat aber ein':', ich war mir sicher, und es kam anders')+'. Die Lage war gekennzeichnet durch: '+mtxt+'. Parameterstand: "'+(e.lagenStand||'unbekannt')+'".',
      ursache:'In '+s.n+' aehnlichen bewerteten Spielen lag ich beim Ausgang '+a+' in dieselbe Richtung daneben (zu '+(f.richtung>0?'niedrig':'hoch')+', z='+de(s.z,2)+'). Das ist mehr als Zufall und deutet auf eine falsche Logik in dieser Lage. Aus den Zahlen allein kann ich zwei Ursachen nicht trennen: (1) Meine Gewichtung der Merkmale '+ms.map(function(m){ return m.name; }).join(', ')+' stimmt in dieser Lage nicht (Zusammenspiel), oder (2) mir fehlt eine Information, die diese Lage unterscheidet'+(kat.length?' (Kategorien: '+kat.join(', ')+')':'')+'.',
      lehre:'In Lagen mit diesen Merkmalen schaetze ich '+a+' systematisch '+zu+' ein. Ich behandle das als Schwaeche meiner Logik. Ich verschiebe die Prognose dafuer nicht von Hand, denn ein Zahlenpflaster wuerde die falsche Logik nur verstecken.',
      verhalten:'Kommt eine aehnliche Situation, pruefe ich zuerst sorgfaeltig, ob die Merkmale zu dieser Lage passen oder ob es ein ganz anderer Fall ist. Passt sie wieder, melde ich: moegliches Muster. Ist die Schwaeche an neuen Spielen bestaetigt, weise ich bei jeder Prognose in dieser Lage darauf hin. Die Ursache kläre ich ueber meine Luecken-Suche (Gewichtung oder fehlende Information); meine Logik aendert nur ein bewiesener Ersatz.'.replace('kläre','klaere'),
      schluessel:'spiel:'+art+':'+key, wenn:'',
      lage:{ mitte:runden(e.x), schwelle:K.AEHNLICH, streuung:Object.keys(st.streuung).reduce(function(o,k){ o[k]=r3(st.streuung[k]); return o; },{}), merkmale:ms },
      schwaeche:{ ausgang:f.i, richtung:f.richtung, n:s.n, z:r3(s.z), behauptet:r3(s.behauptet), echt:r3(s.echt) }, ursachenart:ursachenart,
      pruefauftrag:{ merkmale:ms.map(function(m){ return m.name; }), kategorien:kat, frage:'Hilft eine eigene Gewichtung fuer diese Lage (Zusammenspiel der Merkmale) oder ein zusaetzliches Merkmal aus den Kategorien? Nur ein bewiesener Ersatz darf mein Modell aendern.' },
      beispiele:[key], parameter:e.lagenStand||'', automatisch:true
    }, new Array(s.n).fill({}));
    var b=Object.assign({}, neu.inhalt.beleg, { abDatum:heute, passt:0, gegen:0, muster:false });
    LH.aendernInhalt(g, neu.id, { beleg:b });
    return { nr:neu.id, text:'Neue Lehre Nr. '+neu.id+' (Kandidat): in Lagen mit '+mtxt+' schaetze ich '+a+' systematisch '+zu+' ein, belegt an '+s.n+' Spielen. Ursache offen: Gewichtung oder fehlende Information.' };
  }

  /* Hauptlauf: neue bewertete Spiele mit Zahlen durchgehen. stand = { verarbeitet:{key:1}, band:{bandKey:n} } wird veraendert und gehoert dem Aufrufer.
     Rueckgabe { meldungen:[Text], fehler:n, einzel:n, neueLehren:n, muster:n, gegen:n }. */
  function verarbeiten(g, archiv, extra, stand, heute){
    stand.verarbeitet=stand.verarbeitet||{}; stand.band=stand.band||{};
    var ber={ meldungen:[], fehler:0, einzel:0, neueLehren:0, muster:0, gegen:0 };
    var pl=pool(archiv, extra), st=streuung(pl);
    var keys=Object.keys(archiv.eintraege).filter(function(k){ var e=archiv.eintraege[k]; return e.ergebnis && !stand.verarbeitet['b:'+k]; }).sort(function(a,b){ var x=archiv.eintraege[a].datum, y=archiv.eintraege[b].datum; return x<y?-1:x>y?1:(a<b?-1:1); });
    keys.forEach(function(k){
      var e=archiv.eintraege[k]; stand.verarbeitet['b:'+k]=1;
      erkennen(e).forEach(function(art){
        ber.fehler++;
        var f=fall(art, e), treffer=null, gegen=null;
        if(f && e.x){
          lehrenMitLage(g).forEach(function(l){
            var a=abstand(e.x, l.lage.mitte, l.lage.streuung); if(a>(l.lage.schwelle||K.AEHNLICH)) return;
            if(l.schwaeche.ausgang===f.i && l.schwaeche.richtung===f.richtung) treffer={ l:l, a:a }; else gegen={ l:l, a:a };
          });
        }
        if(treffer){
          var b=Object.assign({}, treffer.l.beleg, { anzahl:(treffer.l.beleg.anzahl||0)+1, passt:(treffer.l.beleg.passt||0)+1, muster:true });
          LH.aendernInhalt(g, treffer.l.nr, { beleg:b, beispiele:(treffer.l.beispiele||[]).concat([k]) }); ber.muster++;
          ber.meldungen.push('Aehnliche Situation wie bei Lehre Nr. '+treffer.l.nr+': Spiel '+e.heim+' gegen '+e.gast+' ('+e.datum+'), die Zahlen passen (Abstand '+de(treffer.a,2)+' Streuungen) und der Fehler ist derselbe. Wir haben vielleicht ein Muster. Es zaehlt erst nach der Pruefung an neuen Spielen.');
        } else if(gegen){
          var b2=Object.assign({}, gegen.l.beleg, { gegen:(gegen.l.beleg.gegen||0)+1 }); LH.aendernInhalt(g, gegen.l.nr, { beleg:b2 }); ber.gegen++;
          ber.meldungen.push('Spiel '+e.heim+' gegen '+e.gast+' ('+e.datum+') liegt in der Lage von Lehre Nr. '+gegen.l.nr+', aber der Fall ist anders (anderer Ausgang). Kein Muster, als Gegenbeleg gezaehlt.');
        } else if(f && e.x){
          var r=neueLehre(g, k, e, art, pl, st, heute);
          if(r && r.nr){ ber.neueLehren++; ber.meldungen.push(r.text); }
          else { ber.einzel++; LH.automatisch(g, art, e.heim+' gegen '+e.gast+' '+e.datum+(r&&r.grund?' - '+r.grund:'')); }
        } else { ber.einzel++; LH.automatisch(g, art, e.heim+' gegen '+e.gast+' '+e.datum+(e.x?'':' (ohne Zahlen im Archiv, keine Aehnlichkeitspruefung moeglich)')); }
      });
    });
    /* Kalibrierung (feste Rechnung): je Band die drei Ausgaenge als Aussagen */
    var aus=[]; Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k], i=ausgangIndex(e); if(i<0||!e.p) return; var p=pBasis(e); for(var j=0;j<3;j++) aus.push({ p:p[j]*100, eingetroffen:j===i }); });
    var kal=LH.kalibrierung(aus);
    kal.baender.forEach(function(b){
      if(b.n<K.BAND_MIN || Math.abs(b.behauptet-b.echt)<=K.BAND_PUNKTE) return;
      var bk=b.von+'-'+b.bis, letzt=stand.band[bk]||0; if(b.n<letzt+K.BAND_MIN) return; stand.band[bk]=b.n;
      LH.automatisch(g, 'kalibrierung-band-abweicht', 'Band '+bk+': behauptet '+de(b.behauptet,1)+', echt '+de(b.echt,1)+', n='+b.n); ber.fehler++;
      ber.meldungen.push('Kalibrierung: im Band '+bk+' Prozent behaupte ich '+de(b.behauptet,1)+', es trat in '+de(b.echt,1)+' Prozent ein ('+b.n+' Aussagen).');
    });
    /* Daten: Spiele ohne zugeordnetes Ergebnis */
    Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k]; if(e.ergebnis||!(tageDazu(e.datum,K.OFFEN_TAGE)<heute)||stand.verarbeitet['o:'+k]) return;
      stand.verarbeitet['o:'+k]=1; LH.automatisch(g, 'ergebnis-nicht-zuordenbar', e.liga+' '+e.datum+' '+e.heim+' gegen '+e.gast); ber.fehler++; });
    return ber;
  }
  /* Spiele ohne Prognose (aus prognose.json) */
  function ohnePrognose(g, prog, stand){
    stand.verarbeitet=stand.verarbeitet||{}; var n=0;
    (prog&&prog.spiele||[]).forEach(function(s){ if(s.prognose) return; var k='n:'+s.liga+'|'+s.datum+'|'+s.heim+'|'+s.gast; if(stand.verarbeitet[k]) return; stand.verarbeitet[k]=1;
      LH.automatisch(g, 'prognose-nicht-moeglich', s.liga+' '+s.datum+' '+s.heim+' gegen '+s.gast+(s.grund?' - '+s.grund:'')); n++; });
    return n;
  }

  /* Pruefung an NEUEN Spielen: Tritt die Schwaeche dort wieder auf? Nur Archivspiele, die nach dem Anlegen der Lehre abgelegt wurden und in ihrer Lage liegen.
     Mass je Spiel: Abweichung des Ausgangs (eingetreten minus vorhergesagt) in Richtung der Schwaeche. "gilt" = Schwaeche bestaetigt, "verworfen" = nicht wieder aufgetreten. */
  function pruefen(g, archiv){
    var aus=[];
    lehrenMitLage(g).forEach(function(l){
      var ab=l.beleg.abDatum||''; var ev=[];
      Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k], i=ausgangIndex(e); if(i<0||!e.x||!(e.erstelltAm>ab)) return;
        if(abstand(e.x, l.lage.mitte, l.lage.streuung)>(l.lage.schwelle||K.AEHNLICH)) return;
        var p=pBasis(e), d=l.schwaeche.richtung*((i===l.schwaeche.ausgang?1:0)-p[l.schwaeche.ausgang]);
        ev.push({ lage:true, sicher:true, fehlerOhne:d, fehlerMit:0 }); });
      var vorher=l.status, r=LH.pruefenAnNeuen(g, l.nr, ev);
      aus.push({ nr:l.nr, vorher:vorher, urteil:r.urteil, n:r.n, differenz:r.differenz, hinweis:r.hinweis });
    });
    return aus;
  }
  /* Beim Rechnen einer neuen Prognose: p bleibt UNVERAENDERT. Bei Lehren mit Status "gilt" (Schwaeche bestaetigt), deren Lage passt, kommt ein Hinweis zur Prognose. */
  function hinweise(g, x){
    var h=[], ande=[];
    lehrenMitLage(g).forEach(function(l){
      var a=abstand(x, l.lage.mitte, l.lage.streuung);
      if(a>(l.lage.schwelle||K.AEHNLICH)) return;
      if(l.status==='gilt') h.push({ nr:l.nr, ausgang:AUSG[l.schwaeche.ausgang], richtung:l.schwaeche.richtung, abstand:r3(a), text:'Lage mit bestaetigter Schwaeche (Lehre Nr. '+l.nr+'): '+AUSG[l.schwaeche.ausgang]+' schaetze ich hier systematisch '+(l.schwaeche.richtung>0?'zu niedrig':'zu hoch')+' ein. Die Zahl ist nicht korrigiert.' });
      else ande.push({ nr:l.nr, status:l.status, abstand:r3(a) });
    });
    return { hinweise:h, nurKandidat:ande };
  }
  return { K:K, AUSG:AUSG, pool:pool, streuung:streuung, abstand:abstand, erkennen:erkennen, statistik:statistik, verarbeiten:verarbeiten, ohnePrognose:ohnePrognose, pruefen:pruefen, hinweise:hinweise, hervor:hervor, merkmale:merkmale };
});
