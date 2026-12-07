const G=require('../core/model/gedaechtnis.js'), M=require('../core/model/menue.js'), RG=require('../core/regeln.js'), fs=require('fs');
const basis=fs.readFileSync(__dirname+'/../core/REGELN.md','utf8');
let ok=0,bad=0; function t(n,c){ if(c){ok++;} else {bad++; console.log('FEHLER:',n);} }
function wirft(f){ try{ f(); return null; }catch(e){ return e.message; } }
const g=G.neu(G.speicherAdapter());
// Eintragen, Loeschen mit stabilen Nummern
const a=g.schreiben('entscheidung',{text:'A',begruendung:'x'}), b=g.schreiben('entscheidung',{text:'B',begruendung:'x'}), c=g.schreiben('entscheidung',{text:'C',begruendung:'x'});
g.loeschen(b.id);
t('geloescht weg', g.lesen().length===2 && !g.lesen().some(e=>e.id===b.id));
t('Pruefung nach Loeschen sauber', g.pruefen().ok && g.pruefen().geprueft===2);
const d=g.schreiben('entscheidung',{text:'D',begruendung:'x'});
t('neue Nummer ohne Doppelung', d.id===4 && new Set(g.lesen().map(e=>e.id)).size===3);
// Aendern
g.aendern(a.id,{text:'A2',begruendung:'y'});
t('geaendert', g.lesen().find(e=>e.id===a.id).inhalt.text==='A2' && g.pruefen().ok);
t('Pflichtfeld beim Aendern', /Feld fehlt/.test(wirft(()=>g.aendern(a.id,{text:'x'}))||''));
t('unbekannte Nr', /gibt es nicht/.test(wirft(()=>g.loeschen(99))||''));
// Fremde Aenderung wird NICHT still zugedeckt
const ad=G.speicherAdapter(), h=G.neu(ad); h.schreiben('entscheidung',{text:'E',begruendung:'x'}); h.schreiben('entscheidung',{text:'F',begruendung:'x'});
const l=JSON.parse(ad.lesen('eintraege')); l[0].inhalt.text='FAELSCHUNG'; ad.schreiben('eintraege',JSON.stringify(l));
t('Fremdaenderung erkannt', !h.pruefen().ok);
t('Loeschen blockiert bei Abweichung', /Abweichung/.test(wirft(()=>h.loeschen(2))||''));
h.bestaetigen(); t('nach Bestaetigen sauber', h.pruefen().ok);
// Regelwerte
t('Standard aus Datei', M.regelListe(basis,g).find(r=>r.id==='maxEinsatz').wert===20);
M.wertSetzen(g,'maxEinsatz','5');
t('Wert gilt', M.regelListe(basis,g).find(r=>r.id==='maxEinsatz').wert===5 && M.regelListe(basis,g).find(r=>r.id==='maxEinsatz').geaendert);
t('Text ergibt gueltige Regeln', RG.lesen(M.regelTextAngewendet(basis,g),[]).ok && RG.lesen(M.regelTextAngewendet(basis,g),[]).werte.maxEinsatz===5);
t('zu hoch abgelehnt', /erlaubt ist/.test(wirft(()=>M.wertSetzen(g,'maxEinsatz','5000'))||''));
t('Sicherheit nur 90/95/99', /erlaubt sind/.test(wirft(()=>M.wertSetzen(g,'sicherheit','80'))||''));
M.wertSetzen(g,'echtesGeld','ja'); t('ja/nein', RG.lesen(M.regelTextAngewendet(basis,g),[]).werte.echtesGeld===true);
M.wertZuruecksetzen(g,'maxEinsatz'); t('Zuruecksetzen -> Datei', M.regelListe(basis,g).find(r=>r.id==='maxEinsatz').wert===20);
t('Eintraege neueste zuerst', M.eintraege(g)[0].nr>M.eintraege(g)[1].nr);
console.log(ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
