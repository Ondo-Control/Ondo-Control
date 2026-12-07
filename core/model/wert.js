/* ===================================================================================
   ONDO CORE - Wert und Kelly-Anteil einer Wette (Ondo 7.12.2026: Kelly "vermerken und vorbereiten"; Verlustjagen soll helfen zu gewinnen).
   Rechnung nur mit einer GEPRUEFTEN Quote (quoten.js) und der Wahrscheinlichkeit des Core fuer dieses Spiel:
     Markt = fair(Quote) (Margenabzug proportional), Mischung wie die feste Regel markt_regel.json (0,95 Markt / 0,05 Core, logarithmisch),
     Wert = p_gemischt x Quote (Wert > 1 = Erwartung ueber dem Einsatz), Kelly-Anteil = (p x Quote - 1) / (Quote - 1), davon ein Viertel (Standardvorsicht der
     Fachliteratur gegen unsichere p; Bruchteil ist ein Parameter, keine Sperre). Ergebnis ist ein ANTEIL der Bankroll, kein Euro-Betrag (Bankroll kennt der Core nicht).
   Ehrlich: Weil der Markt fast alles bestimmt, liegt der Wert bei normalen Quoten meist knapp UNTER 1 (Marge). Ein Wert ueber 1 heisst: Core und Quote sind uneins
   UND das Mischgewicht gibt dem Core genug Gewicht - belegt ist das nicht (Core+Quote 0,9702 gegen Pinnacle 0,9698 auf 671 Spielen, kein Vorsprung nachgewiesen).
   Kein Netz, keine KI.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('./quoten.js')); else wurzel.OndoWert=fabrik(wurzel.OndoQuoten);
})(this, function(QU){
var REGEL={ gewichtMarkt:0.95, gewichtCore:0.05 };
var NAMEN=['Heimsieg','Remis','Auswaertssieg'];
function mischen(pc, pm, r){ var p=[0,1,2].map(function(i){ return Math.exp(r.gewichtMarkt*Math.log(Math.max(1e-12,pm[i]))+r.gewichtCore*Math.log(Math.max(1e-12,pc[i]))); }), s=p[0]+p[1]+p[2]; return p.map(function(x){ return x/s; }); }
function r3(x){ return Math.round(x*1000)/1000; }
/* pCore: [Heim,Remis,Gast] des Core; quote: { heim, remis, gast, ... } (geprueft); opt: { bruchteil (0,25), regel } */
function rechnen(pCore, quote, opt){
  opt=opt||{}; var br=opt.bruchteil==null?0.25:opt.bruchteil, regel=opt.regel||REGEL;
  var qg=QU.quoteGeprueft(quote); if(!qg.ok) return { ok:false, grund:'Quote nicht geprueft ('+qg.grund+')' };
  if(!Array.isArray(pCore) || pCore.length!==3 || !pCore.every(function(x){ return typeof x==='number' && x>=0 && x<=1; }) || Math.abs(pCore[0]+pCore[1]+pCore[2]-1)>0.02) return { ok:false, grund:'keine gueltige Wahrscheinlichkeit des Core fuer dieses Spiel' };
  var q=[quote.heim,quote.remis,quote.gast], pm=QU.fair(quote), pg=mischen(pCore, pm, regel);
  var z=[0,1,2].map(function(i){ var w=pg[i]*q[i], k=(w-1)/(q[i]-1); return { ausgang:NAMEN[i], quote:q[i], pCore:r3(pCore[i]), pMarkt:r3(pm[i]), pMix:r3(pg[i]), wert:r3(w), kelly:k>0?r3(k):0, kellyTeil:k>0?r3(k*br):0 }; });
  var beste=z.slice().sort(function(a,b){ return b.wert-a.wert; })[0];
  return { ok:true, bruchteil:br, zeilen:z, beste:beste, vorteil:beste.wert>1 };
}
function text(r){
  if(!r || !r.ok) return 'Ich kann den Wert nicht rechnen: '+((r&&r.grund)||'unbekannt')+'.';
  var b=r.beste;
  if(!r.vorteil) return 'Ich habe alle drei Ausgaenge gegen die Quote gerechnet: keiner hat einen Wert ueber 1 (bester: '+b.ausgang+' mit '+String(b.wert).replace('.',',')+'). Diese Wette holt keinen Verlust zurueck.';
  return 'Beste Rechnung: '+b.ausgang+' zu Quote '+String(b.quote).replace('.',',')+', Wert '+String(b.wert).replace('.',',')+' (ueber 1 = Erwartung im Plus, aber nicht belegt). Kelly-Anteil: '+String(Math.round(b.kellyTeil*1000)/10).replace('.',',')+' % der Bankroll (ein Viertel von '+String(Math.round(b.kelly*1000)/10).replace('.',',')+' %).';
}
return { rechnen:rechnen, text:text, REGEL:REGEL };
});
