/* ===================================================================================
   ONDO CORE - Tresor: Rohdaten verschluesselt ablegen (Befund ChatGPT, Auftrag Ondo 29.12.2026).
   Das Repository ist oeffentlich. Artefakte kann jeder mit einem GitHub-Konto herunterladen, und Zwischenspeicher sind fuer Laeufe aus fremden Kopien lesbar.
   Quoten (Odds API) und Bzzoiro-Rohdaten verlassen den Lauf deshalb nur noch verschluesselt: gzip, dann AES-256-GCM (jede Aenderung faellt beim Oeffnen auf).
   Schluessel: per HKDF aus GitHub-Secrets abgeleitet, Umgebung TRESOR_SCHLUESSEL und TRESOR_SCHLUESSEL_2. Sie stehen nie in einer Datei, Ausgabe oder im Repo.
   Zwei Schluessel (29.12.2026, dauerhafte Aufbewahrung): Jede Datei hat ihren eigenen Zufallsschluessel; der ist fuer JEDES der beiden Secrets einmal eingepackt.
   Jedes Secret allein oeffnet die Datei. Wird eines getauscht, bleibt alles lesbar. Nur wenn beide gleichzeitig verloren gehen, ist der Inhalt verloren.
   Laesst sich nichts oeffnen, meldet der Tresor ok=0 und es wird NICHTS ueberschrieben oder neu begonnen. Das erste Format (ONDOTR1, ein Secret) bleibt lesbar.
   Aufruf: node core/data/tresor.js zu|auf --zweck bsd|quoten --von <ordner oder datei> --nach <ordner>      (schreibt ok=1|0 nach GITHUB_OUTPUT)
   =================================================================================== */
var fs=require('fs'), path=require('path'), crypto=require('crypto'), zlib=require('zlib');
var KOPF=Buffer.from('ONDOTR1\n'), ENDE='.enc', MIN=16;
function schluessel(geheim, zweck){ if(typeof geheim!=='string' || geheim.trim().length<MIN) throw new Error('Tresor: kein ausreichendes Secret'); return Buffer.from(crypto.hkdfSync('sha256', Buffer.from(geheim.trim()), Buffer.from('ondo-core-tresor-v1'), Buffer.from(String(zweck)), 32)); }
var KOPF2=Buffer.from('ONDOTR2\n');
function gcmZu(k, d, aad){ var iv=crypto.randomBytes(12), c=crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(aad)); var t=Buffer.concat([c.update(d), c.final()]); return Buffer.concat([iv, c.getAuthTag(), t]); }
function gcmAuf(k, b, aad){ var d=crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0,12)); d.setAAD(Buffer.from(aad)); d.setAuthTag(b.subarray(12,28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]); }
/* k: ein Schluessel oder eine Liste (jeder allein oeffnet) */
function verschluesseln(daten, k, name){ var l=[].concat(k), dk=crypto.randomBytes(32); return Buffer.concat([KOPF2, Buffer.from([l.length])].concat(l.map(function(q){ return gcmZu(q, dk, 'schluessel|'+name); }), [gcmZu(dk, zlib.gzipSync(daten), name)])); }
function oeffnen(b, k, name){
  var l=[].concat(k), n=KOPF.length, i, j, falsch=new Error('falscher Schluessel oder beschaedigte Datei');
  if(b.length>n+28 && b.subarray(0,n).equals(KOPF)){ for(i=0;i<l.length;i++) try{ return zlib.gunzipSync(gcmAuf(l[i], b.subarray(n), name)); }catch(e){} throw falsch; }
  if(b.length<n+1+60+28 || !b.subarray(0,n).equals(KOPF2)) throw new Error('Tresor: keine Tresor-Datei');
  var z=b[n], a=n+1, dk=null; for(i=0;i<z && !dk;i++) for(j=0;j<l.length && !dk;j++) try{ dk=gcmAuf(l[j], b.subarray(a+i*60, a+i*60+60), 'schluessel|'+name); }catch(e){}
  if(!dk) throw falsch; return zlib.gunzipSync(gcmAuf(dk, b.subarray(a+z*60), name));
}
/* geheim: ein Secret oder eine Liste. Das erste ist Pflicht; ein leeres zweites wird beim Oeffnen und Verschliessen uebergangen */
function alle(geheim, zweck){ var l=[].concat(geheim); return [schluessel(l[0], zweck)].concat(l.slice(1).filter(function(g){ return typeof g==='string' && g.trim().length>=MIN; }).map(function(g){ return schluessel(g, zweck); })); }
function dateien(von){ if(!fs.existsSync(von)) return []; if(fs.statSync(von).isFile()) return [von]; return fs.readdirSync(von).sort().map(function(f){ return path.join(von,f); }).filter(function(f){ return fs.statSync(f).isFile(); }); }
/* Alles aus 'von' verschluesselt nach 'nach'; jede Datei wird sofort zur Probe wieder geoeffnet. Rueckgabe: Zahl der Dateien */
function zu(von, nach, geheim, zweck){ var k=alle(geheim, zweck), l=dateien(von); if(l.length) fs.mkdirSync(nach,{ recursive:true });
  l.forEach(function(f){ var n=path.basename(f), d=fs.readFileSync(f), b=verschluesseln(d,k,n); if(!k.every(function(q){ return oeffnen(b,q,n).equals(d); })) throw new Error('Tresor: Probe fehlgeschlagen'); fs.writeFileSync(path.join(nach,n+ENDE), b); }); return l.length; }
