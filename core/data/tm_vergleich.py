# ONDO CORE - Letzter Stand des Transfermarkt-Bestands je Mannschaft (CC0), nur zum Abgleich mit Bzzoiro (29.12.2026).
# Je Verein der genannten Ligen: Spieler, die in den letzten 90 Tagen vor dem letzten Spiel der Liga im Spieltagskader standen, mit ihrem letzten Marktwert.
# Aufruf: python3 -I core/data/tm_vergleich.py <ordner mit *.csv.gz> <ausgabe.json> <GB1,ES1,...>
import gzip,csv,json,sys,collections,datetime
X,ziel,COMP=sys.argv[1],sys.argv[2],set(sys.argv[3].split(','))
def lies(n): return csv.DictReader(gzip.open(X+'/'+n,'rt',encoding='utf8'))
G={r['game_id']:r for r in lies('games.csv.gz') if r['competition_id'] in COMP and r['date']>='2025-07-01'}
ende={}
for g in G.values(): ende[g['competition_id']]=max(ende.get(g['competition_id'],''),g['date'])
ab={c:str(datetime.date.fromisoformat(d)-datetime.timedelta(90)) for c,d in ende.items()}
T=collections.defaultdict(dict)
for r in lies('game_lineups.csv.gz'):
    g=G.get(r['game_id'])
    if g and g['date']>=ab[g['competition_id']]: T[r['club_id']][r['player_id']]=r['player_name']
sp={p for t in T.values() for p in t}; W={}
for r in lies('player_valuations.csv.gz'):
    if r['player_id'] in sp and r['market_value_in_eur'] and (r['player_id'] not in W or r['date']>W[r['player_id']][0]): W[r['player_id']]=(r['date'],float(r['market_value_in_eur']))
json.dump({'stand':max(w[0] for w in W.values()),'vereine':{c:[[n,W[p][1],W[p][0]] for p,n in t.items() if p in W and W[p][1]>0] for c,t in T.items()}},open(ziel,'w'))
print('Vereine',len(T),'Spieler',len(sp),'mit Wert',len(W))
