/* Zeitrechnung (zeit.js): eigene Rechnung, eigene Regeln (DE/EN/FR), KI nur als Uebersetzer in die feste Sprache, Einhaengen in frageStellenKI.
   Rechnung wird in grossen Mengen gegen eine unabhaengige Tage-Zaehlung (Hinnant, "days from civil") und gegen Zeller verglichen.
   Gegenproben: Fragen, die KEINE Zeitrechnung sind, bleiben unberuehrt; erfundene Zahlen/Daten der KI werden verworfen; widersprechende Uebersetzer -> keine Antwort. */
var Z=require('../core/model/zeit.js'),K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var daten={ tipps:{ '1':{ p:[0.4,0.3,0.3], namen:'A - B' } } };
var JETZT=new Date(2026,11,4,19,59);   /* Freitag, 4.12.2026, 19:59 (lokal) */

/* unabhaengig: Tage seit 1970-01-01 (Howard Hinnant) und zurueck */
function tage(y,m,d){ y-=m<=2?1:0; var era=Math.floor(y/400), yoe=y-era*400, doy=Math.floor((153*(m+(m>2?-3:9))+2)/5)+d-1, doe=yoe*365+Math.floor(yoe/4)-Math.floor(yoe/100)+doy; return era*146097+doe-719468; }
function zivil(z){ z+=719468; var era=Math.floor(z/146097), doe=z-era*146097, yoe=Math.floor((doe-Math.floor(doe/1460)+Math.floor(doe/36524)-Math.floor(doe/146096))/365), y=yoe+era*400, doy=doe-(365*yoe+Math.floor(yoe/4)-Math.floor(yoe/100)), mp=Math.floor((5*doy+2)/153), d=doy-Math.floor((153*mp+2)/5)+1, m=mp+(mp<10?3:-9); return { y:y+(m<=2?1:0), m:m, d:d }; }
function zeller(y,m,d){ if(m<3){ m+=12; y-=1; } var K2=y%100, J=Math.floor(y/100); return (((d+Math.floor(13*(m+1)/5)+K2+Math.floor(K2/4)+Math.floor(J/4)+5*J)%7)+6)%7; }
function A(start,ae,frage,ziel,sp){ return { start:start, aenderung:ae, frage:frage||'datum', ziel:ziel, sprache:sp||'de' }; }
function E(n,e){ return { einheit:e, anzahl:n }; }
function p2(n){ return (n<10?'0':'')+n; }
function isoD(c){ return c.y+'-'+p2(c.m)+'-'+p2(c.d); }

