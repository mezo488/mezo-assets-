# usage: python3 data/merge_real.py PLAYERS.json NAMES.json ID_PREFIX [SOURCE_URL ...]
# PLAYERS.json: {key:{players:[{number,name,pos,rating}],total}}  NAMES.json: {key:[ar,short,en]}
# Assigns real clubs to the team ids that start with ID_PREFIX and are not yet in the pack, strongest id gets the highest total value.
import json, sys
pl = json.load(open(sys.argv[1])); nm = json.load(open(sys.argv[2])); pre = sys.argv[3]; srcs = sys.argv[4:]
P = json.load(open('identity/real_names_text/pack.json')); T = json.load(open('data/teams.json'))
ids = sorted([i for i in T if i.startswith(pre) and i not in P['teams']], key=lambda i: -T[i]['strength'])
ks = sorted(pl, key=lambda k: -pl[k]['total'])
assert len(ks) <= len(ids), (len(ks), len(ids))
for i, k in zip(ids, ks):
    ar, sh, en = nm[k]
    P['teams'][i] = {'name': ar, 'short': sh, 'en': en, 'kit': T[i]['kit']}
    P['players'][i] = pl[k]['players']
for s in srcs:
    if s not in P['sources']: P['sources'].append(s)
json.dump(P, open('identity/real_names_text/pack.json', 'w'), ensure_ascii=False, indent=1)
open('data/real_names.js', 'w', encoding='utf8').write('var KF_REAL_NAMES=' + json.dumps(P, ensure_ascii=False) + ';')
print('assigned', len(ks), 'of', len(ids), 'free ids')
