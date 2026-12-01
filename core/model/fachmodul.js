/* ONDO CORE - Fachmodul-Verzeichnis. Der Kern holt sein Fachmodul hier; ein neues Fachgebiet (Finanzen, Alltag, ...) wird
   mit einer eigenen Datei eingetragen, die dasselbe Paket liefert (siehe claude/ondo-core-kern-schnittstelle.md). */
var VERZEICHNIS={ fussball:function(){ return require('./fachmodul_fussball.js'); } };
function aktiv(name){
  var n=name||process.env.ONDO_FACHMODUL||'fussball';
  if(!VERZEICHNIS[n]) throw new Error('Unbekanntes Fachmodul: '+n+' (bekannt: '+Object.keys(VERZEICHNIS).join(', ')+')');
  return VERZEICHNIS[n]();
}
module.exports={ aktiv:aktiv, namen:function(){ return Object.keys(VERZEICHNIS); } };
