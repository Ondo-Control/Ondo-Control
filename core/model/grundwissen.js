/* ===================================================================================
   ONDO CORE - Grundwissen (Ondo 7.12.2026): Grundsaetze aus Psychologie, Wissenschaft und Maerkten, die der Core SELBST nutzt und an seinen Daten misst.
   Anders als grundsaetze.js (prueft Antworten einer KI) geht es hier um den Core: welche Grundsaetze er kennt, welche sich in SEINEN Daten bewaehren,
   welche nicht und wo ihm Wissen fehlt. Jeder Eintrag nennt, woher er stammt und wie er wirkt.
   wirkt: 'merkmal'  = der Grundsatz ist als Merkmalsgruppe im Fachmodul testbar; Status kommt aus dem Kriterienkatalog (lagen.json), nicht von Hand.
          'gebaut'   = der Core wendet ihn schon im Code an (steht in "wo").
          'luecke'   = bekannt, aber noch ohne Merkmal oder Daten: der Core fuehrt es als Luecke, nichts wird behauptet.
   Quellen: Autor, Jahr, Fachzeitschrift aus meinem Wissen genannt (Claude, 7.12.2026); der Abgleich mit der Originalarbeit ist NICHT gemacht (quelleGeprueft:false).
   Eintraege ohne Literaturangabe sind ausdruecklich "Hypothese": plausibel, aber ohne genannte Studie.
   Reine Funktion, kein Netz, keine Uhr.
   =================================================================================== */
