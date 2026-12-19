/* ===================================================================================
   ONDO CORE - Bestaetigungspfad fuer Kandidaten (Pruefbefund 19.12.2026).
   Kandidaten sind Tages-Hypothesen (erkenntnisse.json, kandidatenTageslauf) und selbst gefundene Quellen (aufgenommen.json, modelle mit
   status 'kandidat'). Beide haben bei ihrer Pruefung ALLE freien Spiele gesehen. Unabhaengig bestaetigen koennen sie deshalb nur Spiele,
   die ihre Pruefung nicht gesehen hat: Spiele ab 'unbekanntAb' (= Stichtag), und davon nur freie.
   Regel, vorab fest wie im Lernverlauf: Bestaetigungsfenster = die zwoelf Monate ab unbekanntAb. Gerechnet wird genau einmal, wenn das
   Fenster vollstaendig vorliegt (alle Tage des Fensters frei, Daten reichen ueber das Fensterende hinaus). Gelernt wird nur auf freien
   Spielen vor unbekanntAb (wie bei der Pruefung), verglichen wird an den Fensterspielen: Grundmodell gegen Grundmodell + Kandidat,
   gepaart, Blockbootstrap nach Wochen. Huerde aus dem ECHTEN Pruefbuch (Art 'bestaetigung', ein Versuch je Lauf, je Kandidat ein Test).
   Bestanden -> Lage: in erkenntnisse.json aktiv (herkunft 'tageslauf-bestaetigt'), Quelle: status 'bestaetigt'. Nicht bestanden ->
   verworfen (mit Zahlen). Eine Wiederholung gibt es nicht: das Fenster ist danach gesehen.
   Frei ist ein Spiel vor dem Stichtag; ab dem Stichtag nur mit einer Lernfreigabe in versiegelt.json (Feld lernfreigabe { ab, bis?, zustimmung }).
   Diese Freigabe ist Ondos Entscheidung; ohne sie bleibt jeder Kandidat im Zustand 'wartet' (kein Test, kein Budget).
   =================================================================================== */
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), PB=require('./pruefbuch.js');
var FENSTER_MONATE=12;
function plusMonate(d, n){ var x=new Date(d+'T00:00:00Z'); x.setUTCMonth(x.getUTCMonth()+n); return x.toISOString().slice(0,10); }
function frei(datum, vers){
  if(datum<vers.stichtag) return true;
  var f=vers.lernfreigabe; return !!(f && f.zustimmung && f.ab && datum>=f.ab && (!f.bis || datum<f.bis));
}
/* Zustand eines Kandidaten: { ab, ende, vollstaendig, spiele, grund } */
function fensterStand(ab, zeilen, vers){
  var ende=plusMonate(ab, FENSTER_MONATE), im=zeilen.filter(function(z){ return z.r.datum>=ab && z.r.datum<ende; });
  var gesperrt=im.filter(function(z){ return !frei(z.r.datum, vers); }).length, danach=zeilen.some(function(z){ return z.r.datum>=ende; });
  var st={ ab:ab, ende:ende, spiele:im.length-gesperrt, gesperrt:gesperrt, vollstaendig:!gesperrt && danach && im.length>0 };
  if(gesperrt) st.grund=gesperrt+' Spiele des Fensters sind versiegelt (Lernfreigabe fuer kuenftige Spiele ist Ondos Entscheidung)';
  else if(!danach) st.grund='Fenster noch nicht abgeschlossen (Daten bis '+ende+' fehlen)';
  return st;
}
/* Ein Test. zeilen: alle Faelle mit Ergebnis (x enthaelt die Spalten des Kandidaten), basis: Gruppen des Grundmodells,
   kand: { name, M } (Merkmalsgruppe des Kandidaten), ab: unbekanntAb. -> { spiele, vorsprung, z, standardfehler } */
