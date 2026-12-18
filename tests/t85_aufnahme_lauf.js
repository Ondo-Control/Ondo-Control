/* Lauf der Aufnahme (aufnahme_lauf.js): nur Quellen mit auf der Seite bestaetigter Lizenz, Download nur im Lauf, Zaehler der Versuche, Gegenproben. */
var u=require('./umgebung.js'), AL=require('../core/model/aufnahme_lauf.js'), fs=require('fs'), os=require('os'), path=require('path');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function liga(seed, info){
  var r=rnd(seed), T=[], i, st=[]; for(i=0;i<20;i++){ T.push('Team'+String.fromCharCode(65+i)+'x'); st.push(r()*2-1); }
  var kopf='Date,HomeTeam,AwayTeam,FTHG,FTAG,HS,AS', zeilen=[], core=[], id=0, tag=Date.UTC(2018,7,1);
  for(var saison=0;saison<6;saison++) for(var spt=0;spt<38;spt++){ for(var k=0;k<10;k++){
    var h=(k*2+spt)%20, g=(k*2+1+spt*3)%20; if(h===g) g=(g+1)%20;
    var d=new Date(tag+ (saison*300+spt*7)*86400000).toISOString().slice(0,10), diff=st[h]-st[g]+0.3, u1=r(), pH=1/(1+Math.exp(-(diff*1.6))), y=u1<pH*0.75?0:(u1<pH*0.75+0.25?1:2);
    var schuss1=info?Math.round(11+1.2*st[h]+6*r()):Math.round(11+6*r()), schuss2=info?Math.round(11+1.2*st[g]+6*r()):Math.round(11+6*r());
    var ds=d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
    zeilen.push([ds,T[h],T[g],y===0?1:0,y===2?1:0,schuss1,schuss2].join(','));
    core.push({ r:{ datum:d, heimKey:T[h].toLowerCase(), gastKey:T[g].toLowerCase(), id:'s'+(id++), rolle:(saison<4?'lernen':'pruefen') }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, y:y });
  } }
  return { csv:kopf+'\n'+zeilen.join('\n'), core:core };
}

var sk=function(n){ return [String(n||'').toLowerCase()]; };
var L=liga(5,true), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'aufn-'));
function suche(kand){ fs.writeFileSync(path.join(tmp,'suche.json'), JSON.stringify({ kandidaten:kand })); }
var geladen=[];
var hJ=async function(url){ if(/zenodo/.test(url)) return { files:[{ key:'spiele.csv', size:90000, links:{ self:'https://zenodo.org/records/1/files/spiele.csv' } },{ key:'readme.txt', size:10, links:{} },{ key:'gross.csv', size:99999999, links:{} }] }; if(/git\/trees/.test(url)) return { tree:[{ type:'blob', path:'daten/s.csv', size:5000 },{ type:'blob', path:'x.png', size:5 }] }; throw new Error('unbekannt'); };
var hT=async function(url){ geladen.push(url); return L.csv; };
var ctx={ zeilen:L.core, basis:[], stichtag:'2100-01-01', schluessel:sk };
var opt={ hier:tmp, kontext:ctx, holerJson:hJ, holerText:hT, training:{ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 } };
(async function(){
  u.block('Auswahl');
  var d1=await AL.dateienFinden('https://zenodo.org/records/123', hJ);
  u.pruef('Zenodo: nur .csv, nicht zu gross (99 MB abgelehnt)', d1.length===1 && d1[0].name==='spiele.csv');
  var d2=await AL.dateienFinden('https://github.com/a/b', hJ);
  u.pruef('GitHub: nur .csv aus dem Baum, Rohdatei-Adresse', d2.length===1 && /raw\.githubusercontent\.com\/a\/b\/HEAD\/daten\/s\.csv/.test(d2[0].url));
  u.pruef('Gegenprobe: Wikidata/unbekannte Quelle liefert keine Dateien', (await AL.dateienFinden('https://www.wikidata.org/wiki/Q1', hJ)).length===0);
  suche([{ name:'A', quelle:'https://zenodo.org/records/1', lizenz:'CC0', lizenzSeite:'nicht geprueft' },{ name:'B', quelle:'https://zenodo.org/records/2', lizenz:'CC BY-NC', lizenzSeite:'behauptete Lizenz steht nicht auf der Seite' }]);
  var r0=await AL.lauf(opt);
  u.pruef('Gegenprobe: ohne auf der Seite bestaetigte Lizenz wird NICHTS geladen', geladen.length===0 && r0.bericht.quellen.length===0 && /Keine Quelle/.test(r0.bericht.text));
  u.block('Aufnahme');
  suche([{ name:'Fussballdaten', quelle:'https://zenodo.org/records/1', lizenz:'CC0', lizenzSeite:'auf der Seite bestaetigt' }]);
  var r=await AL.lauf(opt);
  u.pruef('Bestaetigte Quelle: Datei geladen, Merkmal uebernommen, Zaehler = Zahl der Versuche', geladen.length===1 && r.bericht.angenommen>=1 && r.aufgenommen.versucheGesamt===r.bericht.angenommen+r.bericht.abgelehnt);
  var m=r.aufgenommen.merkmale[0];
  u.pruef('Eintrag nennt Quelle, Lizenz, Stand und nur Summenzahlen je Mannschaft', m && m.lizenz==='CC0' && m.quelle==='https://zenodo.org/records/1' && Object.keys(m.teamStand).length===20 && !JSON.stringify(r.aufgenommen).includes('01/08/2018'));
  u.pruef('Rohdatei steht nirgends im Ergebnis (kein Spielstand der CSV)', JSON.stringify(r).indexOf('TeamAx,TeamBx')<0 && fs.readdirSync(tmp).join()==='suche.json');
  fs.writeFileSync(path.join(tmp,'aufgenommen.json'), JSON.stringify(r.aufgenommen));
  var r2=await AL.lauf(opt);
  u.pruef('Zweiter Lauf auf gleichem Stand: Wiederholung im Pruefbuch, kein neuer Versuch, kein Doppeleintrag, Merkmal bleibt', r2.aufgenommen.versucheGesamt===r.aufgenommen.versucheGesamt && r2.aufgenommen.merkmale.length===r.aufgenommen.merkmale.length && r2.buch && r2.buch.versuche.length===1 && /Wiederholung/.test(JSON.stringify(r2.bericht)));
  u.block('Ausfall');
  var r3=await AL.lauf(Object.assign({}, opt, { holerText:async function(){ throw new Error('HTTP 503'); } }));
  u.pruef('Gegenprobe: Download faellt aus -> Bericht nennt es, Core laeuft weiter, nichts uebernommen', r3.bericht.fehlerSumme>=1 && r3.bericht.angenommen===0);
  var r4=await AL.lauf(Object.assign({}, opt, { holerJson:async function(){ throw new Error('HTTP 403'); } }));
  u.pruef('Gegenprobe: Dateiliste nicht abrufbar -> Fehler gezaehlt, kein Absturz', r4.bericht.fehlerSumme>=1);
  process.exit(u.bilanz()?1:0);
})();
