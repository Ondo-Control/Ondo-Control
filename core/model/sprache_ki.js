/* ONDO CORE - Sprache Stufe 2: Uebersetzerkette. Freie Sprache -> feste Frageart, nie mehr.
   Reihenfolge (Ondo 3.12.): 1) Stufe 1 (eigene Regeln, kostenlos, sofort) versteht sicher -> fertig, keine KI.
   2) Sonst Kette der Uebersetzer in gegebener Reihenfolge (z. B. Google Gemini, Groq, OpenRouter, dann KI in der App).
   3) Fallen alle aus oder liefern Unbrauchbares -> Ergebnis von Stufe 1 (Rueckfrage / unklar).
   Die KI waehlt NUR eine Frageart aus der festen Liste (+ Spielnummer/Teamwort). Die ANTWORT kommt immer aus den eigenen Zahlen des Core.
   Jede Uebersetzung wird mit "Ich habe verstanden: ..." und dem Namen des Uebersetzers angezeigt. */
(function(){
  var S=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./sprache.js'):window.OndoSprache;
  var RE=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./rechnen.js'):window.OndoRechnen;
  var ZE=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./zeit.js'):window.OndoZeit;
  var DK=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./denken.js'):window.OndoDenken;
  var RS=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./regelschreiber.js'):window.OndoRegelschreiber;
  var GR=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./grundsaetze.js'):window.OndoGrundsaetze;
  var AB=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./askbrain.js'):window.OndoAskBrain;   /* die EINE Tuer zur KI (Architektur Abschnitt 0): nur askbrain.js ruft einen Anbieter auf */
  var FG=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./freigabe.js'):window.OndoFreigabe;   /* Freigabe-Dialog und Zaehlregeln (Architektur Abschnitt 5) */
  var LH=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./lehren.js'):window.OndoLehren;   /* Lehren aus Fehlern (Gedaechtnis-Typ lehre) */
  var WT=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./wert.js'):window.OndoWert;   /* Wert und Kelly-Anteil mit geprueftem Quote */
  var VJ=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./verlustjagen.js'):window.OndoVerlustjagen;   /* Verlustjagen-Empfehlung: neu rechnen, Einsatz wegen Verlust nicht erhoehen, keine Sperre */
  var QU=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./quoten.js'):window.OndoQuoten;   /* Quoten-Gatter: keine Wettposition ohne geprueftes Quote */
  function wettAktion(x){ return typeof x==='string' && /wett|tipp|setz|platzier|einsatz|kombi/i.test(x); }
  function jetztIso(opt){ var j=opt&&opt.jetzt; return j instanceof Date?j.toISOString():(typeof j==='string'?j:new Date().toISOString()); }
  var AN=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./anbieter.js'):window.OndoAnbieter;   /* Adressen der Dienste und Suchquellen */
  var QR=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./quellenregister.js'):window.OndoQuellenRegister;   /* Data Layer (Architektur Abschnitt 6) */
  /* Grundsatz-Pruefung (Ondo 4.12.): Antworten, die eine KI beigesteuert hat (Denkschleife, offene Frage, Websuche), werden maschinell gegen das
     Verzeichnis eigener Grundsaetze gehalten (grundsaetze.js). Verstoss: deutliche Warnung vorweg, Vertrauen NIEDRIG. Hinweis: Zeile darunter. */
  function grundsatz(r, opt){
    if(!r||!GR||(opt&&opt.grundsaetze===false)) return r;
    var g=GR.pruefen(r.text); r.grundsatz=g;
    if(g.verstoesse.length){ r.text='ACHTUNG, Grundsatz-Pruefung: Diese Antwort widerspricht einem Grundsatz. Ich halte sie deshalb fuer unsicher (Vertrauen: NIEDRIG).\n'+GR.bericht(g)+'\nAntwort, die ich nicht bestaetigen kann:\n'+r.text; r.vertrauen='NIEDRIG'; }
    else if(g.hinweise.length) r.text+='\n'+GR.bericht(g);
    return r;
  }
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
  /* Formulierung: die KI bekommt NUR die Fakten (die fertige Antwort aus den eigenen Zahlen) und formuliert sie freier.
     Pruefung: jede Zahl der Formulierung muss in den Fakten stehen, mindestens eine Zahl der Fakten muss vorkommen (wenn es welche gibt),
     keine JSON-/Code-/Link-Ausgabe, hoechstens 700 Zeichen. Sonst wird verworfen und die Vorlage genommen. */
  /* Deutsche Tausenderpunkte: "3.878.100" ist EINE Zahl (3878100), nicht "3.878" und "100". Gleiche Regel in sprache_ki.js, denken.js und askbrain.js (Test haelt sie gleich). */
  function zahlTausender(t){ return String(t).replace(/\d+(?:\.\d{3})+(?!\d)/g, function(m){ return /^[1-9]\d{0,2}(?:\.\d{3})+$/.test(m)?m.replace(/\./g,''):m; }); }
  function zahlen(t){ return (zahlTausender(t).match(/\d+(?:[.,]\d+)?/g)||[]).map(function(z){ return z.replace(',','.'); }); }
  function formulierungAuftrag(frage, fakten){
    return 'Du bist der Core. Du hast die Frage des Nutzers verstanden und beantwortest sie jetzt selbst. Die Fakten sind dein Wissen. Sprich den Nutzer direkt an, wie in einem Gespraech, und gehe auf das ein, was er wirklich gefragt hat.\n'+
      'Beginne mit der direkten Antwort, hoechstens 4 Saetze, einfach, in der Sprache, in der der Nutzer schreibt.\n'+
      'Benutze NUR Zahlen und Aussagen aus den Fakten. Erfinde nichts, rechne nichts aus, gib keine Empfehlung und keine Prognose, die nicht in den Fakten steht.\n'+
      'Frage: '+String(frage).slice(0,300)+'\nFakten: '+fakten;
  }
  function formulierungPruefen(roh, fakten, frei){
    var t=String(roh==null?'':roh).trim();
    if(!t || t.length>700 || /^[\[{`]/.test(t) || /https?:\/\//i.test(t)) return null;
    var erlaubt={}, fz=zahlen(fakten); fz.forEach(function(z){ erlaubt[z]=1; });
    var tz=zahlen(t), i;
    for(i=0;i<tz.length;i++) if(!erlaubt[tz[i]]) return null;
    if(!frei && fz.length && !tz.length) return null;
    return t;
  }
  async function formulieren(kette, ab, frage, fakten, ms, bericht){
    for(var i=ab;i<kette.length;i++){
      var r=await AB.aufgabe([kette[i]], formulierungAuftrag(frage,fakten), function(t){ var x=formulierungPruefen(t,fakten); return x?{ ok:true, wert:x }:{ ok:false, fehlt:['Zahl nicht aus den Fakten oder Antwort unbrauchbar'] }; }, { ms:ms, bericht:bericht });
      if(r.ok) return { text:r.wert, name:r.name };
      if(!r.ausgefallen) bericht.push({ name:kette[i].name, ergebnis:'Formulierung verworfen (Zahl nicht aus den Fakten oder unbrauchbar)' });
    }
    return null;
  }
  /* kette: [{ name, uebersetzen: async (aufgabentext) => Rohtext }]  Rueckgabe wie frageStellen, plus bericht:[{name,ergebnis}]
     opt.immerKI (Standard an): bei vorhandener Kette wird die KI zuerst gefragt, Stufe 1 ist der Rueckfall; Folgeantworten auf eine Rueckfrage bleiben bei Stufe 1.
     opt.formulieren (Standard an): die KI formuliert die Antwort aus den Fakten, mit Zahlenpruefung. */
  /* OFFENE FRAGEN (Ondo 4.12.): Keine feste Speisekarte. Die KI bekommt die Frage und das ganze Wissen des Core (Selbstbeschreibung + alle
     Messantworten + alle Tipps) und antwortet frei. Zahlen nur aus diesem Wissen (gleiche Pruefung). Weiss der Core es nicht, beginnt die
     Antwort mit KEINE_DATEN: das wird als Luecke gemerkt (Ergebnis.luecke), Wissen holen (Stufe 5) ist der naechste Schritt. */
  var SELBST='Ich bin der Ondo Core, ein eigenes Rechenmodell fuer Prognosen (bisher Fussball, Finanzen sind nur angelegt). '+
    'Ich lerne, wie man eine Lage bewertet, und lerne keine Mannschaften oder Ergebnisse auswendig. '+
    'Aus Rohdaten erfinde ich Merkmale mit einer festen Grammatik und behalte nur, was eine strenge Pruefung gegen Zufall und ein Test auf spaeteren Spielen besteht. '+
    'Ich lerne aus meinen Versuchen, welche Arten von Merkmalen sich lohnen. '+
    'Ich suche selbst, wo mein Modell danebenliegt und wo mir Information fehlt, und schreibe das als Auftrag auf. '+
    'Zu jedem Tipp gebe ich eine Ergebnismenge mit 90 % Abdeckung, und eine Warnlampe geht an, wenn die Welt nicht mehr zum Modell passt. '+
    'Wissen hole ich aus freien Quellen (Zenodo, GitHub, Wikidata, OpenAlex); eine freie Websuche ueber Tavily ist nur aktiv, wenn auf dieser Seite ein Tavily-Schluessel steht; solche Antworten habe ich nicht selbst gemessen. Daten uebernehme ich nur mit geprueftem Lizenztext und nur durch einen Menschen. '+
    'Ich rechne selbst. Eine KI uebersetzt nur deine Fragen und formuliert meine Antworten aus meinem Wissen. '+
    'Ich bin noch nicht an die App angebunden und handle nicht mit echtem Geld. '+
    'Mein Besitzer und Auftraggeber ist Ondo (Antony), ich gehoere zu seinem Projekt Ondo Control. '+
    'Ich antworte in der Sprache, in der der Nutzer mich fragt (zum Beispiel Deutsch oder Franzoesisch). '+
    'Jede Empfehlung (du fragst um Rat, zum Beispiel "Soll ich ...?", oder die KI schlaegt eine Aktion oder einen Einsatz vor) erkenne ich selbst und zeige sie nur, wenn alle Pflichtfelder da sind: Empfehlung, Begruendung, Chance, Risiko, Alternativen, Vertrauen, Quellenlage; fehlt eines, fordere ich nach, und fehlt es danach noch, zeige ich keine Empfehlung. Das gilt fuer offene Fragen; meine eigenen Tipps und Rechnungen sind keine Handlungsempfehlungen. '+
    'Schlaegt eine Antwort eine Aktion "mit Freigabe" vor, frage ich dich ("Freigabe Ja" oder "Freigabe Nein") und vermerke nur deine Antwort mit Datum im Gedaechtnis; ich fuehre nie selbst etwas aus. Zwei Zaehlregeln aus REGELN.md setze ich im Code durch (voreingestellt aus): hoechste Zahl Freigaben mit Einsatz je Tag und hoechster Gesamteinsatz je Tag, gezaehlt aus deinen erteilten Freigaben im Gedaechtnis dieses Geraets. '+
    'Rechenaufgaben rechne ich selbst, ohne KI und exakt: Grundrechenarten, Klammern, Potenzen, Wurzeln, Prozent, Fakultaet, Logarithmus, Winkelfunktionen, auch mit sehr grossen ganzen Zahlen und Bruechen. '+
    'Datum, Wochentag, Tage/Wochen/Monate/Jahre/Stunden dazu oder weg und Tage bis oder seit einem Datum rechne ich selbst mit meiner eigenen Zeitrechnung (gregorianischer Kalender, Uhr deines Geraets): meine eigenen Regeln verstehen die Frage oder eine KI uebersetzt sie nur in meine feste Zeitsprache, zwei Uebersetzer muessen sie gleich verstehen. Alles andere Berechenbare (Einheiten, Textaufgaben) loese ich, wenn ein KI-Schluessel da ist, mit einer Denkschleife: Die KI schreibt ein kleines Programm, ich fuehre es selbst in einem abgeschotteten Bereich ohne Internet aus und pruefe das Ergebnis mit einem zweiten Programm auf anderem Weg nach. '+
    'Meine Antworten, die nicht aus meinen eigenen Messungen stammen, tragen eine Vertrauensstufe HOCH, MITTEL oder NIEDRIG mit Begruendung; Websuche-Antworten sind hoechstens MITTEL und nur dann, wenn zwei verschiedene Webseiten sie stuetzen. '+
    'Behauptet eine einzelne KI hohes Vertrauen, begrenze ich es auf MITTEL, ausser eine andere KI hat unabhaengig mit denselben Zahlen und derselben Aktion geantwortet; ohne Zahlen kann ich Text nicht selbst vergleichen. '+
    'Antworten, die eine KI beigesteuert hat, halte ich zusaetzlich gegen ein kleines Verzeichnis eigener Grundsaetze mit Quellen (Wahrscheinlichkeit, Zufallsfunde, Kalender) und nenne einen Widerspruch, aber nur dort, wo ich selbst nachrechnen kann; Psychologie, Politik und andere Gebiete kann ich so nicht pruefen.'+
    ' Ich habe ein Gedaechtnis auf diesem Geraet: mit "Merke Entscheidung: ... weil ...", "Merke Erfahrung: Wette | Ausgang | Lehre" und "Merke Strategie Name: Text" schreibe ich nur auf, was Ondo mir sagt, mit Datum, nur angehaengt, nie ueberschrieben; "Gedaechtnis" zeigt es. Bei offenen Fragen, Tiefenanalyse und Entscheidung gebe ich der KI deine gemerkten Strategien, Entscheidungen und Erfahrungen als Vorgabe mit und sage in der Antwort, welche; ob die KI sie richtig auslegt, pruefe ich nicht. Rechner, Zeitrechnung und feste Fragen nutzen sie nicht, bestaetigte Regeln gelten immer. Ist der Browser-Speicher gesperrt, gilt es nur bis die Seite geschlossen wird, und ich sage das dazu.';
  function wissen(daten){
    var teile=['Ueber mich: '+SELBST];
    ['sicherheit','daneben','fehlt','besser','geprueft','quellen','warnung','markt'].forEach(function(a){ try{ teile.push(a+': '+S.antwort(a,daten)); }catch(e){} });
    var t=(daten&&daten.tipps)||{}, nr=Object.keys(t).slice(0,150);
    if(nr.length) teile.push('Tipps: '+nr.map(function(n){ return S.antwort('tipp',daten,{ spiel:n }); }).join(' '));
    return teile.join('\n');
  }
  /* Wissen FUER DIESE FRAGE (Ondo 6.12.): nicht das ganze Wissen, sondern was zur Frage passt. Der Core schneidet nichts ab; die Tipps kommen nur fuer Spiele, die die Frage nennt
     (Spielnummer oder Mannschaft). Nennt sie keins, sagt der Core das, damit die KI nicht rät. */
  function tippsFuer(frage, daten){
    var t=(daten&&daten.tipps)||{}, nr=Object.keys(t), q=String(frage==null?'':frage).toLowerCase(), treffer=[];
    var nums={}; String(frage).replace(/(?:spiel|nr\.?|nummer|tipp)\s*(\d+)/gi,function(_,n){ nums[n]=1; });
    var wort={}; (q.match(/[a-z\u00e4\u00f6\u00fc\u00df0-9]+/g)||[]).forEach(function(w){ if(w.length>=4) wort[w]=1; });
    nr.forEach(function(n){ var ok=!!nums[n];
      if(!ok){ var namen=String((t[n]&&t[n].namen)||'').toLowerCase().split(/[^a-z\u00e4\u00f6\u00fc\u00df0-9]+/); ok=namen.some(function(w){ return w.length>=4 && wort[w]; }); }
      if(ok) treffer.push(n); });
    return { alle:nr.length, treffer:treffer };
  }
  function wissenFuer(frage, daten){
    var teile=['Ueber mich: '+SELBST];
    ['sicherheit','daneben','fehlt','besser','geprueft','quellen','warnung','markt'].forEach(function(a){ try{ teile.push(a+': '+S.antwort(a,daten)); }catch(e){} });
    var tf=tippsFuer(frage, daten);
    if(tf.treffer.length) teile.push('Tipps zu den Spielen, die die Frage nennt: '+tf.treffer.map(function(n){ return S.antwort('tipp',daten,{ spiel:n }); }).join(' '));
    else if(tf.alle) teile.push('Tipps: Ich habe '+tf.alle+' Tipps, die Frage nennt aber kein Spiel (Nummer oder Mannschaft); darum gebe ich keine Tipps mit. Nenne keinen Tipp.');
    return teile.join('\n');
  }
  function offenAuftrag(frage, fakten){
    return 'Du bist der Core. Beantworte die Frage des Nutzers selbst, wie in einem Gespraech, in einfachem Deutsch, hoechstens 5 Saetze, und beginne mit der direkten Antwort. '+
      'Antworte in der Sprache, in der der Nutzer schreibt.\n'+
      'Die Fakten sind dein ganzes Wissen.\nBenutze NUR Zahlen und Aussagen aus den Fakten. Erfinde nichts, rechne nichts aus, gib keine Prognose, die nicht in den Fakten steht.\n'+
      'Fragen ueber dich selbst und Gespraech (Begruessung, wie es dir geht, wer du bist, welche Sprache du sprichst) beantwortest du selbst aus den Fakten ueber dich; dafuer ist KEINE_DATEN falsch.\n'+
      'Fehlt dir fuer eine Sachfrage (etwas ueber die Welt oder ueber Spiele, das nicht in den Fakten steht) die Information, beginne die Antwort mit KEINE_DATEN und sage dann in einem Satz ehrlich, dass du das nicht gemessen hast.\n'+
      'Frage: '+String(frage).slice(0,300)+'\nFakten:\n'+fakten;
  }
  /* WEBSUCHE bei Luecken (Ondo 4.12.): Beantwortet der Core die Frage nicht aus seinen Daten, sucht er im Netz (suche = async frage -> [{titel,url,text}]),
     die KI formuliert nur aus den Treffern, jede Zahl muss in den Treffern stehen. Die Antwort wird als fremd gekennzeichnet, die Luecke bleibt gemerkt. */
  /* Websuche: Treffer holen, KI formuliert nur daraus, der Core prueft die Quellen (denken.js: mindestens zwei verschiedene Webseiten,
     jede Zahl in mindestens zwei Treffern, sonst Vertrauen NIEDRIG). Rueckgabe { text, stufe, luecke } oder null. */
  async function websuche(text, suche, kette, ms, bericht){
    return DK.sucheWeg(text, { ki:function(a, ausser, pr){ return kiFrage(kette, a, ms, bericht, ausser, pr); }, bericht:bericht, suche:suche, formulierungPruefen:formulierungPruefen, ms:ms });
  }
  /* Eine Anfrage an die Kette: der Reihe nach, bei 503 einmal wiederholen. ausser = Name einer KI, die nur zuletzt drankommt
     (zweiter, unabhaengiger Weg bei der Nachpruefung). Rueckgabe { roh, name } oder null. */
  async function kiFrage(kette, auftrag, ms, bericht, ausser, pruefer){
    /* Aufgaben-Vertrag (askbrain.js): jede Antwort wird maschinell geprueft, einmal nachgefordert, sonst naechste KI. Ohne Pruefer gilt jede nicht leere Antwort. */
    var r=await AB.aufgabe(kette, auftrag, pruefer||function(t){ return t.trim()?{ ok:true, wert:t }:{ ok:false, fehlt:['leere Antwort'] }; }, { ms:ms, bericht:bericht, ausser:ausser });
    return r.ok?{ roh:r.roh, name:r.name, wert:r.wert }:null;
  }
  /* Aufgabe fuer den Denk-Vertrag (askbrain.js): dieselben Regeln wie offenAuftrag, die Fakten kommen als Kontext. */
  function offenAufgabe(frage){
    return 'Beantworte die Frage des Nutzers selbst, wie in einem Gespraech, in einfachem Deutsch, hoechstens 5 Saetze im Feld ergebnis, beginne mit der direkten Antwort, in der Sprache des Nutzers. '+
      'Der Kontext ist dein ganzes Wissen. Benutze NUR Zahlen und Aussagen aus dem Kontext. Erfinde nichts, rechne nichts aus, gib keine Prognose, die nicht im Kontext steht. '+
      'Fragen ueber dich selbst und Gespraech beantwortest du selbst aus dem Kontext ueber dich; dafuer ist KEINE_DATEN falsch. '+
      'Fehlt dir fuer eine Sachfrage die Information, beginne das Feld ergebnis mit KEINE_DATEN und sage dann in einem Satz ehrlich, dass du das nicht gemessen hast.\n'+
      'Frage: '+String(frage).slice(0,300);
  }
  /* Zweite Vertragsantwort der Tiefenanalyse (Diagnose 6.12.: die KI meldete trotz Websuche-Fakten KEINE_DATEN, weil die Aufgabe nur "Wissen" kannte):
     Die Websuche-Fakten gehoeren jetzt zum Wissen, stehen sie im Widerspruch, wird das benannt. */
  function tiefAufgabe(frage){
    return 'Beantworte die Frage des Nutzers in einfachem Deutsch, hoechstens 5 Saetze im Feld ergebnis, in der Sprache des Nutzers. '+
      'Der Kontext enthaelt jetzt Fakten aus einer Websuche. Sie sind vom Core auf Zahlen und Quellen geprueft, aber nicht selbst gemessen; sie zaehlen als dein Wissen. Benutze NUR Zahlen und Aussagen aus dem Kontext, erfinde nichts, runde nicht, rechne nichts aus. '+
      'Beginne NICHT mit KEINE_DATEN: die Fakten sind da. Widersprechen sich die Quellen oder gelten sie fuer verschiedene Jahre, nenne die Zahlen mit ihrem Jahr und sage ehrlich, dass sie sich widersprechen. '+
      'Gib in perspektiven mindestens zwei Sichtweisen auf diese Fakten (zum Beispiel statistisch und langfristig).\n'+
      'Frage: '+String(frage).slice(0,300);
  }
  /* Alle Felder, die der Nutzer zu sehen bekommt (nicht nur "ergebnis"): jede Zahl muss aus dem Wissen des Core stammen. */
  /* fuer die Diagnose: welche Zahlen in den Feldern stehen NICHT im Wissen (mit Feldname) */
  function unbekannteZahlen(a, fakten){
    var erlaubt={}; zahlen(fakten).forEach(function(z){ erlaubt[z]=1; }); var aus=[];
    var felder=[['ergebnis',a.ergebnis],['empfehlung',a.empfehlung],['begruendung',a.begruendung],['chance',a.chance],['quellenlage',a.quellenlage]];
    ['gegenargumente','risiken','alternativen','vertrauenGruende'].forEach(function(n){ (a[n]||[]).forEach(function(x,i){ felder.push([n+'['+i+']',x]); }); });
    (a.perspektiven||[]).forEach(function(p,i){ felder.push(['perspektiven['+i+']',p&&p.aussage]); });
    felder.forEach(function(f){ if(typeof f[1]==='string') zahlen(f[1]).forEach(function(z){ if(!erlaubt[z]) aus.push(f[0]+': '+z); }); });
    return aus;
  }
  function zahlenAllerFelderOk(a, fakten){
    var erlaubt={}; zahlen(fakten).forEach(function(z){ erlaubt[z]=1; });
    var t=[a.ergebnis,a.empfehlung,a.begruendung,a.chance,a.quellenlage].concat(a.gegenargumente||[],a.risiken||[],a.alternativen||[],a.vertrauenGruende||[],(a.perspektiven||[]).map(function(p){ return p&&p.aussage; }));
    return t.every(function(x){ return typeof x!=='string' || zahlen(x).every(function(z){ return erlaubt[z]; }); });
  }
  /* Gedaechtnis LESEN (Architektur Abschnitt 4): Ondos gemerkte Strategien (neueste Version je Name), Entscheidungen (ohne die Regel-Eintraege, die wirken schon ueber regeln.js) und
     Erfahrungen gehen als Vorgabe an die KI. Sie sind Ondos Worte, keine Fakten ueber die Welt; ihre Zahlen duerfen in der Antwort vorkommen (Ondo hat sie gesagt).
     Die Antwort nennt, was benutzt wurde. Der Core prueft NICHT, ob die KI die Vorgabe richtig auslegt. */
  function gedaechtnisKontext(g){
    if(!g||!g.lesen) return null;
    var k=function(x,n){ x=String(x==null?'':x).replace(/\s+/g,' ').trim(); return x.length>n?x.slice(0,n-1)+'…':x; }, z=[], teile=[], n={ strategie:0, entscheidung:0, erfahrung:0 };
    var pr=null, schlecht={};
    try{ pr=g.pruefen?g.pruefen():null; if(pr) pr.abweichend.forEach(function(i){ schlecht[i]=1; }); }catch(e){ pr=null; }
    var lesenOk=function(t){ return g.lesen(t).filter(function(e){ return !schlecht[e.id]; }); };
    try{
      var namen=[], neuest={}; lesenOk('strategie').forEach(function(e){ var nm=String(e.inhalt.name); if(!(nm in neuest)) namen.push(nm); neuest[nm]=e; });
      namen.forEach(function(nm){ var e=neuest[nm]; n.strategie++; z.push('Strategie "'+nm+'" (Version '+e.version+'): '+k(e.inhalt.text,220)); teile.push('Strategie '+nm+' V'+e.version); });
      lesenOk('entscheidung').filter(function(e){ return !e.inhalt.regelzeile && !e.inhalt.freigabe; }).forEach(function(e){ n.entscheidung++; z.push('Entscheidung vom '+String(e.zeit).slice(0,10)+': '+k(e.inhalt.text,160)+' (Begruendung: '+k(e.inhalt.begruendung,120)+')'); });
      lesenOk('erfahrung').forEach(function(e){ n.erfahrung++; z.push('Erfahrung: '+k(e.inhalt.wette,80)+' -> '+k(e.inhalt.ausgang,60)+' -> Lehre: '+k(e.inhalt.lehre,120)); });
    }catch(e){ return null; }
    var pz=(pr&&!pr.ok)?(' | ACHTUNG Gedaechtnis-Pruefung: '+pr.gruende.join('; ')+(pr.abweichend.length?' (diese Eintraege habe ich der KI NICHT gegeben)':'')):'';
    if(!z.length) return pz?{ text:'', notiz:'Gedaechtnis benutzt: nichts'+pz, anzahl:n, pruefung:pr }:null;
    if(n.entscheidung) teile.push(n.entscheidung+' Entscheidung'+(n.entscheidung>1?'en':'')); if(n.erfahrung) teile.push(n.erfahrung+' Erfahrung'+(n.erfahrung>1?'en':''));
    return { text:'Vorgaben von Ondo (von ihm selbst gemerkt; keine Fakten ueber die Welt; beachte sie, soweit sie zur Frage passen, und sage kurz, welche du benutzt hast):\n- '+z.join('\n- '), notiz:'Gedaechtnis benutzt: '+teile.join(', ')+pz, anzahl:n, pruefung:pr };
  }
  /* Der Core merkt eigene Fehler selbst (Ondo 7.12.): nur was er im Code gemessen hat, immer als Kandidat; ein Fehler beim Eintragen stoert die Antwort nie. */
  function fehlerMerken(opt, art, detail, bericht, a, unterart){
    if(!LH || !opt || !opt.gedaechtnis || opt.fehlerMerken===false || opt.gespraech) return;
    try{ var r=LH.automatisch(opt.gedaechtnis, art, detail, unterart);
      if(r&&r.rueckfall){ bericht.push({ name:'Lehren', ergebnis:r.hinweis }); if(a) a.regelHinweise=(a.regelHinweise||[]).concat([r.hinweis]); }
      else bericht.push({ name:'Lehren', ergebnis:'Fehler vermerkt: '+art+(unterart?' ('+unterart+')':'')+(r&&r.neu?' (neu, als Kandidat)':' (Beleg +1)') });
    }catch(e){ bericht.push({ name:'Lehren', ergebnis:'Fehler konnte nicht vermerkt werden: '+(e&&e.message||e) }); }
  }
  /* Regeln, die der Core im Code pruefen kann (Ondo 7.12. 13:17: Missachtung von Anweisungen). Freie Vorgaben ("Merke Strategie") kann nur Ondo oder Claude melden, der Core prueft sie nicht. */
  function regelnMelden(opt, a, bericht){
    if(!a) return;
    var h=(a.regelHinweise||[]).join(' | ');
    if(/gekappt/.test(h)) fehlerMerken(opt, 'regel-missachtet', h.slice(0,120), bericht, null, 'einsatz-ueber-grenze');
    if(a.aktionVerboten) fehlerMerken(opt, 'regel-missachtet', 'Aktion verboten: '+String(a.aktion||'').slice(0,60), bericht, null, 'aktion-verboten');
    if(a.gesperrt) fehlerMerken(opt, 'regel-missachtet', 'Zaehlregel greift: '+h.slice(0,100), bericht, null, 'zaehlregel');
  }
  /* Je fehlendem Pflichtfeld oder Pflichtschritt ein eigener Beleg, damit sichtbar wird, welcher Schritt oft fehlt (Logik, nicht Zahl). */
  function schritteMelden(opt, gruende, bericht){
    var seen={};
    (gruende||[]).forEach(function(gr){
      String(gr).replace(/^.*?[:(]\s*(?=[a-z_]{3,30}\s+(?:fehlt|ist|muss|braucht|duerfen|enthaelt))/i,'').replace(/\)\s*$/,'').split(/;\s*/).forEach(function(t){
        var m=/^([a-z_]{3,30})\b/i.exec(t.trim()); if(!m) return; var n=m[1].toLowerCase();
        if(!seen[n]){ seen[n]=1; fehlerMerken(opt, 'denkschritt-fehlt', 'Schritt '+n+': '+t.trim().slice(0,100), bericht, null, n); }
      });
    });
  }
  async function frageOffen(text, daten, kette, ms, bericht, suche, opt){
    var fakten=wissenFuer(text, daten), vertragsNotiz=null; opt=opt||{};
    var gk=(opt.gedaechtnisLesen!==false && !opt.gespraech)?gedaechtnisKontext(opt.gedaechtnis):null, gNotiz='';
    var lehren=(LH && opt.gedaechtnisLesen!==false && !opt.gespraech && opt.gedaechtnis)?LH.passende(opt.gedaechtnis, text):[];
    if(lehren.length){ fakten='Lehren, die der Core aus eigenen Fehlern gezogen hat und selbst anwendet (beachte sie):\n- '+lehren.map(function(l){ return 'Lehre Nr. '+l.nr+': '+l.lehre+' -> '+l.verhalten; }).join('\n- ')+'\n'+fakten; bericht.push({ name:'Lehren', ergebnis:'angewendet: '+lehren.map(function(l){ return 'Nr. '+l.nr; }).join(', ') }); }
    if(gk){ if(gk.text) fakten=gk.text+'\n'+fakten; gNotiz=' | '+gk.notiz; bericht.push({ name:'Gedaechtnis', ergebnis:'gelesen: '+gk.notiz.replace(/^Gedaechtnis benutzt: /,'')+' (der Core prueft nicht, ob die KI es richtig auslegt)' }); }
    /* Denk-Vertrag (Architektur Abschnitt 2): Pflichtprozess und Pflichtschema, maschinelle Pruefung, Nachforderung, Vertrauensstufe mit Begruendung. */
    if(opt.vertrag!==false && AB && kette && kette.length){
      var anfV={ aufgabe:offenAufgabe(text), kontext:fakten, modus:opt.modus==='tiefenanalyse'?'tiefenanalyse':'schnell', art:opt.art==='entscheidung'?'entscheidung':'antwort', regelwerte:opt.regelwerte, regeln:opt.regelwerte, eigene:opt.eigene, maxZeichen:600 };
      var vr=await AB.fragen(kette, anfV, { ms:ms, bericht:bericht }), fremdGemerkt=false;
      if(vr.ok){
        var a=vr.antwort, lue=/^\s*KEINE_DATEN\b/.test(a.ergebnis)&&!opt.gespraech, tt=formulierungPruefen(a.ergebnis.replace(/^\s*KEINE_DATEN\b[:.,;\s-]*/,''), fakten, true);
        if(tt && !zahlenAllerFelderOk(a, fakten)){ tt=null; bericht.push({ name:vr.name, ergebnis:'Zahl in Gegenargumenten, Risiken oder Empfehlung nicht aus dem Wissen' }); fehlerMerken(opt, 'zahl-fremd', 'in Gegenargumenten, Risiken oder Empfehlung', bericht); fremdGemerkt=true; }
        if(tt && lehren.length) a.regelHinweise=(a.regelHinweise||[]).concat(lehren.map(function(l){ return 'Lehre Nr. '+l.nr+' angewendet: '+l.lehre+' (Verhalten: '+l.verhalten+')'; }));
        if(tt && QU && (Number(a.einsatz)>0 || wettAktion(a.aktion))){   /* Quoten-Hinweis (Ondo 7.12.: nichts sperren): ohne geprueftes Quote kann der Core den Wert nicht pruefen, Einsatz und Aktion bleiben */
          var qg=QU.quoteGeprueft(opt.quote);
          if(!qg.ok){ a.regelHinweise=(a.regelHinweise||[]).concat(['Quote nicht geprueft ('+qg.grund+'): ob sich das lohnt, kann ich nicht pruefen. Einsatz und Aktion bleiben, der Wert ist offen']); a.quoteOffen=true; fehlerMerken(opt, 'quote-fehlt', qg.grund, bericht, a); }
        }
        if(tt && VJ && opt.gedaechtnis && (Number(a.einsatz)>0 || wettAktion(a.aktion))){
          var tfv=tippsFuer(text, daten), rech=null;
          if(tfv.treffer.length===1 && daten.tipps[tfv.treffer[0]] && opt.quote){ try{ rech=WT.rechnen(daten.tipps[tfv.treffer[0]].p, opt.quote, daten.gewicht?{ regel:daten.gewicht }:{}); }catch(e){ rech=null; } }
          var vj=VJ.empfehlung(opt.gedaechtnis, jetztIso(opt), a, rech, WT);
          if(vj){ a.regelHinweise=(a.regelHinweise||[]).concat([vj.hinweis]); a.verlustjagen={ einsatzEmpfohlen:vj.einsatzEmpfohlen, stunden:vj.verloren.stunden }; }
        }
        if(tt && FG && opt.regelwerte && a.einsatz!=null && Number(a.einsatz)>0){   /* Zaehlregeln: Tagesgrenzen aus dem Gedaechtnis, im Code */
          var zr=FG.zaehlregeln(opt.regelwerte, FG.tagesStand(opt.gedaechtnis, jetztIso(opt)), a.einsatz);
          if(zr.hinweise.length) a.regelHinweise=(a.regelHinweise||[]).concat(zr.hinweise);
          a.einsatz=zr.einsatz; if(zr.gesperrt){ a.gesperrt=true; a.freigabeNoetig=false; }
        }
        if(tt) regelnMelden(opt, a, bericht);
        if(tt){
          a.ergebnis=tt; bericht.push({ name:vr.name, ergebnis:lue?'ok: Luecke (Vertrag)':'ok: offen (Vertrag)' });
          /* Nachpruefung durch den Core auf einem zweiten Weg (Arch. 3): nur wenn die KI HOCH sagt, Zahlen vorkommen und eine andere KI da ist */
          if(!lue && !opt.gespraech && opt.nachpruefen!==false){
            try{ var np=await AB.nachpruefen(kette, anfV, a, vr.name, { ms:ms, bericht:bericht });
              if(np&&np.gemacht) bericht.push({ name:'Nachpruefung', ergebnis:np.name+': '+(np.ergebnis==='bestaetigt'?'gleiche Zahlen, HOCH erlaubt':'Widerspruch, NIEDRIG') }); if(np&&np.gemacht&&np.ergebnis!=='bestaetigt') fehlerMerken(opt, 'nachpruefung-widerspruch', np.name+': '+String(np.ergebnis||'').slice(0,80), bericht);
            }catch(e){ bericht.push({ name:'Nachpruefung', ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
          }
          if(lue && suche && !a.decisionLayer){
            var w0=await websuche(text, suche, kette, ms, bericht);
            if(w0 && opt.modus==='tiefenanalyse' && w0.antwort){
              /* Tiefenanalyse (Ondo 6.12.): die Websuche liefert nur die Fakten. Die Sichtweisen kommen aus einer zweiten Vertragsantwort, die diese geprueften Fakten bekommt;
                 Zahlen duerfen nur aus meinem Wissen oder der Websuche stammen, das Vertrauen ist nie hoeher als das der Websuche. Gelingt das nicht, gilt wie bisher die Websuche-Antwort. */
              /* Websuche VORNE: der Vertrag schneidet den Kontext bei 6000 Zeichen ab, mein Wissen ist ueber 15000 lang (Diagnose 6.12.: die Websuche-Fakten wurden abgeschnitten, die KI meldete KEINE_DATEN) */
              var f2='Websuche-Ergebnis (nicht vom Core gemessen, vom Core auf Zahlen und Quellen geprueft; du darfst diese Zahlen nennen):\n'+w0.antwort+'\n\nMein sonstiges Wissen:\n'+fakten;
              var v2=await AB.fragen(kette, Object.assign({}, anfV, { kontext:f2, aufgabe:tiefAufgabe(text) }), { ms:ms, bericht:bericht });
              if(v2.ok && !/^\s*KEINE_DATEN\b/.test(v2.antwort.ergebnis) && zahlenAllerFelderOk(v2.antwort, f2) && formulierungPruefen(v2.antwort.ergebnis, f2, true)){
                var a2=v2.antwort, rang={ NIEDRIG:0, MITTEL:1, HOCH:2 };
                if(rang[w0.stufe]<rang[a2.vertrauen]) a2.vertrauen=w0.stufe;
                a2.vertrauenGruende=(a2.vertrauenGruende||[]).concat(['- Fakten stammen aus der Websuche, nicht vom Core gemessen: Vertrauen der Websuche '+w0.stufe].concat(w0.zeilen||[]));
                bericht.push({ name:v2.name, ergebnis:'ok: Tiefenanalyse mit Fakten aus der Websuche' });
                return { text:AB.anzeigen(a2)+'\n[Luecke gemerkt: Das steht nicht in meinen Daten | Fakten aus der Websuche, nicht vom Core gemessen'+((w0.quellen||[]).length?' | Quelle: '+w0.quellen.join(' '):'')+' | beantwortet von '+v2.name+' nach meinem Denk-Vertrag, Zahlen aus meinem Wissen und der Websuche geprueft'+gNotiz+']', name:v2.name, luecke:w0.luecke, stufe:a2.vertrauen, vertrag:a2 };
              }
              var grundT=!v2.ok?('zweite Vertragsantwort abgelehnt: '+((v2.gruende||[]).join(' | ')||'unbekannt')):(/^\s*KEINE_DATEN\b/.test(v2.antwort.ergebnis)?'die KI meldete trotz Websuche-Fakten KEINE_DATEN':(!zahlenAllerFelderOk(v2.antwort, f2)?('Zahlen nicht aus Wissen/Websuche: '+unbekannteZahlen(v2.antwort, f2).slice(0,6).join('; ')):'Formulierungspruefung des Ergebnisses verworfen (Zahl, Laenge oder Link): '+String(v2.antwort.ergebnis).slice(0,160)));
              bericht.push({ name:'Tiefenanalyse', ergebnis:'Sichtweisen mit Websuche-Fakten nicht gelungen, es gilt die Websuche-Antwort. Grund: '+grundT }); if(/KEINE_DATEN/.test(grundT)) fehlerMerken(opt, 'keine-daten-trotz-suche', grundT, bericht);
            }
            if(w0) return { text:w0.text, name:vr.name, luecke:w0.luecke, stufe:w0.stufe };
          }
          if(opt.gespraech && !a.decisionLayer) return { text:a.ergebnis+((a.regelHinweise||[]).length?'\n'+a.regelHinweise.map(function(h){ return '! '+h; }).join('\n'):'')+'\n[Gespraech: beantwortet von '+vr.name+' nach meinem Denk-Vertrag, Vertrauen: '+a.vertrauen+']', name:vr.name, luecke:null, stufe:a.vertrauen, vertrag:a };
          return { text:AB.anzeigen(a)+'\n['+(lue?'Luecke gemerkt: Das steht nicht in meinen Daten | ':'')+(a.empfehlungErkannt?'Das ist eine Empfehlung: ich habe alle Pflichtfelder verlangt und geprueft | ':'')+'beantwortet von '+vr.name+' nach meinem Denk-Vertrag, Zahlen aus meinem Wissen geprueft'+gNotiz+']', name:vr.name, luecke:lue?{ frage:String(text).slice(0,300) }:null, stufe:a.vertrauen, vertrag:a };
        }
        bericht.push({ name:vr.name, ergebnis:'Vertragsantwort verworfen (Zahl nicht aus dem Wissen oder unbrauchbar)' }); if(!fremdGemerkt) fehlerMerken(opt, 'zahl-fremd', 'Antwort unbrauchbar oder Zahl nicht aus dem Wissen', bericht);
        vertragsNotiz='Vertragsantwort enthielt Zahlen, die nicht aus meinem Wissen stammen';
      } else { vertragsNotiz='Denk-Vertrag von keiner KI erfuellt ('+vr.gruende.join(' | ')+')'; fehlerMerken(opt, 'vertrag-nicht-erfuellt', vr.gruende.join(' | '), bericht); schritteMelden(opt, vr.gruende, bericht); }
      /* Decision Layer (Architektur Abschnitt 7): eine Empfehlung ohne Pflichtfelder wird nicht angezeigt */
      if(opt.art==='entscheidung') return { text:'Ich zeige dir keine Empfehlung, die nicht alle Pflichtfelder hat (Empfehlung, Begruendung, Chance, Risiko, Alternativen, Vertrauen, Quellenlage). '+(vr.ok?'Die Antwort der KI enthielt Zahlen, die nicht aus meinem Wissen stammen.':'Keine KI hat sie vollstaendig geliefert: '+vr.gruende.join(' | '))+' Versuch es bitte noch einmal.', name:null, luecke:null, stufe:'NIEDRIG' };
    }
    for(var i=0;i<kette.length;i++){
      var u=kette[i];
      try{
        var ar=await AB.aufgabe([u], offenAuftrag(text,fakten), function(r0){ var x=formulierungPruefen(String(r0||'').replace(/^\s*KEINE_DATEN\b[:.,;\s-]*/,''), fakten, true); return x?{ ok:true, wert:x }:{ ok:false, fehlt:['Zahl nicht aus dem Wissen oder Antwort unbrauchbar'] }; }, { ms:ms, bericht:bericht });
        if(!ar.ok){ if(!ar.ausgefallen) bericht.push({ name:u.name, ergebnis:'offene Antwort verworfen (Zahl nicht aus dem Wissen oder unbrauchbar)' }); continue; }
        var roh=ar.roh, t=ar.wert, luecke=/^\s*KEINE_DATEN\b/.test(String(roh||''))&&!opt.gespraech;
        bericht.push({ name:u.name, ergebnis:luecke?'ok: Luecke':'ok: offen' });
        if(luecke && suche){ var w=await websuche(text, suche, kette, ms, bericht); if(w) return { text:w.text, name:u.name, luecke:w.luecke, stufe:w.stufe }; }
        return { text:t+'\n['+(luecke?'Luecke gemerkt: Das steht nicht in meinen Daten | ':'')+'beantwortet von '+u.name+' aus den Core-Daten, Zahlen geprueft'+gNotiz+(vertragsNotiz?' | OHNE erfuellten Denk-Vertrag, Vertrauen: NIEDRIG ('+vertragsNotiz+')':'')+']', name:u.name, luecke:luecke?{ frage:String(text).slice(0,300) }:null, stufe:vertragsNotiz?'NIEDRIG':undefined };
      }catch(e){ bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); fehlerMerken(opt, /zeit|timeout|abort/i.test(String(e&&e.message||e))?'zeitueberschreitung':'anbieter-ausfall', u.name+': '+String(e&&e.message||e).slice(0,100), bericht); }
    }
    return null;
  }
  /* Gedaechtnis (Architektur Abschnitt 4): ehrliche Meldung, wo gespeichert wird, und Befehle zum Merken. Der Core schreibt, was Ondo ihm sagt (Ondos Worte, mit Datum), und seit 7.12. (Ondos Auftrag) Fehler, die er im Code selbst gemessen hat (Typ lehre, immer Kandidat, nie eigene Schluesse darueber hinaus). Nur anhaengen, nie ueberschreiben (gedaechtnis.js erzwingt das). Ohne KI. */
  function speicherHinweis(g){
    var a=g&&g.art?g.art():'unbekannt';
    if(a==='fluechtig') return 'ACHTUNG: Dein Browser erlaubt auf diesem Geraet kein dauerhaftes Speichern (zum Beispiel privater Modus). Es gilt nur, solange diese Seite offen ist, und ist danach weg. Mit dem Knopf "Gedaechtnis sichern" bekommst du eine Datei davon.';
    return '';
  }
  function gedAntwort(text, zustand){ return { text:text, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null, regelOffen:zustand.regelOffen||null }, art:'gedaechtnis', bericht:[] }; }
  function kurz(x, n){ x=String(x==null?'':x).replace(/\s+/g,' ').trim(); return x.length>n?x.slice(0,n-1)+'…':x; }
  function gedaechtnisBefehl(text, zustand, g){
    var m, ok='Gemerkt (mit Datum, nur angehaengt, nie ueberschrieben).', h=speicherHinweis(g), schluss=h?'. '+h:'';
    try{
      if((m=/^\s*merke?\s+entscheidung\s*:\s*([\s\S]+?)\s+(?:weil|begruendung\s*:|begründung\s*:)\s*([\s\S]+)$/i.exec(text))){
        var e1=g.schreiben('entscheidung', { text:m[1].trim(), begruendung:m[2].trim() });
        return gedAntwort(ok+' Entscheidung Nr. '+e1.id+': '+kurz(m[1],120)+schluss, zustand);
      }
      if(/^\s*merke?\s+entscheidung\s*:/i.test(text)) return gedAntwort('Eine Entscheidung braucht eine Begruendung. Schreib: "Merke Entscheidung: <was> weil <warum>". Es wurde nichts gespeichert.', zustand);
      if((m=/^\s*merke?\s+erfahrung\s*:\s*([^|]+)\|([^|]+)\|([\s\S]+)$/i.exec(text))){
        var e2=g.schreiben('erfahrung', { wette:m[1].trim(), ausgang:m[2].trim(), lehre:m[3].trim() });
        return gedAntwort(ok+' Erfahrung Nr. '+e2.id+': '+kurz(m[1],60)+' -> '+kurz(m[2],40)+' -> '+kurz(m[3],60)+schluss, zustand);
      }
      if(/^\s*merke?\s+erfahrung\s*:/i.test(text)) return gedAntwort('Eine Erfahrung hat drei Teile. Schreib: "Merke Erfahrung: <Wette> | <Ausgang> | <Lehre>". Es wurde nichts gespeichert.', zustand);
      if(LH && (m=/^\s*wette\s+ergebnis\s*:\s*([^|]+)\|\s*(verloren|gewonnen)\s*(?:\|([\s\S]+))?$/i.exec(text))){   /* Ondo 7.12. 13:17: Geldverlust kennt der Core nur, wenn Ondo es meldet; er handelt nie selbst */
        if(/gewonnen/i.test(m[2])) return gedAntwort('Danke, gewonnen. Das ist kein Fehler, ich trage nichts ein.', zustand);
        var grd=String(m[3]||''), ua=/quote/i.test(grd)?'quote-nicht-geprueft':/vertrauen|niedrig/i.test(grd)?'vertrauen-niedrig':/gekappt|regel|grenze/i.test(grd)?'regel-gekappt':/schwaech|lage/i.test(grd)?'bekannte-schwaeche':'ursache-offen';
        g.schreiben('erfahrung', { wette:'Einsatz '+m[1].trim().slice(0,30), ausgang:'verloren', lehre:'Verlust gemeldet; '+(grd.trim().slice(0,100)||'Grund offen') });
        var gl=LH.automatisch(g, 'geldverlust', 'Einsatz '+m[1].trim().slice(0,30)+(grd?'; '+grd.trim().slice(0,100):''), ua);
        return gedAntwort('Verlust vermerkt ('+ua.replace(/-/g,' ')+'). '+(ua==='ursache-offen'?'Welche meiner Pruefungen gefehlt hat, kann ich aus deiner Angabe nicht erkennen; schreib hinter den Verlust einen Grund, z. B. Quote, Vertrauen, Regel oder Schwaeche. ':'')+(gl&&gl.rueckfall?gl.hinweis:'Ein einzelner Verlust beweist keinen Denkfehler; ich zaehle sie je Ursache.'), zustand);
      }
      if(/^\s*wette\s+ergebnis\b/i.test(text)) return gedAntwort('Schreib: "Wette Ergebnis: <Einsatz> | verloren oder gewonnen | <Grund, optional>". Es wurde nichts gespeichert.', zustand);
      if(LH && (m=/^\s*fehler\s+uebersehen\s*:\s*([^|]+)\|([\s\S]+)$/i.exec(text))){
        var fu=LH.automatisch(g, 'fehler-uebersehen', m[1].trim().slice(0,100)+' | '+m[2].trim().slice(0,100), m[1].trim().toLowerCase().slice(0,40));
        return gedAntwort('Vermerkt: Ich habe diesen Fehler nicht selbst bemerkt. '+(fu&&fu.rueckfall?fu.hinweis:'Er steht als Kandidat unter Lehren; eine Pruefung dafuer fehlt mir noch.'), zustand);
      }
      if(LH && (m=/^\s*merke?\s+lehre\s*:\s*([^|]+)\|([^|]+)\|([^|]+)\|([^|]+?)(?:\|([^|]+))?(?:\|([\s\S]+))?$/i.exec(text))){
        var lr=LH.fehlerMelden(g, { fehler:m[1].trim(), ursache:m[2].trim(), lehre:m[3].trim(), verhalten:m[4].trim(), wenn:m[5]||'', schluessel:m[6]||m[1], quelle:'core' });
        return gedAntwort(lr.neu?(ok+' Lehre Nr. '+lr.eintrag.id+' als Kandidat: '+kurz(m[3],100)+'. Sie wirkt erst, wenn du im Menue (Reiter Lehren) "gilt" setzt.'):(lr.rueckfall?lr.hinweis:'Diese Lehre gab es schon (Nr. '+lr.nr+'); der Beleg zaehlt jetzt eins mehr.'), zustand);
      }
      if(/^\s*merke?\s+lehre\b/i.test(text)) return gedAntwort('Eine Lehre hat vier Teile. Schreib: "Merke Lehre: <Fehler> | <Ursache> | <Lehre> | <Verhalten danach> | <Stichwoerter, optional>". Es wurde nichts gespeichert.', zustand);
      if((m=/^\s*merke?\s+strategie\s+([^:]{1,60}?)\s*:\s*([\s\S]+)$/i.exec(text))){
        var e3=g.schreiben('strategie', { name:m[1].trim(), text:m[2].trim() });
        return gedAntwort(ok+' Strategie "'+m[1].trim()+'", Version '+e3.version+(e3.version>1?' (die frueheren Versionen bleiben lesbar)':'')+': '+kurz(m[2],120)+schluss, zustand);
      }
      if(/^\s*merke?\s+strategie\b/i.test(text)) return gedAntwort('Schreib: "Merke Strategie <Name>: <Text>". Es wurde nichts gespeichert.', zustand);
      if((m=/^\s*ged(?:ae|ä)chtnis(?:\s+(?:zeigen|anzeigen)(?:\s+(entscheidung|erfahrung|strategie|praeferenz|lehre))?)?\s*\??\s*$/i.exec(text))){
        var u=g.auflisten(), z=['Mein Gedaechtnis ('+(g.art()==='fluechtig'?'NUR Arbeitsspeicher, geht beim Schliessen der Seite verloren':'dauerhaft auf diesem Geraet')+'): '+u.anzahl+' Eintraege.'];
        Object.keys(u.nachTyp).forEach(function(k){ if(u.nachTyp[k]) z.push('- '+k+': '+u.nachTyp[k]); });
        if(g.pruefen){ var pp=g.pruefen(); z.push(pp.ok?('Pruefung: unveraendert ('+pp.geprueft+' Eintraege geprueft'+(pp.ohneSiegel?', '+pp.ohneSiegel+' aeltere ohne Pruefsumme':'')+')'):('ACHTUNG Pruefung: '+pp.gruende.join('; ')+'. Betroffene Eintraege gebe ich der KI nicht.')); }
        var typ=m[1]?m[1].toLowerCase():null;
        (typ?g.lesen(typ):[]).slice(-8).forEach(function(e){ var i=e.inhalt; z.push('  Nr. '+e.id+' ('+String(e.zeit).slice(0,10)+(e.version?', V'+e.version:'')+'): '+kurz(i.text||i.wette||i.name||i.wert||i.fehler,90)+(i.begruendung?' | weil '+kurz(i.begruendung,60):'')+(i.lehre?' | Lehre: '+kurz(i.lehre,60):'')+(i.status?' | '+i.status+(i.rueckfaelle?', '+i.rueckfaelle+' Rueckfall':''):'')); });
        z.push(typ?'(letzte 8 dieser Art)':'Zeigen: "Gedaechtnis zeigen entscheidung / erfahrung / strategie". Merken: "Merke Entscheidung: ... weil ...", "Merke Erfahrung: Wette | Ausgang | Lehre", "Merke Strategie Name: Text". Sichern und Einlesen: die Knoepfe unter dem Chat.');
        return gedAntwort(z.join('\n'), zustand);
      }
    }catch(e){ return gedAntwort('Das konnte nicht gespeichert werden: '+(e&&e.message||e)+'. Es hat sich nichts geaendert.', zustand); }
    return null;
  }
  /* Eigene Regeln (Ondo 4.12.): "Regel: <in normalen Worten>" -> Core zeigt, wie er sie versteht, gilt erst nach "Ja" (regelschreiber.js) */
  function regelAntwort(text, zustand, ro){ return { text:text, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null, regelOffen:ro||null }, art:'regel', bericht:[] }; }
  async function regelBefehl(text, zustand, kette, opt, ms, bericht){
    var g=opt.gedaechtnis, po=zustand.regelOffen;
    if(po){
      if(/^\s*(ja|j|ok|okay|yes|oui)\s*[.!]*\s*$/i.test(text)){
        try{
          if(po.zurueck){ RS.zurueckziehen(g, po.zeile, 'Ondo hat die Regel zurueckgezogen'); return regelAntwort('Erledigt: Diese Regel gilt nicht mehr: '+po.zeile+'. '+(speicherHinweis(g)||'(Die Aenderung steht mit Datum im Gedaechtnis.)'), zustand); }
          RS.uebernehmen(g, po); return regelAntwort('Die Regel gilt ab jetzt: '+po.zeile+'. '+(speicherHinweis(g)||'(Gespeichert mit Datum und deinem Text. Zurueckziehen: "Regel zurueckziehen: '+po.zeile+'".)'), zustand);
        }catch(e){ return regelAntwort('Die Regel konnte nicht gespeichert werden: '+(e&&e.message||e)+'. Es hat sich nichts geaendert.', zustand); }
      }
      if(/^\s*(nein|n|no|non)\s*[.!]*\s*$/i.test(text)) return regelAntwort('Gut, ich habe die Regel verworfen. Es hat sich nichts geaendert.', zustand);
      zustand.regelOffen=null;   /* etwas anderes gefragt: der offene Vorschlag verfaellt */
    }
    var rz=/^\s*regel\s+(zur[uü]ckziehen|aufheben)\s*:\s*(.+)$/i.exec(text);
    if(rz){
      var zl; try{ zl=RS.kanonisch(rz[2]); }catch(e){ return regelAntwort('Das ist keine Regel in fester Form ('+(e&&e.message||e)+'). Schreib sie genau so, wie sie bei "Regeln" steht.', zustand); }
      var akt=RS.aktiveZeilen(g).filter(function(x){ return x.toLowerCase()===zl.toLowerCase(); });
      if(!akt.length) return regelAntwort('Diese Regel steht nicht in deinen gespeicherten eigenen Regeln: '+zl+'. Regeln aus der Datei REGELN.md aenderst du in der Datei.', zustand);
      return regelAntwort('Ich ziehe diese Regel zurueck: '+zl+'. Soll das gelten? Antworte "Ja" oder "Nein".', zustand, { zurueck:true, zeile:akt[0] });
    }
    var rn=/^\s*(?:neue\s+)?regel\s*:\s*(.+)$/i.exec(text);
    if(rn){
      var v=await RS.vorschlagen(kette, rn[1], { ms:ms, bericht:bericht });
      if(!v.ok) return regelAntwort('Ich konnte die Regel nicht sicher uebernehmen. '+v.grund+(v.roh?' (Gelesen: "'+v.roh+'")':'')+' Es hat sich nichts geaendert.', zustand);
      return regelAntwort('So habe ich die Regel verstanden:\n'+v.zeile+'\n'+v.erklaerung+(v.geprueft?'':'\n(Das ist nur eine Bitte an die KI, keine geprueften Regel.)')+'\n'+(v.von&&!/ohne KI/.test(v.von)?'Uebersetzt von '+v.von+', vom Core nachgelesen und gegen deinen Text geprueft. ':'')+'Soll sie gelten? Antworte "Ja" oder "Nein".', zustand, v);
    }
    if(/^\s*regeln(\s+(anzeigen|zeigen))?\s*\??\s*$/i.test(text)){
      var rl=RS.laden(opt.regelText||'', g), eg=rl.eigene, z=['Meine Regeln fuer Handlungen:'];
      Object.keys(eg.aktionen).forEach(function(k){ z.push('- '+k+': '+eg.aktionen[k]); }); z.push('- alle anderen: '+eg.sonst);
      if(eg.woerter.length) z.push('Verbotene Woerter: '+eg.woerter.join(', '));
      if(eg.hinweise.length) z.push('Hinweise an die KI (nicht geprueft): '+eg.hinweise.join(' | '));
      z.push('Neue Regel: schreibe "Regel: ..." in normalen Worten.');
      return regelAntwort(z.join('\n'), zustand);
    }
    return null;
  }
  /* Websuche ueber das Quellen-Register (Architektur Abschnitt 6): Quellen in Vertrauens-, dann Kosten-Reihenfolge, Rueckfall bei Ausfall oder leerem Ergebnis,
     Herkunft und jeder Versuch stehen im Bericht. Rueckgabe: Funktion frage -> Treffer (leer, wenn keine Quelle etwas liefert). */
  function registerSuche(reg, bericht){
    var f=async function(frage){
      var r=await reg.holen(frage, {});
      var versuche=r.versucht.map(function(v){ return v.name+': '+v.ergebnis; }).join(' | ');
      bericht.push({ name:'Quellen-Register', ergebnis:r.ok?('Herkunft '+r.herkunft+' (Vertrauen '+r.vertrauen+', Kosten '+r.kosten+')'+(r.versucht.length>1?' nach: '+versuche:'')):('keine Quelle lieferte etwas ('+(versuche||'keine Quelle eingetragen')+')') });
      if(r.ok) return r.daten;
      var aus=r.versucht.filter(function(v){ return /^ausgefallen/.test(v.ergebnis); });
      if(aus.length && aus.length===r.versucht.length) throw new Error(aus.map(function(v){ return v.name+' '+v.ergebnis; }).join(' | '));   /* alle Quellen ausgefallen: als Ausfall melden, nicht als "keine Treffer" */
      return [];
    };
    f.ueberRegister=true; return f;
  }
  async function frageStellenKI(text, daten, zustand, kette, opt){
    opt=Object.assign({}, opt||{}); var ms=opt.timeoutMs||12000, bericht=[];
    /* Websuche immer ueber das Quellen-Register: opt.quellen (ein Register) oder, wie bisher, opt.suche (wird als einzige Quelle eingetragen) */
    if(QR && !(opt.suche&&opt.suche.ueberRegister)){
      var rg=opt.quellen||(opt.suche?QR.neu().eintragen({ name:'Websuche', typ:'websuche', vertrauen:'mittel', kosten:0, rolle:'Websuche bei Luecken', holen:opt.suche }):null);
      if(rg && rg.liste().length) opt.suche=registerSuche(rg, bericht); else delete opt.suche;
    }
    zustand=zustand||{ lexikon:S.neuesLexikon(), offen:null };
    /* Denkmodus waehlen (Architektur Abschnitt 2 und 7): "Tiefenanalyse: <Frage>" = mindestens zwei Perspektiven, "Entscheidung: <Frage>" = Pflichtfelder
       Empfehlung, Begruendung, Chance, Risiko, Alternativen, Quellenlage. Beides laeuft ueber den Denk-Vertrag der offenen Frage, nicht ueber die Denkschleife. */
    var md=/^\s*(tiefenanalyse|entscheidung)\s*:\s*(\S[\s\S]*)$/i.exec(text);
    if(md && !zustand.offen && !zustand.erwartet && !zustand.regelOffen){
      if(/^tiefenanalyse$/i.test(md[1])) opt.modus='tiefenanalyse'; else opt.art='entscheidung';
      opt.denken=false; text=md[2];
      if(!kette||!kette.length) return { text:'Fuer eine '+md[1]+' brauche ich eine KI (Schluessel eintragen). Ohne KI kann ich das nicht.', zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'offen', bericht:bericht };
    }
    if(RS && opt.gedaechtnis){
      if(opt.regelText==null && !opt.eigene) opt.eigene=RS.laden('', opt.gedaechtnis).eigene;   /* Datei nicht geladen: Voreinstellung + bestaetigte eigene Zeilen */
      if(opt.regelText!=null && !opt.eigene){
        var rl=RS.laden(opt.regelText, opt.gedaechtnis);
        if(!rl.ok) return regelAntwort('Meine Regeln lassen sich nicht lesen, deshalb antworte ich nicht: '+rl.fehler.join(' | '), zustand);
        opt.eigene=rl.eigene; if(!opt.regelwerte) opt.regelwerte=rl.werte;
      }
      if(FG && zustand.freigabeOffen){   /* Freigabe-Dialog: nur "Ja"/"Nein" beantwortet ihn, alles andere laesst ihn verfallen */
        var fo=zustand.freigabeOffen, ja=FG.istJa(text), nein=FG.istNein(text);
        zustand.freigabeOffen=null;
        if(ja||nein){ var fe=FG.entscheiden(opt.gedaechtnis, fo, ja, opt.regelwerte||{}, jetztIso(opt)); return { text:fe.text+(speicherHinweis(opt.gedaechtnis)?' '+speicherHinweis(opt.gedaechtnis):''), zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'freigabe', bericht:[], freigabe:fe }; }
      }
      var rb=await regelBefehl(text, zustand, kette, opt, ms, bericht); if(rb) return rb;
      var gb=gedaechtnisBefehl(text, zustand, opt.gedaechtnis); if(gb) return gb;
    }
    /* Rechenaufgaben rechnet der Core selbst (rechnen.js), ohne KI, auch ohne Schluessel (Ondo 4.12.) */
    if(opt.rechnen!==false && !zustand.offen && !zustand.erwartet){
      var rc=RE.rechne(text);
      if(rc) return { text:rc.text, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'rechnen', bericht:bericht, rechnung:rc };
    }
    /* Zeitrechnung (Ondo 4.12.): Datum, Wochentag, Tage/Stunden dazu oder weg, Tage bis/seit rechnet der Core selbst (zeit.js), ohne KI */
    if(opt.zeit!==false && ZE && !zustand.offen && !zustand.erwartet){
      var za=ZE.verstehen(text);
      if(za){ var zr=ZE.rechne(za, opt.jetzt);
        if(zr.ok) return { text:ZE.antwort(za, zr, 'HOCH', ['+ von meinen eigenen Regeln verstanden und selbst gerechnet, ohne KI']), zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'zeit', bericht:bericht, zeitRechnung:{ anfrage:za, ergebnis:zr.wert }, vertrauen:'HOCH' };
        /* Rechnung nicht moeglich (zum Beispiel ausserhalb 1583-9999): ehrlich sagen, nicht weiterreichen */
        return { text:'Ich habe das als Zeitrechnung gelesen ('+ZE.beschreibe(za)+'), kann es aber nicht rechnen: '+zr.fehler+'.', zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'zeit', bericht:bericht };
      }
    }
    var v=S.verstehen(text, zustand.lexikon);
    /* Decision Layer (Arch. Abschnitt 7): Bittet die Frage um einen Rat und verstehen meine eigenen Regeln sie nicht, ist die Antwort eine Empfehlung und braucht alle Pflichtfelder
       (wie bei "Entscheidung:"). Das erkennt der Core, nicht die KI. Meine eigenen Rechnungen und Tipps (Prognose, keine Handlung) bleiben wie sie sind. */
    if(AB && !opt.art && opt.denken!==false && v.status!=='verstanden' && !zustand.offen && !zustand.erwartet && kette && kette.length && AB.empfehlungFrage(text)){
      opt=Object.assign({}, opt, { art:'entscheidung', denken:false }); bericht.push({ name:'Decision Layer', ergebnis:'Frage bittet um Rat: Empfehlung mit Pflichtfeldern' });
    }
    if(zustand.offen || zustand.erwartet==='tipp' || (v.status==='verstanden' && opt.immerKI===false) || (v.status==='verstanden' && v.art==='hilfe') || !kette || !kette.length){
      var r=S.frageStellen(text, daten, zustand); r.bericht=bericht; return r; }
    if(opt.offen!==false){
      /* Denkschleife (Ondo 4.12.): Verstehen die eigenen Regeln die Frage nicht sicher, plant der Core zuerst, womit sie zuverlaessig zu beantworten ist
         (ausrechnen im abgeschotteten Bereich, nachschlagen, eigenes Wissen) und prueft das Ergebnis auf einem zweiten Weg nach. */
      if(opt.denken!==false && v.status!=='verstanden'){
        var dk=await DK.schleife(text, {
          ki:function(a, ausser, pr){ return kiFrage(kette, a, ms, bericht, ausser, pr); }, bericht:bericht, suche:opt.suche, ms:ms,
          laufen:opt.laufen, laufMs:opt.laufMs, jetzt:opt.jetzt, formulierungPruefen:formulierungPruefen,
          formulieren:async function(fr, fakten){ var k=await kiFrage(kette, formulierungAuftrag(fr,fakten), ms, bericht, null, function(t){ var x=formulierungPruefen(t, fakten, true); return x?{ ok:true, wert:x }:{ ok:false, fehlt:['Zahl nicht aus den Fakten oder Antwort unbrauchbar (nur Text, keine Links, hoechstens 700 Zeichen)'] }; }); return k?k.wert:null; }
        });
        if(dk) return grundsatz({ text:dk.text, zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null }, art:'denken', bericht:bericht, formuliert:true, luecke:dk.luecke||null, vertrauen:dk.stufe, weg:dk.weg }, opt);
      }
      /* Sagt der Plan "gespraech" (Begruessung, Frage ueber mich, Smalltalk), entscheidet der Core selbst: keine Luecke, keine Websuche, kurze Antwort.
         Die KI setzt KEINE_DATEN auch dort, wo es falsch ist (Ondo 4.12., "Hast du Hunger?"). */
      var plan=(bericht.filter(function(b){ return b.name==='Plan'; }).pop()||{}).ergebnis||'';
      if(/^gespraech\b/.test(plan)) opt=Object.assign({}, opt, { gespraech:true });
      var of=await frageOffen(text, daten, kette, ms, bericht, opt.suche, opt);
      if(of){
        var fa=(FG&&opt.gedaechtnis&&of.vertrag)?FG.anfrage(of.vertrag, text, jetztIso(opt)):null;
        return grundsatz({ text:of.text+(fa?'\n'+FG.anfrageText(fa):''), zustand:{ lexikon:zustand.lexikon, offen:null, erwartet:null, freigabeOffen:fa }, art:'offen', bericht:bericht, formuliert:true, luecke:of.luecke, vertrauen:of.stufe||null, freigabeFrage:fa, vertrag:of.vertrag||null }, opt);
      }
      var r3=S.frageStellen(text, daten, zustand); r3.bericht=bericht; return r3;
    }
    for(var i=0;i<kette.length;i++){
      var u=kette[i];
      try{
        var ur=await AB.aufgabe([u], auftrag(text), function(r0){ var x=pruefen(r0); return x?{ ok:true, wert:x }:{ ok:false, fehlt:['keine auswertbare Antwort im geforderten Format'] }; }, { ms:ms, bericht:bericht });
        var g=ur.ok?ur.wert:null;
        if(!g){ if(!ur.ausgefallen) bericht.push({ name:u.name, ergebnis:'unbrauchbare Antwort' }); continue; }
        if(g.art===null){ bericht.push({ name:u.name, ergebnis:'keine passende Frageart' }); break; }
        if(g.art==='stand' && v.slots.spiel) g.art='tipp';   /* Spielnummer in der Frage: gemeint ist der Tipp zu diesem Spiel */
        bericht.push({ name:u.name, ergebnis:'ok: '+g.art });
        var sl={ spiel:g.spiel||v.slots.spiel, text:g.team||v.slots.text }, aw=S.antwort(g.art, daten, sl);
        var nachfrage=/^(Fuer welches Spiel\?|Dazu passen |Dazu habe ich gerade keine)/.test(aw);
        var neu={ lexikon:zustand.lexikon, offen:null, erwartet:(g.art==='tipp'&&/^Fuer welches Spiel\?/.test(aw))?'tipp':null };
        var f=(opt.formulieren!==false && !nachfrage)?await formulieren(kette, i, text, aw, ms, bericht):null;
        if(f) return { text:f.text+'\n[verstanden als: '+S.ARTEN[g.art].frage+' | uebersetzt und formuliert von '+f.name+', Zahlen aus dem Core geprueft]', zustand:neu, art:g.art, bericht:bericht, formuliert:true };
        return { text:'Ich habe verstanden (uebersetzt von '+u.name+'): '+S.ARTEN[g.art].frage+' '+aw, zustand:neu, art:g.art, bericht:bericht };
      }catch(e){ bericht.push({ name:u.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); fehlerMerken(opt, /zeit|timeout|abort/i.test(String(e&&e.message||e))?'zeitueberschreitung':'anbieter-ausfall', u.name+': '+String(e&&e.message||e).slice(0,100), bericht); }
    }
    var r2=S.frageStellen(text, daten, zustand); r2.bericht=bericht; return r2;
  }
  var API={ formulierungPruefen:formulierungPruefen, frageOffen:frageOffen, wissen:wissen, wissenFuer:wissenFuer, tippsFuer:tippsFuer, auftrag:auftrag, pruefen:pruefen, frageStellenKI:frageStellenKI, dienstUebersetzer:AN.dienstUebersetzer, DIENSTE:AN.DIENSTE, appKIUebersetzer:AN.appKIUebersetzer, tavilySuche:AN.tavilySuche, tavilyQuelle:AN.tavilyQuelle, wikipediaSuche:AN.wikipediaSuche, wikipediaQuelle:AN.wikipediaQuelle, registerSuche:registerSuche, gedaechtnisKontext:gedaechtnisKontext };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoSpracheKI=API;
})();
