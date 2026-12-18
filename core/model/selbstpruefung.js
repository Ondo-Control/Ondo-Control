/* ===================================================================================
   ONDO CORE - Selbstpruefung vor jeder Lieferung und in jedem Tageslauf (Ondo 18.12.2026: "Ist die Funktion korrekt gebaut? Ist sie tatsaechlich
   eingebunden? Wirkt sie in der realen Prognose? Sind die Aussagen in den Berichten durch die tatsaechlichen Ergebnisse belegt?").
   Liest nur die erzeugten Dateien des Laufs und rechnet nach. Jede Pruefung sagt ok/FEHL mit Grund. Die Frage "erkennt der Test eine fehlerhafte
   Umsetzung?" beantwortet tests/t107_mutationen.js.
   Aufruf: node core/model/selbstpruefung.js   (schreibt generated/selbstpruefung.json; Exit 1 bei FEHL)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var G=path.join(__dirname,'generated');
function lies(n){ var f=path.join(G,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
function pruefen(d){
  var LA=require('./lagen.js'), S=require('./sprache.js'), SD=require('./sprechen_daten.js'), PB=require('./pruefbuch.js'), ERK=require('./erkenntnisse.js');
  var vers=JSON.parse(fs.readFileSync(path.join(__dirname,'versiegelt.json'),'utf8')), out=[];
  function p(gruppe, frage, ok, beleg){ out.push({ gruppe:gruppe, frage:frage, ok:!!ok, beleg:beleg }); }
  var lg=d.lagen, pr=d.produktion, pg=d.prognose, erk=d.erkenntnisse, pb=d.pruefbuch, lv=d.lernverlauf;
  /* 1. Eingebunden */
  if(lg && pr){
    lg.mengen.forEach(function(m){ var q=(pr.mengen||[]).filter(function(x){ return x.menge===m.menge; })[0];
      p('eingebunden', 'Produktion '+m.menge+' nutzt die Gruppen des Champions ('+m.gewaehlt.join(',')+')', q && JSON.stringify(q.gruppen.filter(function(g){ return !/^hyp_/.test(g); }))===JSON.stringify(m.gewaehlt), q?q.gruppen.join(','):'fehlt');
      if(q) p('eingebunden', 'Produktion '+m.menge+': jede gewaehlte Gruppe steht mit ihren Spalten im Modell', m.gewaehlt.every(function(g){ return (LA.MERKMALE[g]||[]).every(function(n){ return q.namen.indexOf(n)>=0; }); }), q.namen.join(','));
    });
  }
  if(erk && pr){
    var a=(erk.aktiv||[]).map(function(e){ return e.def.name; }), pa=(pr.mengen||[]).filter(function(m){ return m.menge==='alle'; })[0];
    p('eingebunden', 'gespeicherte Erkenntnisse ('+a.length+') stehen im Produktionsmodell', pa && a.every(function(n){ return pa.namen.indexOf(n)>=0; }), pa?pa.namen.filter(function(n){ return /^hyp_/.test(n); }).join(',')||'keine':'fehlt');
  }
  /* 2. Versiegelung */
  if(pr) (pr.mengen||[]).forEach(function(m){ p('versiegelung', 'Produktion '+m.menge+' trainiert nur vor dem Stichtag '+vers.stichtag, m.bis && m.bis<vers.stichtag && m.stichtag===vers.stichtag, 'letztes Spiel '+m.bis+', '+m.trainingsspiele+' Spiele'); });
  /* 3. Wirkt in der realen Prognose */
  if(pr && pg){
    var pa2=(pr.mengen||[]).filter(function(m){ return m.menge==='alle'; })[0], L0=LA.startLernstand(), mitX=(pg.spiele||[]).filter(function(s){ return s.prognose && s.x; });
    if(pa2 && mitX.length){
      var abw=0, wirk=0, n=0;
      mitX.forEach(function(s){
        var x=Object.assign({}, s.x); (pa2.erkenntnisse||[]).forEach(function(dd){ x[dd.name]=ERK.indikator(dd, { x:x, r:{ datum:s.datum, liga:s.liga } }); });
        var pp=LA.vorhersage(pa2, x), p0=LA.vorhersage(L0, x), basis=s.ohneAufgenommen||s.ohneKorrektur||s.ohneLehren||s.prognose;
        abw=Math.max(abw, Math.abs(basis.heimsieg-pp[0]), Math.abs(basis.remis-pp[1]), Math.abs(basis.auswaertssieg-pp[2]));
        wirk+=Math.abs(pp[0]-p0[0])+Math.abs(pp[1]-p0[1])+Math.abs(pp[2]-p0[2]); n++;
      });
      p('wirkung', 'Tipps stammen aus dem Produktionsmodell (nachgerechnet an '+n+' Spielen, groesste Abweichung '+abw.toFixed(4)+')', abw<0.012, 'Toleranz 0,012 wegen gerundeter Merkmale in prognose.json');
      var mw=wirk/n/3;
      p('wirkung', 'Merkmalsgewinn und Tippwirkung passen zusammen (mittlere Aenderung gegen das alte Modell '+mw.toFixed(4)+')', pa2.merkmalsgewinn ? mw>0.001 : true, pa2.merkmalsgewinn?'Gewinn gemeldet':'kein Gewinn gemeldet');
    }
  }
  /* 4. Pruefbuch */
  if(pb){
    var v=PB.verbraucht(pb);
    p('statistik', 'Pruefbuch: verbraucht '+(v*100).toFixed(3)+' % von 5 %', v<=0.05+1e-12, pb.versuche.length+' Versuche');
    p('statistik', 'Pruefbuch: Versuche lueckenlos nummeriert, Huerde passt zum Anteil', pb.versuche.every(function(x,i){ return x.nr===i+1 && Math.abs(x.alpha-PB.alphaVersuch(x.nr))<1e-12 && x.huerde>=require('./lagen_lauf.js').zFuer(x.alphaJeTest)-0.006; }), '');
    if(lg && lg.pruefbuch) p('statistik', 'Merkmalswahl steht als Versuch '+lg.pruefbuch.versuch+' im Pruefbuch mit gleicher Huerde', pb.versuche.some(function(x){ return x.nr===lg.pruefbuch.versuch && x.art==='merkmalswahl' && x.huerde===lg.huerde; }), 'Huerde '+lg.huerde);
  }
  /* 5. Berichte belegt */
  if(pr){
    var dd2=SD.bauen({ lagen:d.lagenBericht, produktion:pr, lernverlauf:lv }), ant=S.frageStellen('bist du besser geworden', dd2).text;
    var ohne=(pr.mengen||[]).some(function(m){ return m.gruppen.length && !m.merkmalsgewinn; });
    p('berichte', 'Sprech-Seite "besser geworden" passt zum Produktionsmodell', ohne ? /^.*Nein/.test(ant) : true, ant.slice(0,140));
  }
  if(lv && lv.gesamt && lv.text){
    var gk=lv.gesamt.neuGegenKalibriert;
    p('berichte', 'Lernverlauf-Text nennt die Zahlen aus gesamt', gk && lv.text.indexOf(String(gk.vorsprung))>=0, 'neu gegen kalibriert '+(gk&&gk.vorsprung));
  }
  return out;
}
module.exports={ pruefen:pruefen };
if(require.main===module){
  var d={ lagen:lies('lagen.json'), produktion:lies('lagen_produktion.json'), prognose:lies('prognose.json'), erkenntnisse:lies('erkenntnisse.json'), pruefbuch:lies('pruefbuch.json'), lernverlauf:lies('lernverlauf.json'), lagenBericht:lies('lagen_bericht.json') };
  var r=pruefen(d), fehl=r.filter(function(x){ return !x.ok; });
  fs.writeFileSync(path.join(G,'selbstpruefung.json'), JSON.stringify({ schema:1, stand:new Date().toISOString().slice(0,10), ok:fehl.length===0, pruefungen:r },null,1)+'\n');
  r.forEach(function(x){ console.log((x.ok?'  ok   ':'  FEHL ')+x.gruppe+': '+x.frage+(x.beleg?' | '+x.beleg:'')); });
  console.log(fehl.length?('SELBSTPRUEFUNG: '+fehl.length+' FEHL'):'SELBSTPRUEFUNG: alles belegt');
  process.exit(fehl.length?1:0);
}
