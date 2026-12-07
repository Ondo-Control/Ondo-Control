/* Begruendung vom Core (Ondo 7.12.): bei Empfehlungen steht die Begruendung des Core aus selbst Geprueftem; der Text der KI ist gekennzeichnet und fliesst nicht in die Core-Begruendung. */
var AB=require('../core/model/askbrain.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function a0(x){ return Object.assign({ ergebnis:'Ich warte.', empfehlung:'abwarten', begruendung:'GEHEIMTEXT-DER-KI', chance:'c', quellenlage:'q', gegenargumente:['g'], risiken:['r'], alternativen:['n'], vertrauen:'MITTEL', vertrauenKI:'MITTEL', vertrauenGruende:['+ x'], nachgeprueft:false }, x||{}); }
var z=AB.anzeigen(a0());
t('Empfehlung, Core-Begruendung und Sichtweise der KI stehen getrennt', /Empfehlung: abwarten\n/.test(z) && /\nMeine Begruendung \(nur aus dem, was ich selbst geprueft habe\): /.test(z) && /\nSichtweise der KI \(ich habe nur ihre Zahlen geprueft\): GEHEIMTEXT-DER-KI/.test(z));
var cb=AB.coreBegruendung(a0());
t('Core-Begruendung enthaelt keinen Text der KI', cb.join(' ').indexOf('GEHEIMTEXT')<0 && cb.length>=4);
t('Ohne zweiten Weg steht das ehrlich da; mit zweitem Weg die Bestaetigung', /nicht bestaetigt/.test(AB.coreBegruendung(a0()).join(';')) && /dieselben Zahlen geliefert/.test(AB.coreBegruendung(a0({ nachgeprueft:true, vertrauen:'HOCH', vertrauenKI:'HOCH' })).join(';')));
t('Hat der Core das Vertrauen begrenzt, sagt er es', /die KI sagte HOCH, ich habe es begrenzt/.test(AB.coreBegruendung(a0({ vertrauenKI:'HOCH' })).join(';')));
t('Quote offen wird genannt; sonst steht nichts ueber die Quote', /Quote ist nicht geprueft/.test(AB.coreBegruendung(a0({ quoteOffen:true })).join(';')) && !/Quote/.test(AB.coreBegruendung(a0()).join(';')));
t('Regel-Hinweise werden gezaehlt; ohne Hinweis "keine Regel hat eingegriffen"', /2 Regel-Hinweise/.test(AB.coreBegruendung(a0({ regelHinweise:['a','b'] })).join(';')) && /keine Regel hat eingegriffen/.test(AB.coreBegruendung(a0()).join(';')));
t('Gegenprobe: Antwort ohne Empfehlung zeigt keine Begruendungszeilen', !/Meine Begruendung|Sichtweise der KI/.test(AB.anzeigen(a0({ empfehlung:undefined }))));
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
