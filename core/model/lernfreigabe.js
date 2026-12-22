/* ===================================================================================
   ONDO CORE - Lernfreigabe fuer kuenftige Spiele (Ondos Entscheidung E2 vom 20.12.2026).
   Regel, wie Ondo sie festgelegt hat:
     - Spiele vor dem Stichtag (versiegelt.json, 2026-08-01) sind frei wie bisher.
     - Spiele vom Stichtag bis einschliesslich lernfreigabe.versiegeltBis (2026-12-20) bleiben DAUERHAFT versiegelt.
       Sie sind der unberuehrte Endtest und werden nie zum Lernen, Waehlen oder Bestaetigen benutzt.
     - Spiele ab lernfreigabe.ab (2026-12-21) duerfen erst dann zum Lernen benutzt werden, wenn ihre Vorhersage VORHER
       archiviert war (prognose_archiv.json: Eintrag mit erstelltAm strikt vor dem Spieltag) UND dieser Eintrag ausgewertet ist
       (Feld ergebnis). Ohne archivierte Vorhersage bleibt ein neues Spiel gesperrt.
   Die Freigabe gilt nur mit Ondos Zustimmung (Feld zustimmung). Fehlt sie oder ist sie unvollstaendig, ist nichts ab dem
   Stichtag frei. Reine Funktionen, kein Netz, keine Uhr.
   =================================================================================== */
function archivSchluessel(r){ return r.liga+'|'+r.datum+'|'+r.heimKey+'|'+r.gastKey; }

/* Prueft die Freigabe selbst. -> { gueltig, grund } */
function pruefen(vers){
  var f=vers && vers.lernfreigabe;
  if(!f) return { gueltig:false, grund:'keine Lernfreigabe' };
  if(!f.zustimmung) return { gueltig:false, grund:'Lernfreigabe ohne Ondos Zustimmung' };
  if(!/^\d{4}-\d{2}-\d{2}$/.test(f.ab||'') || !/^\d{4}-\d{2}-\d{2}$/.test(f.versiegeltBis||'')) return { gueltig:false, grund:'Lernfreigabe ohne gueltige Daten ab/versiegeltBis' };
  if(!(f.versiegeltBis>=vers.stichtag)) return { gueltig:false, grund:'versiegeltBis liegt vor dem Stichtag' };
  if(!(f.ab>f.versiegeltBis)) return { gueltig:false, grund:'ab liegt nicht nach versiegeltBis' };
  if(f.bis && !(f.bis>f.ab)) return { gueltig:false, grund:'bis liegt nicht nach ab' };
  return { gueltig:true };
}

/* Spiel zu einem Archiveintrag. Der Archivschluessel traegt das bei der Vorhersage GEPLANTE Datum. Wurde das Spiel verlegt, steht der tatsaechliche
   Spieltag in ergebnisDatum. Fuer Versiegelung und Freigabe zaehlt immer der tatsaechliche Spieltag (Befund 22.12.2026: verlegte Spiele blieben
   sonst dauerhaft gesperrt, und ein auf den 20.12. vorgezogenes Spiel haette als frei gegolten). */
function archivZeile(k, a){ var t=k.split('|'); return { liga:t[0], datum:(a&&a.ergebnisDatum)||t[1], heimKey:t[2], gastKey:t[3] }; }
/* Letzter Stand vor dem Spiel, nur wenn er strikt vor dem tatsaechlichen Spieltag entstand (sonst null) */
function letzterVorab(k, a){ var L=a&&a.letzter; return L && L.erstelltAm && L.erstelltAm<archivZeile(k, a).datum ? L : null; }

/* Index der archivierten und ausgewerteten Vorhersagen: Schluessel (mit tatsaechlichem Spieltag) -> true. Nur Eintraege, die vor dem Spieltag erstellt wurden. */
function archivIndex(archiv){
  var idx={}, e=(archiv&&archiv.eintraege)||{};
  Object.keys(e).forEach(function(k){
    var a=e[k], tag=a.ergebnisDatum||a.datum;
    if(a && a.ergebnis && a.erstelltAm && a.erstelltAm<a.datum && a.erstelltAm<tag) idx[archivSchluessel(archivZeile(k, a))]=true;
  });
  return idx;
}