(function(){
  var VERZEICHNIS=[
    /* Psychologie */
    { id:'psy-verlustaversion', gebiet:'Psychologie', aussage:'Verluste wiegen subjektiv schwerer als gleich grosse Gewinne; wer verloren hat, geht oft mehr Risiko ein, um auszugleichen.', quelle:'Kahneman & Tversky 1979, Prospect Theory, Econometrica 47', wirkt:'luecke', wo:'Hilft, Verlustjagen nach einem Geldverlust zu erkennen; der Core hat noch keine Regel dafuer, nur die Fehlerart Geldverlust je Ursache.' },
    { id:'psy-anker', gebiet:'Psychologie', aussage:'Eine genannte Zahl zieht spaetere Schaetzungen zu sich hin (Ankereffekt); der Marktpreis kann so die eigene Einschaetzung verzerren.', quelle:'Tversky & Kahneman 1974, Judgment under Uncertainty, Science 185', wirkt:'gebaut', wo:'Meine Prognose entsteht ohne Quote; die Quote wird erst danach als getrennter Vergleich gemischt (Walk-forward-Regel).' },
    { id:'psy-hotHand', gebiet:'Psychologie', aussage:'Menschen sehen Serien ("laeuft heiss") in Zufallsfolgen; Serien sagen weniger voraus, als sie wirken.', quelle:'Gilovich, Vallone & Tversky 1985, The hot hand in basketball, Cognitive Psychology 17', wirkt:'merkmal', merkmal:'serie' },
    { id:'psy-heimvorteil', gebiet:'Psychologie', aussage:'Heimmannschaften gewinnen messbar oefter (Publikum, Gewohnheit, Reise der Gaeste).', quelle:'Pollard 1986, Home advantage in soccer, Journal of Sports Sciences 4', wirkt:'merkmal', merkmal:'ort' },
    { id:'psy-motivation', gebiet:'Psychologie', aussage:'Mannschaften mit viel auf dem Spiel (Titel, Europa, Abstieg) spielen anders als Mannschaften ohne Ziel.', quelle:null, hypothese:true, wirkt:'merkmal', merkmal:'motiv' },
    { id:'psy-erschoepfung', gebiet:'Psychologie', aussage:'Wenig Ruhe und viele Spiele in kurzer Zeit mindern die Leistung.', quelle:null, hypothese:true, wirkt:'merkmal', merkmal:'last' },
    { id:'psy-trainer', gebiet:'Psychologie', aussage:'Ein Trainerwechsel kann die Mannschaft kurzfristig veraendern.', quelle:null, hypothese:true, wirkt:'merkmal', merkmal:'trainer' },
    { id:'psy-stimmung', gebiet:'Psychologie', aussage:'Unruhe und negative Nachrichten rund um einen Verein koennen die Leistung druecken.', quelle:null, hypothese:true, wirkt:'merkmal', merkmal:'nachrichten' },
    /* Wissenschaft und Statistik */
    { id:'wis-kleine-zahlen', gebiet:'Wissenschaft', aussage:'Kleine Stichproben taeuschen: sie zeigen oft grosse Unterschiede, die nicht bleiben.', quelle:'Tversky & Kahneman 1971, Belief in the law of small numbers, Psychological Bulletin 76', wirkt:'gebaut', wo:'Eine Lehre aus Spielen braucht mindestens 8 aehnliche Spiele; "gilt" erst nach mindestens 20 neuen Spielen (spielfehler.js, lehren.js).' },
    { id:'wis-falsche-funde', gebiet:'Wissenschaft', aussage:'Wer viele Zusammenhaenge pruefen laesst, findet viele, die nur Zufall sind; veroeffentlichte Funde sind oft falsch.', quelle:'Ioannidis 2005, Why most published research findings are false, PLoS Medicine 2', wirkt:'gebaut', wo:'Huerde je Pruefung hebt sich mit jedem Versuch; ein Kriterium gilt nur, wenn es sie besteht (kriterien.js, lagen.js).' },
    { id:'wis-simpson', gebiet:'Wissenschaft', aussage:'Eine Gesamtzahl kann das Gegenteil dessen zeigen, was in jeder Teilgruppe gilt (Simpson-Paradox).', quelle:'Simpson 1951, The interpretation of interaction in contingency tables, JRSS B 13', wirkt:'gebaut', wo:'Spielfehler werden je Lage (aehnliche Spiele) bewertet, nicht nur im Gesamtschnitt (spielfehler.js).' },
    { id:'wis-ursache', gebiet:'Wissenschaft', aussage:'Ein Zusammenhang in Daten ist noch keine Ursache; erst die Pruefung an neuen Daten zeigt, ob er traegt.', quelle:null, hypothese:true, wirkt:'gebaut', wo:'Prognose-Archiv und Walk-forward: jedes Spiel erst vorhersagen, dann messen, dann lernen.' },
    /* Maerkte und Wirtschaft */
    { id:'mkt-effizienz', gebiet:'Maerkte', aussage:'Preise im Markt enthalten schon die verfuegbare Information; ohne neue Information ist ein Markt schwer zu schlagen.', quelle:'Fama 1970, Efficient capital markets, Journal of Finance 25', wirkt:'gebaut', wo:'Messstand: Core allein schlechter als Pinnacle, Markt-Mischung auf Pinnacle-Niveau; der Core zeigt "Quote nicht geprueft" statt zu behaupten, er schlage den Markt.' },
    { id:'mkt-aggregation', gebiet:'Maerkte', aussage:'Wettmaerkte fassen viele Einzelmeinungen zusammen und prognostizieren oft besser als einzelne Experten.', quelle:'Wolfers & Zitzewitz 2004, Prediction markets, Journal of Economic Perspectives 18', wirkt:'luecke', wo:'Quoten als Merkmal sind nur fuer 872 Spiele vorhanden; eigener Test steht aus (siehe Kriterienkatalog).' },
    { id:'mkt-favorit-aussenseiter', gebiet:'Maerkte', aussage:'Aussenseiter werden in Quoten oft zu hoch bewertet, Favoriten zu niedrig (Favorite-Longshot-Bias).', quelle:'Griffith 1949, Odds adjustments by American horse-race bettors, American Journal of Psychology 62; Snowberg & Wolfers 2010, Journal of Political Economy 118', wirkt:'luecke', wo:'Waere an Quoten-Archiv testbar; Archiv ist noch zu klein (Aussage ab 300 Wetten).' },
    /* Politik: bewusst keine erfundenen Grundsaetze */
    { id:'pol-ereignisse', gebiet:'Politik', aussage:'Politische Ereignisse (Wahlen, Sanktionen, Gesetze) bewegen Maerkte; fuer Finanzen muesste der Core sie kennen.', quelle:null, hypothese:true, wirkt:'luecke', wo:'Keine Datenquelle und kein belegter Grundsatz gesammelt; fuer den Fussball nicht noetig, fuer das Finanzen-Fachmodul offen.' }
  ];
  var BYID={}; VERZEICHNIS.forEach(function(g){ BYID[g.id]=g; });
  /* Status je Eintrag aus dem Kriterienkatalog (kriterien.json). Rueckgabe: Liste { id, gebiet, aussage, quelle, hypothese, stand, text } */
  function bewerten(katalog){
    var kr={}; ((katalog&&katalog.kriterien)||[]).forEach(function(k){ if(k.gruppe) kr[k.gruppe]=k; });
    return VERZEICHNIS.map(function(g){
      var o={ id:g.id, gebiet:g.gebiet, aussage:g.aussage, quelle:g.quelle, hypothese:!!g.hypothese, quelleGeprueft:false, wirkt:g.wirkt };
      if(g.wirkt==='gebaut'){ o.stand='wirkt'; o.text='Ich wende ihn schon an: '+g.wo; }
      else if(g.wirkt==='luecke'){ o.stand='luecke'; o.text='Luecke: '+g.wo; }
      else {
        var k=kr[g.merkmal];
        if(!k){ o.stand='luecke'; o.text='Luecke: Das Merkmal "'+g.merkmal+'" gibt es im Kriterienkatalog nicht, ich kann den Grundsatz nicht testen.'; }
        else if(k.status==='aktiv'){ o.stand='bewaehrt'; o.text='In meinen Daten bewaehrt: Merkmalsgruppe "'+k.name+'" hat die Huerde '+k.huerde+' bestanden.'; }
        else if(k.status==='geprueft'){ o.stand='nicht-bewiesen'; o.text='In meinen Daten nicht bewiesen: Merkmalsgruppe "'+k.name+'" hat die Huerde '+k.huerde+' nicht bestanden. Ich nutze sie nicht fuer die Prognose; das heisst nicht, dass der Grundsatz falsch ist, nur dass ich ihn nicht belegen kann.'; }
        else { o.stand='luecke'; o.text='Luecke: Merkmalsgruppe "'+k.name+'" ist '+k.status+', noch nicht getestet.'; }
      }
      return o;
    });
  }
  function zaehlen(liste){ var z={}; liste.forEach(function(x){ z[x.stand]=(z[x.stand]||0)+1; }); return z; }
  var API={ VERZEICHNIS:VERZEICHNIS, bewerten:bewerten, zaehlen:zaehlen };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoGrundwissen=API;
  if(typeof require!=='undefined' && typeof module!=='undefined' && require.main===module){
    var fs=require('fs'), path=require('path'), g=path.join(__dirname,'generated'), k=JSON.parse(fs.readFileSync(path.join(g,'kriterien.json'),'utf8')), b=bewerten(k);
    fs.writeFileSync(path.join(g,'grundwissen.json'), JSON.stringify({ schema:1, anzahl:zaehlen(b), hinweis:'Quellen aus dem Wissen von Claude genannt, Abgleich mit der Originalarbeit nicht gemacht; Eintraege ohne Quelle sind Hypothesen.', eintraege:b },null,1)+'\n');
    console.log('Grundwissen: '+b.length+' Grundsaetze, '+JSON.stringify(zaehlen(b)));
  }
})();
