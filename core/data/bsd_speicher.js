/* ===================================================================================
   ONDO CORE - Gesammelte Bzzoiro-Spiele lesen, jedes Spiel genau einmal (Befund ChatGPT, Auftrag Ondo 29.12.2026).
   Grund: Ein kommendes Spiel wird unter einer vorlaeufigen Nummer (k_...) abgelegt und nach dem Abpfiff noch einmal unter der Nummer des Bestands. Ohne
   Zusammenfuehren zaehlte es doppelt als Vorspiel. Dasselbe Spiel = gleiche Bzzoiro-Nummer ODER gleiche Paarung (Heim, Gast) hoechstens 3 Tage auseinander.
   Es geht nichts verloren: Alle vorausgesagten Staende beider Eintraege stehen danach im Verlauf, nach Abrufzeit geordnet. Die Dateien selbst bleiben unveraendert.
   =================================================================================== */
var fs=require('fs'), path=require('path'), NAH=3*86400000;
function voll(a){ return !!a && a.status==='confirmed' && (a.elf_h||[]).length===11 && (a.elf_a||[]).length===11; }
function rang(s){ var a=s.aufst; return (voll(a)?4:0)+(a&&a.status==='confirmed'?2:0); }
function zeit(a){ var t=Date.parse(a&&a.geholt||''); return isFinite(t)?t:0; }
/* a, b: zwei Eintraege desselben Spiels. Grundlage ist die bestaetigte volle Elf, sonst der spaetere Abruf. */
function vereinen(a, b){
  var g=rang(a)!==rang(b)?(rang(a)>rang(b)?a:b):(zeit(a.aufst)>=zeit(b.aufst)?a:b), o=g===a?b:a, da={}, v=[];
  (a.verlauf||[]).concat(b.verlauf||[], o.aufst&&o.aufst.status!=='confirmed'?[o.aufst]:[]).forEach(function(q){ if(!q) return; var k=(q.geholt||'')+'|'+q.status; if(da[k]) return; da[k]=1; v.push(q); });
  return Object.assign({}, g, { verlauf:v.sort(function(p,q){ return zeit(p)-zeit(q); }) });
}
function einmalig(spiele){
  var l=[], jeNr={}, jePaar={}, doppelt=0;
  spiele.forEach(function(s){
    if(!s || !s.datum || !s.hk || !s.gk) return;
    var p=s.hk+'|'+s.gk, t=Date.parse(s.datum+'T00:00:00Z'), i=s.bsd!==undefined&&s.bsd!==null?jeNr[s.bsd]:undefined;
    if(i===undefined) (jePaar[p]||[]).forEach(function(q){ if(i===undefined && Math.abs(q.t-t)<=NAH) i=q.i; });
    if(i===undefined){ i=l.length; l.push(s); } else { l[i]=vereinen(l[i], s); doppelt++; }
    if(s.bsd!==undefined && s.bsd!==null) jeNr[s.bsd]=i; (jePaar[p]=jePaar[p]||[]).push({ t:t, i:i });
  });
  l.doppelt=doppelt; return l;
}
function monatsdateien(cache){ return fs.readdirSync(cache).filter(function(f){ return /^spiele_\d{4}-\d{2}\.json$/.test(f); }).sort(); }
/* Alle Spiele des Zwischenspeichers, jedes einmal; .doppelt = Zahl der zusammengefuehrten Eintraege */
function lesen(cache){ var alle=[]; monatsdateien(cache).forEach(function(f){ var M=JSON.parse(fs.readFileSync(path.join(cache,f),'utf8'))||{}; Object.keys(M).forEach(function(k){ alle.push(M[k]); }); }); return einmalig(alle); }
module.exports={ einmalig:einmalig, lesen:lesen, monatsdateien:monatsdateien };
