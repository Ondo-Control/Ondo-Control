/* ===================================================================================
   ONDO CORE - Lauf "Spielfehler lernen" (taeglich nach dem Prognose-Archiv).
   Liest Archiv + prognose.json, traegt Fehler selbst ein, legt Lehren an, prueft sie an neuen Spielen, befoerdert eindeutig gemessene Core-Fehler
   (gilt nach 3 Belegen) und schreibt generated/spiel_lehren.json (Gedaechtnis mit Pruefsummen-Kette), spielfehler_stand.json und spielfehler_bericht.json.
   Aufruf: node core/model/spielfehler_lauf.js [--ab JJJJ-MM-TT]   (ohne --ab: das "ab" der prognose.json)
   =================================================================================== */
var fs=require('fs'), path=require('path'), hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); };
var GD=require('./gedaechtnis.js'), LH=require('./lehren.js'), SF=require('./spielfehler.js');
var gen=path.join(hier,'generated'), pa=path.join(gen,'prognose_archiv.json'), pp=path.join(gen,'prognose.json');
var a=process.argv, i=a.indexOf('--ab'), heute=i>=0?a[i+1]:null;
if(!fs.existsSync(pa)){ console.log('Spielfehler: kein Archiv, nichts zu tun'); process.exit(0); }
var archiv=lies(pa), prog=fs.existsSync(pp)?lies(pp):null; heute=heute||(prog&&prog.ab);
if(!/^\d{4}-\d{2}-\d{2}$/.test(heute||'')){ console.error('Spielfehler: kein Datum (--ab JJJJ-MM-TT)'); process.exit(2); }
var sf=path.join(gen,'spiel_lehren.json'), stf=path.join(gen,'spielfehler_stand.json');
var g=GD.neu(GD.dateiAdapter(fs, sf), function(){ return heute+'T00:00:00.000Z'; });
var stand=fs.existsSync(stf)?lies(stf):{ verarbeitet:{}, band:{} };
/* Erfahrung aus den Pruefspielen (bewertet, mit Zahlen): dient nur zum Auffinden aehnlicher Lagen; die Pruefung der Lehre laeuft an NEUEN Archivspielen. */
var extra=[];
try{
  var LA=require('./lagen.js'), FM=require('./fachmodul.js').aktiv(), L=require('./lauf.js');
  var vers=lies(path.join(hier,'versiegelt.json')), par=lies(path.join(gen,'modell.json')).parameter, lg=lies(path.join(gen,'lagen.json'));
  var alle=lg.mengen.filter(function(m){ return m.menge==='alle'; })[0];
  var bestand=L.bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json')));
  /* Zeitpunkt-Treue: Fehlerkarte und Durchgaenge (Lehren gehen in die Tipps) sehen keine Spalten, die vor dem Spiel unbekannt sind */
  /* Auftrag 2 (20.12.2026): dazu freigegebene neue Spiele in ganzen Bloecken (lernfreigabe.freiBlock); versiegelte nie */
  var zsF=require('./quellenarchiv.js').ohneNichtVorab(FM.faelleBauen(bestand, par, null), LA.MERKMALE), LFs=require('./lernfreigabe.js');
  var blkS=LFs.pruefen(vers).gueltig?LFs.freiBlock(zsF, vers, LFs.archivIndex(archiv), require('./bestaetigung.js').SCHRITT).zeilen:[];
  zsF.filter(function(z){ return z.r.rolle==='pruefen' && !z.r.zusatz && z.r.datum<vers.stichtag; }).concat(blkS).forEach(function(z,n){
    extra.push({ key:'pz'+n, x:z.x, p:LA.vorhersage(alle.lernstand, z.x), i:z.y, datum:z.r.datum, r:{ datum:z.r.datum, liga:z.r.liga } }); });
}catch(e){ console.log('Hinweis: Pruefspiele nicht geladen ('+(e&&e.message||e)+'); es zaehlen nur Archivspiele mit Zahlen'); }
/* Versiegelung (Korrektur 18.12.2026): Lehren lernt der Core nur aus Spielen VOR dem Stichtag. Archivspiele ab dem Stichtag sind versiegelt:
   sie werden weiter gemessen (Prognose-Archiv), aber weder zum Anlegen noch zum Bestaetigen einer Lehre benutzt. */
