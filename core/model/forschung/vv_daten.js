/* ===================================================================================
   ONDO CORE - Verfahrensvergleich (Ondos Auftrag vom 20.12.2026), Schritt 1: Daten.
   Baut fuer jeden Zyklus-Stichtag 2017..2025 genau die Faelle, die der Lernverlauf benutzt (lernverlauf.js zeilenFuerBauen:
   Grundmodell je Zyklus nur mit Spielen vor dem Stichtag gewaehlt, Merkmale zeitpunkt-treu, Spalten ohne Vorab-Wissen entfernt),
   und legt sie als Zahlenmatrix in einen Ordner AUSSERHALB des Repositorys (abgeleitete Daten, keine Rohdaten im Repo).
   Nur freie Spiele vor dem Endtest-Stichtag; versiegelte Spiele werden nicht gelesen (Sperre).
   Aufruf: node core/model/forschung/vv_daten.js --ziel <Ordner> [--ab 2017] [--bis 2025]   (Jahre der Zyklus-Stichtage, je 1. Juli)
   =================================================================================== */
var fs=require('fs'), path=require('path'), M=path.join(__dirname,'..');
var LA=require(M+'/lagen.js'), LL=require(M+'/lagen_lauf.js'), LV=require(M+'/lernverlauf.js'), QA=require(M+'/quellenarchiv.js'), AL=require(M+'/aufnahme_lauf.js'), L=require(M+'/lauf.js');
function arg(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }
var ziel=arg('--ziel'); if(!ziel) throw new Error('--ziel fehlt'); fs.mkdirSync(ziel,{ recursive:true });
var ctx=AL.kontextLaden(), stichtagEnde=ctx.stichtag;
var bestand=L.bestandLaden(path.join(M,'..','data','generated'), JSON.parse(fs.readFileSync(path.join(M,'..','data','aliases.json'),'utf8')));
var af=path.join(M,'..','data','generated','aufstellung.json'), aufst=fs.existsSync(af)?JSON.parse(fs.readFileSync(af,'utf8')):null;
var zf=LV.zeilenFuerBauen(bestand, JSON.parse(fs.readFileSync(path.join(M,'kandidaten.json'),'utf8')), aufst, stichtagEnde);
var gruppen=LA.FACHMODUL.gruppen.filter(function(g){ return !QA.NICHT_VORAB[g]; }), namen=LA.namenVon(gruppen, LA.MERKMALE);
var meta={ stichtagEnde:stichtagEnde, gruppen:gruppen, archiv:Object.keys(QA.ARCHIV), namen:namen, merkmale:LA.MERKMALE, zyklen:[], saetze:{} };
var abJ=Number(arg('--ab','2017')), bisJ=Number(arg('--bis','2025'));
for(var j=abJ;j<=bisJ;j++){
  var S=j+'-07-01', t0=Date.now(), r=zf(S), k=r.wahl.kandidat;
  meta.zyklen.push({ stichtag:S, kandidat:k, wahl:r.wahl });
  if(!meta.saetze[k]){
    var z=QA.ohneNichtVorab(r.zeilen, LA.MERKMALE);
    LL.sperre([z], stichtagEnde);
    var n=z.length, D=namen.length, X=new Float64Array(n*D), zeilenMeta=[];
    z.forEach(function(q,i){ for(var d=0;d<D;d++){ var v=q.x[namen[d]]; X[i*D+d]=(typeof v==='number' && isFinite(v))?v:0; } zeilenMeta.push([q.r.datum, q.r.liga, q.y, q.r.heimKey, q.r.gastKey]); });
    fs.writeFileSync(path.join(ziel,'X_'+k+'.bin'), Buffer.from(X.buffer));
    fs.writeFileSync(path.join(ziel,'zeilen_'+k+'.json'), JSON.stringify(zeilenMeta));
    meta.saetze[k]={ n:n, D:D };
  }
  console.log(S+': Grundmodell '+k+' ('+Math.round((Date.now()-t0)/1000)+' s)');
}
fs.writeFileSync(path.join(ziel,'meta.json'), JSON.stringify(meta,null,1));
console.log('fertig: '+JSON.stringify(meta.saetze));
