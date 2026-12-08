/* ===================================================================================
   ONDO CORE - Vorbereitete Bausteine (Ondo, 8.12.2026: "vorbereiten"). Nichts davon aendert heute eine Prognose.
   1. Markt-Lehrer: rechnet aus, WIE VIELE Spiele mit Quoten noetig sind, damit ein Gewinn von bestimmter Groesse die Huerde ueberhaupt erreichen kann,
      und wann das bei der heutigen Sammelrate der Fall waere. Kein erfundener Test: ohne genug Spiele steht "zu wenige".
   2. GDELT-Sammler (gdelt_sammeln.js): Tagestonwerte je Mannschaft als abgeleitete Zahlen, nur wenn vorbereitung.json gdelt.aktiv=true.
   3. Aufstellung: Eingang fuer Aufstellungen mit Vorab-Zeitstempel (geprueft wie das harte Gatter in lagen.js), Lizenz muss auf der Positivliste stehen.
   4. Fachmodul Finanzen: Stand der Vorbereitung, was zum Einschalten fehlt.
   Ergebnis: generated/vorbereitung.json (Text im Lehren-Tab).
   =================================================================================== */
var fs=require('fs'), path=require('path');
var W=require('./wissen_holen.js');
function lesen(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } }

/* Spiele, die noetig sind, damit ein Vorsprung `effekt` (Log-Loss je Spiel) bei Streuung `sd` je Spiel die Huerde z erreicht: n = (z*sd/effekt)^2 */
function bedarf(sd, effekt, huerde){ if(!(sd>0) || !(effekt>0) || !(huerde>0)) return null; return Math.ceil(Math.pow(huerde*sd/effekt,2)-1e-6); }
function marktLehrer(mb, huerde, flag){
  var v=mb&&mb.versiegelt&&mb.versiegelt.kombiGegenCore, n=mb&&mb.versiegelt&&mb.versiegelt.spiele, ko=mb&&mb.kommend&&mb.kommend.mitPinnacle;
  if(!v||!n) return { status:'zu wenige', aktiv:false, text:'Markt-Lehrer: noch keine Messung mit Quoten vorhanden.' };
  var sd=v.standardfehler*Math.sqrt(n), stufen=[0.002,0.005,0.01].map(function(e){ return { effekt:e, spieleNoetig:bedarf(sd,e,huerde) }; });
  var mit=stufen[1].spieleNoetig, rate=ko||0;
  var b={ schema:1, aktiv:!!(flag&&flag.aktiv), spieleMitQuote:n, streuungJeSpiel:Math.round(sd*1000)/1000, stufen:stufen, kommendMitQuote:rate,
    status:n>=mit?'genug':'zu wenige' };
  b.text='Markt-Lehrer: Ich habe '+n+' Spiele mit Pinnacle-Quote. Um einen Gewinn von 0,005 je Spiel ueber die Huerde (z '+huerde+') zu heben, braeuchte ich etwa '+mit+' (bei 0,01: '+stufen[2].spieleNoetig+'). '+(b.status==='genug'?'Das reicht jetzt.':'Das reicht noch lange nicht; ich teste daher nicht, statt Rauschen zu melden.');
  return b;
}