/* Zustand eines Spiels r ({ liga, datum, heimKey, gastKey }). -> 'frei' | 'versiegelt' | 'gesperrt' (neu, Bedingung fehlt) */
function zustand(r, vers, idx){
  if(r.datum<vers.stichtag) return 'frei';
  var p=pruefen(vers); if(!p.gueltig) return 'versiegelt';
  var f=vers.lernfreigabe;
  if(r.datum<=f.versiegeltBis) return 'versiegelt';
  if(r.datum<f.ab || (f.bis && r.datum>=f.bis)) return 'versiegelt';
  return idx && idx[archivSchluessel(r)] ? 'frei' : 'gesperrt';
}
function frei(r, vers, idx){ return zustand(r, vers, idx)==='frei'; }

/* Sperre fuer Lern- und Wahllisten: bricht ab, wenn ein nicht freies Spiel darin steht. */
function sperre(zeilenListen, vers, idx){
  zeilenListen.forEach(function(liste){ liste.forEach(function(z){
    var r=z.r||z, s=zustand(r, vers, idx);
    if(s!=='frei') throw new Error('SPERRE: Spiel '+(r.id||archivSchluessel(r))+' ('+r.datum+') ist '+s+' und darf nicht zum Lernen benutzt werden.');
  }); });
}
/* Zaehlung fuer Berichte */
function zaehlen(zeilen, vers, idx){
  var n={ frei:0, versiegelt:0, gesperrt:0, freiNeu:0 };
  zeilen.forEach(function(z){ var r=z.r||z, s=zustand(r, vers, idx); n[s]++; if(s==='frei' && r.datum>=vers.stichtag) n.freiNeu++; });
  return n;
}
/* Freigegebene neue Spiele in ganzen Bloecken (Auftrag 2, 20.12.2026) fuer alles, was aus Spielen Kandidaten BILDET (Fehleranalyse, Hypothesen,
   Aufnahme, Fehler-Logik). Genommen werden die freien Spiele ab dem Stichtag in Datumsreihenfolge bis einschliesslich des Spieltags, an dem der
   letzte volle Block von 'schritt' Spielen endet (Blockgroesse = Blickgroesse der Bestaetigung). So entsteht nur je vollem Block ein neuer Stand
   (ein neuer Pruefbuch-Versuch), nicht jeden Tag. unbekanntAb = Tag nach dem letzten genommenen Spiel: Kandidaten aus diesem Stand duerfen nur an
   Spielen ab diesem Tag bestaetigt werden. -> { zeilen, n, bis, unbekanntAb } (ohne vollen Block: zeilen [], unbekanntAb = Stichtag) */
function freiBlock(zeilen, vers, idx, schritt){
  var neu=zeilen.filter(function(z){ var r=z.r||z; return r.datum>=vers.stichtag && !r.zusatz && frei(r, vers, idx); })
    .sort(function(a,b){ var x=(a.r||a), y=(b.r||b); return x.datum<y.datum?-1:x.datum>y.datum?1:0; });
  var voll=Math.floor(neu.length/schritt)*schritt;
  if(!voll) return { zeilen:[], n:0, bis:null, unbekanntAb:vers.stichtag };
  var bis=(neu[voll-1].r||neu[voll-1]).datum, drin=neu.filter(function(z){ return (z.r||z).datum<=bis; }), t=new Date(bis+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+1);
  return { zeilen:drin, n:drin.length, bis:bis, unbekanntAb:t.toISOString().slice(0,10) };
}
module.exports={ archivZeile:archivZeile, letzterVorab:letzterVorab, freiBlock:freiBlock, pruefen:pruefen, archivIndex:archivIndex, archivSchluessel:archivSchluessel, zustand:zustand, frei:frei, sperre:sperre, zaehlen:zaehlen };
