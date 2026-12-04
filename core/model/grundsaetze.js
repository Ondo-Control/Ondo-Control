/* ONDO CORE - Grundsaetze (Ondo 4.12.): Ein kleines, belegtes Verzeichnis eigener Grundsaetze und maschinelle Pruefungen daraus.
   Zweck: Antworten, die eine KI beigesteuert hat, werden gegen Grundsaetze gehalten, die der Core selbst nachrechnen kann.
   Der Core nennt einen Widerspruch mit Grundsatz, Sicherheitsgrad und Quelle. Er urteilt NICHT ueber Dinge, die er nicht nachrechnen kann.
   Gebiete: Wahrscheinlichkeit, Zufallsfunde, Zeit/Kalender (Ondo: "1, 2 und 4"). Psychologie/Politik sind bewusst nicht enthalten.
   Sicherheitsgrad: "bewiesen" (Mathematik), "rechnerisch" (jederzeit nachrechenbar), "gut belegt" (Nachschlagewerk, keine eigene Pruefung moeglich).
   Quellen: Nachschlagewerke (Wikipedia, Stand 4.12.2026 abgerufen); sie sind Uebersichten, keine Primaerquellen. Eintraege ohne "pruefung" sind
   Wissen zum Nachlesen, der Core kann sie nicht maschinell abgleichen. Neue Eintraege nur mit geprueftem Beleg und durch einen Menschen. */
