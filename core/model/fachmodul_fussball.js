/* ONDO CORE - Fachmodul Fussball (erstes Fachmodul, Kern/Fachmodul Schritt 5).
   Alles, was nur zu Fussball gehoert, haengt hier: Grundvorhersage K6 (drei Ausgaenge), Felder Liga/Land/Saison,
   Merkmalsgruppen, Fall-Bau aus den Spieldaten. Die Implementierung liegt noch in lagen.js; der Kern greift nur ueber dieses Paket zu.
   Der Markt (Quoten) ist ein OPTIONALER Zusatz: ohne ihn laeuft der Kern vollstaendig (Lernen, Fehlersuche, Messung auf Ergebnissen).
   Der Zusatz wird erst beim ersten Zugriff geladen. */
var LA=require('./lagen.js');
var paket=Object.assign({}, LA.FACHMODUL, { zusaetze:{} });
Object.defineProperty(paket.zusaetze, 'markt', { enumerable:true, get:function(){ return require('./markt_kombi.js'); } });
module.exports=paket;