function vergleichen(zeilen, basis, kand, ab, vers, opt){
  var st=fensterStand(ab, zeilen, vers), ende=st.ende;
  var lern=zeilen.filter(function(z){ return z.r.datum<ab && frei(z.r.datum, vers) && z.r.rolle==='lernen' && !z.r.zusatz; });
  var fen=zeilen.filter(function(z){ return z.r.datum>=ab && z.r.datum<ende && frei(z.r.datum, vers) && !z.r.zusatz; });
  var M=Object.assign({}, LA.MERKMALE, kand.M), o=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), sp=LL.teile(lern);
  var a=LA.trainieren(sp.training, sp.stopp, basis, o), b=LA.trainieren(sp.training, sp.stopp, basis.concat([kand.gruppe]), o);
  var v=LA.vergleich(fen, LA.verlusteAuf(a, fen), LA.verlusteAuf(b, fen));
  return { spiele:v.n, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e6)/1e6, z:v.standardfehler>0?Math.round(v.differenz/v.standardfehler*100)/100:0 };
}
/* Lauf ueber alle Kandidaten eines Abschnitts. faelle: [{ id, ab, zeilen, kand:{ gruppe, M } }] (zeilen schon mit den Spalten des Kandidaten).
   Nur Kandidaten mit vollstaendigem Fenster werden gerechnet; sie bilden EINEN Pruefbuch-Versuch (Tests = ihre Zahl). */
function lauf(faelle, basis, vers, buch, heute, opt){
  var stand=faelle.map(function(f){ return { id:f.id, fenster:fensterStand(f.ab, f.zeilen, vers) }; }), faellig=faelle.filter(function(f,i){ return stand[i].fenster.vollstaendig; });
  var out={ stand:stand, ergebnisse:[], pruefbuchVersuch:null };
  if(!faellig.length) return out;
  var fp={ n:faellig.length, letzte:faellig.map(function(f){ return stand[faelle.indexOf(f)].fenster.ende; }).sort().pop(), summe:faellig.map(function(f){ return f.id+'@'+f.ab; }).join(';') };
  var an=PB.anmelden(buch, 'bestaetigung', fp, LL.modellversion(), faellig.length);
  if(an.wiederholung){ out.wiederholung=an.versuch.nr; return out; }   /* gesehenes Fenster: keine zweite Entscheidung */
  var n=0;
  faellig.forEach(function(f){ n++; var r=vergleichen(f.zeilen, basis, f.kand, f.ab, vers, opt); r.huerde=an.huerde; r.bestaetigt=r.z>=an.huerde && r.vorsprung>0; r.id=f.id; out.ergebnisse.push(r); });
  PB.eintragen(buch, an, 'bestaetigung', fp, LL.modellversion(), heute, { bestaetigt:out.ergebnisse.filter(function(r){ return r.bestaetigt; }).map(function(r){ return r.id; }), testsTatsaechlich:n });
  out.pruefbuchVersuch=an.nr;
  return out;
}
/* Lage-Kandidaten aus erkenntnisse.json als Faelle (Spalte = Indikator der Lage) */
function lagenFaelle(erk, zeilen, vers){
  var ERK=require('./erkenntnisse.js');
  return (erk&&erk.kandidatenTageslauf||[]).filter(function(k){ return k.def && k.def.name; }).map(function(k){
    var nm=k.def.name, zz=zeilen.map(function(z){ var x=Object.assign({}, z.x); x[nm]=ERK.indikator(k.def, z); return { r:z.r, y:z.y, x:x }; }), M={}; M[nm]=[nm];
    return { id:k.def.id, ab:k.unbekanntAb||vers.stichtag, zeilen:zz, kand:{ gruppe:nm, M:M }, eintrag:k };
  });
}
/* Ergebnis in erkenntnisse.json uebernehmen: bestaetigt -> aktiv (herkunft tageslauf-bestaetigt), nicht bestaetigt -> verworfen; wartende bleiben Kandidaten */
function inErkenntnisse(erk, faelle, r){
  var d=JSON.parse(JSON.stringify(erk||{})), je={}; r.ergebnisse.forEach(function(x){ je[x.id]=x; });
  d.aktiv=d.aktiv||[]; d.verworfen=d.verworfen||[];
  d.kandidatenTageslauf=(d.kandidatenTageslauf||[]).filter(function(k){
    var x=k.def&&je[k.def.id]; var st=r.stand.filter(function(s){ return k.def && s.id===k.def.id; })[0];
    if(st) k.bestaetigungsfenster=st.fenster;
    if(!x) return true;
    var e=Object.assign({}, k, { status:x.bestaetigt?'bestaetigt':'verworfen', bestaetigung:x, letzterBeleg:{ art:'Bestaetigung an unbekannten Spielen', z:x.z, vorsprung:x.vorsprung } });
    if(x.bestaetigt){ e.herkunft='tageslauf-bestaetigt'; e.uebernahme={ uebernommen:true, huerde:x.huerde, z:x.z, pruefbuchVersuch:r.pruefbuchVersuch }; d.aktiv.push(e); }
    else { e.verworfen=true; d.verworfen.push(e); }
    return false;
  });
  return d;
}
module.exports={ FENSTER_MONATE:FENSTER_MONATE, frei:frei, fensterStand:fensterStand, vergleichen:vergleichen, lauf:lauf, lagenFaelle:lagenFaelle, inErkenntnisse:inErkenntnisse };