/* Aufstellungs-Eingang: ein Satz = { spielId, quelle, lizenz, erfasstUtc, anstossUtc, starterHeim:[11], starterGast:[11] }. Gleiche Regeln wie das Gatter in lagen.js. */
function utcMs(t){ return (typeof t==='string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z$/.test(t))?Date.parse(t):NaN; }
function aufstellungPruefen(s){
  if(!s || !s.spielId) return { ok:false, grund:'keine spielId' };
  if(!W.lizenzOk(s.lizenz)) return { ok:false, grund:'Lizenz steht nicht auf der Positivliste' };
  var e=utcMs(s.erfasstUtc), a=utcMs(s.anstossUtc);
  if(isNaN(e)||isNaN(a)) return { ok:false, grund:'Zeitstempel kein echter UTC-Zeitpunkt' };
  if(!(e<a)) return { ok:false, grund:'erfasst nicht streng vor Anstoss' };
  var h=(s.starterHeim||[]).filter(Boolean), g=(s.starterGast||[]).filter(Boolean);
  if(h.length!==11||g.length!==11) return { ok:false, grund:'nicht genau 11 Starter je Mannschaft' };
  return { ok:true };
}
function aufstellungEingang(ordner){
  var res={ angenommen:[], abgelehnt:[] };
  var dateien; try{ dateien=fs.readdirSync(ordner).filter(function(f){ return /\.json$/.test(f); }); }catch(e){ dateien=[]; }
  dateien.forEach(function(f){ var d=lesen(path.join(ordner,f)); (Array.isArray(d)?d:(d&&d.spiele)||[]).forEach(function(s){ var r=aufstellungPruefen(s); if(r.ok) res.angenommen.push(s); else res.abgelehnt.push({ datei:f, spielId:s&&s.spielId, grund:r.grund }); }); });
  return res;
}
function aufstellung(eingang, zugeordnetHistorisch){
  var b={ schema:1, historisch:zugeordnetHistorisch||0, vorab:eingang.angenommen.length, abgelehnt:eingang.abgelehnt.length, abgelehntBeispiele:eingang.abgelehnt.slice(0,5) };
  b.text='Aufstellung: fuer '+b.historisch+' alte Spiele habe ich Marktwerte der Startelf (Transfermarkt CC0, seit 6.7.2026 nicht mehr gepflegt). Fuer kommende Spiele liegen '+b.vorab+' Aufstellung(en) mit Vorab-Zeitstempel im Eingang, '+b.abgelehnt+' abgelehnt. Ohne laufende Quelle fuer Aufstellungen UND aktuelle Spielerwerte rechne ich weiter ohne.';
  return b;
}
function finanzen(){
  return { schema:1, bereit:false, text:'Finanzen: Fall-Bau und Grundvorhersage stehen und sind mit erfundenen Testkursen geprueft; eingeschaltet ist es nicht. Es fehlen Ondos Ja, eine Datenquelle mit belegter Lizenz und der Eintrag in fachmodul.js (siehe core/FINANZEN.md).' };
}
function gdelt(flag, verlauf){
  var tage=0, teams=0; if(verlauf){ var s={}; Object.keys(verlauf.teams||{}).forEach(function(t){ teams++; Object.keys(verlauf.teams[t]).forEach(function(d){ s[d]=1; }); }); tage=Object.keys(s).length; }
  return { schema:1, aktiv:!!(flag&&flag.aktiv), mannschaften:teams, tageMitDaten:tage, text:'GDELT: '+((flag&&flag.aktiv)?'Sammler eingeschaltet, '+teams+' Mannschaften, '+tage+' Tage mit Daten.':'Sammler vorbereitet, aber aus. Grund: '+((flag&&flag.grund)||'noch nicht freigegeben')+'. Ausgewertet wird erst, wenn genug Verlauf da ist.') };
}
function lauf(hier){
  hier=hier||path.join(__dirname,'generated');
  var flags=lesen(path.join(__dirname,'vorbereitung.json'))||{}, LL=require('./lagen_lauf.js');
  var auf=lesen(path.join(__dirname,'..','data','generated','aufstellung.json'));
  var r={ markt_lehrer:marktLehrer(lesen(path.join(hier,'markt_bericht.json')), LL.HUERDE, flags.marktLehrer),
    aufstellung:aufstellung(aufstellungEingang(path.join(__dirname,'..','data','aufstellung_eingang')), auf&&auf.zugeordnet),
    finanzen:finanzen(), gdelt:gdelt(flags.gdelt, lesen(path.join(hier,'gdelt_ton.json'))) };
  r.text=['markt_lehrer','aufstellung','finanzen','gdelt'].map(function(k){ return r[k].text; }).join('\n');
  return r;
}
module.exports={ bedarf:bedarf, marktLehrer:marktLehrer, aufstellungPruefen:aufstellungPruefen, aufstellungEingang:aufstellungEingang, aufstellung:aufstellung, finanzen:finanzen, gdelt:gdelt, lauf:lauf };
if(require.main===module){ var r=lauf(); fs.writeFileSync(path.join(__dirname,'generated','vorbereitung.json'), JSON.stringify(r,null,1)+'\n'); console.log(r.text); }
