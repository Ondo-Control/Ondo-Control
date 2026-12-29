/* ===================================================================================
   ONDO CORE - Tresor: Rohdaten verschluesselt ablegen (Befund ChatGPT, Auftrag Ondo 29.12.2026).
   Das Repository ist oeffentlich. Artefakte kann jeder mit einem GitHub-Konto herunterladen, und Zwischenspeicher sind fuer Laeufe aus fremden Kopien lesbar.
   Quoten (Odds API) und Bzzoiro-Rohdaten verlassen den Lauf deshalb nur noch verschluesselt: gzip, dann AES-256-GCM (jede Aenderung faellt beim Oeffnen auf).
   Schluessel: per HKDF aus einem GitHub-Secret abgeleitet, Umgebung TRESOR_SCHLUESSEL. Er steht nie in einer Datei, Ausgabe oder im Repo.
   Wird das Secret getauscht, laesst sich Altes nicht mehr oeffnen. Dann meldet der Tresor ok=0 und es wird NICHTS ueberschrieben oder neu begonnen.
   Aufruf: node core/data/tresor.js zu|auf --zweck bsd|quoten --von <ordner oder datei> --nach <ordner>      (schreibt ok=1|0 nach GITHUB_OUTPUT)
   =================================================================================== */
var fs=require('fs'), path=require('path'), crypto=require('crypto'), zlib=require('zlib');
var KOPF=Buffer.from('ONDOTR1\n'), ENDE='.enc', MIN=16;
function schluessel(geheim, zweck){ if(typeof geheim!=='string' || geheim.trim().length<MIN) throw new Error('Tresor: kein ausreichendes Secret'); return Buffer.from(crypto.hkdfSync('sha256', Buffer.from(geheim.trim()), Buffer.from('ondo-core-tresor-v1'), Buffer.from(String(zweck)), 32)); }
function verschluesseln(daten, k, name){ var iv=crypto.randomBytes(12), c=crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(name)); var t=Buffer.concat([c.update(zlib.gzipSync(daten)), c.final()]); return Buffer.concat([KOPF, iv, c.getAuthTag(), t]); }
function oeffnen(b, k, name){ var n=KOPF.length; if(b.length<n+28 || !b.subarray(0,n).equals(KOPF)) throw new Error('Tresor: keine Tresor-Datei'); var d=crypto.createDecipheriv('aes-256-gcm', k, b.subarray(n,n+12)); d.setAAD(Buffer.from(name)); d.setAuthTag(b.subarray(n+12,n+28)); return zlib.gunzipSync(Buffer.concat([d.update(b.subarray(n+28)), d.final()])); }
function dateien(von){ if(!fs.existsSync(von)) return []; if(fs.statSync(von).isFile()) return [von]; return fs.readdirSync(von).sort().map(function(f){ return path.join(von,f); }).filter(function(f){ return fs.statSync(f).isFile(); }); }
/* Alles aus 'von' verschluesselt nach 'nach'; jede Datei wird sofort zur Probe wieder geoeffnet. Rueckgabe: Zahl der Dateien */
function zu(von, nach, geheim, zweck){ var k=schluessel(geheim, zweck), l=dateien(von); if(l.length) fs.mkdirSync(nach,{ recursive:true });
  l.forEach(function(f){ var n=path.basename(f), d=fs.readFileSync(f), b=verschluesseln(d,k,n); if(!oeffnen(b,k,n).equals(d)) throw new Error('Tresor: Probe fehlgeschlagen'); fs.writeFileSync(path.join(nach,n+ENDE), b); }); return l.length; }
/* Alles oder nichts: erst jede Datei oeffnen, dann schreiben */
function auf(von, nach, geheim, zweck){ var l=dateien(von).filter(function(f){ return f.slice(-ENDE.length)===ENDE; }), k=schluessel(geheim, zweck); var o=l.map(function(f){ var n=path.basename(f).slice(0,-ENDE.length); return [n, oeffnen(fs.readFileSync(f),k,n)]; });
  fs.mkdirSync(nach,{ recursive:true }); o.forEach(function(x){ fs.writeFileSync(path.join(nach,x[0]), x[1]); }); return o.length; }
module.exports={ schluessel:schluessel, verschluesseln:verschluesseln, oeffnen:oeffnen, zu:zu, auf:auf };
if(require.main===module){
  var arg=function(n){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:null; }, was=process.argv[2], ok=1, n=0;
  try{ if(['bsd','quoten'].indexOf(arg('--zweck'))<0 || !arg('--von') || !arg('--nach')) throw new Error('Tresor: Aufruf unvollstaendig'); n=was==='zu'?zu(arg('--von'),arg('--nach'),process.env.TRESOR_SCHLUESSEL,arg('--zweck')):was==='auf'?auf(arg('--von'),arg('--nach'),process.env.TRESOR_SCHLUESSEL,arg('--zweck')):(function(){ throw new Error('Tresor: zu oder auf'); })();
    console.log('Tresor '+was+' ('+arg('--zweck')+'): '+n+' Datei(en).'); }
  catch(e){ ok=0; console.log('::warning::Tresor '+was+' nicht moeglich ('+(/^Tresor:/.test(e.message)?e.message:'falscher Schluessel oder beschaedigte Datei')+'). Nichts wird ueberschrieben.'); }
  if(process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'ok='+ok+'\nanzahl='+n+'\n');
}
