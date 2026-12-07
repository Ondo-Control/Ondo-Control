/* ===================================================================================
   ONDO CORE - Menue (Logik ohne Oberflaeche). Ondo sieht, traegt ein, korrigiert, loescht und aendert Regelwerte,
   ohne Befehle auswendig zu kennen. Alles laeuft ueber das Gedaechtnis (gedaechtnis.js) und die Regelpruefung (regeln.js).
   Regelwerte aendern: Ondos Wert wird als Praeferenz "regelwert:<id>" im Gedaechtnis gehalten, gegen die Grenzen der Regel
   geprueft und beim Lesen in den Text der Regeldatei eingesetzt. Die Datei REGELN.md selbst bleibt unveraendert.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('../regeln.js'));
  else wurzel.OndoMenue=fabrik(wurzel.OndoCoreRegeln);
})(this, function(RG){
  var PRE='regelwert:';
  function regelById(id){ var r=null; RG.REGELN.forEach(function(x){ if(x.id===id) r=x; }); return r; }
  /* neuester Wert je Regel aus dem Gedaechtnis; ungueltige werden ignoriert (Datei-Wert gilt) */
  function ueberschreibungen(g){
    var o={}; if(!g) return o;
    g.lesen('praeferenz').forEach(function(e){
      var n=String(e.inhalt.name); if(n.indexOf(PRE)!==0) return;
      var r=regelById(n.slice(PRE.length)); if(!r) return;
      var chk=pruef(r, e.inhalt.wert);
      if(chk.fehler) delete o[r.id]; else o[r.id]={ roh:String(e.inhalt.wert), wert:chk.wert, nr:e.id };
    });
    return o;
  }
  function pruef(r, roh){
    var t=String(roh).trim();
    if(r.art==='janein'){ var j=t.toLowerCase(); if(j==='ja') return { wert:true }; if(j==='nein') return { wert:false }; return { fehler:'erwartet ja oder nein' }; }
    var z=t.replace(/\s*(€|euro|%|prozent)\s*$/i,'').replace(',','.');
    if(!/^-?\d+(\.\d+)?$/.test(z)) return { fehler:'erwartet eine Zahl' };
    var n=Number(z);
    if(r.art==='ganz' && Math.floor(n)!==n) return { fehler:'erwartet eine ganze Zahl' };
    if(r.art==='wahl'){ if(r.werte.indexOf(n)<0) return { fehler:'erlaubt sind '+r.werte.join(', ') }; return { wert:n }; }
    if(n<r.min||n>r.max) return { fehler:'erlaubt ist '+r.min+' bis '+r.max };
    return { wert:n };
  }
  /* Text der Regeldatei mit Ondos gespeicherten Werten */
  function regelTextAngewendet(basis, g){
    var ue=ueberschreibungen(g), byNorm={};
    RG.REGELN.forEach(function(r){ if(ue[r.id]) byNorm[RG.norm(r.text)]=ue[r.id]; });
    return String(basis).split(/\r?\n/).map(function(zeile){
      var m=zeile.match(/^(\s*[-*]\s+)(.*)$/); if(!m) return zeile;
      var pos=m[2].lastIndexOf(':'); if(pos<0) return zeile;
      var o=byNorm[RG.norm(m[2].slice(0,pos))]; if(!o) return zeile;
      return m[1]+m[2].slice(0,pos)+': '+(typeof o.wert==='boolean'?(o.wert?'ja':'nein'):o.wert);
    }).join('\n');
  }
  /* Liste fuer die Anzeige: Regel, Wert jetzt, Standard, ob von Ondo geaendert */
  function regelListe(basis, g){
    var ue=ueberschreibungen(g), l=RG.lesen(regelTextAngewendet(basis, g), []);
    return RG.REGELN.map(function(r){ var w=l.werte&&Object.prototype.hasOwnProperty.call(l.werte,r.id)?l.werte[r.id]:r.std;
      return { id:r.id, text:r.text, wert:w, std:r.std, geaendert:!!ue[r.id], art:r.art, min:r.min, max:r.max, werte:r.werte }; });
  }
  function wertSetzen(g, id, roh){
    var r=regelById(id); if(!r) throw new Error('Regel unbekannt: '+id);
    var c=pruef(r, roh); if(c.fehler) throw new Error('"'+r.text+'": '+c.fehler+' (eingegeben: '+roh+')');
    return g.schreiben('praeferenz', { name:PRE+id, wert:String(roh).trim(), begruendung:'Ondo hat den Wert im Menue geaendert' });
  }
  function wertZuruecksetzen(g, id){
    var r=regelById(id); if(!r) throw new Error('Regel unbekannt: '+id);
    return g.schreiben('praeferenz', { name:PRE+id, wert:'ungueltig-zurueck', begruendung:'Ondo setzt auf den Wert der Regeldatei zurueck' });
  }
  /* neu eintragen: je Typ mit den Pflichtfeldern */
  function eintragen(g, typ, felder){ return g.schreiben(typ, felder); }
  /* Anzeige: Eintraege je Typ, neueste zuerst */
  function eintraege(g){ var a=g.lesen(); return a.slice().reverse().map(function(e){ return { nr:e.id, typ:e.typ, zeit:e.zeit, inhalt:e.inhalt, geaendert:e.geaendert||null }; }); }
  function speicherInfo(g){ var l=g.auflisten(), p=g.pruefen(); return { art:g.art(), anzahl:l.anzahl, nachTyp:l.nachTyp, pruefung:p }; }
  return { regelTextAngewendet:regelTextAngewendet, regelListe:regelListe, wertSetzen:wertSetzen, wertZuruecksetzen:wertZuruecksetzen, eintragen:eintragen, eintraege:eintraege, speicherInfo:speicherInfo, ueberschreibungen:ueberschreibungen };
});
