/* ===================================================================================
   ONDO CORE - Zwischenspeicher fuer trainierte Lernstaende (Ondo 18.12.2026: "Zwischenergebnisse speichern, damit unveraenderte
   Berechnungen nicht staendig wiederholt werden").
   Schluessel = Fingerabdruck der Trainings- und Stoppspiele (IDs UND Merkmalswerte der benutzten Spalten) + Gruppen + Trainingseinstellung
   + Modellstand. Aendert sich eine Zahl, ein Spiel, eine Einstellung oder der Code-Stand (MODELLSTAND in lagen_lauf.js), passt der Schluessel nicht mehr
   und es wird neu gerechnet. Gespeichert wird nur der Lernstand (Namen, Standardisierung, Gewichte, Runde, Verluste), keine Spieldaten.
   Mit Ordner: eine Datei je Schluessel (im Lauf per actions/cache aufbewahrt, nicht im Repo). Ohne Ordner: nur im Speicher.
   =================================================================================== */
var fs=require('fs'), path=require('path');
function fnv(h, s){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
function hex(h){ return ('0000000'+(h>>>0).toString(16)).slice(-8); }
function fingerZeilen(zeilen, namen){
  var h1=2166136261, h2=84696351;
  zeilen.forEach(function(z){ h1=fnv(h1, String(z.r.id)+':'+z.y); var s=''; for(var i=0;i<namen.length;i++){ var v=z.x[namen[i]]; s+=(typeof v==='number'?v.toFixed(6):'u')+','; } h2=fnv(h2, s); });
  return zeilen.length+'-'+hex(h1)+hex(h2);
}
function schluessel(training, stopp, gruppen, namen, opt, stand){
  var o={}; Object.keys(opt||{}).forEach(function(k){ if(k!=='cache' && k!=='merkmale') o[k]=opt[k]; });
  return hex(fnv(2166136261, [fingerZeilen(training, namen), fingerZeilen(stopp, namen), gruppen.join('+'), namen.join('+'), JSON.stringify(o), stand||''].join('|')));
}
function neu(ordner){
  var mem={}, treffer=0, gerechnet=0;
  if(ordner) fs.mkdirSync(ordner, { recursive:true });
  return {
    holen:function(k){ if(mem[k]){ treffer++; return mem[k]; } if(ordner){ var f=path.join(ordner, k+'.json'); if(fs.existsSync(f)){ try{ var m=JSON.parse(fs.readFileSync(f,'utf8')); mem[k]=m; treffer++; return m; }catch(e){} } } return null; },
    ablegen:function(k, m){ gerechnet++; mem[k]=m; if(ordner){ var kopie=Object.assign({}, m, { versionen:(m.versionen||[]).filter(function(v,i,a){ return i===0 || i%25===0 || i===a.length-1; }) }); fs.writeFileSync(path.join(ordner, k+'.json'), JSON.stringify(kopie)); } },
    stand:function(){ return { treffer:treffer, gerechnet:gerechnet }; }
  };
}
module.exports={ neu:neu, schluessel:schluessel, fingerZeilen:fingerZeilen };