/* Alles oder nichts: erst jede Datei oeffnen, dann schreiben */
function auf(von, nach, geheim, zweck){ var l=dateien(von).filter(function(f){ return f.slice(-ENDE.length)===ENDE; }), k=alle(geheim, zweck); var o=l.map(function(f){ var n=path.basename(f).slice(0,-ENDE.length); return [n, oeffnen(fs.readFileSync(f),k,n)]; });
  fs.mkdirSync(nach,{ recursive:true }); o.forEach(function(x){ fs.writeFileSync(path.join(nach,x[0]), x[1]); }); return o.length; }
/* Ein ganzer Ordner als EINE Tresor-Datei (fuer die dauerhafte Ablage, ablage.js) und zurueck. Aufbau vor dem Verschluesseln: 4 Byte Laenge, Verzeichnis als JSON, Inhalte. */
function paket(von, datei, geheim, zweck, zweiPflicht){ var k=alle(geheim, zweck), l=dateien(von), n=path.basename(datei).slice(0,-ENDE.length); if(datei.slice(-ENDE.length)!==ENDE) throw new Error('Tresor: Zielname ohne '+ENDE); if(!l.length) throw new Error('Tresor: nichts zu verpacken'); if(zweiPflicht && k.length<2) throw new Error('Tresor: zweiter Schluessel fehlt');
  var inh=l.map(function(f){ return fs.readFileSync(f); }), v=Buffer.from(JSON.stringify(l.map(function(f,i){ return [path.basename(f), inh[i].length]; }))), kopf=Buffer.alloc(4); kopf.writeUInt32BE(v.length); var d=Buffer.concat([kopf, v].concat(inh)), b=verschluesseln(d, k, n);
  if(!k.every(function(q){ return oeffnen(b,q,n).equals(d); })) throw new Error('Tresor: Probe fehlgeschlagen'); fs.mkdirSync(path.dirname(datei),{ recursive:true }); fs.writeFileSync(datei, b); return l.length; }
function auspacken(datei, nach, geheim, zweck){ var n=path.basename(datei).slice(0,-ENDE.length), d=oeffnen(fs.readFileSync(datei), alle(geheim, zweck), n), z=4+d.readUInt32BE(0), v=JSON.parse(d.subarray(4,z).toString('utf8')), o=v.map(function(q){ var t=d.subarray(z,z+q[1]); z+=q[1]; if(path.basename(q[0])!==q[0] || t.length!==q[1]) throw new Error('Tresor: Paket unvollstaendig'); return [q[0],t]; });
  fs.mkdirSync(nach,{ recursive:true }); o.forEach(function(x){ fs.writeFileSync(path.join(nach,x[0]), x[1]); }); return o.length; }
/* Zwei Ordner Datei fuer Datei per SHA-256 vergleichen; Fehler bei der kleinsten Abweichung */
function vergleichen(a, b){ var h=function(o){ return dateien(o).map(function(f){ return path.basename(f)+' '+crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); }); }, x=h(a), y=h(b); if(!x.length || x.join('\n')!==y.join('\n')) throw new Error('Tresor: Sicherung und Original sind nicht gleich ('+x.length+' und '+y.length+' Dateien)'); return x.length; }
module.exports={ paket:paket, auspacken:auspacken, vergleichen:vergleichen, schluessel:schluessel, verschluesseln:verschluesseln, oeffnen:oeffnen, zu:zu, auf:auf };
if(require.main===module){
  var arg=function(n){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:null; }, was=process.argv[2], ok=1, n=0, geh=[process.env.TRESOR_SCHLUESSEL,process.env.TRESOR_SCHLUESSEL_2];
  try{ if(['bsd','quoten'].indexOf(arg('--zweck'))<0 || !arg('--von') || !arg('--nach')) throw new Error('Tresor: Aufruf unvollstaendig'); n=was==='zu'?zu(arg('--von'),arg('--nach'),geh,arg('--zweck')):was==='auf'?auf(arg('--von'),arg('--nach'),geh,arg('--zweck')):was==='paket'?paket(arg('--von'),arg('--nach'),geh,arg('--zweck'),true):was==='auspacken'?auspacken(arg('--von'),arg('--nach'),geh,arg('--zweck')):was==='vergleich'?vergleichen(arg('--von'),arg('--nach')):(function(){ throw new Error('Tresor: zu, auf, paket, auspacken oder vergleich'); })();
    console.log('Tresor '+was+' ('+arg('--zweck')+'): '+n+' Datei(en).'); }
  catch(e){ ok=0; console.log('::warning::Tresor '+was+' nicht moeglich ('+(/^Tresor:/.test(e.message)?e.message:'falscher Schluessel oder beschaedigte Datei')+'). Nichts wird ueberschrieben.'); if(process.argv.indexOf('--streng')>=0) process.exitCode=1; }
  if(process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'ok='+ok+'\nanzahl='+n+'\n');
}
