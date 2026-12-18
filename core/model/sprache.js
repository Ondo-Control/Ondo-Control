/* ===================================================================================
   SPRACHE (Kommunikation Stufe 1, 2.12.2026) - Kern, ohne Sprachmodell, ohne Netz, ohne Kontingent.
   Der Core versteht feste Fragearten auf Deutsch (auch mit Tippfehlern und Umschreibungen) und antwortet mit Satzvorlagen,
   die er nur aus seinen eigenen Zahlen fuellt. Regeln:
   1. Vor jeder Antwort sagt er, wie er die Frage verstanden hat ("Ich habe verstanden: ...").
   2. Bei Zweifel (zwei Deutungen fast gleich gut) fragt er zurueck, statt zu raten. Was er nicht versteht, beantwortet er nicht,
      sondern nennt, was er beantworten kann.
   3. Fehlt ihm eine Zahl, sagt er das; er erfindet nichts.
   4. Korrigiert ihn jemand, merkt er sich die Woerter dieser Frage fuer die gemeinte Frageart (Lexikon waechst, wird nie veraendert).
   Grenze: nur die Fragearten unten, nur Deutsch. Freie Sprache braucht ein Sprachmodell als Uebersetzer (naechste Stufe).
   =================================================================================== */
var STOP={ wie:1,ist:1,der:1,die:1,das:1,er:1,es:1,und:1,ich:1,du:1,mal:1,mir:1,bitte:1,noch:1,auch:1,ein:1,eine:1,den:1,dem:1,von:1,zu:1,im:1,in:1,bei:1,mein:1,dein:1,sind:1,hat:1,haben:1,bist:1,kannst:1,gib:1,sag:1,sagen:1,mich:1,dich:1,dir:1 };
function norm(s){ return String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim(); }
function lev(a,b){ var m=a.length,n=b.length,d=[],i,j; for(i=0;i<=m;i++){ d[i]=[i]; } for(j=1;j<=n;j++) d[0][j]=j;
  for(i=1;i<=m;i++) for(j=1;j<=n;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[m][n]; }
/* passt Wort t auf Stichwort k? gleich, Wortanfang (Beugung/Zusammensetzung) oder 1-2 Buchstaben daneben */
function passt(t,k){
  if(t===k) return true;
  if(k.length>=4 && t.length>k.length && t.indexOf(k)===0) return true;
  if(t.length>=5 && k.length>t.length && k.indexOf(t)===0) return true;
  var tol=t.length<=4?0:(t.length<=8?1:2);
  return tol>0 && Math.abs(t.length-k.length)<=tol && lev(t,k)<=tol;
}
var ARTEN={
  tipp:{ frage:'Wie ist der Tipp fuer ein Spiel (Wahrscheinlichkeiten)?', w:{ tipp:1.5, prognose:2, vorhersage:2, wahrscheinlichkeit:1.5, ergebnis:1, spiel:0.5, heimsieg:1, remis:1, unentschieden:1 } },
  sicherheit:{ frage:'Wie sicher ist der Tipp?', w:{ sicher:2.5, verlaesslich:2, zuverlaessig:2, genau:1.5, unsicher:2.5, vertrauen:1.5, wackelig:1.5, spanne:1.5, zahlen:0.3 } },
  daneben:{ frage:'Wo liegt das Modell daneben?', w:{ daneben:2.5, falsch:1.5, fehler:1.5, luecke:2, luecken:2, schwach:1.5, irrt:2, schwaeche:2, wo:0.5, liegt:0.5, meisten:0.3 } },
  fehlt:{ frage:'Was fehlt dem Modell (welche Information)?', w:{ fehlt:2.5, braucht:2, benoetigt:2, information:1.5, daten:1, merkmal:1.5, merkmale:1.5, brauchst:2, welche:0.3 } },
  besser:{ frage:'Ist das Modell besser geworden?', w:{ besser:2.5, verbessert:2, fortschritt:2, verlust:1.5, gelernt:1.5, lernt:1.5, schlechter:2, geworden:0.5 } },
  geprueft:{ frage:'Hat der Core alle Pruefungen bestanden?', w:{ pruefung:2.5, pruefungen:2.5, bestanden:2, test:2, tests:2, sauber:1.5, geprueft:2, geklappt:1, gruen:1.5 } },
  quellen:{ frage:'Woher holt der Core sein Wissen (Quellen)?', w:{ quelle:2.5, quellen:2.5, woher:2, google:2, zenodo:2, github:2, wissen:1, wikidata:2, openalex:2, bekommst:1, holst:1.5 } },
  warnung:{ frage:'Ist die Warnlampe an (passt die Welt noch zum Modell)?', w:{ warnung:2.5, warnlampe:2.5, alarm:2, lampe:2.5, welt:1, aendert:1, veraendert:1, verlaesslich:0.5 } },
  hilfe:{ frage:'Was kann ich den Core fragen?', w:{ hilfe:2.5, kannst:1.5, koennen:1.5, fragen:1.5, was:0.3, alles:0.3 } },
  markt:{ frage:'Wie steht der Core gegen den Markt (Pinnacle, Quoten)?', w:{ markt:2.5, pinnacle:2.5, quote:2, quoten:2, buchmacher:2, wettanbieter:2, vergleich:1.5, vergleichen:1.5, konkurrenz:1.5 } },
  stand:{ frage:'Wie ist der aktuelle Stand?', w:{ stand:2.5, zusammenfassung:2, ueberblick:2, status:2, aktuell:1.5, neu:1, neues:1 } }
};
function neuesLexikon(){ return { zusatz:{} }; }
function tokens(text){ return norm(text).split(' ').filter(function(t){ return t; }); }
function punkte(toks, lex){
  var out={}; Object.keys(ARTEN).forEach(function(a){
    var s=0, hit={};
    toks.forEach(function(t){
      var best=0; Object.keys(ARTEN[a].w).forEach(function(k){ if(passt(t,k) && ARTEN[a].w[k]>best) best=ARTEN[a].w[k]; });
      var z=(lex&&lex.zusatz&&lex.zusatz[t]); if(z && z.indexOf(a)>=0 && best<1.5) best=1.5;
      if(best>0 && !hit[t]){ hit[t]=1; s+=best; }
    });
    out[a]=s;
  });
  return out;
}
function slots(text){
  var n=/(?:spiel|nr|nummer|partie|match)\s*#?\s*(\d+)/i.exec(String(text||'')) || /\b(\d{1,6})\b/.exec(String(text||''));
  return { spiel:n?n[1]:null, text:norm(text) };
}
/* Text -> { status:'verstanden'|'rueckfrage'|'unklar', art, verstanden, auswahl:[{art,frage}], slots } */
function verstehen(text, lex){
  var toks=tokens(text), p=punkte(toks, lex), arten=Object.keys(p).sort(function(a,b){ return p[b]-p[a]; });
  var b=arten[0], z=arten[1], sb=p[b], sz=p[z], sl=slots(text);
  if(toks.length===0 || sb<0.8) return { status:'unklar', art:null, auswahl:[], slots:sl };
  if(sb>=1.5 && sb-sz>=0.5) return { status:'verstanden', art:b, verstanden:ARTEN[b].frage, slots:sl, punkte:sb };
  var auswahl=arten.filter(function(a){ return p[a]>=0.8 && p[a]>=sb-0.9; }).slice(0,3).map(function(a){ return { art:a, frage:ARTEN[a].frage }; });
  return { status:'rueckfrage', art:null, auswahl:auswahl, slots:sl, text:text };
}
/* Eingabe auf eine Rueckfrage: "1", "2", "a", "b" oder eine klare Frage innerhalb der Auswahl -> { art } oder null */
function aufRueckfrage(rf, eingabe){
  var e=norm(eingabe), i=/^(\d)$/.exec(e) || /^([ab])$/.exec(e);
  if(i){ var idx=/\d/.test(i[1])?parseInt(i[1],10)-1:(i[1]==='a'?0:1); return rf.auswahl[idx]?{ art:rf.auswahl[idx].art }:null; }
  var v=verstehen(eingabe); return (v.status==='verstanden' && rf.auswahl.some(function(x){ return x.art===v.art; }))?{ art:v.art }:null;
}
/* Lernen aus Korrektur: unbekannte, nicht ganz alltaegliche Woerter der Frage -> gemeinte Art. Gibt NEUES Lexikon zurueck. */
function lerne(lex, text, art){
  var n=JSON.parse(JSON.stringify(lex||neuesLexikon())), toks=tokens(text), p=punkte(toks, null), add=0;
  if(!ARTEN[art]) return n;
  toks.forEach(function(t){
    if(add>=3 || STOP[t] || t.length<4 || /^\d+$/.test(t)) return;
    var bekannt=Object.keys(ARTEN).some(function(a){ return Object.keys(ARTEN[a].w).some(function(k){ return passt(t,k); }); });
    if(bekannt) return;
    if(!n.zusatz[t]) n.zusatz[t]=[]; if(n.zusatz[t].indexOf(art)<0){ n.zusatz[t].push(art); add++; }
  });
  return n;
}
/* ---------- Antworten: Satzvorlagen, gefuellt NUR aus daten ---------- */
function zahl(x,d){ return (Math.round(x*Math.pow(10,d||0))/Math.pow(10,d||0)).toString().replace('.',','); }
function proz(x){ return zahl(x*100,0)+' %'; }
function keine(was){ return 'Dazu habe ich gerade keine Zahlen ('+was+'). Ich sage nichts, was ich nicht gemessen habe.'; }
function antwort(art, daten, slot){
  daten=daten||{}; slot=slot||{}; var k=daten.klassenNamen||['Ergebnis 0','Ergebnis 1','Ergebnis 2'];
  switch(art){
  case 'tipp': {
    var tipps=daten.tipps||{}, nr=slot.spiel;
    if(!nr && slot.text){          /* Teamname statt Nummer */
      var woerter=slot.text.split(' ').filter(function(w){ return w.length>=4 && !STOP[w] && !/^\d+$/.test(w) && !ARTEN.tipp.w[w] && !ARTEN.sicherheit.w[w]; });
      var treffer=Object.keys(tipps).filter(function(n){ var nm=norm(tipps[n].namen||''); return woerter.some(function(w){ return nm.indexOf(w)>=0; }); });
      if(treffer.length===1) nr=treffer[0];
      else if(treffer.length>1) return 'Dazu passen '+treffer.length+' Spiele: '+treffer.slice(0,5).map(function(n){ return 'Spiel '+n+' ('+tipps[n].namen+')'; }).join('; ')+(treffer.length>5?' ...':'')+'. Nenne die Nummer.';
    }
    if(!nr) return 'Fuer welches Spiel? Nenne die Nummer oder ein Team, zum Beispiel "Tipp fuer Spiel 12".';
    var t=tipps[nr]; if(!t) return keine('Spiel '+nr);
    var ord=t.p.map(function(x,i){ return k[i]+' '+proz(x); }).join(', ');
    return 'Spiel '+nr+(t.namen?' ('+t.namen+(t.datum?', '+t.datum:'')+')':'')+': '+ord+'.'+(t.menge?' Mit 90 % Sicherheit liegt das Ergebnis bei: '+t.menge.map(function(i){ return k[i]; }).join(' oder ')+'.':'')+(t.pruefung?' Mein Vertrauen in diesen Tipp: '+t.pruefung.vertrauen+(t.pruefung.gruende&&t.pruefung.gruende.length?' ('+t.pruefung.gruende.join('; ')+').':'.'):''); }
  case 'sicherheit': {
    var u=daten.unsicherheit; if(!u) return keine('Unsicherheit');
    return 'Bei gleichbleibender Welt liegt das Ergebnis in '+proz(u.abdeckung)+' der Faelle in der genannten Auswahl'+(u.ziel?' (Ziel '+proz(u.ziel)+')':'')+
      '. Im Mittel enthaelt die Auswahl '+zahl(u.mittlereGroesse,1)+' Ergebnisse. Die Angabe gilt im Durchschnitt, nicht fuer jedes einzelne Spiel.'; }
  case 'daneben': {
    var l=daten.luecken; if(!l) return keine('Luecken');
    if(!l.luecken || !l.luecken.length){ var nb=l.nichtBestaetigt&&l.nichtBestaetigt[0]; return 'Ich habe keine Stelle gefunden, an der ich nachweislich danebenliege ('+(l.zellen||'?')+' Stellen geprueft).'+(nb?' Am auffaelligsten, aber NICHT bestaetigt: '+nb.schnitt+(nb.wert?' = '+nb.wert:'')+', Ergebnis '+(k[nb.klasse]||nb.klasse)+', '+zahl(Math.abs(nb.abweichung)*100,1)+' Prozentpunkte, bei '+nb.spiele+' Spielen. Das kann Zufall sein.':''); }
    return 'Ich habe '+l.luecken.length+' Stelle(n) gefunden. Groesste: bei '+l.luecken[0].schnitt+(l.luecken[0].wert?' = '+l.luecken[0].wert:'')+' liege ich fuer '+k[l.luecken[0].klasse]+' um '+zahl(Math.abs(l.luecken[0].abweichung)*100,0)+' Prozentpunkte '+(l.luecken[0].richtung||'')+' (bei '+l.luecken[0].spiele+' Spielen).'+
      (l.geschlossen&&l.geschlossen.length?' Davon habe ich '+l.geschlossen.length+' mit vorhandenen Daten geschlossen.':''); }
  case 'fehlt': {
    var o=daten.luecken&&daten.luecken.offen; if(!daten.luecken) return keine('Luecken');
    if(!o||!o.length) return 'Im Moment fehlt mir nichts Nachweisbares'+(daten.luecken.nichtBestaetigt&&daten.luecken.nichtBestaetigt.length?' ('+daten.luecken.nichtBestaetigt.length+' auffaellige Stellen sind nicht bestaetigt und koennen Zufall sein).':'.');
    return 'Mir fehlt Information bei '+o.length+' Stelle(n). Wichtigste: '+o[0].schnitt+' = '+o[0].wert+' (Ergebnis '+k[o[0].klasse]+', '+o[0].spiele+' Spiele). Ich weiss nur, wo es fehlt und wie es aussehen muss (eine Zahl je Spiel, vor dem Spiel bekannt), nicht, wie es heisst. Den Namen muessen Quellen oder du liefern.'; }
  case 'besser': {
    var bs=daten.besser, zus='';
    if(bs && bs.historie){ var hi=bs.historie, gk=hi.gegenKalibriert; zus+=' In meiner historischen Simulation (Lernverlauf ueber '+hi.zyklen+' Jahre, '+hi.spiele+' Spiele, jeweils an zwoelf Folgemonaten getippt, die ich beim Lernen nicht kannte; kein unberuehrter Endtest, weil Merkmale und Einstellungen auf denselben Jahren entstanden sind): mein Vorsprung gegen das nur kalibrierte Grundmodell '+zahl(gk.vorsprung,5)+' (z '+zahl(gk.z,2)+'), gegen die alte Auswahlregel '+zahl(hi.gegenAlt.vorsprung,5)+' (z '+zahl(hi.gegenAlt.z,2)+'); '+hi.erkenntnisse+' selbst gefundene Erkenntnis(se) gespeichert. Ein Vorsprung ist erst ab z 1,645 einseitig belegt.'; }
    var ohneWirkung=bs && bs.produktion ? bs.produktion.filter(function(m){ return m.gruppen.length && !m.gewinn; }) : [];
    if(ohneWirkung.length) return 'Nein, nicht nachweisbar. Gewaehlt ist '+ohneWirkung.map(function(m){ return m.gruppen.join(', ')+' (Menge '+m.menge+')'; }).join(' und ')+', aber im Tippmodell wirkt es nicht: '+ohneWirkung.map(function(m){ return m.grund||'kein Vorsprung'; }).join('; ')+'. Eine gewaehlte Gruppe ist noch kein Gewinn.'+zus;
    if(bs && bs.produktion && bs.produktion.length && bs.produktion.every(function(m){ return !m.gruppen.length; })) return 'Nein. Keine Merkmalsgruppe ist gewaehlt, ich tippe mit dem kalibrierten Grundmodell.'+zus;
    if(bs && typeof bs.vorsprung==='number' && Array.isArray(bs.gruppen) && bs.gruppen.length===0) return 'Nein. Bisher besteht kein Zusatzmerkmal die Huerde, ich rechne mit dem Grundmodell. Der Wert '+zahl(bs.vorsprung,4)+' im Fehlerwert ('+bs.spiele+' Pruefspiele) vergleicht nur das Grundmodell mit sich selbst nach einer kleinen Nachkalibrierung (drei Zahlen). Er zeigt keine Verbesserung durch Merkmale, weder besser noch schlechter. Gegen den Markt reicht es allein nicht (Frage "Markt").'+zus;
    if(bs && typeof bs.vorsprung==='number' && bs.vorsprung<=0) return 'Nein. Auf '+bs.spiele+' Pruefspielen bin ich mit den gelernten Merkmalen nicht besser als ohne: Vorsprung '+zahl(bs.vorsprung,4)+' im Fehlerwert (kleiner als 0 heisst schlechter). Gegen den Markt reicht es allein nicht (Frage "Markt").'+zus;
    if(bs && typeof bs.vorsprung==='number') return 'Ja, auf Pruefspielen bin ich mit den gelernten Merkmalen besser als ohne: Vorsprung '+zahl(bs.vorsprung,4)+' im Fehlerwert bei '+bs.spiele+' Spielen'+(bs.vorsprungB?' (zweite Pruefung: '+zahl(bs.vorsprungB,4)+')':'')+'. Diese Pruefspiele dienten auch der Auswahl, das ist kein unabhaengiger Nachweis. Gegen den Markt reicht es allein nicht (Frage "Markt").'+zus;
    var l2=daten.luecken; if(!l2 || typeof l2.verlustVorher!=='number') return keine('Verlust vorher/nachher');
    var d=l2.verlustVorher-l2.verlustNachher;
    return d>0?('Ja, auf den Pruefspielen sank der Fehlerwert von '+zahl(l2.verlustVorher,4)+' auf '+zahl(l2.verlustNachher,4)+'.'):('Nein, der Fehlerwert ist gleich geblieben ('+zahl(l2.verlustNachher,4)+').'); }
  case 'geprueft': {
    var pr=daten.pruefungen; if(!pr) return keine('Pruefungen');
    return pr.fehlgeschlagen===0?('Ja: '+pr.bestanden+' von '+pr.anzahl+' Pruefungen bestanden, keine fehlgeschlagen.'):('Nein: '+pr.fehlgeschlagen+' von '+pr.anzahl+' Pruefungen sind fehlgeschlagen.'); }
  case 'quellen': {
    var q=daten.quellen; if(!q) return keine('Quellen');
    var g=q.gedaechtnis||{}, nm=Object.keys(g).map(function(n){ return n+' ('+g[n].erfolge+' von '+g[n].versuche+')'; });
    return 'Ich frage '+(q.namen&&q.namen.length?q.namen.join(', '):'keine Quelle')+'. Treffer bisher: '+(nm.length?nm.join(', '):'noch keine Erfahrung')+'. Sparmodus: '+(q.sparmodus?'an (KI nur als letzte Option)':'aus')+'. Jeder Hinweis ist nur ein Hinweis, geprueft wird danach an den Daten.'; }
  case 'warnung': {
    var w=daten.unsicherheit; if(!w || typeof w.warnung!=='boolean') return keine('Warnlampe');
    return w.warnung?'Ja, die Warnlampe ist an: die Welt passt nicht mehr zu meinem Modell, meine Sicherheitsangabe ist nicht mehr verlaesslich.':'Nein, die Warnlampe ist aus.'; }
  case 'markt': {
    var m=daten.markt; if(!m) return keine('Markt');
    var schlechter=m.coreAllein>m.pinnacle;
    return (schlechter?'Nein, noch nicht: allein bin ich schlechter als der Markt. ':'Ja: allein bin ich besser als der Markt. ')+
      'Auf '+m.spiele+' versiegelten Spielen: ich allein '+zahl(m.coreAllein,4)+', Pinnacle '+zahl(m.pinnacle,4)+', ich mit Quote '+zahl(m.kombi,4)+' (kleiner ist besser).'+
      (schlechter&&m.kombi<=m.pinnacle+0.001?' Mit der Quote zusammen liege ich auf Pinnacle-Niveau.':''); }
  case 'hilfe':
    return 'Du kannst mich fragen: Tipp fuer ein Spiel (mit Nummer) / wie sicher er ist / wo ich danebenliege / was mir fehlt / ob ich besser geworden bin / ob alle Pruefungen bestanden sind / woher ich Wissen hole / ob die Warnlampe an ist / wie ich gegen den Markt stehe / wie der Stand ist. Ohne diese festen Fragen: Rechenaufgaben und Datum rechne ich selbst. "Merke Entscheidung: ... weil ...", "Merke Erfahrung: Wette | Ausgang | Lehre", "Merke Strategie Name: Text" und "Gedaechtnis" schreiben bzw. zeigen mein Gedaechtnis; "Regeln" zeigt meine Regeln. Mit einem Schluessel auch frei: "Tiefenanalyse: <Frage>" (mindestens zwei Sichtweisen), "Entscheidung: <Frage>" (Empfehlung mit allen Pflichtfeldern) und "Regel: <in normalen Worten>".';
  case 'stand': {
    var teile=[]; if(daten.markt) teile.push(antwort('markt',daten)); if(daten.pruefungen) teile.push(antwort('geprueft',daten)); if(daten.luecken) teile.push(antwort('daneben',daten)); if(daten.unsicherheit && typeof daten.unsicherheit.warnung==='boolean') teile.push(antwort('warnung',daten));
    return teile.length?teile.join(' '):keine('Stand'); }
  }
  return 'Das kann ich nicht beantworten.';
}
/* Ganzer Ablauf: Frage -> Antworttext (immer mit "Ich habe verstanden:"); zustand haelt eine offene Rueckfrage und das Lexikon */
function frageStellen(text, daten, zustand){
  zustand=zustand||{ lexikon:neuesLexikon(), offen:null };
  if(zustand.offen){
    var g=aufRueckfrage(zustand.offen, text);
    if(g){ var lex=lerne(zustand.lexikon, zustand.offen.text, g.art), sl=zustand.offen.slots;
      return { text:'Ich habe verstanden: '+ARTEN[g.art].frage+' '+antwort(g.art,daten,sl), zustand:{ lexikon:lex, offen:null }, art:g.art }; }
  }
  var v=verstehen(text, zustand.lexikon);
  if(zustand.erwartet==='tipp'){            /* Core hat nach dem Spiel gefragt: Nummer oder Teamname ist die Antwort */
    var nn=norm(text).match(/^(spiel )?(\d+)$/);
    if(nn||v.status==='unklar'){
      var sl=nn?{ spiel:nn[2], text:norm(text) }:{ spiel:null, text:norm(text) }, at=antwort('tipp',daten,sl), noch=/^Fuer welches Spiel\?/.test(at)||/^Dazu passen /.test(at);
      return { text:'Ich habe verstanden: '+ARTEN.tipp.frage+' '+at, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:noch?'tipp':null }, art:'tipp' };
    }
  }
  if(v.status==='verstanden'){ var aw=antwort(v.art,daten,v.slots); return { text:'Ich habe verstanden: '+v.verstanden+' '+aw, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:(v.art==='tipp'&&/^Fuer welches Spiel\?/.test(aw))?'tipp':null }, art:v.art }; }
  if(v.status==='rueckfrage') return { text:'Ich bin nicht sicher. Meinst du: '+v.auswahl.map(function(a,i){ return (i+1)+') '+a.frage; }).join('  ')+' ? Antworte mit der Nummer.', zustand:{ lexikon:zustand.lexikon, offen:v }, art:null };
  return { text:'Das habe ich nicht verstanden. '+antwort('hilfe'), zustand:{ lexikon:zustand.lexikon, offen:null }, art:null };
}
var API={ ARTEN:ARTEN, norm:norm, passt:passt, verstehen:verstehen, aufRueckfrage:aufRueckfrage, lerne:lerne, antwort:antwort, frageStellen:frageStellen, neuesLexikon:neuesLexikon };
if(typeof module!=='undefined' && module.exports) module.exports=API; else if(typeof window!=='undefined') window.OndoSprache=API;
