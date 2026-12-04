/* Grundsaetze (grundsaetze.js): Verzeichnis + maschinelle Pruefungen (Wahrscheinlichkeit, Zufallsfunde, Zeit) + Einhaengen in frageStellenKI.
   Gegenproben: jede Pruefung hat einen Fall, der anschlagen muss, und einen, der still bleiben muss. Wochentage werden gegen eine
   unabhaengige Rechnung (Zeller) in grossen Mengen verglichen. Ehrliche Grenze als Test: ein stimmiges, aber falsches Datum bleibt unerkannt. */
var G=require('../core/model/grundsaetze.js'),K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function v(text){ return G.pruefen(text).verstoesse; }
function h(text){ return G.pruefen(text).hinweise; }
function ids(l){ return l.map(function(x){ return x.id; }).join(','); }
var daten={ tipps:{ '1':{ p:[0.4,0.3,0.3], namen:'A - B' } } }; try{ daten=require('../core/model/sprechen_daten.js').bauen({}); }catch(e){}

/* unabhaengig: Zeller-Kongruenz, 0=Sonntag */
function zeller(y,m,d){ if(m<3){ m+=12; y-=1; } var K2=y%100, J=Math.floor(y/100); var hh=(d+Math.floor(13*(m+1)/5)+K2+Math.floor(K2/4)+Math.floor(J/4)+5*J)%7; return (hh+6)%7; }
var TAG=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
var MON=['Januar','Februar','Maerz','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];

(async function(){
  /* ---------- Verzeichnis ---------- */
  var VZ=G.VERZEICHNIS, gz=G.pruefen('').geprueft;
  t('Verzeichnis: mindestens 9 Eintraege, drei Gebiete (Wahrscheinlichkeit, Zufallsfunde, Zeit)', VZ.length>=9 && ['Wahrscheinlichkeit','Zufallsfunde','Zeit'].every(function(g){ return VZ.some(function(e){ return e.gebiet===g; }); }));
  t('Verzeichnis: jeder Eintrag hat Id, Aussage, bekannten Sicherheitsgrad und Quelle (https) oder ausdruecklich keine', VZ.every(function(e){ return e.id&&e.aussage&&['bewiesen','rechnerisch','gut belegt'].indexOf(e.sicherheit)>=0&&(e.quelle===null||/^https:\/\//.test(e.quelle)); }));
  t('Verzeichnis: Ids sind eindeutig', new Set(VZ.map(function(e){ return e.id; })).size===VZ.length);
  t('Verzeichnis: jede Pruefung, die ein Eintrag nennt, gibt es wirklich (und jede Pruefung gehoert zu einem Eintrag)', VZ.filter(function(e){ return e.pruefung; }).every(function(e){ return gz.indexOf(e.pruefung)>=0; }) && gz.every(function(p){ return VZ.some(function(e){ return e.pruefung===p; }); }));
  t('Verzeichnis: Eintraege ohne Quelle sind nur "rechnerisch" (nachrechenbar), nie "bewiesen" ohne Beleg', VZ.filter(function(e){ return !e.quelle; }).every(function(e){ return e.sicherheit==='rechnerisch'; }));
  t('Verzeichnis: keine Psychologie/Politik (nur Gebiete, die der Core nachrechnen kann)', VZ.every(function(e){ return ['Wahrscheinlichkeit','Zufallsfunde','Zeit'].indexOf(e.gebiet)>=0; }));
  t('Zufallsfunde: 1-0,95^20 ist etwa 64 % (Zahl im Verzeichnis stimmt)', Math.round((1-Math.pow(0.95,20))*100)===64 && /64 %/.test(VZ.filter(function(e){ return e.id==='zufall-viele-tests'; })[0].aussage));

  /* ---------- Wahrscheinlichkeit: Bereich ---------- */
  t('Bereich: "Wahrscheinlichkeit von 120 %" schlaegt an', ids(v('Die Wahrscheinlichkeit von 120 % ist hoch.'))==='wk-bereich');
  t('Bereich: "Chance: -5 %" schlaegt an', ids(v('Die Chance: -5 % ist klein.'))==='wk-bereich');
  t('Bereich: franzoesisch "probabilité de 130 %" schlaegt an', ids(v('La probabilité de 130 % est élevée.'))==='wk-bereich');
  t('Bereich: Wahrscheinlichkeit 1,3 (ohne %) schlaegt an', ids(v('Die Wahrscheinlichkeit von 1,3.'))==='wk-bereich');
  t('Bereich: 0 %, 50 %, 100 % und 0,3 sind in Ordnung', v('Wahrscheinlichkeit von 0 %. Chance von 50 %. Wahrscheinlichkeit von 100 %. Die Wahrscheinlichkeit von 0,3.').length===0);
  t('Bereich: "Rendite von 150 %" ist keine Wahrscheinlichkeit, bleibt still', v('Die Chance auf eine hohe Rendite von 150 % ist gering.').length===0);

  /* ---------- Wahrscheinlichkeit: Summe ---------- */
  t('Summe: Heimsieg 50, Unentschieden 30, Auswaertssieg 30 (=110 %) schlaegt an', ids(v('Heimsieg 50 %, Unentschieden 30 %, Auswaertssieg 30 %.'))==='wk-summe');
  t('Summe: Sieg 60, Remis 30, Niederlage 30 schlaegt an', ids(v('Sieg 60 %, Remis 30 %, Niederlage 30 %'))==='wk-summe');
  t('Summe: 50 + 30 + 20 = 100 ist in Ordnung', v('Heimsieg 50 %, Unentschieden 30 %, Auswaertssieg 20 %.').length===0);
  t('Summe: 33,3 + 33,3 + 33,3 (Rundung) ist in Ordnung', v('Heim 33,3 %, Unentschieden 33,3 %, Gast 33,3 %.').length===0);
  t('Summe: nur zwei Ausgaenge genannt - keine Aussage, bleibt still', v('Heimsieg 50 %, Unentschieden 30 %.').length===0);
  t('Summe: "Gastgeber 60 %" zaehlt nicht als Auswaertsteam', v('Heimsieg 50 %, Unentschieden 30 %, Gastgeber 60 %.').length===0);
  t('Summe: Fehler nennt die Summe', /110/.test(v('Heimsieg 50 %, Unentschieden 30 %, Auswaertssieg 30 %.')[0].grund));

  /* ---------- Zufallsfunde: Bonferroni (Hinweis, kein Verstoss) ---------- */
  var bz='Von 20 Merkmalen ist eines mit p = 0,03 signifikant.';
  t('Bonferroni: 20 Merkmale, p = 0,03, "signifikant" -> Hinweis auf Schwelle 0,0025', ids(h(bz))==='zufall-bonferroni' && /0,05 \/ 20 = 0,0025/.test(h(bz)[0].grund) && v(bz).length===0);
  t('Bonferroni: p = 0,0001 bei 20 Tests liegt unter der Schwelle, bleibt still', h('Bei 20 Tests ist p = 0,0001 signifikant.').length===0);
  t('Bonferroni: ohne Behauptung (signifikant/belegt), bleibt still', h('Wir haben 20 Merkmale getestet, p = 0,03.').length===0);
  t('Bonferroni: ein einzelner Test (k=1) bleibt still', h('Bei 1 Test ist p = 0,03 signifikant.').length===0);

  /* ---------- Zeit: Schaltjahr ---------- */
  t('Schaltjahr: "2100 ist ein Schaltjahr" schlaegt an', ids(v('2100 ist ein Schaltjahr.'))==='zeit-schaltjahr');
  t('Schaltjahr: "2000 ist ein Schaltjahr", "1900 ist kein Schaltjahr", "2024 ist ein Schaltjahr" stimmen', v('2000 ist ein Schaltjahr. 1900 ist kein Schaltjahr. 2024 ist ein Schaltjahr. 2023 ist kein Schaltjahr.').length===0);
  t('Schaltjahr: "2024 ist kein Schaltjahr" schlaegt an', ids(v('2024 ist kein Schaltjahr.'))==='zeit-schaltjahr');
  t('Schaltjahr: englisch "2100 is a leap year" und "2024 is not a leap year" schlagen an', v('2100 is a leap year.').length===1 && v('2024 is not a leap year.').length===1 && v('2024 is a leap year. 2100 is not a leap year.').length===0);

  /* ---------- Zeit: Datum existiert ---------- */
  t('Datum: 30.2.2028 gibt es nicht', ids(v('Am 30.2.2028 ist es soweit.'))==='zeit-datum');
  t('Datum: 31. April 2027 gibt es nicht', ids(v('Am 31. April 2027 ist es soweit.'))==='zeit-datum');
  t('Datum: 29.2.2100 gibt es nicht (2100 ist kein Schaltjahr)', ids(v('Am 29.2.2100 ist es soweit.'))==='zeit-datum');
  t('Datum: 29.2.2028 und 29. Februar 2028 gibt es', v('Am 29.2.2028 und am 29. Februar 2028.').length===0);
  t('Datum: englisch "February 30, 2028" gibt es nicht, franzoesisch "31 avril 2027" auch nicht', v('On February 30, 2028.').length===1 && v('le 31 avril 2027').length===1);
  t('Datum: Versionsnummern wie v19.24.3 sind kein Datum', v('Version v19.24.3 ist neu.').length===0);

  /* ---------- Zeit: Wochentag ---------- */
  t('Wochentag: Sonntag, 26.3.2028 stimmt (unabhaengig: Zeller sagt Sonntag)', zeller(2028,3,26)===0 && v('Es ist Sonntag, 26.3.2028.').length===0);
  t('Wochentag: Donnerstag, 26.3.2028 schlaegt an und nennt den richtigen Tag', ids(v('Es ist Donnerstag, 26.3.2028.'))==='zeit-wochentag' && /Sonntag/.test(v('Es ist Donnerstag, 26.3.2028.')[0].grund));
  t('Wochentag: "Sonntag, 26. Maerz 2028" und "Sonntag, 26. März 2028" stimmen', v('Sonntag, 26. Maerz 2028').length===0 && v('Sonntag, 26. März 2028').length===0);
  t('Wochentag: englisch "Sunday, March 26, 2028" stimmt, "Monday, March 26, 2028" schlaegt an', v('Sunday, March 26, 2028').length===0 && v('Monday, March 26, 2028').length===1);
  t('Wochentag: franzoesisch "dimanche 26 mars 2028" stimmt, "lundi 26 mars 2028" schlaegt an', v('dimanche 26 mars 2028').length===0 && v('lundi 26 mars 2028').length===1);
  t('Wochentag: ohne Wochentag keine Aussage; vor 1583 keine Aussage', v('Der 26.3.2028 ist spaet.').length===0 && v('Montag, 1.1.1500').length===0);
  var fehlalarm=0, uebersehen=0, n=0, y, m, d;
  for(y=1600;y<=2400;y+=7){ for(m=1;m<=12;m+=3){ d=(y*m)%28+1; n++;
    var e=zeller(y,m,d), falsch=(e+1+(y%5))%7; if(falsch===e) falsch=(e+3)%7;
    if(v(TAG[e]+', '+d+'. '+MON[m-1]+' '+y).length) fehlalarm++;
    if(v(TAG[e]+', '+d+'.'+m+'.'+y).length) fehlalarm++;
    if(!v(TAG[falsch]+', '+d+'. '+MON[m-1]+' '+y).length) uebersehen++;
    if(!v(TAG[falsch]+', '+d+'.'+m+'.'+y).length) uebersehen++;
  } }
  t('Wochentag: '+n+' Daten (1600-2400) gegen Zeller, beide Schreibweisen: kein Fehlalarm bei richtigem Wochentag', fehlalarm===0);
  t('Wochentag: dieselben Daten mit falschem Wochentag werden alle erkannt', uebersehen===0);

  /* ---------- Ehrliche Grenze ---------- */
  t('Grenze: ein stimmiges, aber falsches Datum (Donnerstag, 3. Februar 2028 war der Fehler der Websuche) bleibt UNERKANNT, weil Wochentag und Datum zueinander passen',
    zeller(2028,2,3)===4 && v('Heute in 478 Tagen ist Donnerstag, 3. Februar 2028.').length===0);

  /* ---------- Einhaengen in frageStellenKI ---------- */
  var CODE='var n=new Date(); var e=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()+478));\nreturn { antwort:e.toISOString().slice(0,10), anzeige:"In 478 Tagen ist "+e.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})+"." };';
  var CODE2='var n=new Date(); var e=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()));\nfor(var i=0;i<478;i++){ e.setUTCDate(e.getUTCDate()+1); }\nreturn { antwort:e.toISOString().slice(0,10), anzeige:"In 478 Tagen ist "+e.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})+"." };';
  var nn=new Date(), ex=new Date(Date.UTC(nn.getFullYear(),nn.getMonth(),nn.getDate()+478));
  var richtig=ex.toLocaleDateString('de-DE',{ weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC' });
  var tagEx=ex.toLocaleDateString('de-DE',{ weekday:'long', timeZone:'UTC' }), tagFalsch=tagEx==='Montag'?'Dienstag':'Montag';
  function kiAttrappe(name,form,code){ return { name:name, uebersetzen:async function(a){
    if(/Planung des Core/.test(a)) return '{"weg":"programm","grund":"Test"}';
    if(/Variante B/.test(a)||/Variante A/.test(a)) return '```js\n'+code+'\n```';
    if(/Du hast die Frage des Nutzers verstanden/.test(a)) return form;
    return 'KEINE_DATEN';
  } }; }
  var r=await K.frageStellenKI('heute + 478 Tage',daten,null,[kiAttrappe('KI-1',richtig,CODE),kiAttrappe('KI-2',richtig,CODE2)],{ zeit:false, offen:true });
  t('Einhaengen: richtige Antwort bleibt unberuehrt (HOCH, keine Warnung)', r.art==='denken' && r.vertrauen==='HOCH' && !/Grundsatz-Pruefung/.test(r.text) && r.grundsatz && r.grundsatz.verstoesse.length===0);
  var falsch=richtig.replace(tagEx,tagFalsch);
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[kiAttrappe('KI-1',falsch,CODE),kiAttrappe('KI-2',falsch,CODE2)],{ zeit:false, offen:true });
  t('Einhaengen: beide Programme stimmen, aber die formulierte Antwort hat einen falschen Wochentag -> Warnung vorweg, Vertrauen NIEDRIG',
    r.art==='denken' && /^ACHTUNG, Grundsatz-Pruefung/.test(r.text) && r.vertrauen==='NIEDRIG' && r.grundsatz.verstoesse.length===1 && /Grundsatz \(rechnerisch\)/.test(r.text) && r.text.indexOf(falsch)>=0);
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[kiAttrappe('KI-1',falsch,CODE),kiAttrappe('KI-2',falsch,CODE2)],{ zeit:false, offen:true, grundsaetze:false });
  t('Einhaengen: mit grundsaetze:false keine Pruefung (Schalter)', !/Grundsatz-Pruefung/.test(r.text) && r.grundsatz===undefined);
  r=await K.frageStellenKI('17+25',daten,null,[kiAttrappe('KI-1',richtig,CODE)],{ offen:true });
  t('Einhaengen: der eigene Rechner wird nicht geprueft (kein Eigenfeld grundsatz)', r.art==='rechnen' && r.grundsatz===undefined);
  var offenKI={ name:'KI-O', uebersetzen:async function(a){ return 'Heimsieg 50 %, Unentschieden 30 %, Auswaertssieg 30 %.'; } };
  r=await K.frageStellenKI('Wie stehen die Chancen im Spiel 1?',{ tipps:{ '1':{ p:[0.5,0.3,0.3], namen:'A - B' } } },null,[offenKI],{ offen:true, denken:false, immerKI:true });
  t('Einhaengen: offene Antwort, die in sich nicht 100 % ergibt (50+30+30, Zahlen sind aus dem Wissen), wird gewarnt oder verworfen - nie still durchgelassen',
    r.art!=='offen' || (/^ACHTUNG/.test(r.text) && r.vertrauen==='NIEDRIG'));

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
