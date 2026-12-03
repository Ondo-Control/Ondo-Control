/* ONDO CORE - Fachmodul Finanzen: ANGELEGT, NICHT GEBAUT (Stufe 7, siehe core/FINANZEN.md).
   Bewusst NICHT im Fachmodul-Verzeichnis eingetragen: ohne freigegebene Daten darf der Kern es nicht laden. */
module.exports={
  name:'finanzen', bereit:false,
  grund:'Keine Datenquelle mit belegter Lizenz freigegeben; Fachmodul nicht gebaut.',
  klassenNamen:['faellt deutlich','seitwaerts','steigt deutlich'],   /* Vorschlag, nicht entschieden */
  vergleich:['kaufen und halten','Grundquote'],
  datenKandidaten:[
    { name:'EZB-Referenzkurse', lizenz:'Weiterverwendung mit Quellenangabe, unveraendert (ESCB)', status:'Lizenzfrage vor Bau klaeren' },
    { name:'Kurse einzelner Aktien (freie Datensaetze)', lizenz:'meist unklar oder nicht-kommerziell', status:'nicht verwendbar ohne Beleg' }
  ],
  fallBauen:function(){ throw new Error('Fachmodul Finanzen ist nicht gebaut (core/FINANZEN.md)'); }
};
