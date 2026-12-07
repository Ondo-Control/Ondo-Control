/* ===================================================================================
   ONDO CORE - Grundwissen (Ondo 7.12.2026): allgemeine Grundsaetze, die der Core SELBST nutzt und an seinen Daten misst.
   Allgemein heisst: nicht nur Fussball. Jeder Grundsatz ist so formuliert, wie die Forschung ihn ueber viele Bereiche belegt (Sport, Finanzen, Politik, Alltag);
   die Grenzen stehen dabei. Anders als grundsaetze.js (prueft Antworten einer KI) geht es hier um den Core: was er weiss, was sich in SEINEN Daten bewaehrt,
   was nicht und wo ihm Wissen fehlt.
   wirkt: 'merkmal'  = als Merkmalsgruppe im Fachmodul testbar; Status kommt aus dem Kriterienkatalog (lagen.json), nicht von Hand.
          'gebaut'   = der Core wendet ihn schon im Code an (steht in "wo").
          'luecke'   = bekannt, aber noch ohne Merkmal oder Daten: der Core fuehrt es als Luecke, nichts wird behauptet.
   staerke (was die Forschung sagt): 'belegt' (wiederholt bestaetigt) | 'umstritten' (Groesse oder Allgemeingueltigkeit offen) | 'schwach' (wenig oder gemischte Belege)
          | 'mathematisch' (statistische Tatsache) | 'modell' (theoretische Ueberlegung mit empirischer Gegenprobe).
   Quellen (Recherche 7.12.2026): je Quelle Kurzangabe, DOI (falls gefunden) und Pruefung:
          'angaben'  = Autoren, Jahr, Zeitschrift, DOI gegen Crossref/OpenAlex abgeglichen;
          'abstract' = zusaetzlich die Zusammenfassung gelesen.
          Den Volltext der Originalarbeiten hat NIEMAND gelesen (originalGelesen:false): Aussagen stuetzen sich auf Zusammenfassungen.
   Reine Funktion, kein Netz, keine Uhr.
   =================================================================================== */