(async function(){
  /* ---------- Rechnung ---------- */
  var r=Z.rechne(A('heute',[E(1000,'tage'),E(6,'stunden')]),JETZT);
  t('Rechnung: heute + 1000 Tage + 6 Stunden = Donnerstag, 30. August 2029, 06:00 Uhr (unabhaengig: 4.12.2026 + 1000 = 30.8.2029, Zeller sagt Donnerstag)',
    r.ok && /Donnerstag, 30\. August 2029, 06:00 Uhr/.test(r.text) && isoD(zivil(tage(2026,12,4)+1000))==='2029-08-30' && zeller(2029,8,30)===4);
  t('Rechnung: zusaetzlich "ab jetzt" (19:59 + 6 h = naechster Tag 01:59), weil "heute" ab 0:00 gemeint sein kann', /Ab jetzt \(19:59 Uhr\) gerechnet: Freitag, 31\. August 2029, 01:59 Uhr/.test(r.text) && r.wert.abJetzt.datum==='2029-08-31');
  t('Rechnung: Basiszeile nennt Geraeteuhr (heute = 4.12.2026), "ohne KI" und "ohne Zeitumstellung"', /heute = 4\.12\.2026/.test(r.basis) && /ohne KI/.test(r.basis) && /ohne Zeitumstellung/.test(r.basis));
  r=Z.rechne(A('heute',[E(1000,'tage')]),JETZT);
  t('Rechnung: ohne Stunden keine Uhrzeit und keine "ab jetzt"-Zeile', r.ok && !/Uhr\./.test(r.text.replace('Uhr deines','')) && !/Ab jetzt/.test(r.text) && r.wert.zeit===null);
  r=Z.rechne(A('jetzt',[E(6,'stunden')]),JETZT);
  t('Rechnung: jetzt + 6 Stunden = Samstag, 5.12.2026, 01:59', r.ok && /Samstag, 5\. Dezember 2026, 01:59 Uhr/.test(r.text));
  function monat(start,n,e){ var rr=Z.rechne(A({ datum:start },[E(n,e)]),JETZT); return rr.ok?rr.wert.datum:rr.fehler; }
  t('Monate: 31.1.2027 + 1 Monat = 28.2.2027 (Monatsende gekuerzt), 31.1.2028 + 1 Monat = 29.2.2028 (Schaltjahr)', monat('2027-01-31',1,'monate')==='2027-02-28' && monat('2028-01-31',1,'monate')==='2028-02-29');
  t('Schaltjahr-Regeln: 1900 und 2100 sind keine (28.2.), 2000 und 2400 schon (29.2.)', monat('1900-01-31',1,'monate')==='1900-02-28' && monat('2100-01-31',1,'monate')==='2100-02-28' && monat('2000-01-31',1,'monate')==='2000-02-29' && monat('2400-01-31',1,'monate')==='2400-02-29' && Z.verstehen('29.2.2100 + 1 Tag')===null && !!Z.verstehen('29.2.2000 + 1 Tag'));
  t('Jahre: 29.2.2028 + 1 Jahr = 28.2.2029, + 4 Jahre = 29.2.2032', monat('2028-02-29',1,'jahre')==='2029-02-28' && monat('2028-02-29',4,'jahre')==='2032-02-29');
  t('Rueckwaerts: 31.3.2027 - 1 Monat = 28.2.2027, 15.1.2027 - 13 Monate = 15.12.2025, 1.3.2028 - 1 Tag = 29.2.2028', monat('2027-03-31',-1,'monate')==='2027-02-28' && monat('2027-01-15',-13,'monate')==='2025-12-15' && monat('2028-03-01',-1,'tage')==='2028-02-29');
  t('Wochen: 4.12.2026 + 2 Wochen = 18.12.2026; Minuten: 23:30 + 45 Minuten rutscht in den naechsten Tag', monat('2026-12-04',2,'wochen')==='2026-12-18' && /Dienstag, 1\. Januar 2030, 00:15/.test(Z.rechne(A({ datum:'2029-12-31', zeit:'23:30' },[E(45,'minuten')]),JETZT).text));
  var falsch=0, n=0, y, m, d, k, aw, w;
  for(y=1583;y<=9990;y+=97){ for(m=1;m<=12;m+=5){ d=(y+m*7)%28+1; for(k=0;k<3;k++){ n++;
    var off=[-100000,-12345,-366,-1,0,1,366,12345,100000][(y+m+k)%9]; var z0=tage(y,m,d), zz=zivil(z0+off);
    if(zz.y<1583||zz.y>9999) continue;
    w=Z.rechne(A({ datum:y+'-'+p2(m)+'-'+p2(d) },[E(off,'tage')]),JETZT);
    if(!w.ok || w.wert.datum!==isoD(zz) || w.wert.wochentag!==zeller(zz.y,zz.m,zz.d)) falsch++;
  } } }
  t(n+' zufaellige Tagesverschiebungen (1583-9999, -100000..+100000 Tage) gegen die unabhaengige Tage-Zaehlung: Datum und Wochentag stimmen immer', falsch===0 && n>300);
  r=Z.rechne(A({ datum:'1583-01-01' },[E(-1,'tage')]),JETZT);
  t('Grenze: vor dem 1.1.1583 und nach Jahr 9999 meldet der Core ehrlich "ausserhalb"', !r.ok && /1583 bis 9999/.test(r.fehler) && !Z.rechne(A({ datum:'2026-12-04' },[E(8000,'jahre')]),JETZT).ok);
  r=Z.rechne(A('heute',[],'tage_bis',{ datum:'2026-12-24' }),JETZT);
  t('Tage bis: 24.12.2026 sind es 20 Tage (unabhaengig: '+(tage(2026,12,24)-tage(2026,12,4))+')', r.ok && r.wert.tage===20 && tage(2026,12,24)-tage(2026,12,4)===20 && /20 Tage/.test(r.text));
  r=Z.rechne(A('heute',[],'tage_bis',{ datum:'2026-01-01' }),JETZT);
  t('Tage seit: 1.1.2026 liegt 337 Tage zurueck; derselbe Tag = 0; ein Tag = Singular', r.wert.tage===-337 && /337 Tage zurück/.test(r.text) && Z.rechne(A('heute',[],'tage_bis',{ datum:'2026-12-04' }),JETZT).wert.tage===0 && /1 Tag\b/.test(Z.rechne(A('heute',[],'tage_bis',{ datum:'2026-12-05' }),JETZT).text));
  r=Z.rechne(A('heute',[E(478,'tage')],'datum',undefined,'en'),JETZT); var rf=Z.rechne(A('heute',[E(478,'tage')],'datum',undefined,'fr'),JETZT);
  t('Sprachen: englisch "Sunday, 26 March 2028" und franzoesisch "dimanche 26 mars 2028"', /Sunday, 26 March 2028/.test(r.text) && /today \+ 478 days/.test(r.text) && /dimanche 26 mars 2028/.test(rf.text) && /aujourd'hui \+ 478 jours/.test(rf.text));

  /* ---------- Eigene Regeln: verstehen ---------- */
  function v(q){ var a=Z.verstehen(q); return a?Z.rechne(a,JETZT):null; }
  t('Verstehen: "heute + 1000 Tage + 6 Stunden" und Ondos Schreibweise "Start heute, plus 1000 Tage, plus 6 Stunden, gefragt: Datum" geben dasselbe', v('heute + 1000 Tage + 6 Stunden').wert.datum==='2029-08-30' && JSON.stringify(v('Start heute, plus 1000 Tage, plus 6 Stunden, gefragt: Datum').wert)===JSON.stringify(v('heute + 1000 Tage + 6 Stunden').wert));
  t('Verstehen: "in 3 Wochen" = 25.12.2026, "vor 2 Monaten" = 4.10.2026, "morgen" = 5.12.2026, "gestern" = 3.12.2026', v('in 3 Wochen').wert.datum==='2026-12-25' && v('vor 2 Monaten').wert.datum==='2026-10-04' && v('morgen').wert.datum==='2026-12-05' && v('gestern').wert.datum==='2026-12-03');
  t('Verstehen: Vorzeichen: "vor 3 Tagen", "3 Tage her", "3 days ago", "il y a 3 jours" sind alle 1.12.2026', ['vor 3 Tagen','3 Tage her','3 days ago','il y a 3 jours'].every(function(q){ return v(q)&&v(q).wert.datum==='2026-12-01'; }));
  t('Verstehen: Zahlwoerter "in einer Woche", "in zwei Wochen"', v('in einer Woche').wert.datum==='2026-12-11' && v('in zwei Wochen').wert.datum==='2026-12-18');
  t('Verstehen: "in 6 Stunden" rechnet ab jetzt (nicht ab Mitternacht)', Z.verstehen('in 6 Stunden').start==='jetzt');
  t('Verstehen: "heute + 6 Stunden" rechnet ausdruecklich ab heute 0:00 und nennt zusaetzlich ab jetzt', Z.verstehen('heute + 6 Stunden').start==='heute' && /Ab jetzt/.test(v('heute + 6 Stunden').text));
  t('Verstehen: Datum und Wochentag: "welcher Wochentag ist der 26.3.2028" und "26. März 2028 + 1 Woche"', /Sonntag, 26\. März 2028/.test(v('welcher Wochentag ist der 26.3.2028').text) && v('26. März 2028 + 1 Woche').wert.datum==='2028-04-02');
  t('Verstehen: Tage bis/seit: "wie viele Tage bis 24.12.2026" = 20, "wie viele tage seit 1.1.2026" = -337, "how many days until 2026-12-24" = 20', v('wie viele Tage bis 24.12.2026').wert.tage===20 && v('wie viele tage seit 1.1.2026').wert.tage===-337 && v('how many days until 2026-12-24').wert.tage===20);
  t('Verstehen: englisch und franzoesisch: "what day is it in 478 days", "dans 478 jours", "quel jour est-on aujourd\'hui"', /Sunday, 26 March 2028/.test(v('what day is it in 478 days').text) && /dimanche 26 mars 2028/.test(v('dans 478 jours').text) && /vendredi 4 décembre 2026/.test(v('quel jour est-on aujourd\'hui').text));
  t('Verstehen: "welcher tag ist heute" = Freitag, 4. Dezember 2026', /Freitag, 4\. Dezember 2026/.test(v('welcher tag ist heute').text));
  /* Gegenproben: das ist KEINE Zeitrechnung */
  ['Tipp fuer Spiel 1','Wann ist das Spiel in 3 Tagen?','heute','wie sicher bist du','was ist 3 Tage nach Weihnachten','17+25','hilfe','wie ist das Wetter heute','Wie viele Tore fallen in 90 Minuten?','heute habe ich 3 Tipps gesehen'].forEach(function(q){
    t('Gegenprobe: "'+q+'" ist keine Zeitrechnung', Z.verstehen(q)===null); });
  t('Gegenprobe: Datum ausserhalb des Kalenders ("30.2.2028 + 1 Tag") wird nicht als Datum gelesen', Z.verstehen('30.2.2028 + 1 Tag')===null);

  /* ---------- KI als Uebersetzer: Pruefung ---------- */
  var FR='Sag mir bitte, was fuer ein Wochentag in 1000 Tagen und 6 Stunden sein wird';
  var GUT='{"start":"heute","aenderung":[{"einheit":"tage","anzahl":1000},{"einheit":"stunden","anzahl":6}],"frage":"datum","sprache":"de"}';
  t('Pruefung: richtige Uebersetzung wird angenommen (auch mit Text drumherum)', !!Z.pruefenAnfrage(GUT,FR) && !!Z.pruefenAnfrage('Hier: '+GUT+' fertig',FR));
  t('Pruefung: erfundene Zahl (anzahl 999 steht nicht in der Frage) wird verworfen', Z.pruefenAnfrage(GUT.replace('1000','999'),FR)===null);
  t('Pruefung: umgerechnete Zahl (2 Wochen -> 14 Tage) wird verworfen, ehrliche Grenze', Z.pruefenAnfrage('{"start":"heute","aenderung":[{"einheit":"tage","anzahl":14}],"frage":"datum"}','Was ist in 2 Wochen')===null && !!Z.pruefenAnfrage('{"start":"heute","aenderung":[{"einheit":"wochen","anzahl":2}],"frage":"datum"}','Was ist in 2 Wochen'));
  t('Pruefung: Datum, das nicht in der Frage steht, wird verworfen; eines aus der Frage angenommen', Z.pruefenAnfrage('{"start":{"datum":"2028-03-26"},"aenderung":[],"frage":"datum"}','Welcher Tag war damals')===null && !!Z.pruefenAnfrage('{"start":{"datum":"2028-03-26"},"aenderung":[{"einheit":"tage","anzahl":10}],"frage":"datum"}','Sag mir, was am 26.3.2028 plus 10 Tage ist'));
  t('Pruefung: Zahl aus einem Datum (26) darf nicht als Anzahl missbraucht werden', Z.pruefenAnfrage('{"start":{"datum":"2028-03-26"},"aenderung":[{"einheit":"tage","anzahl":26}],"frage":"datum"}','Sag mir, was am 26.3.2028 ist')===null);
  t('Pruefung: unbekannte Einheit, Kommazahl, "keine", falsche Form, zu viele Aenderungen, ziel ohne tage_bis -> alles verworfen',
    Z.pruefenAnfrage(GUT.replace('stunden','sekunden'),FR)===null && Z.pruefenAnfrage(GUT.replace('"anzahl":6','"anzahl":6.5'),FR)===null && Z.pruefenAnfrage('{"frage":"keine"}',FR)===null && Z.pruefenAnfrage('Das ist Donnerstag',FR)===null &&
    Z.pruefenAnfrage('{"start":"heute","aenderung":'+JSON.stringify(Array(7).fill({ einheit:'tage', anzahl:1000 }))+',"frage":"datum"}',FR)===null && Z.pruefenAnfrage(GUT.replace('"sprache":"de"','"sprache":"de","ziel":{"datum":"2026-12-24"}'),FR+' 24.12.2026')===null);
  t('Pruefung: tage_bis braucht ein Zieldatum aus der Frage', !!Z.pruefenAnfrage('{"start":"heute","aenderung":[],"frage":"tage_bis","ziel":{"datum":"2026-12-24"}}','Sag mir, wie lange es bis 24.12.2026 dauert') && Z.pruefenAnfrage('{"start":"heute","aenderung":[],"frage":"tage_bis"}','Sag mir, wie lange es bis 24.12.2026 dauert')===null);
  t('Pruefung: Uhrzeit im Start muss in der Frage stehen', !!Z.pruefenAnfrage('{"start":{"datum":"2028-03-26","zeit":"14:30"},"aenderung":[],"frage":"datum"}','Sag mir, was am 26.3.2028 um 14:30 ist') && Z.pruefenAnfrage('{"start":{"datum":"2028-03-26","zeit":"09:15"},"aenderung":[],"frage":"datum"}','Sag mir, was am 26.3.2028 ist')===null);

  /* ---------- KI als Uebersetzer: Weg ---------- */
  function kiA(name,antw){ var n={ c:0 }; return { name:name, n:n, uebersetzen:async function(a){ n.c++; if(/Planung des Core/.test(a)) return '{"weg":"zeit","grund":"Zeitrechnung"}'; if(/Uebersetzer des Core/.test(a)) return typeof antw==='function'?antw():antw; if(/Programmierer des Core/.test(a)) return 'kein Programm'; return 'KEINE_DATEN'; } }; }
  function opt(){ return { offen:true, jetzt:JETZT }; }
  var k1=kiA('KI-1',GUT), k2=kiA('KI-2',GUT);
  r=await K.frageStellenKI(FR,daten,null,[k1,k2],opt());
  t('Weg: zwei verschiedene Uebersetzer, gleiches Verstaendnis -> Antwort vom Core, Vertrauen HOCH', r.art==='denken' && r.vertrauen==='HOCH' && /Donnerstag, 30\. August 2029, 06:00 Uhr/.test(r.text) && /Vertrauen: HOCH/.test(r.text) && /Verstanden als: heute \+ 1000 Tage \+ 6 Stunden/.test(r.text) && /ohne KI/.test(r.text));
  t('Weg: Plan 1 Aufruf, jede KI uebersetzt einmal, KEINE Formulierung (3 statt 4 Aufrufe)', k1.n.c===2 && k2.n.c===1);
  r=await K.frageStellenKI(FR,daten,null,[kiA('KI-1',GUT),kiA('KI-2',GUT.replace('1000','999'))],opt());
  t('Weg: ein Uebersetzer erfindet eine Zahl -> Vertrag weist es ab, eine Nachforderung, dann Rueckfall auf die andere KI: Ergebnis kommt, aber nur MITTEL, weil beide Uebersetzungen von derselben KI stammen', /Vertrauen: MITTEL/.test(r.text) && /Donnerstag, 30\. August 2029/.test(r.text) && /derselben KI/.test(r.text) && !/HOCH/.test(r.text));
  r=await K.frageStellenKI(FR,daten,null,[kiA('KI-1',GUT),kiA('KI-2',GUT.replace('"anzahl":6','"anzahl":6').replace('stunden','minuten'))],opt());
  t('Weg: zwei gueltige, aber verschiedene Verstaendnisse (6 Stunden vs 6 Minuten) -> keine Antwort, NIEDRIG, beide gezeigt, Luecke', /Ich bin nicht sicher/.test(r.text) && /Vertrauen: NIEDRIG/.test(r.text) && !/August 2029/.test(r.text) && /6 Stunden/.test(r.text) && /6 Minuten/.test(r.text) && !!r.luecke);
  r=await K.frageStellenKI(FR,daten,null,[kiA('KI-1',GUT)],opt());
  t('Weg: nur eine KI in der Kette (zweimal gefragt) -> hoechstens MITTEL, "derselben KI"', /Vertrauen: MITTEL/.test(r.text) && /derselben KI/.test(r.text));
  r=await K.frageStellenKI(FR,daten,null,[kiA('KI-1','Ich weiss es nicht'),kiA('KI-2','{"frage":"keine"}')],opt());
  t('Weg: beide Uebersetzungen unbrauchbar -> der Core versucht es mit einem Programm (Rueckfall), nicht mit Raten', r.art!=='zeit' && r.bericht.some(function(b){ return b.name==='Zeit'; }));
  var zaehler=0, ohneKI={ name:'X', uebersetzen:async function(){ zaehler++; return 'x'; } };
  r=await K.frageStellenKI('heute + 1000 Tage + 6 Stunden',daten,null,[ohneKI],{ offen:true, jetzt:JETZT });
  t('Einhaengen: eigene Regeln verstehen die Frage -> 0 KI-Aufrufe, art "zeit", HOCH', zaehler===0 && r.art==='zeit' && r.vertrauen==='HOCH' && /Donnerstag, 30\. August 2029, 06:00 Uhr/.test(r.text) && r.zeitRechnung.ergebnis.datum==='2029-08-30');
  r=await K.frageStellenKI('heute + 1000 Tage + 6 Stunden',daten,null,null,{ jetzt:JETZT });
  t('Einhaengen: auch ohne KI-Schluessel (keine Kette) rechnet der Core Zeitfragen selbst', r.art==='zeit' && /30\. August 2029/.test(r.text));
  r=await K.frageStellenKI('heute + 1000 Tage + 6 Stunden',daten,null,[ohneKI],{ offen:true, jetzt:JETZT, zeit:false });
  t('Einhaengen: Schalter zeit:false schaltet die eigene Zeitrechnung ab', r.art!=='zeit');
  r=await K.frageStellenKI('17+25',daten,null,[ohneKI],{ jetzt:JETZT });
  t('Einhaengen: der Rechner hat weiter Vorrang (17+25)', r.art==='rechnen');
  r=await K.frageStellenKI('Tipp fuer Spiel 1',daten,null,null,{ jetzt:JETZT });
  t('Einhaengen: "Tipp fuer Spiel 1" bleibt ein Tipp, keine Zeitrechnung', r.art!=='zeit');
  r=await K.frageStellenKI('30.2.2028 + 1 Tag + 0 Stunden',daten,null,null,{ jetzt:JETZT });
  t('Einhaengen: unmoegliche Rechnung wird ehrlich gemeldet statt falsch beantwortet', r.art!=='zeit' || !/= /.test(r.text));
  r=await K.frageStellenKI('heute + 9000 Jahre',daten,null,null,{ jetzt:JETZT });
  t('Einhaengen: "heute + 9000 Jahre" -> ehrliche Grenze (1583 bis 9999), keine Zahl', r.art==='zeit' && /1583 bis 9999/.test(r.text) && !/ = /.test(r.text));

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