if(require.main===module){
  var fs=require('fs'), path=require('path'), g=path.join(__dirname,'generated'), lies=function(n){ var f=path.join(g,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; };
  var vers=JSON.parse(fs.readFileSync(path.join(__dirname,'versiegelt.json'),'utf8')), erk=lies('erkenntnisse.json');
  var nK=(erk&&erk.kandidatenTageslauf||[]).length, aufg=lies('aufgenommen.json'), qK=((aufg&&aufg.modelle)||[]).filter(function(m){ return m.status!=='bestaetigt'; });
  var bericht=function(o){ fs.writeFileSync(path.join(g,'bestaetigung.json'), JSON.stringify(Object.assign({ schema:1, quellenKandidaten:qK.map(function(m){ return { quelle:m.quelle, merkmale:m.merkmale, unbekanntAb:m.unbekanntAb||null }; }) }, o),null,1)+'\n'); };
  if(!nK){ bericht({ neuBestaetigt:0, kandidaten:0, text:'keine Kandidaten des Tageslaufs' }); console.log('Bestaetigung: keine Kandidaten des Tageslaufs.'+(qK.length?' Quellen-Kandidaten: '+qK.length+' (Pfad wie Tages-Hypothesen; Spalten je Spiel liefert der Lauf der Quelle).':'')); process.exit(0); }
  var ctx=require('./aufnahme_lauf.js').kontextLaden(), buch=PB.laden()||PB.leer(), heute=new Date().toISOString().slice(0,10);
  var mitErg=ctx.alleZeilen.filter(function(z){ return typeof z.y==='number'; }), faelle=lagenFaelle(erk, mitErg, vers);
  var r=lauf(faelle, ctx.basis, vers, buch, heute, LL.trainingMitCache?LL.trainingMitCache():LL.TRAINING), neu=inErkenntnisse(erk, faelle, r);
  if(r.pruefbuchVersuch) PB.speichern(buch);
  fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(neu,null,1)+'\n');
  bericht({ neuBestaetigt:r.ergebnisse.filter(function(x){ return x.bestaetigt; }).length, kandidaten:nK, pruefbuchVersuch:r.pruefbuchVersuch, stand:r.stand, ergebnisse:r.ergebnisse });
  r.stand.forEach(function(s){ console.log('Kandidat '+s.id+': Fenster '+s.fenster.ab+' bis '+s.fenster.ende+' - '+(s.fenster.vollstaendig?'gerechnet':'wartet: '+s.fenster.grund)); });
  r.ergebnisse.forEach(function(x){ console.log('  '+x.id+': z '+x.z+' (Huerde '+x.huerde+') -> '+(x.bestaetigt?'BESTAETIGT, ab jetzt in den Tipps':'nicht bestaetigt, verworfen')); });
}
