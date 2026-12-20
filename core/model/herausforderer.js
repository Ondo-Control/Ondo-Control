/* ===================================================================================
   ONDO CORE - Herausforderer im laufenden Betrieb (Ondo F2/F3, 20.12.2026).
   Jeden Tag, nach prognose.js und vor dem zweiten Aufruf von prognose_archiv.js:
     1. Lernen: Jedes alternative Verfahren wird mit demselben freien Bestand trainiert wie die Produktion
        (Spiele vor dem Stichtag + freigegebene neue Spiele, lernfreigabe.js; der versiegelte Block bleibt draussen).
     2. Tippen: Fuer jedes Spiel in prognose.json kommt je Verfahren eine Wahrscheinlichkeit dazu (spiel.alternativen).
        prognose_archiv.js legt sie zusammen mit dem Tipp des Cores unveraenderlich vor dem Spiel ab.
     3. Vergleichen: An freigegebenen, ausgewerteten Spielen (vorab archiviert, Ergebnis da, ab der Lernfreigabe) wird jedes Verfahren gegen
        den Tipp des Cores verglichen, gruppensequenziell wie bestaetigung.js (Blick je 500 Spiele, hoechstens 8 Blicke, exakte Grenzen,
        nicht bindender Abbruch ab Blick 4 bei z < 0). Je Vergleichsgruppe EIN Pruefbuch-Versuch (Art 'herausforderer'), Testzahl = Zahl der Verfahren.
     4. Uebernehmen: Ist ein Verfahren bestaetigt, tippt der Core ab dann mit ihm (spiel.prognose = Wahrscheinlichkeit des Verfahrens, der alte
        Tipp steht in spiel.ohneUebernahme). Danach beginnt eine neue Vergleichsgruppe gegen den neuen Stand.
   VERFAHREN (fest, vorab):
     A     alle bekannten Merkmalsgruppen gemeinsam, lineares Modell (im Verfahrensvergleich 2017-2025 vorn, 2012-2016 nicht bestaetigt)
     F     Mittel aus A und Entscheidungsbaeumen auf den Logits von A (baeume.js)
     Absd  A plus Bzzoiro: Stammspieler in der vorab vorausgesagten Startelf und gemeldete Ausfaelle von Stammspielern (bsd_merkmale.js);
           ohne Wert 0. Werte kommender Spiele stehen nach dem Tippen in spiel.x und damit im Archiv (abgeleitete Zahlen, keine Rohdaten).
   Kein Netz, keine Uhr im Rechenteil.
   Aufruf: node core/model/herausforderer.js [--bsd-cache <ordner>]
   =================================================================================== */
