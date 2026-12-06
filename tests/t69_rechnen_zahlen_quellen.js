/* Rest Punkt 8 (Ondo 6.12.2026): Tausenderpunkt war ein stiller Rechenfehler (1.000 + 1 = 2), Zahlwoerter, Videoseiten keine Websuche-Quelle, Gedaechtnis ohne "letzte 5". */
var R=require('../core/model/rechnen.js'), A=require('../core/model/anbieter.js'), K=require('../core/model/sprache_ki.js'), G=require('../core/model/gedaechtnis.js');
var ok=0,bad=0; function t(n,c){ if(c){ok++;console.log('  ✓ '+n);}else{bad++;console.log('  ✗ '+n);} }
function e(q){ var r=R.rechne(q); return r&&r.ergebnis; }
(async function(){
  t('1.000 + 1 = 1001',e('1.000 + 1')==='1001');
  t('1.000,5 + 1 = 1001,5',e('1.000,5 + 1')==='1001,5');
  t('1.000.000 / 4 = 250000',e('1.000.000 / 4')==='250000');
  t('2.5 + 1 bleibt 3,5 (kein Tausender)',e('2.5 + 1')==='3,5');
  t('en: 1,000 + 1 = 1001',e('what is 1,000 + 1')==='1001');
  t('Hinweis nennt den Tausenderpunkt',/Tausendertrenner/.test(R.rechne('1.000 + 1').text));
  t('zwanzig plus fünf = 25',e('zwanzig plus fünf')==='25');
  t('einundzwanzig mal zwei = 42',e('einundzwanzig mal zwei')==='42');
  t('dreihundert durch drei = 100',e('dreihundert durch drei')==='100');
  t('zweitausendfünfhundert plus eins = 2501',e('zweitausendfünfhundert plus eins')==='2501');
  t('en: twenty five plus three = 28',e('what is twenty five plus three')==='28');
  t('en: one hundred and five times two = 210',e('what is one hundred and five times two')==='210');
  t('normaler Satz mit Zahlwort wird nicht gerechnet',R.rechne('Ich habe drei plus vier Aepfel')===null);
  var s=A.tavilySuche(async function(){ return { results:[ { title:'V', url:'https://www.youtube.com/watch?v=x', content:'a' }, { title:'W', url:'https://de.wikipedia.org/wiki/Berlin', content:'b' }, { title:'Y', url:'https://youtu.be/abc', content:'c' }, { title:'T', url:'https://www.tiktok.com/@x', content:'d' } ] }; },'k');
  var r=await s('Berlin');
  t('Videoseiten aus den Treffern entfernt',r.length===1&&/wikipedia/.test(r[0].url));
  var gg=G.neu(); for(var j=0;j<8;j++) gg.schreiben('entscheidung',{ text:'Entscheidung Nummer '+j+' kein Echtgeld', begruendung:'Test' });
  var vk=K.gedaechtnisKontext?K.gedaechtnisKontext(gg):null;
  t('alle 8 Entscheidungen gehen an die KI (Gedaechtnis-Kontext)',vk&&(/Nummer 0/.test(vk.text)&&/Nummer 7/.test(vk.text)));
  t('sprache_ki: kein slice(-5) mehr im Gedaechtnis-Kontext',!/slice\(-5\)/.test(require('fs').readFileSync(__dirname+'/../core/model/sprache_ki.js','utf8')));
  console.log(ok+' ok, '+bad+' fehlerhaft'); process.exit(bad?1:0);
})();
