/* (t117) Verfahrensvergleich vom 20.12.2026: Gradient Boosting (baeume.js) und die vorab angemeldete Bestaetigung eines Verfahrens
   (forschung/vv_bestaetigung.js, Pruefbuch-Art 'verfahren'). Erst anmelden, dann rechnen; Daten oder Code geaendert -> Sperre. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path'), os=require('os');
var BA=require('../core/model/baeume.js'), PB=require('../core/model/pruefbuch.js'), VB=require('../core/model/forschung/vv_bestaetigung.js'); var LL=require('../core/model/lagen_lauf.js');

u.block('(a) baeume.js: lernt einen Zusammenhang, den das Ausgangsmodell nicht kennt; bei reinem Rauschen kaum Runden');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function welt(seed, n, wirkt){ var r=rnd(seed), D=3, K=3, X=new Float64Array(n*D), F=new Float64Array(n*K), y=new Int8Array(n);
  for(var i=0;i<n;i++){ var a=r(), b=r(), c=r(); X[i*D]=a; X[i*D+1]=b; X[i*D+2]=c;
    var xor=(a>0.5)!==(b>0.5), p=wirkt?(xor?[0.62,0.2,0.18]:[0.3,0.25,0.45]):[0.45,0.27,0.28], v=r();
    y[i]=v<p[0]?0:(v<p[0]+p[1]?1:2); F[i*K]=Math.log(0.45); F[i*K+1]=Math.log(0.27); F[i*K+2]=Math.log(0.28); }
  return { X:X, F:F, y:y, n:n }; }
function ll(F, y, n){ var P=BA.wahrscheinlichkeiten(F,3), s=0; for(var i=0;i<n;i++) s-=Math.log(P[i*3+y[i]]); return s/n; }
var tr=welt(1,6000,true), st=welt(2,2000,true), te=welt(3,4000,true);
var m=BA.trainieren(tr.X, tr.F, tr.y, st.X, st.F, st.y, 3, 3), Fz=BA.logits(m, te.X, te.F, 3, 3);
u.pruef('Wechselwirkung (XOR zweier Merkmale): Verlust an neuen Daten sinkt deutlich ('+ll(te.F,te.y,te.n).toFixed(4)+' -> '+ll(Fz,te.y,te.n).toFixed(4)+')', ll(Fz,te.y,te.n) < ll(te.F,te.y,te.n)-0.02);
var w=BA.wichtigkeit(m, ['a','b','c']);
u.pruef('wichtigste Merkmale sind die beiden beteiligten, nicht das unbeteiligte', w.length>=2 && ['a','b'].indexOf(w[0].merkmal)>=0 && ['a','b'].indexOf(w[1].merkmal)>=0);
var m2=BA.trainieren(tr.X, tr.F, tr.y, st.X, st.F, st.y, 3, 3);
u.pruef('deterministisch: gleiche Daten -> gleiche Runden und gleicher Stoppverlust', m2.runden===m.runden && m2.verlustStopp===m.verlustStopp);
var tr0=welt(4,6000,false), st0=welt(5,2000,false), m0=BA.trainieren(tr0.X, tr0.F, tr0.y, st0.X, st0.F, st0.y, 3, 3);
u.pruef('Gegenprobe reines Rauschen: fruehes Stoppen ('+m0.runden+' Runden statt bis '+BA.EINST.maxRunden+')', m0.runden<=BA.EINST.geduld);

u.block('(b) Pruefbuch-Art verfahren: erst anmelden, dann auswerten');
u.pruef('Art verfahren ist im Gesamtkonzept erklaert', PB.artErlaubt('verfahren'));
var dir=fs.mkdtempSync(path.join(os.tmpdir(),'t117-'));
function ordner(extra){ var zm=[]; VB.PLAN.zyklen.forEach(function(S,j){ for(var i=0;i<4;i++) zm.push([S.slice(0,4)+'-08-0'+(i+1), 'x.1', i%3, 'h'+j+i, 'g'+j+i]); }); zm.push(['2011-06-01','x.1',0,'v','w']); zm.push(['2018-01-01','x.1',0,'v2','w2']);   /* ausserhalb aller Zyklen */
  if(extra) zm.push(['2016-09-09','x.1',1,'neu','neu']);
  var d=fs.mkdtempSync(path.join(dir,'d')); fs.writeFileSync(path.join(d,'zeilen_K1.json'), JSON.stringify(zm));
  fs.writeFileSync(path.join(d,'meta.json'), JSON.stringify({ zyklen:VB.PLAN.zyklen.map(function(S){ return { stichtag:S, kandidat:'K1' }; }) })); return d; }
var d1=ordner(false), fp=VB.fingerabdruck(d1);
u.pruef('Fingerabdruck zaehlt nur die getippten Spiele der Plan-Zyklen ('+fp.n+')', fp.n===20);
function erg(n, vorsprung, z){ return { gesamt:{ spiele:n, F:{ gegenNeu:{ vorsprung:vorsprung, standardfehler:0.0002, z:z }, gegenKal:{} }, A:{ gegenNeu:{} }, E:{ gegenNeu:{} }, neuGegenKal:{} },
  zyklen:VB.PLAN.zyklen.map(function(S){ return { stichtag:S, zukunft:4, verlust:{}, kontrolleNeu:{ lernverlauf:1, hier:1 } }; }) }; }
