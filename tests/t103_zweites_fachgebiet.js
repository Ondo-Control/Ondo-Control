/* (t103) Punkt 10 der Gesamtpruefung (15.12.2026): Der Kern laeuft mit einem zweiten Fachgebiet ohne Fussball (Finanzen, nur erfundene Kurse).
   Es geht NICHT darum, Kurse vorherzusagen (es sind keine echten Kurse freigegeben), sondern zu zeigen, dass dieselbe Kette
   (Zeitfenster, Huerde, Champion) mit einem anderen Paket laeuft und ein erfundenes Signal findet, einen Zufallslauf aber nicht.
   Zusaetzlich: eine Liste der Stellen, an denen der Kern noch Fussballnamen liest (ehrliche Bestandsaufnahme). */
var fs=require('fs'), u=require('./umgebung.js'), FIN=require('../core/model/fachmodul_finanzen.js'), LL=require('../core/model/lagen_lauf.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
/* Kurse: mit Regime = die Tendenz haelt lange an (Trend sagt die Zukunft voraus), ohne = reiner Zufallsgang */
function reihen(seed, regime){
  var R=rng(seed), aus=[];
  ['A','B','C','D','E','F'].forEach(function(b){
    var kurs=100, drift=0, pkt=[];
    for(var i=0;i<1500;i++){
      if(regime) drift=0.985*drift+0.0006*normal(R); 
      kurs=kurs*Math.exp(drift+0.008*normal(R));
      pkt.push({ datum:new Date(Date.UTC(2018,0,1)+i*86400000).toISOString().slice(0,10), kurs:kurs });
    }
    aus.push({ bereich:'Reihe '+b, punkte:pkt });
  });
  return aus;
}
var STICH='2022-01-01', OPT=Object.assign({}, LL.TRAINING, { merkmale:FIN.merkmale, fachmodul:FIN });
function lauf(regime, seed){
  var z=FIN.faelleBauen(reihen(seed, regime)).filter(function(f){ return !f.kommend && f.r.datum<STICH; });
  var folgen=LL.folgenBauen(z, STICH, 3), lernen=z.filter(function(f){ return f.r.datum<'2021-01-01'; }), pruefen=z.filter(function(f){ return f.r.datum>='2021-01-01'; });
  return { folgen:folgen, w:LL.waehle('finanzen', lernen, pruefen, FIN.gruppen, OPT, folgen, null, '2026-12-15') };
}
u.block('Zweites Fachgebiet (Finanzen, erfundene Kurse) durch dieselbe Kette');
var A=lauf(true, 41);
u.pruef('drei Zeitfenster aus Finanz-Faellen', A.folgen.length===3);
u.pruef('mit erfundenem Signal: der Trend wird gewaehlt: '+JSON.stringify(A.w.gewaehlt), A.w.gewaehlt.indexOf('trend')>=0);
u.pruef('Champion: erste Wahl wird uebernommen', A.w.champion.aktion==='erstes');
u.pruef('Lernstand traegt Finanznamen, keine Fussballnamen', A.w.lernstand.namen.indexOf('lnFaellt')>=0 && A.w.lernstand.namen.indexOf('lnH')<0);
var B=lauf(false, 42);
u.pruef('Gegenprobe Zufallsgang: nichts gewaehlt: '+JSON.stringify(B.w.gewaehlt), B.w.gewaehlt.length===0);
u.block('Bestandsaufnahme: Fussballnamen im Kern');
var kern=['lagen_lauf','champion','experimente','hypothesen','hypothesen_lauf'], bad=[];
kern.forEach(function(d){ var t=fs.readFileSync(__dirname+'/../core/model/'+d+'.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,''); if(/Heimsieg|Auswaertssieg|Remis|\bliga\b|sieg_heim/.test(t)) bad.push(d); });
u.pruef('die neuen Kern-Bausteine kennen keine Fussballnamen im Code ('+(bad.join(', ')||'keine Fundstelle')+')', bad.length===0);
var FA=require('../core/model/fehleranalyse.js'), LA=require('../core/model/lagen.js');
var zz=FIN.faelleBauen(reihen(41,true)).filter(function(f){ return !f.kommend && f.r.datum<STICH && f.r.datum>='2021-01-01'; });
var fa=FA.analysieren(zz, FIN.startLernstand(), { fachmodul:FIN, minN:100, vorhersage:function(z){ return LA.vorhersage(FIN.startLernstand(), z.x); } });
var namen=fa.auffaelligsteNichtBestaetigt.concat(fa.funde).map(function(f){ return f.ergebnis; });
u.pruef('Fehleranalyse nennt die Ausgaenge des Fachgebiets, nicht Heimsieg/Remis: '+JSON.stringify(namen.filter(function(n,i){ return namen.indexOf(n)===i; })), namen.length>0 && namen.every(function(n){ return FIN.klassenNamen.indexOf(n)>=0; }));
u.pruef('Fehleranalyse hat Schnitte des Fachgebiets geprueft ('+fa.geprueft+' Schnitte x Ausgang, '+fa.spielePruef+' Faelle)', fa.geprueft>0 && fa.spielePruef===zz.length);
process.exit(u.bilanz()?1:0);
