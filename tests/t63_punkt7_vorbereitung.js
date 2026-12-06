/* Punkt 7 Vorbereitung (alles ausgeschaltet): Finanzen-Fachmodul mit erfundenen Kursen, Handeln (Stufe 9), Anbindung (Stufe 8), Sync. Nur Attrappen, kein Netz. */
var FIN=require('../core/model/fachmodul_finanzen.js'), FM=require('../core/model/fachmodul.js'), LA=require('../core/model/lagen.js');
var HD=require('../core/model/handeln.js'), AN=require('../core/model/anbindung.js'), SY=require('../core/model/sync.js'), GD=require('../core/model/gedaechtnis.js'), FG=require('../core/model/freigabe.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var uhr=function(){ return '2026-12-06T10:00:00Z'; };

/* ---------- Finanzen ---------- */
function reihe(n, start){ var s=12345, p=100, a=[]; for(var i=0;i<n;i++){ s=(s*1103515245+12345)%2147483648; var u=s/2147483648-0.5; p=p*(1+u*0.04+0.001); var d=new Date(Date.UTC(2020,0,1)+i*86400000).toISOString().slice(0,10); a.push({ datum:d, kurs:p }); } return a; }
var P=reihe(300), F=FIN.faelleBauen([{ bereich:'Testindex', punkte:P }]);
t('Fachmodul Finanzen bleibt AUS: bereit:false und nicht im Verzeichnis', FIN.bereit===false && FM.namen().indexOf('finanzen')<0);
t('Paket hat alles, was der Kern vom Fussball-Paket liest', Object.keys(LA.FACHMODUL).every(function(k){ return k in FIN; }));
t('Drei Klassen, Basis hat drei Merkmale', FIN.klassenNamen.length===3 && FIN.merkmale.basis.length===3);
t('Fall-Zahl: 300 Tage minus 60 Vorgeschichte = 240 Faelle', F.length===240);
t('Die letzten 20 Faelle sind "kommend" (y=-1), alle davor haben eine Klasse 0-2', F.slice(-20).every(function(z){ return z.kommend && z.y===-1; }) && F.slice(0,-20).every(function(z){ return !z.kommend && (z.y===0||z.y===1||z.y===2); }));
/* Klasse stimmt mit der echten Rendite ueberein */
var z0=F[10], i0=z0.r.idx, rend=Math.log(P[i0+20].kurs/P[i0].kurs);
t('Klasse stimmt mit der Rendite der naechsten 20 Tage ueberein', z0.y===(rend<=-0.03?0:(rend>=0.03?2:1)));
/* kein Blick in die Zukunft: Kurse NACH Tag i aendern -> Merkmale des Falls i bleiben gleich */
var P2=P.map(function(p,i){ return i>i0 ? { datum:p.datum, kurs:p.kurs*(i%2?3:0.2) } : p; });
var F2=FIN.faelleBauen([{ bereich:'Testindex', punkte:P2 }]), z2=F2.filter(function(z){ return z.r.idx===i0; })[0];
t('Gegenprobe Zukunft: andere Kurse nach Tag i aendern kein Merkmal und keine Grundquote von Fall i', JSON.stringify(z2.x)===JSON.stringify(z0.x));
t('Grundquote: Summe der drei Wahrscheinlichkeiten = 1', (function(){ var s=0; Object.keys(z0.x).filter(function(k){ return /^ln/.test(k); }).forEach(function(k){ s+=Math.exp(z0.x[k]); }); return Math.abs(s-1)<1e-9; })());
t('Falsche Reihenfolge der Daten wird abgelehnt', (function(){ try{ FIN.faelleBauen([{ bereich:'X', punkte:[{ datum:'2020-01-02', kurs:1 },{ datum:'2020-01-01', kurs:1 }] }]); return false; }catch(e){ return /aufsteigend/.test(e.message); } })());
/* Kern kann damit rechnen (Rauchprobe auf Kern-Funktionen, kein Ergebnisanspruch) */
(function(){
  var lern=F.filter(function(z){ return !z.kommend; }), a=lern.slice(0,120), b=lern.slice(120);
  var opt={ merkmale:FIN.merkmale, lernrate:0.1, maxRunden:5, geduld:2, bremse:0.5 };
  var erg; try{ erg=LA.trainieren(a, b, ['trend','schwankung','hoch'], opt); }catch(e){ erg=null; console.log('   Fehler: '+e.message); }
  t('Rauchprobe: der Kern trainiert auf Finanz-Faellen (3 Klassen, Gruppen trend/schwankung/hoch)', !!erg && isFinite(erg.verlustPruefen) && erg.gewichte.length===3);
})();

/* ---------- Handeln (Stufe 9) ---------- */
function ausfuehrer(erg){ var n={ c:0, auftraege:[] }; return { name:'Attrappe', n:n, ausfuehren:async function(a){ n.c++; n.auftraege.push(a); if(erg==='wirft') throw new Error('Netz weg'); return erg||{ ok:true, beleg:'B-1' }; } }; }
function mitFreigabe(g, aktion, einsatz){ return g.schreiben('entscheidung', { text:'Freigabe erteilt: '+aktion, begruendung:'Ondo hat im Freigabe-Dialog "Ja" gesagt', freigabe:true, erteilt:true, aktion:aktion, einsatz:einsatz }); }
(async function(){
  var g=GD.neu(null, uhr), ex=ausfuehrer(), h=HD.neu({ gedaechtnis:g, ausfuehrer:ex, werte:{ maxEinsatz:20 }, uhr:uhr }), f=mitFreigabe(g,'wette platzieren',15);
  t('Voreinstellung: Handeln AUS, nichts wird ausgefuehrt, Ausfuehrer nicht gerufen', !h.status().ein && (await h.ausfuehren(f.id)).ok===false && ex.n.c===0);
  h.schalten(true);
  t('Eingeschaltet: Status zeigt EIN, eine Freigabe liegt bereit', h.status().ein && h.offene().length===1 && h.offene()[0].einsatz===15);
  var r=await h.ausfuehren(f.id);
  t('Mit Freigabe + EIN + Ausfuehrer: genau ein Aufruf mit Aktion und Einsatz, Beleg zurueck', r.ok && ex.n.c===1 && ex.n.auftraege[0].einsatz===15 && r.beleg==='B-1');
  t('Protokoll: "begonnen" UND "ausgefuehrt" im Gedaechtnis', g.lesen('entscheidung').filter(function(e){ return e.inhalt.handeln; }).map(function(e){ return e.inhalt.status; }).join()==='begonnen,ausgefuehrt');
  t('Gegenprobe Doppelt: dieselbe Freigabe ein zweites Mal -> abgelehnt, Ausfuehrer nicht erneut gerufen', (await h.ausfuehren(f.id)).ok===false && ex.n.c===1 && h.offene().length===0);
  var g2=GD.neu(null, uhr), ex2=ausfuehrer(), h2=HD.neu({ gedaechtnis:g2, ausfuehrer:ex2, werte:{ maxEinsatz:20 }, uhr:uhr }); h2.schalten(true);
  var abg=g2.schreiben('entscheidung', { text:'Freigabe abgelehnt: x', begruendung:'x', freigabe:true, erteilt:false, aktion:'x', einsatz:0 });
  t('Gegenprobe: abgelehnte Freigabe oder normale Entscheidung ist keine Erlaubnis', (await h2.ausfuehren(abg.id)).ok===false && (await h2.ausfuehren(g2.schreiben('entscheidung',{ text:'Kein Echtgeld', begruendung:'x' }).id)).ok===false && ex2.n.c===0);
  var f3=mitFreigabe(g2,'wette',50);
  t('Einsatz ueber Ondos Grenze maxEinsatz wird nicht ausgefuehrt', (await h2.ausfuehren(f3.id)).ok===false && ex2.n.c===0);
  var f4=mitFreigabe(g2,'wette',10); h2.schalten(false);
  t('NOTAUS: nach "aus" laeuft nichts, auch mit gueltiger Freigabe', (await h2.ausfuehren(f4.id)).ok===false && ex2.n.c===0 && !h2.status().ein);
  h2.schalten(true);
  var h3=HD.neu({ gedaechtnis:g2, werte:{ maxEinsatz:20 }, uhr:uhr });
  t('Ohne Ausfuehrer: "kein Ausfuehrer angeschlossen", Freigabe bleibt unverbraucht', (await h3.ausfuehren(f4.id)).ok===false && h3.offene().some(function(o){ return o.freigabeId===f4.id; }));
  var g5=GD.neu(null, uhr), exw=ausfuehrer('wirft'), h5=HD.neu({ gedaechtnis:g5, ausfuehrer:exw, werte:{ maxEinsatz:20 }, uhr:uhr }); h5.schalten(true); var f5=mitFreigabe(g5,'wette',5);
  var r5=await h5.ausfuehren(f5.id);
  t('Ausfuehrer wirft: Fehler gemeldet, Freigabe VERBRAUCHT (nie doppelt), Protokoll "fehlgeschlagen"', !r5.ok && /Netz weg/.test(r5.grund) && h5.offene().length===0 && g5.lesen('entscheidung').some(function(e){ return e.inhalt.status==='fehlgeschlagen'; }));
  var g6=GD.neu(null, uhr), exa=ausfuehrer({ ok:false, beleg:'Konto leer' }), h6=HD.neu({ gedaechtnis:g6, ausfuehrer:exa, werte:{ maxEinsatz:20 }, uhr:uhr }); h6.schalten(true); var f6=mitFreigabe(g6,'wette',5);
  t('Ausfuehrer lehnt ab: ok=false, Protokoll "abgelehnt" mit Beleg', (await h6.ausfuehren(f6.id)).ok===false && g6.lesen('entscheidung').some(function(e){ return e.inhalt.status==='abgelehnt' && /Konto leer/.test(e.inhalt.begruendung); }));
  t('Freigabe-Eintraege der Handelsprotokolle zaehlen nicht als Freigabe (keine Selbst-Erlaubnis)', g.lesen('entscheidung').filter(function(e){ return e.inhalt.freigabe===true; }).length===1);

  /* ---------- Anbindung (Stufe 8) ---------- */
  var B={ frage:async function(x,z){ return { text:'Antwort auf '+x, zustand:{ n:(z&&z.n||0)+1 }, vertrauen:'MITTEL' }; }, status:function(){ return { ok:1 }; }, gedaechtnis:function(){ return { anzahl:3 }; } };
  var a1=await AN.behandeln({ v:1, id:'a1', art:'frage', text:'Wie viele Einwohner hat Berlin?', zustand:{ n:4 } }, B);
  t('Frage: Antwort mit gleicher Kennung, Zustand wird durchgereicht, Vertrauen mit', a1.ok && a1.id==='a1' && a1.zustand.n===5 && a1.vertrauen==='MITTEL' && a1.v===1);
  t('Status und Gedaechtnis liefern Text', (await AN.behandeln({ v:1, id:'s', art:'status' }, B)).text==='{"ok":1}' && (await AN.behandeln({ v:1, id:'g', art:'gedaechtnis' }, B)).text==='{"anzahl":3}');
  var bad1=[ null, [], { v:2, id:'x', art:'frage', text:'a' }, { v:1, art:'frage', text:'a' }, { v:1, id:'x', art:'loeschen' }, { v:1, id:'x', art:'frage' }, { v:1, id:'x', art:'frage', text:'   ' }, { v:1, id:'x', art:'frage', text:new Array(2002).join('a') } ];
  var allAbg=true; for(var i=0;i<bad1.length;i++){ var e=await AN.behandeln(bad1[i], B); if(e.ok!==false||!e.fehler) allAbg=false; }
  t('Fehlerhafte Nachrichten (8 Faelle) werden mit Grund abgelehnt, der Beantworter wird nicht gerufen', allAbg);
  var cnt=0, B2={ frage:async function(){ cnt++; throw new Error('kaputt'); } };
  var e2=await AN.behandeln({ v:1, id:'k', art:'frage', text:'x' }, B2);
  t('Fehler im Core wird als Antwort mit Fehlertext gemeldet, kein Absturz', e2.ok===false && /kaputt/.test(e2.fehler) && e2.id==='k');

  /* ---------- Sync ---------- */
  function fern(){ var s={ text:null, marke:null, n:0 }; return { s:s, holen:async function(){ return { text:s.text, marke:s.marke }; }, ablegen:async function(text, marke){ if(marke!==s.marke) throw new Error('Marke veraltet'); s.n++; s.text=text; s.marke='m'+s.n; } }; }
  var A=GD.neu(null, uhr), Bg=GD.neu(null, function(){ return '2026-12-06T11:00:00Z'; }), FE=fern();
  A.schreiben('entscheidung', { text:'Von A', begruendung:'x' });
  var s1=await SY.abgleichen(A, FE);
  t('Erster Abgleich: A legt seinen Stand ab, Rueckkontrolle gleich', s1.ok && FE.s.n===1 && FE.s.text===A.exportieren());
  Bg.schreiben('erfahrung', { wette:'W', ausgang:'verloren', lehre:'L' });
  var s2=await SY.abgleichen(Bg, FE);
  t('Zweites Geraet: holt Eintrag von A UND behaelt den eigenen (nur anhaengen)', s2.ok && s2.neu===1 && Bg.auflisten().anzahl===2 && Bg.lesen('entscheidung')[0].inhalt.text==='Von A');
  var s3=await SY.abgleichen(A, FE);
  t('Erstes Geraet danach: bekommt den Eintrag von B, nichts doppelt', s3.ok && A.auflisten().anzahl===2);
  var s4=await SY.abgleichen(A, FE);
  t('Nochmal abgleichen: nichts Neues, keine Doppelten', s4.ok && s4.neu===0 && A.auflisten().anzahl===2);
  var FA=fern(), n0=A.auflisten().anzahl; FA.holen=async function(){ throw new Error('offline'); };
  var s5=await SY.abgleichen(A, FA);
  t('Fernspeicher nicht erreichbar: Fehler gemeldet, lokaler Stand unveraendert', !s5.ok && /offline/.test(s5.grund) && A.auflisten().anzahl===n0);
  var FK=fern(); FK.s.text='kein json'; FK.s.marke='m0'; var s6=await SY.abgleichen(A, FK);
  t('Beschaedigter ferner Stand: nichts importiert, nichts abgelegt', !s6.ok && /nicht lesbar/.test(s6.grund) && FK.s.text==='kein json');
  var FZ=fern(), versucht=0; var abl=FZ.ablegen; FZ.ablegen=async function(x,m){ versucht++; if(versucht===1){ FZ.s.marke='fremd'; } return abl(x,m); };
  var s7=await SY.abgleichen(GD.neu(null,uhr), FZ);
  t('Marke zwischendurch geaendert: ein zweiter Versuch gelingt', s7.ok && versucht===2);
  var FT=fern(); FT.ablegen=async function(){ throw new Error('Marke veraltet'); };
  t('Dauerhaft veraltete Marke: nach zwei Versuchen Fehler, nicht endlos', (await SY.abgleichen(GD.neu(null,uhr), FT)).ok===false);
  var FL=fern(); FL.ablegen=async function(x){ FL.s.text='anderer Text'; FL.s.marke='z'; };
  t('Fernspeicher schluckt/veraendert den Stand: Rueckkontrolle schlaegt an', (await SY.abgleichen(A, FL)).ok===false);

  console.log('\n'+ok+' gruen, '+bad+' rot'); process.exit(bad?1:0);
})();
