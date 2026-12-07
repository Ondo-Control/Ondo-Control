/* ===================================================================================
   ONDO CORE - Spielfehler lernen (Ondo 7.12.2026: "Ich habe ein Spiel aus den Zahlen XX und Parameter YY falsch eingeschaetzt ...").
   Der Core vergleicht jede vorab abgelegte Prognose (prognose_archiv.js) mit dem Ergebnis und merkt Fehler SELBST, ohne KI:
     - Fehlerarten (fest im Code, lehren.js FEHLERARTEN): spiel-ueberraschung, spiel-sicher-falsch, spiel-tore-daneben,
       kalibrierung-band-abweicht, ergebnis-nicht-zuordenbar, prognose-nicht-moeglich.
     - Ein einzelnes Spiel beweist nichts. Darum sucht der Core aehnliche bewertete Spiele (Abstand der Zahlen in Streuungen)
       und leitet nur dann eine Lehre mit Korrektur ab, wenn die Abweichung dort belegt ist (z >= 1,96, mindestens 8 Spiele).
     - Die Lehre nennt die Zahlen (Lage), den Parameterstand und die Korrektur; Status zuerst "kandidat".
     - Kommt eine aehnliche Lage wieder, prueft der Core, ob die Zahlen passen oder ob es ein ganz anderer Fall ist.
       Passt sie und der Fehler ist gleich, meldet er "moegliches Muster"; ein anderer Ausgang in dieser Lage zaehlt als Gegenbeleg.
     - Wirken darf die Korrektur erst, wenn sie an neuen Spielen (nach dem Anlegen der Lehre) besser war als ohne
       (lehren.js pruefenAnNeuen: mindestens 20 Spiele, z nach Sicherheitsstufe). Alles andere bleibt Kandidat.
   Reine Funktionen: keine Uhr (heute kommt vom Aufrufer), kein Netz, deterministisch.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('./lehren.js'));
  else wurzel.OndoSpielfehler=fabrik(wurzel.OndoLehren);
})(this, function(LH){
  var AUSG=['Heimsieg','Remis','Auswaertssieg'];
  var K={ UEBERRASCHUNG:0.20, SICHER:0.60, TORE:2.5, BAND_PUNKTE:10, BAND_MIN:30, OFFEN_TAGE:7, AEHNLICH:0.6, MIN_NACHBARN:8, Z_LEHRE:1.96, DAEMPFUNG:20 };
  function r3(x){ return Math.round(x*1000)/1000; }
  function de(x, st){ return (Math.round(x*Math.pow(10,st||1))/Math.pow(10,st||1)).toString().replace('.',','); }
  function tageDazu(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
  function ausgangIndex(e){ return e&&e.ergebnis?AUSG.indexOf(e.ergebnis.ausgang):-1; }
  function argmax(p){ return p[0]>=p[1]&&p[0]>=p[2]?0:(p[2]>=p[1]?2:1); }
  function pBasis(e){ return e.pRoh||e.p; }                    /* Prognose ohne Lehre (falls eine Lehre schon eingerechnet wurde) */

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
  function hervor(x, st){   /* die drei Zahlen, die am weitesten vom Durchschnitt abweichen */
    return Object.keys(st.streuung).filter(function(k){ return typeof x[k]==='number'; }).map(function(k){ return { k:k, z:(x[k]-st.mittel[k])/st.streuung[k] }; })
      .sort(function(a,b){ return Math.abs(b.z)-Math.abs(a.z); }).slice(0,3).map(function(o){ return o.k+' '+(o.z>=0?'+':'')+de(o.z,1)+' Streuungen (Wert '+de(x[o.k],2)+')'; }).join('; ');
  }

  /* Welche Fehlerarten treffen auf dieses bewertete Spiel zu? (nur Messung, kein Urteil) */
  function erkennen(e){
    var i=ausgangIndex(e), arten=[]; if(i<0||!e.p) return arten;
    var p=pBasis(e);
    if(p[i]<K.UEBERRASCHUNG) arten.push('spiel-ueberraschung');
    var t=argmax(p); if(p[t]>=K.SICHER && t!==i) arten.push('spiel-sicher-falsch');
    if(e.erwTore && e.ergebnis.tore){ var t2=e.ergebnis.tore.split(':'), ist=Number(t2[0])+Number(t2[1]), soll=Number(e.erwTore.heim)+Number(e.erwTore.gast); if(isFinite(ist)&&isFinite(soll)&&Math.abs(ist-soll)>=K.TORE) arten.push('spiel-tore-daneben'); }
    return arten;
  }
  /* Der Fall, an dem eine Lehre mit Korrektur ansetzt: Ausgang i und die Richtung (+1: ich war zu niedrig, -1: ich war zu hoch). */
  function fall(art, e){ var p=pBasis(e), i=ausgangIndex(e); if(art==='spiel-ueberraschung') return { i:i, richtung:1 }; if(art==='spiel-sicher-falsch') return { i:argmax(p), richtung:-1 }; return null; }

  function statistik(pl, x, sd, i, ohneKey){
    var n=0, sp=0, sa=0, v=0; pl.forEach(function(z){ if(z.key===ohneKey) return; if(abstand(x, z.x, sd)>K.AEHNLICH) return; n++; sp+=z.p[i]; sa+=(z.i===i?1:0); v+=z.p[i]*(1-z.p[i]); });
    var diff=sa-sp; return { n:n, behauptet:n?sp/n:null, echt:n?sa/n:null, z:v>0?diff/Math.sqrt(v):0, delta:n?(diff/n)*n/(n+K.DAEMPFUNG):0 };
  }
  function korrigiert(p, i, delta){
    var q=p.slice(), neu=Math.min(0.97, Math.max(0.01, p[i]+delta)), rest=1-neu, andere=0; for(var j=0;j<3;j++) if(j!==i) andere+=p[j];
    for(var j2=0;j2<3;j2++) q[j2]= j2===i?neu:(andere>0?p[j2]*rest/andere:rest/2);
    return q;
  }
  function brier(p, i){ var s=0; for(var j=0;j<3;j++) s+=Math.pow(p[j]-(j===i?1:0),2); return s; }

  function lehrenMitLage(g){ return LH.alle(g).filter(function(l){ return l.quelle==='spiele' && l.lage && l.korrektur && l.status!=='verworfen'; }); }
  function runden(x){ var o={}; Object.keys(x).forEach(function(k){ if(typeof x[k]==='number') o[k]=r3(x[k]); }); return o; }

  function neueLehre(g, key, e, art, pl, st, heute){
    var f=fall(art, e); if(!f) return null;
    var s=statistik(pl, e.x, st.streuung, f.i, key);
    if(s.n<K.MIN_NACHBARN || Math.abs(s.z)<K.Z_LEHRE || (s.delta>0?1:-1)!==f.richtung) return { grund:'keine belegte Abweichung (aehnliche Spiele: '+s.n+', z='+de(s.z,2)+')' };
    var a=AUSG[f.i], pc=Math.round(pBasis(e)[f.i]*100), d=Math.abs(s.delta), dpp=de(d*100,1);
    var mitte=runden(e.x), spiel=e.heim+' gegen '+e.gast+' ('+e.liga+', '+e.datum+')';
    var neu=LH.ausSpielen(g, {
      fehler:'Ich habe das Spiel '+spiel+' aus den Zahlen ('+hervor(e.x, st)+') und dem Parameterstand "'+(e.lagenStand||'unbekannt')+'" falsch eingeschaetzt: '+a+' hatte bei mir '+pc+' Prozent'+(f.richtung>0?', trat aber ein':', ich war mir sicher, und es kam anders')+'.',
      ursache:'In '+s.n+' aehnlichen bewerteten Spielen lag mein Wert fuer '+a+' im Schnitt bei '+de(s.behauptet*100,1)+' Prozent, tatsaechlich trat er in '+de(s.echt*100,1)+' Prozent ein (z='+de(s.z,2)+'). In dieser Lage fehlt mir Information, oder meine Gewichte sind verschoben.',
      lehre:'Nach Pruefung der Ergebnisse gilt fuer aehnliche Situationen: '+a+' um '+dpp+' Prozentpunkte '+(f.richtung>0?'hoeher':'niedriger')+' ansetzen. Zahlen AA = Lage wie oben (Abstand hoechstens '+de(K.AEHNLICH,1)+' Streuungen), Parameter BB = Korrektur '+(f.richtung>0?'+':'-')+dpp+' Punkte auf '+a+'.',
      verhalten:'Kommt eine aehnliche Situation, pruefe ich zuerst sorgfaeltig, ob die Zahlen zu dieser Lage passen oder ob es ein ganz anderer Fall ist. Passt sie wieder, melde ich: moegliches Muster. Die Korrektur wirkt erst, wenn sie an mindestens 20 neuen Spielen besser war als ohne.',
      schluessel:'spiel:'+art+':'+key, wenn:'',
      lage:{ mitte:mitte, schwelle:K.AEHNLICH, streuung:Object.keys(st.streuung).reduce(function(o,k){ o[k]=r3(st.streuung[k]); return o; },{}) },
      korrektur:{ ausgang:f.i, delta:f.richtung*d, n:s.n, z:r3(s.z) }, beispiele:[key], parameter:e.lagenStand||'', automatisch:true
    }, pl.filter(function(z){ return abstand(e.x, z.x, st.streuung)<=K.AEHNLICH; }).slice(0,Math.max(1,s.n)).map(function(){ return {}; }));
    var b=Object.assign({}, neu.inhalt.beleg, { abDatum:heute, passt:0, gegen:0, muster:false });
    LH.aendernInhalt(g, neu.id, { beleg:b });
    return { nr:neu.id, text:'Neue Lehre Nr. '+neu.id+' (Kandidat): '+a+' in aehnlichen Lagen um '+dpp+' Punkte '+(f.richtung>0?'hoeher':'niedriger')+', belegt an '+s.n+' Spielen.' };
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
            if(l.korrektur.ausgang===f.i && Math.sign(l.korrektur.delta)===f.richtung) treffer={ l:l, a:a }; else gegen={ l:l, a:a };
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

  /* Pruefung an NEUEN Spielen: nur Archivspiele, die nach dem Anlegen der Lehre abgelegt wurden und in ihrer Lage liegen. Setzt Status ueber lehren.js. */
  function pruefen(g, archiv){
    var aus=[];
    lehrenMitLage(g).forEach(function(l){
      var ab=l.beleg.abDatum||''; var ev=[];
      Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k], i=ausgangIndex(e); if(i<0||!e.x||!(e.erstelltAm>ab)) return;
        if(abstand(e.x, l.lage.mitte, l.lage.streuung)>(l.lage.schwelle||K.AEHNLICH)) return;
        var p=pBasis(e); ev.push({ lage:true, sicher:true, fehlerOhne:brier(p,i), fehlerMit:brier(korrigiert(p, l.korrektur.ausgang, l.korrektur.delta), i) }); });
      var vorher=l.status, r=LH.pruefenAnNeuen(g, l.nr, ev);
      aus.push({ nr:l.nr, vorher:vorher, urteil:r.urteil, n:r.n, differenz:r.differenz, hinweis:r.hinweis });
    });
    return aus;
  }
  /* Beim Rechnen einer neuen Prognose: nur Lehren mit Status "gilt" wirken, und nur wenn die Zahlen zur Lage passen. Sonst bleibt p unveraendert. */
  function anwenden(g, x, p){
    var q=p, ang=[], ande=[];
    lehrenMitLage(g).forEach(function(l){
      var a=abstand(x, l.lage.mitte, l.lage.streuung);
      if(a>(l.lage.schwelle||K.AEHNLICH)) return;
      if(l.status==='gilt'){ q=korrigiert(q, l.korrektur.ausgang, l.korrektur.delta); ang.push({ nr:l.nr, delta:l.korrektur.delta, ausgang:AUSG[l.korrektur.ausgang], abstand:r3(a) }); }
      else ande.push({ nr:l.nr, status:l.status, abstand:r3(a) });
    });
    return { p:q, angewendet:ang, nurKandidat:ande };
  }
  return { K:K, AUSG:AUSG, pool:pool, streuung:streuung, abstand:abstand, erkennen:erkennen, statistik:statistik, korrigiert:korrigiert, verarbeiten:verarbeiten, ohnePrognose:ohnePrognose, pruefen:pruefen, anwenden:anwenden, hervor:hervor };
});
