# ONDO CORE - Wie oft rechnet tm_kaderwert.py einen fehlenden Marktwert als 0? (Befund ChatGPT 29.12.2026). Nur Zaehlung, aendert nichts:
# tm_kaderwert.py bleibt unveraendert, weil Versuch 17 an seinem Codestand haengt.
# Gezaehlt je Spiel mit Kaderwert (gleiche Regeln wie dort): Spieler der vorigen Startelf ohne Eintrag vor dem Spieltag; Kader mit weniger als elf Werten.
# Dazu die Wirkung: Wie anders waere der Wert mit der Regel des Betriebs (kaderwert.js: Mittel der uebrigen Elf, ab drei fehlenden kein Wert)?
# Aufruf: python3 -I core/data/tm_fehlwerte.py <ordner mit *.csv.gz> <GB1,ES1,...>
import gzip,csv,json,bisect,collections,datetime,math,sys
X,COMP=sys.argv[1],set(sys.argv[2].split(','))
def lies(n): return csv.DictReader(gzip.open(X+'/'+n,'rt',encoding='utf8'))
games={r['game_id']:r for r in lies('games.csv.gz') if r['competition_id'] in COMP and '2012-07-01'<=r['date']<'2026-08-01' and r['home_club_goals']!=''}
lin=collections.defaultdict(lambda:([],[])); spieler=set()
for r in lies('game_lineups.csv.gz'):
    if r['game_id'] in games: lin[(r['game_id'],r['club_id'])][0 if r['type']=='starting_lineup' else 1].append(r['player_id']); spieler.add(r['player_id'])
val=collections.defaultdict(list); null0=0
for r in lies('player_valuations.csv.gz'):
    if r['player_id'] in spieler and r['market_value_in_eur']:
        val[r['player_id']].append((r['date'],float(r['market_value_in_eur']))); null0+=float(r['market_value_in_eur'])==0
for v in val.values(): v.sort()
def wert(p,d):
    v=val.get(p,()); i=bisect.bisect_left(v,(d,-1.0))-1
    return v[i][1] if i>=0 and v[i][1]>0 else None
def tage(a,b): return (datetime.date.fromisoformat(b)-datetime.date.fromisoformat(a)).days
f=lambda a,b: math.log(a+1e6)-math.log(b+1e6)
jetag=collections.defaultdict(list)
for g in sorted(games.values(),key=lambda g:(g['date'],int(g['game_id']))): jetag[g['date']].append(g)
letzte={}; zahl=collections.Counter(); gesehen=collections.defaultdict(dict); jahr=collections.defaultdict(collections.Counter); land=collections.defaultdict(collections.Counter); ab=[]
for d in sorted(jetag):
    for g in jetag[d]:
        cl=(g['home_club_id'],g['away_club_id'])
        if all(zahl[c]>=5 for c in cl):
            fe=[]; w=[]; kl=False
            for c in cl:
                e=[wert(p,d) for p in letzte[c]]; fe.append(sum(x is None for x in e)); da=[x for x in e if x]; w.append((sum(da), sum(da)*11/len(da) if da else 0))
                kl|=sum(wert(p,d) is not None for p in {q for q,x in gesehen[c].items() if tage(x,d)<=90}|set(letzte[c]))<11
            j=int(d[:4])-(d[5:7]<'07')
            for z in (jahr[j],land[g['competition_id']],land['alle']):
                z['spiele']+=1; z['spieler']+=22; z['fehlt']+=sum(fe); z['eins']+=max(fe)>=1; z['ab3']+=max(fe)>=3; z['kader_unter_elf']+=kl
            if 1<=max(fe)<=2: ab.append(abs(f(w[0][0],w[1][0])-f(w[0][1],w[1][1])))
    for g in jetag[d]:
        for c in (g['home_club_id'],g['away_club_id']):
            S,B=lin.get((g['game_id'],c),([],[]))
            if len(S)==11: letzte[c]=S; zahl[c]+=1
            for p in S+B: gesehen[c][p]=d
def z(k,q): return '%-6s Spiele %6d  Spieler ohne Wert %5.2f %%  Spiele mit mind. 1 je Elf %5.1f %%  ab 3 je Elf %5.2f %%  Kader unter 11 Werten %5.2f %%'%(k,q['spiele'],100*q['fehlt']/q['spieler'],100*q['eins']/q['spiele'],100*q['ab3']/q['spiele'],100*q['kader_unter_elf']/q['spiele'])
for k in sorted(land): print(z(k,land[k]))
for k in sorted(jahr): print(z(str(k),jahr[k]))
print('Eintraege mit Wert 0 in der Quelle:',null0); ab.sort()
if ab: print('Abweichung zur Betriebsregel bei 1-2 fehlenden: Mittel %.3f, Median %.3f, 95 %% unter %.3f (Log-Einheiten)'%(sum(ab)/len(ab),ab[len(ab)//2],ab[int(.95*len(ab))]))