var fs=require('fs'), path=require('path');
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), BA=require('./baeume.js'), LF=require('./lernfreigabe.js'), B=require('./bestaetigung.js'), PB=require('./pruefbuch.js'), QA=require('./quellenarchiv.js');
var K=3, MODELL='herausforderer-v1', BSD=['dq_bsd_stamm','dq_bsd_fehlt'];
var VERFAHREN=[
  { id:'A', name:'alle bekannten Merkmale gemeinsam (linear)' },
  { id:'F', name:'Mittel aus A und Entscheidungsbaeumen auf A' },
  { id:'Absd', name:'A plus Bzzoiro-Aufstellung und -Ausfaelle' }
];
function runden(x,n){ var f=Math.pow(10,n===undefined?4:n); return Math.round(x*f)/f; }
function bekannteGruppen(){ return LA.FACHMODUL.gruppen.filter(function(g){ return !QA.NICHT_VORAB[g] && !QA.ARCHIV[g]; }); }
function merkmale(){ var M=Object.assign({}, LA.MERKMALE); M.bsd=BSD.slice(); return M; }
function schluessel(r){ return r.datum+'|'+r.heimKey+'|'+r.gastKey; }
/* Freier Lernbestand wie die Produktion (lagen_produktion.js) */
function lernbestand(zeilen, heute, vers, idx){
  var st=vers.stichtag, out=zeilen.filter(function(z){ return !z.r.zusatz && z.r.datum<=heute && ((z.r.datum<st && (z.r.rolle==='lernen'||z.r.rolle==='pruefen')) || (z.r.datum>=st && LF.frei(z.r, vers, idx))); });
  LF.sperre([out], vers, idx);
  return out;
}
/* Bzzoiro-Werte an die Lernzeilen haengen: historische aus bsd_merkmale.bauen (vorab, zeitpunkt-treu), freigegebene aus dem Archiv (x) */
function mitBsd(zeilen, werte){ return zeilen.map(function(z){ var w=werte&&werte[schluessel(z.r)], x=Object.assign({}, z.x); BSD.forEach(function(n){ x[n]=w&&typeof w[n]==='number'?w[n]:(typeof z.x[n]==='number'?z.x[n]:0); }); return { r:z.r, y:z.y, x:x }; }); }
function matrix(zeilen, namen){ var n=zeilen.length, D=namen.length, X=new Float64Array(n*D); zeilen.forEach(function(z,i){ for(var d=0; d<D; d++){ var v=z.x[namen[d]]; X[i*D+d]=(typeof v==='number'&&isFinite(v))?v:0; } }); return X; }
function logitsVon(ls, zeilen){ var F=new Float64Array(zeilen.length*K); zeilen.forEach(function(z,i){ var v=LA.vorhersage(ls, z.x); for(var k=0;k<K;k++) F[i*K+k]=Math.log(Math.max(1e-12,v[k])); }); return F; }
/* Alle Verfahren trainieren. opt: Trainingsparameter (LL.TRAINING), bsdWerte: { 'datum|hk|gk':{dq_bsd_stamm, dq_bsd_fehlt} } */
function trainieren(zeilen, opt, bsdWerte, einstBaeume){
  var gr=bekannteGruppen(), M=merkmale(), tr=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), sp=LL.teile(zeilen);
  var A=LA.trainieren(sp.training, sp.stopp, gr, tr), namen=LA.namenVon(gr, M);
  var mE=BA.trainieren(matrix(sp.training, namen), logitsVon(A, sp.training), Int8Array.from(sp.training.map(function(z){ return z.y; })),
                       matrix(sp.stopp, namen), logitsVon(A, sp.stopp), Int8Array.from(sp.stopp.map(function(z){ return z.y; })), namen.length, K, einstBaeume);
  var tB=mitBsd(sp.training, bsdWerte), sB=mitBsd(sp.stopp, bsdWerte), Absd=LA.trainieren(tB, sB, gr.concat(['bsd']), tr);
  var mitWert=tB.concat(sB).filter(function(z){ return z.x.dq_bsd_stamm!==0 || z.x.dq_bsd_fehlt!==0; }).length;
  return { A:A, E:mE, namen:namen, Absd:Absd, info:{ lernspiele:zeilen.length, baeumeRunden:mE.runden, bsdMitWert:mitWert, gruppen:gr } };
}
function vorhersagen(m, x){
  var pA=LA.vorhersage(m.A, x), F0=new Float64Array(K); for(var k=0;k<K;k++) F0[k]=Math.log(Math.max(1e-12,pA[k]));
  var pE=Array.prototype.slice.call(BA.wahrscheinlichkeiten(BA.logits(m.E, matrix([{ x:x }], m.namen), F0, m.namen.length, K), K));
  var xb=Object.assign({}, x); BSD.forEach(function(n){ if(typeof xb[n]!=='number') xb[n]=0; });
  return { A:pA.map(function(v){ return runden(v); }), F:pA.map(function(v,i){ return runden((v+pE[i])/2); }), Absd:LA.vorhersage(m.Absd, xb).map(function(v){ return runden(v); }) };
}
function tippVon(p){ return p[0]>=p[1]&&p[0]>=p[2]?'Heimsieg':(p[2]>=p[1]?'Auswaertssieg':'Remis'); }
/* prognose.json ergaenzen. stand = herausforderer.json (uebernommen, basis). bsdKommend: Werte kommender Spiele. */
function anhaengen(prog, m, stand, bsdKommend){
  var basis=(stand&&stand.uebernommen&&stand.uebernommen.id)||'core', n=0;
  prog.spiele.forEach(function(s){
    if(!s.prognose || !s.x || !s.schluessel) return;
    var w=bsdKommend&&bsdKommend[s.datum+'|'+s.schluessel.heim+'|'+s.schluessel.gast];
    if(w){ s.x=Object.assign({}, s.x); BSD.forEach(function(nm){ if(typeof w[nm]==='number') s.x[nm]=w[nm]; }); s.bsdVorab=true; }
    var alt=vorhersagen(m, s.x); if(!VERFAHREN.every(function(v){ return alt[v.id].every(function(q){ return isFinite(q); }); })){ s.alternativenFehlen='Merkmale unvollstaendig'; return; }   /* nie NaN archivieren */
    alt.basis=basis; s.alternativen=alt;
    if(basis!=='core' && alt[basis]){ s.ohneUebernahme=Object.assign({}, s.prognose); var p=alt[basis]; s.prognose={ heimsieg:runden(p[0],3), remis:runden(p[1],3), auswaertssieg:runden(p[2],3) }; s.tipp=tippVon(p);
      if(s.modell) s.modell.quelle=(s.modell.quelle||'')+' + uebernommener Herausforderer '+basis+' (bestaetigt im Pruefbuch-Versuch '+stand.uebernommen.versuch+')'; }
    n++;
  });
  return n;
}
/* Vergleichsstrom: freigegebene, ausgewertete Archiv-Eintraege mit Alternativen derselben Basis, nach Datum */
function strom(archiv, vers, idx, basis){
  var e=(archiv&&archiv.eintraege)||{};
  return Object.keys(e).map(function(k){ var a=e[k], t=k.split('|'); return { k:k, a:a, r:{ liga:t[0], datum:t[1], heimKey:t[2], gastKey:t[3] } }; })
    .map(function(q){ var L=q.a.letzter; q.s=(L && L.alternativen)?{ p:L.p, alternativen:L.alternativen, stand:'letzter' }:{ p:q.a.p, alternativen:q.a.alternativen, stand:'erster' }; return q; })   /* Tipp und Alternativen immer vom selben Tag */
    .filter(function(q){ return q.a.ergebnis && q.s.alternativen && (q.s.alternativen.basis||'core')===basis && LF.frei(q.r, vers, idx); })
    .sort(function(x,y){ return x.r.datum<y.r.datum?-1:x.r.datum>y.r.datum?1:(x.k<y.k?-1:1); });
}
function ausgangIndex(a){ return ['Heimsieg','Remis','Auswaertssieg'].indexOf(a.ergebnis.ausgang); }
function blickRechnen(liste, id){
  var vC=[], vA=[], rows=[];
  liste.forEach(function(q){ var p=q.s.alternativen[id], y=ausgangIndex(q.a); if(!p || y<0) return; vC.push(-Math.log(Math.max(1e-12, q.s.p[y]))); vA.push(-Math.log(Math.max(1e-12, p[y]))); rows.push({ r:q.r }); });
  var v=LA.vergleich(rows, vC, vA);
  return { spiele:v.n, vorsprung:runden(v.differenz,6), standardfehler:runden(v.standardfehler,6), z:v.standardfehler>0?runden(v.differenz/v.standardfehler,2):0 };
}
/* Vergleich und Uebernahme. stand: bisheriges herausforderer.json (oder null). Gibt den neuen Stand zurueck; buch wird ergaenzt. */
function vergleichen(archiv, vers, idx, buch, stand, heute){
  stand=JSON.parse(JSON.stringify(stand||{ schema:1, uebernommen:null, gruppen:[] }));
  var basis=(stand.uebernommen&&stand.uebernommen.id)||'core', ids=VERFAHREN.map(function(v){ return v.id; }).filter(function(id){ return id!==basis; }).sort();
  var s=strom(archiv, vers, idx, basis), k=Math.min(B.BLICKE, Math.floor(s.length/B.SCHRITT));
  var g={ basis:basis, verfahren:ids, freieSpiele:s.length, naechsterBlickBei:k<B.BLICKE?(k+1)*B.SCHRITT:null, blicke:[] }, alt=stand.gruppen.filter(function(x){ return x.basis===basis; })[0];
  if(alt) g=Object.assign(alt, { freieSpiele:s.length, naechsterBlickBei:g.naechsterBlickBei }); else stand.gruppen.push(g);
  stand.stand=heute; stand.lernfreigabe=vers.lernfreigabe?vers.lernfreigabe.ab:null;
  if(k<1){ g.grund='sammle freigegebene Spiele: '+s.length+' von '+B.SCHRITT+' fuer den ersten Blick'; return stand; }
  delete g.grund;
  var fp={ n:ids.length, letzte:stand.lernfreigabe||'', summe:ids.join(';')+'@'+basis }, an=PB.anmelden(buch, 'herausforderer', fp, MODELL, ids.length), v;
  if(an.neu){ PB.eintragen(buch, an, 'herausforderer', fp, MODELL, heute, { studie:'herausforderer', basis:basis, verfahren:ids, plan:{ schritt:B.SCHRITT, blicke:B.BLICKE, abbruchAb:B.ABBRUCH_AB }, testsTatsaechlich:ids.length, blicke:[] }); v=buch.versuche[buch.versuche.length-1]; }
  else v=an.versuch;
  g.pruefbuchVersuch=v.nr; var bl=v.ergebnis.blicke=v.ergebnis.blicke||[];
  ids.forEach(function(id){
    var fr=bl.filter(function(b){ return b.id===id; }), letzter=fr[fr.length-1];
    if(letzter && letzter.entscheidung!=='laufend') return;
    for(var j=letzter?letzter.blick+1:1; j<=k; j++){
      var r=blickRechnen(s.slice(0, j*B.SCHRITT), id), gz=Math.round(B.grenze(j, v.alphaJeTest)*100)/100;
      var ent=(r.z>=gz && r.vorsprung>0)?'bestaetigt':(j>=B.BLICKE?'verworfen':(j>=B.ABBRUCH_AB && r.z<0?'verworfen (aussichtslos)':'laufend'));
      bl.push(Object.assign({ id:id, blick:j, am:heute, grenze:gz, entscheidung:ent }, r));
      if(ent!=='laufend') break;
    }
  });
  g.blicke=bl.slice();
  var best=bl.filter(function(b){ return b.entscheidung==='bestaetigt'; }).sort(function(a,b){ return b.vorsprung-a.vorsprung; })[0];
  if(best && !stand.uebernommen){ stand.uebernommen={ id:best.id, name:VERFAHREN.filter(function(x){ return x.id===best.id; })[0].name, am:heute, versuch:v.nr, z:best.z, vorsprung:best.vorsprung, spiele:best.spiele }; }
  return stand;
}
function text(st){
  if(!st) return 'Herausforderer: noch nicht gelaufen.';
  var g=(st.gruppen||[]).filter(function(x){ return x.basis===((st.uebernommen&&st.uebernommen.id)||'core'); })[0], t='Herausforderer ('+VERFAHREN.map(function(v){ return v.id; }).join(', ')+') werden taeglich mitgetippt und archiviert. ';
  if(st.uebernommen) t+='Uebernommen: '+st.uebernommen.id+' ('+st.uebernommen.name+'), bestaetigt am '+st.uebernommen.am+' mit z '+st.uebernommen.z+'. ';
  if(g && g.grund) t+=g.grund+'.'; else if(g){ var je={}; (g.blicke||[]).forEach(function(b){ je[b.id]=b; }); t+=Object.keys(je).map(function(id){ var b=je[id]; return id+': Blick '+b.blick+', '+b.spiele+' Spiele, z '+b.z+' (Grenze '+b.grenze+'), '+b.entscheidung; }).join('; ')+'.'; }
  return t;
}
module.exports={ VERFAHREN:VERFAHREN, BSD:BSD, MODELL:MODELL, bekannteGruppen:bekannteGruppen, lernbestand:lernbestand, mitBsd:mitBsd, trainieren:trainieren, vorhersagen:vorhersagen, anhaengen:anhaengen, strom:strom, vergleichen:vergleichen, text:text };