/* Auftrag 2 (20.12.2026): nach Ondos Lernfreigabe (E2) zaehlen auch Archivspiele ab lernfreigabe.ab, wenn sie vorab archiviert und ausgewertet sind
   (lernfreigabe.js). Der Block 01.08.-20.12.2026 bleibt versiegelt: diese Spiele werden gemessen, aber nie zum Anlegen oder Bestaetigen benutzt. */
var VERSs=lies(path.join(hier,'versiegelt.json')), STICHTAG=VERSs.stichtag, LFa=require('./lernfreigabe.js'), idxSF=LFa.archivIndex(archiv), archivFrei={ eintraege:{} };
Object.keys(archiv.eintraege).forEach(function(k){ var e=archiv.eintraege[k], t=k.split('|'); if(e.datum && (e.datum<STICHTAG || LFa.frei({ liga:t[0], datum:t[1], heimKey:t[2], gastKey:t[3] }, VERSs, idxSF))) archivFrei.eintraege[k]=e; });
Object.keys(archiv).forEach(function(k){ if(k!=='eintraege') archivFrei[k]=archiv[k]; });
var ber=SF.verarbeiten(g, archivFrei, extra, stand, heute), nOhne=prog?SF.ohnePrognose(g, prog, stand):0;
var pr=SF.pruefen(g, archivFrei), bef=LH.befoerdern(g, 3);
/* Fehler-Logik an den Pruefspielen bewerten (fehlerlogik.js): Ergebnis in den Beleg jeder automatischen Lehre; bestaetigte Logik gilt.
   Korrektur der Prozentzahlen nur, wenn sie auf der zweiten Haelfte der Pruefspiele nachweislich besser ist. */
