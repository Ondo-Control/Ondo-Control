/* ONDO CORE - Fachmodul Finanzen (Stufe 7). VORBEREITET, NICHT EINGESCHALTET (siehe core/FINANZEN.md).
   Der Fall-Bau und die Grundvorhersage stehen und sind mit erfundenen Testkursen geprueft. Es sind KEINE echten Kurse im Bestand:
   Ondo hat noch keine Datenquelle freigegeben, die Lizenzfrage (EZB: "unveraendert") ist offen. Darum bleibt bereit:false und der Eintrag
   im Fachmodul-Verzeichnis (fachmodul.js) fehlt bewusst. Einschalten = Ondos Ja + belegte Lizenz + diese Datei im Verzeichnis eintragen.

   Frage (Vorschlag aus FINANZEN.md, nicht entschieden): Faellt der Kurs in den naechsten 20 Handelstagen deutlich, bleibt er seitwaerts oder steigt er deutlich?
   Schwelle +-3 % ist ein Vorschlag (Parameter), keine Festlegung.
   Eingabe: reihen = [ { bereich:'Aktienindex DAX', punkte:[ { datum:'2020-01-02', kurs:13200.5 }, ... ] } ], je Reihe nach Datum sortiert.
   Jeder Fall nutzt nur Kurse bis zu SEINEM Tag. Die Grundquote nutzt nur Faelle, deren 20 Tage am Fallstag schon vorbei sind (kein Blick in die Zukunft). */
var HORIZONT=20, SCHWELLE=0.03;
var KLASSEN=['faellt deutlich','seitwaerts','steigt deutlich'];
var GRUNDVORHERSAGE={
  namen:['lnFaellt','lnSeitwaerts','lnSteigt'],
  merkmale:function(p){ return { lnFaellt:Math.log(Math.max(1e-6,p.faellt)), lnSeitwaerts:Math.log(Math.max(1e-6,p.seitwaerts)), lnSteigt:Math.log(Math.max(1e-6,p.steigt)) }; }
};
var MERKMALE={
  basis:GRUNDVORHERSAGE.namen.slice(),
  trend:['mom5','mom20'],            /* Kursaenderung (Log) der letzten 5 bzw. 20 Handelstage */
  schwankung:['vol20'],              /* Streuung der Tagesaenderungen der letzten 20 Tage */
  hoch:['abstandHoch60']             /* Abstand zum Hoechstkurs der letzten 60 Tage (Log, <= 0) */
};
var GRUPPEN=['trend','schwankung','hoch'];
var FELDER={
  bereich:function(r){ return r.bereich; },
  oberbereich:function(r){ return r.bereich; },
  zeitgruppe:function(r){ return r.zeitgruppe; }
};
FELDER.schnitte=[ { name:'bereich', text:'Anlageart ', wert:FELDER.bereich }, { name:'jahr', text:'Jahr ', wert:FELDER.zeitgruppe } ];

function klasse(rendite, schwelle){ return rendite<=-schwelle?0:(rendite>=schwelle?2:1); }
function startLernstand(){
  var n=GRUNDVORHERSAGE.namen, mw={}, sd={}, w=[];
  n.forEach(function(a,k){ mw[a]=0; sd[a]=1; w.push(n.map(function(b,i){ return i===k?1:0; })); });
  return { namen:n.slice(), standardisierung:{ mittel:mw, streuung:sd }, gewichte:w };
}
function faelleBauen(reihen, opt){
  opt=opt||{}; var h=opt.horizont||HORIZONT, s=opt.schwelle==null?SCHWELLE:opt.schwelle, aus=[];
  (reihen||[]).forEach(function(R){
    var P=(R.punkte||[]).filter(function(p){ return p && p.kurs>0; }), n=P.length, ln=P.map(function(p){ return Math.log(p.kurs); });
    for(var i=0;i<n;i++){ if(i>0 && P[i].datum<=P[i-1].datum) throw new Error('Reihe '+R.bereich+': Daten nicht streng aufsteigend bei '+P[i].datum); }
    var zaehl=[0,0,0];   /* Klassen der Faelle, deren Horizont am Tag i schon vorbei ist */
    for(var i=0;i<n;i++){
      var j=i-h; if(j>=0){ zaehl[klasse(ln[j+h]-ln[j], s)]++; }   /* Fall j wird erst an Tag j+h bekannt */
      if(i<60) continue;                                                      /* zu wenig Vorgeschichte */
      var tot=zaehl[0]+zaehl[1]+zaehl[2], p={ faellt:(zaehl[0]+1)/(tot+3), seitwaerts:(zaehl[1]+1)/(tot+3), steigt:(zaehl[2]+1)/(tot+3) };
      var x=GRUNDVORHERSAGE.merkmale(p);
      x.mom5=ln[i]-ln[i-5]; x.mom20=ln[i]-ln[i-20];
      var q=0, m=0; for(var k=i-19;k<=i;k++){ m+=ln[k]-ln[k-1]; } m/=20; for(var k2=i-19;k2<=i;k2++){ q+=Math.pow(ln[k2]-ln[k2-1]-m,2); } x.vol20=Math.sqrt(q/20);
      var hoch=-Infinity; for(var k3=i-59;k3<=i;k3++){ if(ln[k3]>hoch) hoch=ln[k3]; } x.abstandHoch60=ln[i]-hoch;
      var r={ id:R.bereich+'|'+P[i].datum, datum:P[i].datum, bereich:R.bereich, liga:R.bereich, zeitgruppe:P[i].datum.slice(0,4), saison:P[i].datum.slice(0,4), idx:i };
      /* r.liga/r.saison: der Kern liest an wenigen Stellen noch die Fussballnamen (siehe claude/ondo-core-kern-schnittstelle.md, Umbau-Schritte 3-4) */
      if(i+h>=n){ aus.push({ r:r, x:x, y:-1, kommend:true }); }
      else { aus.push({ r:r, x:x, y:klasse(ln[i+h]-ln[i], s) }); }
    }
  });
  return aus;
}
module.exports={
  name:'finanzen', bereit:false,
  grund:'Keine Datenquelle mit belegter Lizenz freigegeben. Fall-Bau mit erfundenen Testkursen geprueft; echte Kurse fehlen.',
  klassenNamen:KLASSEN, horizont:HORIZONT, schwelle:SCHWELLE,
  vergleich:['kaufen und halten','Grundquote'],
  felder:FELDER, grundvorhersage:GRUNDVORHERSAGE, startLernstand:startLernstand, merkmale:MERKMALE, gruppen:GRUPPEN, gruppenMitZusatz:GRUPPEN,
  faelleBauen:faelleBauen,
  datenKandidaten:[
    { name:'EZB-Referenzkurse', lizenz:'Weiterverwendung mit Quellenangabe, unveraendert (ESCB)', status:'Lizenzfrage vor Bau klaeren' },
    { name:'Kurse einzelner Aktien (freie Datensaetze)', lizenz:'meist unklar oder nicht-kommerziell', status:'nicht verwendbar ohne Beleg' }
  ]
};
