/* Eigener Rechner des Core (rechnen.js): exakt, auch grosse/verschachtelte Aufgaben, mehrsprachig, ohne KI. Gegenproben: Nicht-Rechenaufgaben bleiben null. */
var R=require('../core/model/rechnen.js'),K=require('../core/model/sprache_ki.js'),S=require('../core/model/sprache.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function e(q){ var r=R.rechne(q); return r?r.ergebnis:null; }
(async function(){
  t('1+1 = 2', e('Was macht 1+1?')==='2');
  t('Punkt vor Strich, Klammern, Bruch exakt: (3+4)*5-2/4 = 34,5', e('(3+4)*5-2/4')==='34,5');
  t('0,1+0,2 = 0,3 exakt (kein Gleitkommafehler)', e('0,1+0,2')==='0,3' && R.rechne('0,1+0,2').exakt===true);
  t('2^100 exakt (31 Stellen)', e('2**100')==='1267650600228229401496703205376');
  t('123456789*987654321 exakt', e('123456789*987654321')==='121932631112635269');
  t('100!/98! = 9900', e('100!/98!')==='9900');
  t('Verschachtelt ((2+3)*(4-1))^2 = 225', e('((2+3)*(4-1))^2')==='225');
  t('Rechte Potenz 2^3^2 = 512 und -2^2 = -4', e('2^3^2')==='512' && e('-2^2')==='-4');
  t('Implizites Malnehmen 2(3+4) = 14', e('2(3+4)')==='14');
  t('Wurzel exakt: sqrt(144)=12, 8^(1/3)=2, sqrt(16)+cbrt(27)=7', e('sqrt(144)')==='12' && e('8^(1/3)')==='2' && e('sqrt(16)+cbrt(27)')==='7');
  t('Irrationale Wurzel auf 12 Stellen, als nicht exakt gekennzeichnet', e('Wurzel aus 2')==='1,41421356237' && R.rechne('sqrt(2)').exakt===false && /auf 12 Stellen gerundet/.test(R.rechne('sqrt(2)').text));
  t('1/3 = 0,333333333333 samt Bruch 1/3', e('1/3')==='0,333333333333' && /\(1\/3\)/.test(R.rechne('1/3').text));
  t('Prozent: 20% von 150 = 30, 15 Prozent von 80 = 12', e('20% von 150')==='30' && e('15 Prozent von 80')==='12');
  t('Worte: 12 mal 12, 12 geteilt durch 5, 2 hoch 8, 5 zum Quadrat, 3 x 4, 10:4', e('Was ist 12 mal 12?')==='144' && e('12 geteilt durch 5')==='2,4' && e('2 hoch 8')==='256' && e('5 zum Quadrat')==='25' && e('3 x 4')==='12' && e('10:4')==='2,5');
  t('Dezimalkomma 7,5 + 2,5 = 10, Funktionstrenner max(3, 9)+min(2;5) = 11', e('wieviel ist 7,5 + 2,5')==='10' && e('max(3, 9)+min(2;5)')==='11');
  t('Winkel: sin(30°) = 0,5; pi*2^2 = 12,5663706144; ln(e) = 1; log(1000) = 3', e('sin(30°)')==='0,5' && e('pi*2^2')==='12,5663706144' && e('ln(e)')==='1' && e('log(1000)')==='3');
  t('Zahlen mit Exponent 1e3+1 = 1001; mod, ggT', e('1e3+1')==='1001' && e('mod(17,5)')==='2' && e('gcd(48,18)')==='6');
  t('Runden: round(2.5)+floor(-1.5) = 1', e('round(2.5)+floor(-1.5)')==='1');
  var gross=R.rechne('2^100000');
  t('Sehr grosse Zahl wird gekuerzt angezeigt (30103 Stellen), nicht exakt-Text', /30103 Stellen/.test(gross.ergebnis) && gross.exakt===false);
  t('Franzoesisch: Antwort auf Franzoesisch', R.rechne('Combien font 12 fois 12 ?').text.indexOf('Le résultat est 144.')===0);
  t('Englisch: Dezimalpunkt und Antwort auf Englisch', R.rechne('What is 7 plus 8?').text.indexOf('The result is 15.')===0 && R.rechne('What is 5 divided by 2?').ergebnis==='2.5');
  t('Deutsch "1 plus 1" bleibt Deutsch (plus ist kein Englisch-Merkmal), Franzoesisch "1 et 1" wird gerechnet', R.rechne('Was macht 1 plus 1?').text.indexOf('Das Ergebnis ist 2.')===0 && R.rechne('Combien font 1 et 1 ?').text.indexOf('Le résultat est 2.')===0 && R.rechne('What is 3 plus 4?').text.indexOf('The result is 7.')===0);
  t('Durch null: ehrliche Meldung statt Ergebnis', R.rechne('1/0').fehler==='durch null' && /nicht teilen/.test(R.rechne('1/(1-1)').text));
  t('Wurzel aus negativer Zahl: ehrliche Meldung', R.rechne('sqrt(-1)').ergebnis===null && /keine reelle Zahl/.test(R.rechne('sqrt(-1)').text));
  t('Zu grosse Potenz 9^9^9: ehrliche Meldung, schnell', (function(){ var a=Date.now(), r=R.rechne('9^9^9'); return r.ergebnis===null && /zu gross/.test(r.text) && Date.now()-a<2000; })());
  t('Tangens 90° ist nicht definiert', R.rechne('tan(90°)').ergebnis===null);
  t('Unvollstaendig "(1+" -> gelesen als Aufgabe, ehrlich nicht auswertbar', R.rechne('(1+').ergebnis===null && /nicht auswerten/.test(R.rechne('(1+').text));
  /* Gegenproben: keine Rechenaufgabe */
  ['Tipp fuer Spiel 1','Wie sicher bist du?','2026-12-04','04.12.2026','1','Wie steht es 2-1?','Hilfe','Wie wird das Wetter morgen?','Um 12:30 Uhr'].forEach(function(q){ t('Keine Rechenaufgabe: "'+q+'"', R.rechne(q)===null); });
  t('Subtraktion 100-50-25 = 25 ist KEIN Datum', e('100-50-25')==='25');
  /* Einbau in die Sprache: ohne Schluessel, und mit Schluessel ohne die KI zu fragen */
  var daten={ klassenNamen:['Heimsieg','Remis','Auswaertssieg'], tipps:{} };
  var r=await K.frageStellenKI('Was macht 17+25?',daten,null,[]);
  t('Ohne Schluessel (Stufe 1): Core rechnet selbst', r.art==='rechnen' && r.text.indexOf('Das Ergebnis ist 42.')===0);
  var gefragt=0, ki={ name:'KI', uebersetzen:async function(){ gefragt++; return '99'; } };
  r=await K.frageStellenKI('17+25',daten,null,[ki]);
  t('Mit Schluessel: die KI wird bei Rechenaufgaben NICHT gefragt', gefragt===0 && r.art==='rechnen' && /42/.test(r.text));
  r=await K.frageStellenKI('Was macht 17+25?',daten,{ lexikon:S.neuesLexikon(), offen:{ art:'tipp' } },[]);
  t('Mitten in einer Rueckfrage (offen) wird nicht gerechnet', r.art!=='rechnen');
  r=await K.frageStellenKI('Was macht 17+25?',daten,null,[],{ rechnen:false });
  t('Mit rechnen:false aus', r.art!=='rechnen');
  t('Selbstbeschreibung nennt den Rechner', K.wissen(daten).indexOf('Rechenaufgaben rechne ich selbst')>=0);
  console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