(function(){
  function Q(kurz, doi, pruefung){ return { kurz:kurz, doi:doi||null, pruefung:pruefung||'angaben' }; }
  var VERZEICHNIS=[
    /* ---- Psychologie: Urteilen und Entscheiden ---- */
    { id:'psy-verlustaversion', gebiet:'Psychologie', staerke:'umstritten',
      aussage:'Verluste wiegen im Mittel etwa doppelt so schwer wie gleich grosse Gewinne; Groesse und Allgemeingueltigkeit sind umstritten (Schaetzungen von etwa 1,3 bis 2).',
      quellen:[ Q('Kahneman & Tversky 1979, Prospect Theory, Econometrica 47(2)','10.2307/1914185'), Q('Brown, Imai, Vieider & Camerer 2024, Journal of Economic Literature (Meta-Analyse, Mittel 1,955)','10.1257/jel.20221698','abstract'), Q('Walasek, Mullett & Stewart 2024, J. Economic Psychology 103 (Wert 1,31)','10.1016/j.joep.2024.102740','abstract'), Q('Gal & Rucker 2018, J. Consumer Psychology (Kritik)','10.1002/jcpy.1047','abstract'), Q('Ruggeri u.a. 2020, Nature Human Behaviour (19 Laender, Muster bestaetigt)','10.1038/s41562-020-0886-x','abstract') ],
      grenzen:'Keine belegte Aussage, wie sich die Staerke mit der Hoehe des Einsatzes aendert.',
      wirkt:'luecke', wo:'Hilft, Verlustjagen nach einem Geldverlust zu erkennen; der Core hat noch keine Regel dafuer, nur die Fehlerart Geldverlust je Ursache.' },
    { id:'psy-anker', gebiet:'Psychologie', staerke:'belegt',
      aussage:'Eine genannte Zahl zieht spaetere Schaetzungen zu sich hin (Ankereffekt). Bei Schaetzaufgaben gut belegt, bei der Zahlungsbereitschaft kleiner und vom Versuchsaufbau abhaengig; Fachleute sind nicht geschuetzt.',
      quellen:[ Q('Tversky & Kahneman 1974, Judgment under Uncertainty, Science 185','10.1126/science.185.4157.1124','abstract'), Q('Jacowitz & Kahneman 1995, Personality and Social Psychology Bulletin','10.1177/01461672952111004'), Q('Furnham & Boo 2011, Review, J. Socio-Economics','10.1016/j.socec.2010.10.008'), Q('Englich, Mussweiler & Strack 2006 (Richter), PSPB','10.1177/0146167205282152') ],
      grenzen:'Ob der Ankereffekt in der Grossstudie Many Labs 2 wiederholt wurde, habe ich nicht gesehen.',
      wirkt:'gebaut', wo:'Meine Prognose entsteht ohne Quote; die Quote wird erst danach als getrennter Vergleich gemischt (Walk-forward-Regel).' },
    { id:'psy-hotHand', gebiet:'Psychologie', staerke:'umstritten',
      aussage:'Menschen sehen Serien in Zufallsfolgen und glauben, nach einer Serie komme das Gegenteil (Spielerfehlschluss); ob es echte Serien ("heisse Hand") gibt, ist umstritten: die Studie von 1985 war verzerrt, weder "Mythos" noch "bewiesen".',
      quellen:[ Q('Gilovich, Vallone & Tversky 1985, The hot hand in basketball, Cognitive Psychology 17','10.1016/0010-0285(85)90010-6'), Q('Miller & Sanjurjo 2018, Surprised by the hot hand fallacy?, Econometrica 86','10.3982/ECTA14943','abstract'), Q('Chen, Moskowitz & Shue 2016, Decision making under the gambler\'s fallacy, QJE','10.1093/qje/qjw017','abstract'), Q('Croson & Sundali 2005, Casino-Daten, J. Risk and Uncertainty','10.1007/s11166-005-1153-2') ],
      grenzen:'Fuer Fussballergebnisse habe ich keinen belegten Serieneffekt gefunden; Studien zu Torserien und Siegesserien sprechen eher dagegen.',
      wirkt:'merkmal', merkmal:'serie' },
    { id:'psy-heimvorteil', gebiet:'Psychologie', staerke:'belegt',
      aussage:'Ortseffekt: im Mannschaftssport gewinnt die Heimseite messbar oefter; in leeren Stadien war er in fast allen Studien kleiner. Heimvorteil ist allgemein bekannt und deshalb meist schon in Quoten eingepreist.',
      quellen:[ Q('Pollard 1986, Home advantage in soccer, J. Sports Sciences 4(3)','10.1080/02640418608732122'), Q('Jamieson 2010, Home field advantage (Meta-Analyse, Heimsieg-Anteil im Mittel 0,604), J. Applied Social Psychology','10.1111/j.1559-1816.2010.00641.x','abstract'), Q('Leitner u.a. 2023, Leere Stadien in der Pandemie (Uebersicht, 26 Studien), Management Review Quarterly 73','10.1007/s11301-021-00254-5','abstract'), Q('Nevill & Holder 1999, Home advantage in sport, Sports Medicine 28','10.2165/00007256-199928040-00001'), Q('Coval & Moskowitz 1999, Heimatnaehe bei Anlegern, J. Finance','10.1111/0022-1082.00181') ],
      grenzen:'Ursache streitig: Schiedsrichter-Einfluss durch das Publikum oder kaum Publikumseffekt (Nevill & Holder gegen Pollard & Pollard 2005).',
      wirkt:'merkmal', merkmal:'ort' },
    { id:'psy-ueberzuversicht', gebiet:'Psychologie', staerke:'belegt',
      aussage:'Menschen setzen ihre Schaetzbereiche zu eng (Uebergenauigkeit); "Uebermut" ist keine einheitliche Verzerrung, sondern hat drei Formen, die von der Aufgabe abhaengen. Gute Prognostiker sind ungefaehr richtig kalibriert.',
      quellen:[ Q('Moore & Healy 2008, The trouble with overconfidence, Psychological Review 115','10.1037/0033-295X.115.2.502','abstract'), Q('Moore, Tenney & Haran 2015, Overprecision in Judgment, Handbuchkapitel (nur Angaben)',null) ],
      grenzen:'Wie weit Intervalle im Mittel danebenliegen, habe ich nicht belegt gefunden.',
      wirkt:'gebaut', wo:'Ich begrenze das Vertrauen einer KI ("gekappt") und messe die Kalibrierung meiner Prognosen.' },
    /* ---- Psychologie: Leistung und Umfeld ---- */
    { id:'psy-motivation', gebiet:'Psychologie', staerke:'umstritten',
      aussage:'Innere Motivation sagt Leistung voraus (Zusammenhang 0,21 bis 0,45); Anreize steigern vor allem die Menge, weniger die Qualitaet; Belohnungen koennen die innere Motivation senken (von anderen bestritten). Wer nichts mehr zu gewinnen hat, spielt anders, aber gut belegt ist das nur in einem Arbeitspapier.',
      quellen:[ Q('Cerasoli, Nicklin & Ford 2014, Meta-Analyse (183 Studien), Psychological Bulletin','10.1037/a0035661','abstract'), Q('Locke & Latham 2002, Goal setting, American Psychologist 57','10.1037/0003-066X.57.9.705'), Q('Feddersen, Humphreys & Soebbing 2012, Arbeitspapier Univ. Alberta 2012-13 (31.746 Spiele, nichts mehr zu gewinnen: Siegchance etwa 0,80 bis 0,85 mal)',null,'abstract') ],
      grenzen:'Die Fussball-Studie ist ein Arbeitspapier ohne bekannte Wiederholung; ob der Effekt ueber die Quote hinaus etwas bringt, hat keine Studie getestet.',
      wirkt:'merkmal', merkmal:'motiv' },
    { id:'psy-erschoepfung', gebiet:'Psychologie', staerke:'umstritten',
      aussage:'Schlafmangel mindert die Leistung, dosisabhaengig und fuer Menschen allgemein gut belegt. "Willenskraft laesst durch Anstrengung nach" (Ego-Depletion) hat grosse Wiederholungsstudien nicht bestanden (Effekt etwa 0,04). Ein dichter Spielplan zeigt im Fussball nur schwache oder keine Wirkung.',
      quellen:[ Q('Pilcher & Huffcutt 1996, Meta-Analyse Schlafentzug, Sleep 19','10.1093/sleep/19.4.318'), Q('Van Dongen u.a. 2003, chronische Schlafeinschraenkung, Sleep 26','10.1093/sleep/26.2.117'), Q('Lim & Dinges 2010, Meta-Analyse, Psychological Bulletin','10.1037/a0018883'), Q('Hagger u.a. 2016, Mehrlabor-Wiederholung Ego-Depletion, Perspectives on Psychological Science','10.1177/1745691616652873','abstract') ],
      grenzen:'Zum Spielplan: Julian u.a. 2020 (Meta-Analyse) fand fast keinen Einfluss auf die Laufleistung; Studien zu Ruhetagen und Ergebnissen sind gemischt.',
      wirkt:'merkmal', merkmal:'last' },
    { id:'psy-fuehrung', gebiet:'Psychologie', staerke:'umstritten',
      aussage:'Wie viel eine Fuehrungsperson ausmacht, haengt von der Messmethode ab und ist umstritten. Der kurze Aufschwung nach einem Wechsel an der Spitze ist meist Rueckkehr zur Mitte nach einer Schwaeche, nicht Wirkung der neuen Person.',
      quellen:[ Q('Lieberson & O\'Connor 1972, Leadership and organizational performance, American Sociological Review','10.2307/2094020'), Q('Mackey 2008, The effect of CEOs on firm performance, Strategic Management Journal','10.1002/smj.708'), Q('Quigley & Hambrick 2015, Has the CEO effect increased?, Strategic Management Journal','10.1002/smj.2192'), Q('Bruinshoofd & ter Weel 2003, Trainerwechsel im Fussball, Eur. J. Operational Research 148(2)',null), Q('De Paola & Scoppa 2012, J. Sports Economics',null) ],
      grenzen:'Obergrenze fuer den Trainerwechsel im Fussball etwa +0,075 Punkte je Spiel (Bryson u.a. 2024), nur ohne weiteren Wechsel.',
      wirkt:'merkmal', merkmal:'trainer' },
    { id:'psy-stimmung', gebiet:'Psychologie', staerke:'schwach',
      aussage:'Stimmung beeinflusst Urteile, aber messbare Wirkung auf Ergebnisse oder Maerkte ist klein oder umstritten: Wetter beeinflusst Zufriedenheitsurteile nicht verlaesslich, Sonnenschein-Effekt an der Boerse verschwindet mit Handelskosten, Sportniederlagen der Nationalmannschaft bewegen Aktien nach Korrektur der Veroeffentlichungsverzerrung nicht.',
      quellen:[ Q('Lucas & Lawless 2013, Weather and life satisfaction, J. Personality and Social Psychology','10.1037/a0032124'), Q('Edmans, Garcia & Norli 2007, Sports sentiment and stock returns, J. Finance 62','10.1111/j.1540-6261.2007.01262.x'), Q('Geyer-Klingeberg u.a. 2018, Meta-Analyse (1.126 Schaetzungen), Applied Economics 50','10.1080/00036846.2017.1392002','abstract'), Q('Tetlock 2007, Giving content to investor sentiment, J. Finance','10.1111/j.1540-6261.2007.01232.x','abstract'), Q('Baker & Wurgler 2006, Investor sentiment, J. Finance','10.1111/j.1540-6261.2006.00885.x') ],
      grenzen:'Fuer Stimmung oder Nachrichten rund um einen Verein und das Spielergebnis habe ich keine verlaessliche Studie gefunden (die Suche war flach, das ist keine bewiesene Null).',
      wirkt:'merkmal', merkmal:'nachrichten' },
    /* ---- Wissenschaft und Statistik ---- */
    { id:'wis-kleine-zahlen', gebiet:'Wissenschaft', staerke:'mathematisch',
      aussage:'Kleine Stichproben liefern die extremsten Ergebnisse allein durch Zufall, und Menschen trauen ihnen zu sehr.',
      quellen:[ Q('Tversky & Kahneman 1971, Belief in the law of small numbers, Psychological Bulletin 76(2)','10.1037/h0031322'), Q('Wainer 2007, The most dangerous equation, American Scientist','10.1511/2007.65.249'), Q('Button u.a. 2013, Power failure, Nature Reviews Neuroscience','10.1038/nrn3475'), Q('Gelman & Carlin 2014, Beyond power calculations, Perspectives on Psychological Science','10.1177/1745691614551642') ],
      grenzen:'Der Wortlaut der Originalarbeit von 1971 wurde nur an einer inoffiziellen Kopie gesehen.',
      wirkt:'gebaut', wo:'Eine Lehre aus Spielen braucht mindestens 8 aehnliche Spiele; "gilt" erst nach mindestens 20 neuen Spielen (spielfehler.js, lehren.js).' },
    { id:'wis-falsche-funde', gebiet:'Wissenschaft', staerke:'belegt',
      aussage:'Viele veroeffentlichte Befunde halten Wiederholung nicht stand: Psychologie 36 % der Wiederholungen signifikant (Originale 97 %), Wirtschaftsexperimente etwa 61 bis 62 %; Wiederholte Effekte sind etwa halb so gross. "Die meisten Funde sind falsch" (Ioannidis) ist ein Modell; eine Schaetzung an Medizin-Studien liegt bei etwa 14 % falschen Funden.',
      quellen:[ Q('Open Science Collaboration 2015, Estimating the reproducibility of psychological science, Science','10.1126/science.aac4716','abstract'), Q('Camerer u.a. 2016, Wirtschaftsexperimente, Science','10.1126/science.aaf0918','abstract'), Q('Camerer u.a. 2018, Nature Human Behaviour','10.1038/s41562-018-0399-z','abstract'), Q('Ioannidis 2005, Why most published research findings are false, PLoS Medicine 2(8)','10.1371/journal.pmed.0020124','abstract'), Q('Goodman & Greenland 2007, Kritik an Ioannidis, PLoS Medicine 4(4)','10.1371/journal.pmed.0040168'), Q('Jager & Leek 2014, Science-wise false discovery rate, Biostatistics 15(1)','10.1093/biostatistics/kxt007','abstract'), Q('Simmons, Nelson & Simonsohn 2011, False-positive psychology, Psychological Science','10.1177/0956797611417632') ],
      grenzen:'Die oft genannte Zahl "61 % falsch positiv" bei Simmons u.a. habe ich nicht gesehen und nenne sie nicht.',
      wirkt:'gebaut', wo:'Ein Merkmal gilt erst, wenn es an neuen Daten eine Huerde besteht; ein Spiel erst vorhersagen, dann messen, dann lernen (kriterien.js, lagen.js).' },
    { id:'wis-mehrfachtests', gebiet:'Wissenschaft', staerke:'belegt',
      aussage:'Wer viele Merkmale oder Strategien probiert, findet zufaellig gute; die Huerde muss mit jedem Versuch steigen. Strategien, die auf Altdaten gut aussehen, brechen oft ausserhalb ein; neue Faktoren in der Finanzforschung brauchen deshalb ein Verhaeltnis ueber 3,0 statt 2,0.',
      quellen:[ Q('Harvey, Liu & Zhu 2016, ...and the cross-section of expected returns, Review of Financial Studies','10.1093/rfs/hhv059','abstract'), Q('Bailey, Borwein, Lopez de Prado & Zhu 2014, Pseudo-Mathematics and Financial Charlatanism (Ueberanpassung bei Rueckrechnungen), Notices of the AMS 61(5)','10.1090/noti1105'), Q('Gelman & Loken 2014, The statistical crisis in science, American Scientist','10.1511/2014.111.460') ],
      grenzen:'Die Zahl "316 Faktoren" bei Harvey u.a. habe ich nicht gesehen.',
      wirkt:'gebaut', wo:'Die Huerde je Pruefung hebt sich mit jedem Versuch (aktuell 3,46); ein Kriterium gilt nur, wenn es sie besteht (kriterien.js).' },
    { id:'wis-simpson', gebiet:'Wissenschaft', staerke:'mathematisch',
      aussage:'Eine Gesamtzahl kann einen Zusammenhang zeigen, der in jeder Teilgruppe verschwindet oder umgekehrt ist (Simpson-Paradox); beruehmtes Beispiel: Berkeley 1973, wo die Gesamtzahl einen Nachteil fuer Frauen zeigte, die Abteilungen aber nicht.',
      quellen:[ Q('Simpson 1951, The interpretation of interaction in contingency tables, JRSS B 13(2) (verschwindender Zusammenhang; die Umkehr als "Paradox" kam spaeter)','10.1111/j.2517-6161.1951.tb00088.x'), Q('Yule 1903, Biometrika 2','10.1093/biomet/2.2.121'), Q('Blyth 1972, J. American Statistical Association','10.1080/01621459.1972.10482387'), Q('Bickel, Hammel & O\'Connell 1975, Sex bias in graduate admissions, Science 187','10.1126/science.187.4175.398','abstract') ],
      grenzen:'Dass Blyth 1972 den Namen "Simpson-Paradox" gepraegt hat, ist nicht belegt.',
      wirkt:'gebaut', wo:'Spielfehler werden je Lage (aehnliche Spiele) bewertet, nicht nur im Gesamtschnitt (spielfehler.js).' },
    { id:'wis-ursache', gebiet:'Wissenschaft', staerke:'belegt',
      aussage:'Ein Zusammenhang in Daten ist noch keine Ursache. Hinweise auf Ursache: zeitliche Reihenfolge, Staerke, Wiederholbarkeit, Mechanismus; am sichersten ein Versuch mit Zufallszuteilung oder ein natuerliches Experiment.',
      quellen:[ Q('Hill 1965, The environment and disease: association or causation?, Proc. Royal Society of Medicine 58','10.1177/003591576505800503'), Q('Pearl 2009, Causality, Cambridge University Press (Buch)','10.1017/CBO9780511803161') ],
      grenzen:'Ob die zeitliche Reihenfolge das einzige zwingende Hill-Kriterium ist, habe ich nicht bestaetigt.',
      wirkt:'gebaut', wo:'Prognose-Archiv und Walk-forward: jedes Spiel erst vorhersagen, dann messen, dann lernen.' },
    { id:'wis-regression-mitte', gebiet:'Wissenschaft', staerke:'mathematisch',
      aussage:'Nach einem extremen Ergebnis folgt im Mittel ein weniger extremes, auch ohne jeden Eingriff (Rueckkehr zur Mitte). Viele scheinbare Wirkungen von Massnahmen (neuer Chef, Strafe nach schlechter Leistung) sind nur das.',
      quellen:[ Q('Kahneman & Tversky 1973, On the psychology of prediction, Psychological Review 80','10.1037/h0034747'), Q('Barnett, van der Pols & Dobson 2005, Regression to the mean, Int. J. Epidemiology','10.1093/ije/dyh299','abstract') ],
      grenzen:'Die bekannte Fluglehrer-Geschichte von Kahneman habe ich nicht belegen koennen.',
      wirkt:'luecke', wo:'Der Core hat noch keine eigene Regel, die nach einer Serie oder einem Wechsel zuerst die Rueckkehr zur Mitte abzieht.' },
    { id:'wis-basisraten', gebiet:'Wissenschaft', staerke:'belegt',
      aussage:'Menschen vernachlaessigen die Grundhaeufigkeit (Basisrate) und ueberschaetzen den Einzelfall; mit natuerlichen Haeufigkeiten ("von 1000 Fallen...") statt Prozenten rechnen sie deutlich besser.',
      quellen:[ Q('Kahneman & Tversky 1973, Psychological Review 80','10.1037/h0034747'), Q('Bar-Hillel 1980, The base-rate fallacy in probability judgments, Acta Psychologica','10.1016/0001-6918(80)90046-3'), Q('Gigerenzer & Hoffrage 1995, How to improve Bayesian reasoning, Psychological Review 102','10.1037/0033-295X.102.4.684','abstract') ],
      grenzen:'Den Inhalt von Bar-Hillel 1980 habe ich nicht gelesen.',
      wirkt:'luecke', wo:'Nicht geprueft, ob jede Antwort die Grundrate der Lage beruecksichtigt.' },
    { id:'wis-kalibrierung', gebiet:'Wissenschaft', staerke:'mathematisch',
      aussage:'Prognosen misst man mit einem "streng wahrheitsfoerdernden" Guetemass (z. B. Brier-Wert, Logarithmus-Wert): nur solche Masse belohnen ehrliche Wahrscheinlichkeiten; der Brier-Wert laesst sich in Zuverlaessigkeit und Trennschaerfe zerlegen.',
      quellen:[ Q('Brier 1950, Verification of forecasts expressed in terms of probability, Monthly Weather Review 78','10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2'), Q('Murphy 1973, A new vector partition of the probability score, J. Applied Meteorology 12','10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2'), Q('Gneiting & Raftery 2007, Strictly proper scoring rules, J. American Statistical Association 102','10.1198/016214506000001437') ],
      grenzen:'Inhalt von Brier 1950 nicht gelesen; bei Gneiting & Raftery sah ich nur die Zusammenfassung eines Berichts.',
      wirkt:'gebaut', wo:'Prognosen werden mit dem Brier-Wert und Kalibrierung gemessen (prognose.js, unsicherheit.js).' },
    { id:'wis-ausserhalb', gebiet:'Wissenschaft', staerke:'mathematisch',
      aussage:'Wie gut ein Modell die bekannten Daten trifft, sagt wenig darueber, wie gut es neue trifft; wichtig ist die Pruefung an Daten, die es nie gesehen hat.',
      quellen:[ Q('Hastie, Tibshirani & Friedman 2009, The Elements of Statistical Learning (Buch, nur Angaben)','10.1007/978-0-387-84858-7'), Q('Akaike 1974, A new look at the statistical model identification, IEEE Trans. Automatic Control (nur Angaben)','10.1109/TAC.1974.1100705') ],
      grenzen:'Inhalte beider Quellen nicht gelesen, nur die bibliografischen Angaben stimmen.',
      wirkt:'gebaut', wo:'Walk-forward: das Modell wird nur an Spielen geprueft, die nach seinem Stand liegen.' },
    /* ---- Maerkte und Prognose ---- */
    { id:'mkt-effizienz', gebiet:'Maerkte', staerke:'belegt',
      aussage:'Maerkte sind naeherungsweise effizient, nie vollkommen (sonst lohnte sich Information nicht); Vorsprung aus Altdaten schrumpft nach Veroeffentlichung deutlich (ausserhalb der Stichprobe etwa -26 %, nach Veroeffentlichung etwa -58 %).',
      quellen:[ Q('Fama 1970, Efficient capital markets, J. Finance 25(2) (Wertpapiermaerkte)','10.2307/2325486'), Q('Fama 1991, Efficient capital markets II, J. Finance 46','10.1111/j.1540-6261.1991.tb04636.x'), Q('Grossman & Stiglitz 1980, American Economic Review 70(3)','10.7916/d8765r99'), Q('McLean & Pontiff 2016, Does academic research destroy stock return predictability?, J. Finance 71','10.1111/jofi.12365','abstract'), Q('Shleifer & Vishny 1997, The limits of arbitrage, J. Finance 52','10.1111/j.1540-6261.1997.tb03807.x') ],
      grenzen:'Fama gilt fuer Wertpapiere; auf Fussballquoten ist es eine Analogie. "Pinnacle-Schlussquoten sind effizient" ist nicht belegt: Constantinou & Fenton 2013 halten den Fussballmarkt fuer ineffizient, Kaunitz u.a. nennen Durchschnittsquoten sehr genau und den Markt trotzdem ineffizient. Die Quote ist eine starke Basis, keine Wahrheit.',
      wirkt:'gebaut', wo:'Messstand: Core allein schlechter als Pinnacle, Markt-Mischung auf Pinnacle-Niveau; der Core zeigt "Quote nicht geprueft" statt zu behaupten, er schlage den Markt.' },
    { id:'mkt-aggregation', gebiet:'Maerkte', staerke:'belegt',
      aussage:'Der Durchschnitt vieler unabhaengiger Urteile ist oft besser als der einzelne Experte; er versagt bei gleichgerichteten Fehlern und Herdenverhalten. Marktpreise sind nicht automatisch Wahrscheinlichkeiten, kleine Wahrscheinlichkeiten werden oft falsch bepreist.',
      quellen:[ Q('Galton 1907, Vox populi, Nature 75','10.1038/075450a0'), Q('Wolfers & Zitzewitz 2004, Prediction markets, J. Economic Perspectives 18(2)','10.1257/0895330041371321','abstract'), Q('Manski 2006, Interpreting the predictions of prediction markets, Economics Letters 91','10.1016/j.econlet.2006.01.004','abstract'), Q('Lorenz u.a. 2011, How social influence can undermine the wisdom of crowd effect, PNAS 108','10.1073/pnas.1008636108','abstract'), Q('Arrow u.a. 2008, The promise of prediction markets, Science 320','10.1126/science.1157679') ],
      grenzen:'Die Zahlen zu Galtons Ochsen stammen aus einer Neuauswertung, nicht aus dem Originaltext.',
      wirkt:'luecke', wo:'Quoten als Merkmal sind nur fuer 872 Spiele vorhanden; eigener Test steht aus (siehe Kriterienkatalog).' },
    { id:'mkt-mittelung', gebiet:'Maerkte', staerke:'belegt',
      aussage:'Das einfache Mittel mehrerer Prognosen schlaegt oft jede komplizierte Gewichtung (Prognosekombination); der Grund ist Schaetzfehler der Gewichte bei wenig Daten.',
      quellen:[ Q('Bates & Granger 1969, The combination of forecasts, J. Operational Research Society 20','10.1057/jors.1969.103'), Q('Clemen 1989, Combining forecasts, Int. J. Forecasting 5','10.1016/0169-2070(89)90012-5'), Q('Smith & Wallis 2009, A simple explanation of the forecast combination puzzle, Oxford Bulletin of Economics and Statistics 71','10.1111/j.1468-0084.2008.00541.x') ],
      grenzen:'Die Schlussfolgerungen von Clemen 1989 habe ich nur als Angaben geprueft.',
      wirkt:'luecke', wo:'Ich mische Quote und eigene Prognose; ob das einfache Mittel gegen gelernte Gewichte getestet wurde, ist offen.' },
    { id:'mkt-favorit-aussenseiter', gebiet:'Maerkte', staerke:'belegt',
      aussage:'Kleine Wahrscheinlichkeiten werden ueberschaetzt, grosse unterschaetzt: Aussenseiter sind in Wetten oft zu billig bewertet (Favorit-Aussenseiter-Verzerrung), auch in Lotterien und Optionen.',
      quellen:[ Q('Griffith 1949, Odds adjustments by American horse-race bettors, American Journal of Psychology 62(2)','10.2307/1418469'), Q('Thaler & Ziemba 1988, Parimutuel betting markets, J. Economic Perspectives 2(2)','10.1257/jep.2.2.161'), Q('Snowberg & Wolfers 2010, Explaining the favorite-long shot bias, J. Political Economy 118(4)','10.1086/655844'), Q('Tversky & Kahneman 1992, Cumulative prospect theory, J. Risk and Uncertainty 5','10.1007/bf00122574') ],
      grenzen:'Belegt fuer Pferdewetten und Lotterien; fuer Fussballquoten habe ich keinen verifizierten Beleg.',
      wirkt:'luecke', wo:'Waere an Quoten-Archiv testbar; Archiv ist noch zu klein (Aussage ab 300 Wetten).' },
    { id:'mkt-herden', gebiet:'Maerkte', staerke:'modell',
      aussage:'Wenn viele dem Vorgaenger folgen statt eigene Information zu nutzen, entstehen Herdenverhalten und Fehler, die alle teilen; Einigkeit vieler Quellen ist dann kein Beweis.',
      quellen:[ Q('Bikhchandani, Hirshleifer & Welch 1992, A theory of fads, fashion, custom, and cultural change as informational cascades, J. Political Economy 100','10.1086/261849'), Q('Banerjee 1992, A simple model of herd behavior, Quarterly Journal of Economics 107','10.2307/2118364') ],
      grenzen:'Theoretische Modelle; empirische Staerke nicht gesondert geprueft.',
      wirkt:'luecke', wo:'Mehrere KIs koennen vom selben Wissen abhaengen; ein eigenes Uneinigkeits-Signal gibt es noch nicht.' },
    { id:'mkt-zufall-koennen', gebiet:'Maerkte', staerke:'belegt',
      aussage:'Bei Fondsmanagern ist wenig echtes Koennen von Glueck unterscheidbar; die richtige Einsatzgroesse haengt am geschaetzten Vorteil (Kelly): wer doppelt so viel einsetzt wie Kelly, erreicht ein Wachstum nahe null; kein Einsatzsystem macht ein Spiel mit negativem Erwartungswert positiv.',
      quellen:[ Q('Fama & French 2010, Luck versus skill in the cross-section of mutual fund returns, J. Finance 65','10.1111/j.1540-6261.2010.01598.x'), Q('Kelly 1956, A new interpretation of information rate, Bell System Technical Journal 35','10.1002/j.1538-7305.1956.tb03809.x'), Q('Thorp 2006, The Kelly criterion in blackjack, sports betting and the stock market, Handbuchkapitel','10.1016/s1872-0978(06)01009-x') ],
      grenzen:'Die Aussage ueber doppelte Kelly stammt aus einer Sekundaerquelle; "kein System" nur aus Wikipedia, geringe Autoritaet.',
      wirkt:'luecke', wo:'Der Core kappt Einsaetze ueber einer Grenze, rechnet aber noch keine Einsatzgroesse nach Kelly.' },
    /* ---- Politik und Gesellschaft ---- */
    { id:'pol-ereignisse', gebiet:'Politik', staerke:'belegt',
      aussage:'Politische Ereignisse mit offenem Ausgang (Wahlen, Gesetze) erhoehen die Unsicherheit und verzoegern Entscheidungen: Firmen investieren in Wahljahren etwa 4,8 % weniger und warten ab. Eine Richtung, Parteieffekte oder Wirkung auf Sport sind nicht belegt.',
      quellen:[ Q('Julio & Yook 2012, Political uncertainty and corporate investment cycles, J. Finance 67(1)','10.1111/j.1540-6261.2011.01707.x','abstract'), Q('Bloom 2009, The impact of uncertainty shocks, Econometrica 77(3)','10.3982/ECTA6248','abstract'), Q('Pastor & Veronesi 2012, Uncertainty about government policy and stock prices, J. Finance 67(4)','10.1111/j.1540-6261.2012.01746.x','abstract'), Q('Pastor & Veronesi 2013, Political uncertainty and risk premia, J. Financial Economics 110(3)','10.1016/j.jfineco.2013.08.007'), Q('Baker, Bloom & Davis 2016, Measuring economic policy uncertainty, QJE 131(4); Wiederholung von Bae, Jo & Shim 2025 findet fuer 2008-2019 keinen Effekt','10.1093/qje/qjw024') ],
      grenzen:'Wie schnell die Wirkung von Anschlaegen oder Katastrophen abklingt, dafuer habe ich keine verlaessliche Quelle. Fuer "Politik beeinflusst Fussball" gibt es keine verifizierte Studie.',
      wirkt:'luecke', wo:'Keine Datenquelle angebunden. Frei nutzbar waeren GDELT (mit Quellenangabe), der EPU-Index (CC BY 4.0) und Wikimedia-Seitenaufrufe (CC0); ACLED braucht fuer kommerzielle Nutzung eine Lizenz.' },
    { id:'pol-prognose', gebiet:'Politik', staerke:'umstritten',
      aussage:'Wahlumfragen liegen etwa doppelt so weit daneben, wie ihre angegebene Fehlerspanne sagt (etwa 3,5 Prozentpunkte). Prognosen mit Zahlen sind besser als mit Worten; Training und Teamarbeit helfen, wie stark ist umstritten. Ob Maerkte oder Umfragen besser sind, haengt vom Zeitpunkt ab.',
      quellen:[ Q('Shirani-Mehr, Rothschild, Goel & Gelman 2018, Disentangling bias and variance in election polls, J. American Statistical Association','10.1080/01621459.2018.1448823','abstract'), Q('Mellers u.a. 2014, Psychological strategies for winning a geopolitical forecasting tournament, Psychological Science','10.1177/0956797614524255','abstract'), Q('Moore u.a. 2016, Confidence calibration in a multiyear geopolitical forecasting competition, Management Science','10.1287/mnsc.2016.2525','abstract'), Q('Friedman u.a. 2018, The value of precision in probability assessment, International Studies Quarterly','10.1093/isq/sqx078','abstract'), Q('Erikson & Wlezien 2008, Are political markets really superior to polls?, Public Opinion Quarterly','10.1093/poq/nfn010','abstract'), Q('Hauenstein u.a. 2024, stellt die Wirkung von Training und Teamarbeit infrage, Psychological Science','10.1177/09567976241266481'), Q('Tetlock 2005, Expert Political Judgment, Princeton University Press (nur Angaben, Hauptbefund nicht aus erster Hand)','10.1515/9781400830312') ],
      grenzen:'Bei Tetlock gesicherte Einzelzahlen (284 Experten, 82.000 Prognosen) habe ich nicht gesehen und nenne sie nicht.',
      wirkt:'gebaut', wo:'Der Core rechnet mit Zahlen (Vertrauen, Chance in Prozent), nicht mit Worten.' }
  ];
  var BYID={}; VERZEICHNIS.forEach(function(g){ BYID[g.id]=g; });
  /* Status je Eintrag aus dem Kriterienkatalog (kriterien.json). Rueckgabe: Liste mit Aussage, Staerke, Quellen, Grenzen, stand und text */
  function bewerten(katalog){
    var kr={}; ((katalog&&katalog.kriterien)||[]).forEach(function(k){ if(k.gruppe) kr[k.gruppe]=k; });
    return VERZEICHNIS.map(function(g){
      var o={ id:g.id, gebiet:g.gebiet, aussage:g.aussage, staerke:g.staerke, quellen:g.quellen, grenzen:g.grenzen||'', originalGelesen:false, wirkt:g.wirkt };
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
    fs.writeFileSync(path.join(g,'grundwissen.json'), JSON.stringify({ schema:2, anzahl:zaehlen(b), hinweis:'Allgemeine Grundsaetze mit Quellen (Recherche 7.12.2026). Angaben der Quellen gegen Crossref/OpenAlex abgeglichen; den Volltext der Originalarbeiten hat niemand gelesen, die Aussagen stuetzen sich auf Zusammenfassungen. Staerke zeigt, wie gut die Forschung den Grundsatz stuetzt, nicht ob er in meinen Daten wirkt.', eintraege:b },null,1)+'\n');
    console.log('Grundwissen: '+b.length+' Grundsaetze, '+JSON.stringify(zaehlen(b)));
  }
})();
