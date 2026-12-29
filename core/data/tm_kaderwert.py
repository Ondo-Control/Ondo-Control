# ONDO CORE - Kaderwert je Spiel, nur mit Wissen VOR dem Spieltag (28.12.2026).
# Unterschied zu tm_aufstellung.py: Hier kommt die tatsaechliche Startelf des Spiels selbst NICHT vor, sie ist vorher unbekannt.
#   best  = Marktwert der elf teuersten Spieler, die in den letzten 90 Tagen im Spieltagskader standen
#   letzt = Marktwert der Startelf des vorigen Ligaspiels (die einfachste Vorhersage der naechsten Startelf)
# Je Spiel: Log-Unterschied Heim minus Gast; Marktwert eines Spielers = letzter Eintrag STRENG vor dem Spieltag; mindestens 5 Ligaspiele Vorgeschichte.
# Ergebnisse (th, tg) werden nur durchgereicht, keine Rechnung hier benutzt sie. Rohdaten kommen nicht ins Repo.
# Quelle: Transfermarkt-Datensatz (dcaribou/transfermarkt-datasets, CC0, Stand 6.7.2026, nicht mehr gepflegt), Bezug wie in tm_aufstellung.py.
# Aufruf: python3 -I core/data/tm_kaderwert.py <ordner mit *.csv.gz> <ausgabe.json> <GB1,ES1,...>
import gzip,csv,json,bisect,collections,datetime,math,sys
X,ziel,COMP=sys.argv[1],sys.argv[2],set(sys.argv[3].split(','))
def lies(n): return csv.DictReader(gzip.open(X+'/'+n,'rt',encoding='utf8'))
games={r['game_id']:r for r in lies('games.csv.gz') if r['competition_id'] in COMP and '2012-07-01'<=r['date']<'2026-08-01' and r['home_club_goals']!=''}
lin=collections.defaultdict(lambda:([],[])); spieler=set()
for r in lies('game_lineups.csv.gz'):
    if r['game_id'] in games: lin[(r['game_id'],r['club_id'])][0 if r['type']=='starting_lineup' else 1].append(r['player_id']); spieler.add(r['player_id'])
val=collections.defaultdict(list)
for r in lies('player_valuations.csv.gz'):
    if r['player_id'] in spieler and r['market_value_in_eur']: val[r['player_id']].append((r['date'],float(r['market_value_in_eur'])))
for v in val.values(): v.sort()
def wert(p,d):
    v=val.get(p,()); i=bisect.bisect_left(v,(d,-1.0))-1
    return v[i][1] if i>=0 else 0.0
def tage(a,b): return (datetime.date.fromisoformat(b)-datetime.date.fromisoformat(a)).days
jetag=collections.defaultdict(list)
for g in sorted(games.values(),key=lambda g:(g['date'],int(g['game_id']))): jetag[g['date']].append(g)
letzte={}; zahl=collections.Counter(); gesehen=collections.defaultdict(dict); out=[]
f=lambda a,b: math.log(a+1e6)-math.log(b+1e6)
for d in sorted(jetag):
    for g in jetag[d]:                      # erst alle Spiele des Tages rechnen ...
        o={'comp':g['competition_id'],'date':d,'home':g['home_club_name'],'away':g['away_club_name'],'homeId':g['home_club_id'],'awayId':g['away_club_id'],'th':int(g['home_club_goals']),'tg':int(g['away_club_goals'])}
        cl=(g['home_club_id'],g['away_club_id'])
        if all(zahl[c]>=5 for c in cl):
            b=[sum(sorted((wert(p,d) for p in {q for q,x in gesehen[c].items() if tage(x,d)<=90}|set(letzte[c])),reverse=True)[:11]) for c in cl]
            l=[sum(wert(p,d) for p in letzte[c]) for c in cl]
            o['best']=round(f(*b),4); o['letzt']=round(f(*l),4)
        out.append(o)
    for g in jetag[d]:                      # ... dann die Aufstellungen des Tages merken
        for c in (g['home_club_id'],g['away_club_id']):
            S,B=lin.get((g['game_id'],c),([],[]))
            if len(S)==11: letzte[c]=S; zahl[c]+=1
            for p in S+B: gesehen[c][p]=d
json.dump(out,open(ziel,'w'))
print('Spiele',len(out),'mit Kaderwert',sum('best' in o for o in out),dict(collections.Counter(o['comp'] for o in out if 'best' in o)))