if(require.main===module){
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }, opt=function(n){ var f=path.join(hier,'generated',n); return fs.existsSync(f)?lies(f):null; };
  var arg=function(n){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:null; }, t0=Date.now();
  var vers=lies(path.join(hier,'versiegelt.json')), archiv=opt('prognose_archiv.json')||{ eintraege:{} }, idx=LF.archivIndex(archiv), prog=opt('prognose.json');
  if(!LF.pruefen(vers).gueltig){ console.log('Herausforderer: keine gueltige Lernfreigabe - nichts getan.'); process.exit(0); }
  var L=require('./lauf.js'), FM=require('./fachmodul.js').aktiv(), par=lies(path.join(hier,'generated','modell.json')).parameter;
  var af=path.join(hier,'..','data','generated','aufstellung.json'), bestand=L.bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json')));
  var zeilen=FM.faelleBauen(bestand, par, fs.existsSync(af)?lies(af):null), heute=bestand.heute;
  /* freigegebene Spiele: Bzzoiro-Werte aus dem Archiv (x), historische aus dem privaten Zwischenspeicher */
  var werte={}, cache=arg('--bsd-cache'), bsdKommend={}, BM=require('./bsd_merkmale.js');
  Object.keys(archiv.eintraege).forEach(function(k){ var a=archiv.eintraege[k], t=k.split('|'), w=(a.letzter&&a.letzter.bsd)||(a.bsdVorab&&a.x)||null; if(w && (typeof w.dq_bsd_stamm==='number' || typeof w.dq_bsd_fehlt==='number')) werte[t[1]+'|'+t[2]+'|'+t[3]]={ dq_bsd_stamm:w.dq_bsd_stamm||0, dq_bsd_fehlt:w.dq_bsd_fehlt||0 }; });   /* letzter Stand vor dem Spiel */
  if(cache && fs.existsSync(cache)){ var sp=[]; fs.readdirSync(cache).filter(function(f){ return /^spiele_\d{4}-\d{2}\.json$/.test(f); }).forEach(function(f){ var M=lies(path.join(cache,f))||{}; Object.keys(M).forEach(function(k){ sp.push(M[k]); }); });
    var bau=BM.bauen(sp, (prog&&prog.ab)||heute); Object.keys(bau.jeSpiel).forEach(function(k){ if(!werte[k]) werte[k]=bau.jeSpiel[k]; }); bsdKommend=bau.kommend; }
  var lern=lernbestand(zeilen, heute, vers, idx);
  var m=trainieren(lern, LL.TRAINING, werte);
  var buch=PB.laden()||PB.leer(), alt=opt('herausforderer.json'), st=vergleichen(archiv, vers, idx, buch, alt, heute);
  var n=prog?anhaengen(prog, m, st, bsdKommend):0;
  if(prog) fs.writeFileSync(path.join(hier,'generated','prognose.json'), JSON.stringify(prog,null,1)+'\n');
  st.lernen=m.info; st.lernen.freigegebeneSpiele=lern.filter(function(z){ return z.r.datum>=vers.stichtag; }).length; st.lernen.bsdKommend=Object.keys(bsdKommend).length; st.getippt=n; st.text=text(st);
  st.verfahren=VERFAHREN; st.hinweis='Alternative Verfahren werden mit demselben freien Bestand wie die Produktion trainiert, vorab archiviert und an freigegebenen Spielen gruppensequenziell gegen den Core verglichen (Pruefbuch, keine e-Werte). Ein bestaetigtes Verfahren wird uebernommen.';
  fs.writeFileSync(path.join(hier,'generated','herausforderer.json'), JSON.stringify(st,null,1)+'\n'); PB.speichern(buch);
  console.log(st.text+' Gelernt mit '+m.info.lernspiele+' Spielen (davon freigegeben '+st.lernen.freigegebeneSpiele+'), Bzzoiro-Werte '+m.info.bsdMitWert+', getippt '+n+' Spiele ('+Math.round((Date.now()-t0)/1000)+' s).');
}