var FL=require('./fehlerlogik.js'), LLx=require('./lagen_lauf.js'), flBericht=null;
if(extra.length>=600){
  /* Pruefbuch: Bewertung der Fehler-Logik, Korrektur und Durchgaenge sind EIN Versuch je Stand der Pruefspiele (Spiel, Ergebnis, Vorhersage) */
  var PB=require('./pruefbuch.js'), DG0=require('./durchgaenge.js'), buch=PB.laden()||PB.leer();
  var fpF=PB.fingerabdruck(extra.map(function(g){ return { r:{ id:g.key+'@'+g.datum, datum:g.datum }, y:g.i, x:{ p0:g.p[0], p1:g.p[1], p2:g.p[2] } }; }), ['p0','p1','p2']);
  var nBew=FL.bewerten(extra).tests, nDg=DG0.testsHoechstens(), anmF=PB.anmelden(buch, 'fehlerlogik', fpF, LLx.modellversion(), nBew+1+nDg);
  var aJe=anmF.neu?anmF.alphaJeTest:anmF.versuch.alphaJeTest;
  var flb=FL.bewerten(extra, aJe), flk=FL.korrekturRunden(extra, LLx.zFuer(aJe));
  LH.alle(g).forEach(function(l){ var art=/^auto:/.test(l.schluessel)?l.schluessel.slice(5):null, a=art&&flb.arten[art]; if(!a) return;
    var st=a.tests.slice().sort(function(x,y){ return Math.abs(y.z)-Math.abs(x.z); })[0];
    LH.aendernInhalt(g, l.nr, { beleg:Object.assign({}, l.beleg, { geprueft:st.n, z:st.z, differenz:st.echt!==null&&st.behauptet!==null?Math.round((st.echt-st.behauptet)*1000)/1000:null, urteil:a.bestaetigt?'gilt':'nicht bestaetigt', anPruefspielen:flb.spiele, stand:heute }), status:a.bestaetigt?'gilt':'kandidat' }); });   /* automatische Lehre folgt der aktuellen Bewertung im Pruefbuch: nicht mehr bestaetigt = zurueck auf Kandidat (vorher blieb einmal 'gilt' fuer immer) */
  var SCx=require('../data/schema.js'), ligaName=function(id){ var l=(SCx.LIGEN||[]).filter(function(x){ return x.id===id; })[0]; return l?l.name:id; };
  var karte=FL.fehlerkarte(extra, 40, ligaName), auff=karte?karte.gruppen.filter(function(x){ return x.auffaellig; }):[];
  var DGx=require('./durchgaenge.js'), dg=DGx.laufen(extra, { alpha:aJe*nDg });
  PB.eintragen(buch, anmF, 'fehlerlogik', fpF, LLx.modellversion(), heute, { korrekturGilt:!!flk.gilt, lehrenGilt:dg.gilt||[], testsTatsaechlich:(flb.tests||0)+1+(dg.versuche||0) }); PB.speichern(buch);   /* Bewertungen + Korrektur + gelaufene Durchgaenge */
  /* Vorwaerts: neue Spiele, getippt mit und ohne bestaetigte Lehren */
  var vw=Object.keys(archiv.eintraege).map(function(k){ return archiv.eintraege[k]; }).filter(function(e){ return e.ergebnis && e.pOhneLehren; }), ai=function(e){ return ['Heimsieg','Remis','Auswaertssieg'].indexOf(e.ergebnis.ausgang); };
  if(vw.length){ var mL=0, oL=0; vw.forEach(function(e){ mL-=Math.log(Math.max(1e-12,e.p[ai(e)])); oL-=Math.log(Math.max(1e-12,e.pOhneLehren[ai(e)])); }); dg.vorwaerts={ spiele:vw.length, mitLehren:Math.round(mL/vw.length*1e4)/1e4, ohneLehren:Math.round(oL/vw.length*1e4)/1e4 }; }
  console.log(DGx.text(dg));
  flBericht={ schema:3, stand:heute, bewertung:flb, korrektur:flk, karte:karte, durchgaenge:dg, text:DGx.text(dg)+' '+FL.text(flb, flk)+(karte?' Fehlerkarte: '+karte.gruppen.length+' Lage-Gruppen, in '+auff.length+' davon fehlt mir nachweislich etwas'+(auff.length?' ('+auff.map(function(x){ return 'Gruppe '+x.nr+': '+x.n+' Spiele, v. a. '+x.hauptligen.map(ligaName).join('/'); }).join('; ')+')':'')+'.':'') };
  fs.writeFileSync(path.join(gen,'fehlerlogik.json'), JSON.stringify(flBericht,null,1)+'\n'); console.log(flBericht.text);
}
var lehren=LH.alle(g), arten={};
lehren.forEach(function(l){ if(l.automatisch && /^auto:/.test(l.schluessel)) arten[l.schluessel.slice(5)]={ anzahl:l.beleg.anzahl, status:l.status, rueckfaelle:l.rueckfaelle, geprueft:l.beleg.geprueft||0, z:l.beleg.z, urteil:l.beleg.urteil||null }; });
var bericht={ schema:1, stand:heute, archivSpiele:Object.keys(archiv.eintraege).length, mitZahlen:Object.keys(archiv.eintraege).filter(function(k){ return archiv.eintraege[k].x; }).length, poolPruefspiele:extra.length,
  neu:ber, ohnePrognoseNeu:nOhne, pruefung:pr, befoerdert:bef, fehlerarten:arten,
  lehrenAusSpielen:lehren.filter(function(l){ return l.quelle==='spiele'; }).map(function(l){ return { nr:l.nr, status:l.status, ausgang:SF.AUSG[l.schwaeche.ausgang], richtung:l.schwaeche.richtung, ursachenart:l.ursachenart, merkmale:(l.lage&&l.lage.merkmale)||[], pruefauftrag:l.pruefauftrag, n:l.schwaeche.n, z:l.schwaeche.z, passt:l.beleg.passt, gegen:l.beleg.gegen, geprueft:l.beleg.geprueft, urteil:l.beleg.urteil||null }; }) };
fs.writeFileSync(stf, JSON.stringify(stand)+'\n'); fs.writeFileSync(path.join(gen,'spielfehler_bericht.json'), JSON.stringify(bericht,null,1)+'\n');
var pruef=g.pruefen();
console.log('Spielfehler '+heute+': Fehler '+ber.fehler+' (Einzelfaelle '+ber.einzel+', neue Lehren '+ber.neueLehren+', Muster '+ber.muster+', Gegenbelege '+ber.gegen+'), ohne Prognose '+nOhne+', Lehren aus Spielen '+bericht.lehrenAusSpielen.length+', befoerdert '+bef.length+', Kette '+(pruef.ok?'sauber':'ABWEICHUNG'));
ber.meldungen.concat(bef).forEach(function(m){ console.log('  '+m); });
if(!pruef.ok){ console.error('Pruefsummen-Kette der Spiel-Lehren weicht ab: '+pruef.gruende.join(' | ')); process.exit(1); }