var wurf=null; try{ VB.auswerten(PB.leer(), d1, erg(20,0.001,5), '2026-12-20'); }catch(e){ wurf=e; }
u.pruef('Gegenprobe: Auswertung ohne vorherige Anmeldung -> Sperre', !!wurf && /SPERRE/.test(wurf.message));
var b=PB.leer(), r=VB.anmelden(b, d1, '2026-12-20', null);
u.pruef('Anmeldung: ein Versuch, ein Test, Status angemeldet, Plan mit Huerde und Code-Stand', b.versuche.length===1 && b.versuche[0].art==='verfahren' && b.versuche[0].tests===1 && b.versuche[0].ergebnis.status==='angemeldet' && r.plan.huerde===b.versuche[0].huerde && /^[0-9a-f]{12}$/.test(r.plan.codestand));
VB.anmelden(b, d1, '2026-12-21', null);
u.pruef('zweite Anmeldung derselben Daten ist eine Wiederholung (kein zweiter Versuch)', b.versuche.length===1);
var d2=ordner(true); wurf=null; try{ VB.auswerten(b, d2, erg(21,0.001,5), '2026-12-20'); }catch(e){ wurf=e; }
u.pruef('Gegenprobe: Daten nach der Anmeldung veraendert -> Sperre', !!wurf && /SPERRE/.test(wurf.message));
wurf=null; try{ VB.auswerten(b, d1, erg(19,0.001,5), '2026-12-20'); }catch(e){ wurf=e; }
u.pruef('Gegenprobe: Spielzahl im Ergebnis passt nicht -> Abbruch, nichts eingetragen', !!wurf && b.versuche[0].ergebnis.status==='angemeldet');
var h=b.versuche[0].huerde, bz=JSON.parse(JSON.stringify(b));
VB.auswerten(bz, d1, erg(20,0.001,h-0.01), '2026-12-20');
u.pruef('knapp unter der angemeldeten Huerde -> nicht bestanden (Huerde wird nicht gesenkt)', bz.versuche[0].ergebnis.haupt.bestanden===false && bz.versuche[0].ergebnis.haupt.huerde===h);
VB.auswerten(b, d1, erg(20,0.001,h), '2026-12-20');
u.pruef('an der Huerde und Vorsprung positiv -> bestanden, F angenommen (nur als Beleg, keine Uebernahme)', b.versuche[0].ergebnis.haupt.bestanden===true && b.versuche[0].ergebnis.angenommen[0]==='F' && /keine eigenstaendige Uebernahme|In keinem Fall/.test(VB.PLAN.folge));
var vor=JSON.stringify(b.versuche[0].ergebnis); VB.auswerten(b, d1, erg(20,-0.01,-9), '2026-12-22');
u.pruef('zweite Auswertung aendert das eingetragene Ergebnis nicht', JSON.stringify(b.versuche[0].ergebnis)===vor);

u.block('(c) echter Verfahrensversuch im Pruefbuch (angemeldet als Nr. 7; bei Zusammenfuehrungen mit main jeweils die naechste freie Nummer)');
var echt=PB.laden(), v7=echt.versuche.filter(function(v){ return v.art==='verfahren'; })[0];
var um=v7&&v7.umnummerierung, hAlt=um?um.urspruenglich.huerde:(v7&&v7.huerde);
u.pruef('Versuch '+(v7&&v7.nr)+': angemeldet vor dem Rechnen, ausgewertet mit der damals angemeldeten Huerde '+hAlt+', Ergebnis z '+(v7&&v7.ergebnis.haupt&&v7.ergebnis.haupt.z), !!v7 && v7.ergebnis.status==='ausgewertet' && v7.ergebnis.haupt.huerde===hAlt && v7.ergebnis.plan.huerde===hAlt && v7.ergebnis.haupt.bestanden===(v7.ergebnis.haupt.z>=hAlt && v7.ergebnis.haupt.vorsprung>0));
var wege=(um&&um.verlauf)||[];
u.pruef('Umnummerierung belegt: '+wege.map(function(w){ return w.von.nr+' -> '+w.nach.nr+' (Huerde '+w.von.huerde+' -> '+w.nach.huerde+')'; }).join(', ')+'; urspruengliche Werte erhalten, geltendes Alpha und Huerde passen zu Nr. '+(v7&&v7.nr), !!um && um.vonNr===7 && um.urspruenglich.huerde===3.12 && um.nachNr===v7.nr && um.geltend.nr===v7.nr && um.geltend.huerde===v7.huerde && Math.abs(um.urspruenglich.alpha-PB.alphaVersuch(7))<1e-12 && Math.abs(v7.alpha-PB.alphaVersuch(v7.nr))<1e-12 && v7.huerde===Math.round(LL.zFuer(v7.alphaJeTest)*100)/100);
u.pruef('Verlauf der Nummern lueckenlos, jeder Schritt mit strengerer Huerde (nie gesenkt)', wege.length>=2 && wege[0].von.nr===7 && wege[wege.length-1].nach.nr===v7.nr && wege.every(function(w,i){ return w.nach.nr>w.von.nr && w.nach.huerde>w.von.huerde && Math.abs(w.nach.alpha-PB.alphaVersuch(w.nach.nr))<1e-12 && (!i || (wege[i-1].nach.nr===w.von.nr && wege[i-1].nach.huerde===w.von.huerde)); }));
u.pruef('Entscheidung unter der geltenden strengeren Huerde unveraendert: nicht bestanden', !!v7 && v7.ergebnis.haupt.bestanden===false && !(v7.ergebnis.haupt.z>=v7.huerde && v7.ergebnis.haupt.vorsprung>0));
u.pruef('Plan haelt den Code-Stand der Verfahren fest (Dateien und Pruefsumme), Kennung enthaelt ihn', !!v7 && /^[0-9a-f]{12}$/.test(v7.ergebnis.plan.codestand) && v7.ergebnis.plan.dateien.length===4 && v7.kennung.indexOf(v7.ergebnis.plan.codestand)>0);
process.exit(u.bilanz()?1:0);
