/* ===================================================================================
   ONDO CORE - Champion und Challenger (Punkt 6 der Gesamtpruefung, 15.12.2026).
   Der Champion ist die Merkmalswahl, mit der der Core tippt. Die tagesaktuelle Wahl ist der Challenger.
   Reine Funktionen, kein Netz, keine Uhr. Regeln (feste Vorgabe, nicht ergebnisabhaengig):
     - Kein Champion vorhanden: die erste Wahl wird Champion.
     - Gleiche Wahl: Champion bleibt.
     - Andere Wahl: der Challenger ersetzt den Champion NUR, wenn er ihn ueber alle Zeitfenster zusammen mit mindestens der
       Huerde schlaegt UND in jedem Fenster vorn liegt. Ein schlechter Tag nimmt dem Champion nichts weg.
     - Der Champion wird auf das Grundmodell (keine Gruppe) zurueckgestuft, wenn er ueber alle Fenster mindestens die Huerde
       SCHLECHTER ist als das Grundmodell (gleiche Regel in die andere Richtung).
   =================================================================================== */
function gleich(a,b){ a=(a||[]).slice().sort(); b=(b||[]).slice().sort(); return a.length===b.length && a.every(function(x,i){ return x===b[i]; }); }
/* champion: null oder { gruppen:[], seit:'JJJJ-MM-TT' }; kandidat: [gruppen];
   vgl: Funktionen oder Werte, die nur bei Bedarf gebraucht werden:
        vgl.kandidatGegenChampion() -> { z, stabil }   (positiv = Kandidat besser)
        vgl.championGegenBasis()    -> { z }           (positiv = Champion besser als das Grundmodell) */
function entscheide(champion, kandidat, vgl, huerde, heute){
  kandidat=(kandidat||[]).slice();
  if(!champion) return { champion:{ gruppen:kandidat, seit:heute }, aktion:'erstes', grund:'noch kein Champion vorhanden, erste Wahl uebernommen' };
  if(gleich(champion.gruppen, kandidat)) return { champion:champion, aktion:'bleibt', grund:'Wahl unveraendert' };
  var kc=vgl.kandidatGegenChampion();
  if(kc.z>=huerde && kc.stabil) return { champion:{ gruppen:kandidat, seit:heute }, aktion:'ersetzt', grund:'Challenger schlaegt den Champion (z '+round(kc.z)+', Huerde '+huerde+', in jedem Fenster vorn)', vergleich:kc };
  if(champion.gruppen.length){
    var cb=vgl.championGegenBasis();
    if(cb.z<=-huerde) return { champion:{ gruppen:[], seit:heute }, aktion:'zurueckgestuft', grund:'Champion ist ueber alle Fenster deutlich schlechter als das Grundmodell (z '+round(cb.z)+')', vergleich:{ kandidatGegenChampion:kc, championGegenBasis:cb } };
    return { champion:champion, aktion:'bleibt', grund:'Challenger schlaegt den Champion nicht (z '+round(kc.z)+(kc.stabil?'':', nicht in jedem Fenster vorn')+'); Champion ist nicht deutlich schlechter als das Grundmodell (z '+round(cb.z)+')', vergleich:{ kandidatGegenChampion:kc, championGegenBasis:cb } };
  }
  return { champion:champion, aktion:'bleibt', grund:'Challenger schlaegt den Champion nicht (z '+round(kc.z)+(kc.stabil?'':', nicht in jedem Fenster vorn')+')', vergleich:{ kandidatGegenChampion:kc } };
}
function round(x){ return Math.round(x*100)/100; }
module.exports={ entscheide:entscheide, gleich:gleich };