(function(){
  var W='https://de.wikipedia.org/wiki/';
  var VERZEICHNIS=[
    { id:'wk-bereich', gebiet:'Wahrscheinlichkeit', sicherheit:'bewiesen', pruefung:'wk-bereich', quelle:W+'Kolmogorow-Axiome',
      aussage:'Eine Wahrscheinlichkeit liegt zwischen 0 % und 100 % (zwischen 0 und 1); das sichere Ereignis hat 100 %.' },
    { id:'wk-summe', gebiet:'Wahrscheinlichkeit', sicherheit:'bewiesen', pruefung:'wk-summe', quelle:W+'Kolmogorow-Axiome',
      aussage:'Sich ausschliessende Ergebnisse, die zusammen alle Moeglichkeiten abdecken (zum Beispiel Heimsieg, Unentschieden, Auswaertssieg), haben zusammen 100 %.' },
    { id:'wk-unabhaengig', gebiet:'Wahrscheinlichkeit', sicherheit:'bewiesen', pruefung:null, quelle:W+'Spielerfehlschluss',
      aussage:'Bei unabhaengigen Ereignissen aendert ein frueheres Ergebnis die Wahrscheinlichkeit des naechsten nicht (Spielerfehlschluss: "jetzt ist Rot faellig" stimmt nicht).' },
    { id:'wk-mitte', gebiet:'Wahrscheinlichkeit', sicherheit:'gut belegt', pruefung:null, quelle:W+'Regression_zur_Mitte',
      aussage:'Spielt Zufall mit, liegt nach einem extremen Messwert der naechste wahrscheinlich wieder naeher am Durchschnitt (Regression zur Mitte).' },
    { id:'zufall-viele-tests', gebiet:'Zufallsfunde', sicherheit:'bewiesen', pruefung:null, quelle:W+'Alphafehler-Kumulierung',
      aussage:'Wer viele Tests macht, findet allein durch Zufall Treffer: bei m unabhaengigen Tests zu je 5 % ist die Chance auf mindestens einen Zufallstreffer 1-0,95^m (m=20: etwa 64 %).' },
    { id:'zufall-bonferroni', gebiet:'Zufallsfunde', sicherheit:'bewiesen', pruefung:'bonferroni', quelle:W+'Bonferroni-Korrektur',
      aussage:'Bei m Tests gilt fuer jeden einzelnen Test die Schwelle alpha/m (Bonferroni), damit die Gesamtfehlerrate bei alpha bleibt.' },
    { id:'zeit-schaltjahr', gebiet:'Zeit', sicherheit:'bewiesen', pruefung:'schaltjahr', quelle:W+'Schaltjahr',
      aussage:'Gregorianischer Kalender: Ein Jahr ist Schaltjahr, wenn es durch 4 teilbar ist; Jahrhundertjahre nur, wenn sie auch durch 400 teilbar sind (2000 ja, 1900 und 2100 nein).' },
    { id:'zeit-datum', gebiet:'Zeit', sicherheit:'rechnerisch', pruefung:'datum', quelle:null,
      aussage:'Ein Datum muss im Kalender existieren (30. Februar und 31. April gibt es nicht).' },
    { id:'zeit-wochentag', gebiet:'Zeit', sicherheit:'rechnerisch', pruefung:'wochentag', quelle:null,
      aussage:'Zu jedem Datum im gregorianischen Kalender (ab 1583) gibt es genau einen Wochentag; Wochentag und Datum in einer Aussage muessen zusammenpassen.' }
  ];
  var BYID={}; VERZEICHNIS.forEach(function(g){ BYID[g.id]=g; });

  function zahl(s){ return parseFloat(String(s).replace(',','.')); }
  function fund(id, art, grund){ var g=BYID[id]; return { id:id, art:art, grund:grund, aussage:g.aussage, sicherheit:g.sicherheit, quelle:g.quelle }; }
  function gerundet(x){ return String(Math.round(x*1e6)/1e6).replace('.',','); }
  function schalt(y){ return (y%4===0&&y%100!==0)||y%400===0; }
  var TAGE_MONAT=[31,28,31,30,31,30,31,31,30,31,30,31];
  function tageImMonat(y,m){ return m===2&&schalt(y)?29:TAGE_MONAT[m-1]; }
  function existiert(y,m,d){ return m>=1&&m<=12&&d>=1&&d<=tageImMonat(y,m); }

  /* Wochentage und Monate (Sonntag=0); deutsch, englisch, franzoesisch, ohne Akzente verglichen */
  var WTAG={ sonntag:0, montag:1, dienstag:2, mittwoch:3, donnerstag:4, freitag:5, samstag:6, sonnabend:6,
    sunday:0, monday:1, tuesday:2, wednesday:3, thursday:4, friday:5, saturday:6,
    dimanche:0, lundi:1, mardi:2, mercredi:3, jeudi:4, vendredi:5, samedi:6 };
  var WNAME_DE=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
  var MONAT={ januar:1, jaenner:1, februar:2, maerz:3, april:4, mai:5, juni:6, juli:7, august:8, september:9, oktober:10, november:11, dezember:12,
    january:1, february:2, march:3, may:5, june:6, july:7, october:10, december:12,
    janvier:1, fevrier:2, mars:3, avril:4, juin:6, juillet:7, aout:8, septembre:9, octobre:10, novembre:11, decembre:12 };
  function ohneAkzent(s){ return String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/é|è|ê/g,'e').replace(/û/g,'u').replace(/ß/g,'ss'); }
  function monatNr(w){ var k=ohneAkzent(w); return MONAT[k]||null; }
  var MONATE='januar|j(?:ae|[aä])nner|februar|m(?:ae|[aä])rz|april|mai|may|juni|juli|august|september|oktober|november|dezember|january|february|march|june|july|october|december|janvier|f[eé]vrier|mars|avril|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[eé]cembre';
  var WTAGE='sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sunday|monday|tuesday|wednesday|thursday|friday|saturday|dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi';

  /* alle Datumsangaben im Text: { y,m,d, wt (Wochentag davor oder null), start } */
  function daten(t){
    var res=[], m;
    var reNum=new RegExp('(?:\\b('+WTAGE+')\\b[,\\s]*(?:den\\s+|le\\s+|the\\s+)?)?\\b(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})\\b','gi');
    while((m=reNum.exec(t))) res.push({ y:+m[4], m:+m[3], d:+m[2], wt:m[1]?WTAG[ohneAkzent(m[1])]:null, text:m[0].trim() });
    var reTxt=new RegExp('(?:\\b('+WTAGE+')\\b[,\\s]*(?:den\\s+|le\\s+|the\\s+)?)?\\b(\\d{1,2})\\.?\\s+('+MONATE+')\\s+(\\d{4})\\b','gi');
    while((m=reTxt.exec(t))){ var mm=monatNr(m[3]); if(mm) res.push({ y:+m[4], m:mm, d:+m[2], wt:m[1]?WTAG[ohneAkzent(m[1])]:null, text:m[0].trim() }); }
    var reEn=new RegExp('(?:\\b('+WTAGE+')\\b[,\\s]*)?\\b('+MONATE+')\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b','gi');
    while((m=reEn.exec(t))){ var me=monatNr(m[2]); if(me) res.push({ y:+m[4], m:me, d:+m[3], wt:m[1]?WTAG[ohneAkzent(m[1])]:null, text:m[0].trim() }); }
    return res;
  }

  var PRUEFUNGEN={
    'wk-bereich':function(t){
      var f=[], m, re=/\b(?:wahrscheinlichkeit|chance|probability|likelihood|probabilit[eé])(?:\s+(?:von|ist|liegt|bei|betraegt|beträgt|etwa|ca\.?|at|of|is|est|de))*\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(?:%|prozent|percent|pour\s+cent)/gi;
      while((m=re.exec(t))){ var v=zahl(m[1]); if(v>100||v<0) f.push(fund('wk-bereich','verstoss','Genannt: '+m[1]+' % als Wahrscheinlichkeit, das ist ausserhalb von 0 bis 100 %.')); }
      var re2=/wahrscheinlichkeit(?:\s+(?:von|ist|betraegt|beträgt))?\s*[:=]?\s*(-?\d+[.,]\d+)(?![\d%]|\s*(?:%|prozent|\w))/gi;
      while((m=re2.exec(t))){ var w=zahl(m[1]); if(w>1||w<0) f.push(fund('wk-bereich','verstoss','Genannt: Wahrscheinlichkeit '+m[1]+', das ist ausserhalb von 0 bis 1.')); }
      return f;
    },
    'wk-summe':function(t){
      var DEFS=[
        [['heim','h','\\bheim(?:sieg|mannschaft|team)?\\b'],['unentschieden','d','(?:unentschieden|remis|draw|match\\s+nul)'],['auswaerts','a','(?:ausw(?:ae|[aä])rts(?:sieg|mannschaft|team)?\\b|gastsieg|\\bgast\\b)']],
        [['sieg','s','\\bsieg\\b'],['remis','d','(?:unentschieden|remis|draw)'],['niederlage','n','(?:niederlage|verlust)']]
      ], f=[];
      DEFS.forEach(function(trip){
        var werte=[];
        for(var i=0;i<trip.length;i++){
          var re=new RegExp(trip[i][2]+'[^%\\d.]{0,25}?(\\d+(?:[.,]\\d+)?)\\s*%','i'), m=re.exec(t);
          if(!m){ werte=null; break; } werte.push(zahl(m[1]));
        }
        if(werte){ var s=werte[0]+werte[1]+werte[2]; if(Math.abs(s-100)>1.5) f.push(fund('wk-summe','verstoss','Die drei Ausgaenge ('+werte.join(' + ')+' %) ergeben zusammen '+gerundet(s)+' %, nicht 100 %.')); }
      });
      return f;
    },
    'bonferroni':function(t){
      var f=[], pm=/\bp\s*(=|<|≤|<=)\s*(0[.,]\d+)/i.exec(t), km=/(\d+)\s+(?:unabh[aä]ngige\s+)?(tests?|merkmale|hypothesen|vergleiche|versuche|kandidaten|strategien|systeme)/i.exec(t);
      if(pm&&km&&/signifikant|best[aä]tigt|beweist|belegt|significant/i.test(t)){
        var p=zahl(pm[2]), k=parseInt(km[1],10);
        if(k>=2&&p>=0.05/k) f.push(fund('zufall-bonferroni','hinweis','Bei '+k+' Tests gilt die Schwelle 0,05 / '+k+' = '+gerundet(0.05/k)+'. Der genannte Wert p '+pm[1]+' '+pm[2]+' liegt nicht darunter, das kann Zufall sein.'));
      }
      return f;
    },
    'schaltjahr':function(t){
      var f=[], m, re=/\b(\d{4})\s+(?:ist|war|wird)\s+(kein\s+|ein\s+)Schaltjahr/gi, re2=/\b(\d{4})\s+(is|was)\s+(not\s+)?a\s+leap\s+year/gi;
      while((m=re.exec(t))){ var y=+m[1], sagt=/^ein/i.test(m[2]); if(sagt!==schalt(y)) f.push(fund('zeit-schaltjahr','verstoss',y+' ist '+(schalt(y)?'ein':'kein')+' Schaltjahr, die Antwort sagt das Gegenteil.')); }
      while((m=re2.exec(t))){ var y2=+m[1], sagt2=!m[3]; if(sagt2!==schalt(y2)) f.push(fund('zeit-schaltjahr','verstoss',y2+' ist '+(schalt(y2)?'ein':'kein')+' Schaltjahr, die Antwort sagt das Gegenteil.')); }
      return f;
    },
    'datum':function(t){
      var f=[]; daten(t).forEach(function(d){ if(d.y>=1&&!existiert(d.y,d.m,d.d)) f.push(fund('zeit-datum','verstoss','Das Datum "'+d.text+'" gibt es nicht ('+(d.m===2&&d.d===29?d.y+' ist kein Schaltjahr':'Monat '+d.m+' hat nicht '+d.d+' Tage')+').')); });
      return f;
    },
    'wochentag':function(t){
      var f=[]; daten(t).forEach(function(d){
        if(d.wt==null||d.y<1583||d.y>9999||!existiert(d.y,d.m,d.d)) return;
        var echt=new Date(Date.UTC(d.y,d.m-1,d.d)).getUTCDay();
        if(echt!==d.wt) f.push(fund('zeit-wochentag','verstoss','Der '+d.d+'.'+d.m+'.'+d.y+' ist ein '+WNAME_DE[echt]+', nicht ein '+WNAME_DE[d.wt]+'.'));
      });
      return f;
    }
  };

  /* Pruefe einen Antworttext. Rueckgabe { verstoesse:[], hinweise:[], geprueft:[ids der Pruefungen] } */
  function pruefen(text){
    var t=String(text==null?'':text), v=[], h=[], ids=[];
    Object.keys(PRUEFUNGEN).forEach(function(k){
      ids.push(k);
      PRUEFUNGEN[k](t).forEach(function(x){ (x.art==='verstoss'?v:h).push(x); });
    });
    return { verstoesse:v, hinweise:h, geprueft:ids };
  }
  /* Text fuer die Anzeige */
  function bericht(g){
    var z=[];
    g.verstoesse.forEach(function(x){ z.push('- '+x.grund+' Grundsatz ('+x.sicherheit+'): '+x.aussage+(x.quelle?' Quelle: '+x.quelle:' (eigene Rechnung)')); });
    g.hinweise.forEach(function(x){ z.push('- Hinweis: '+x.grund+' Grundsatz ('+x.sicherheit+'): '+x.aussage+(x.quelle?' Quelle: '+x.quelle:'')); });
    return z.join('\n');
  }
  var API={ VERZEICHNIS:VERZEICHNIS, pruefen:pruefen, bericht:bericht, schalt:schalt, existiert:existiert, daten:daten };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoGrundsaetze=API;
})();
