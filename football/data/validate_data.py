# Checks the shape of the world data and the names pack. Run from the project root: python3 data/validate_data.py [world_file.js] [pack.json]
import json, sys, re
wf = sys.argv[1] if len(sys.argv) > 1 else 'data/world_clubs.js'
pf = sys.argv[2] if len(sys.argv) > 2 else 'identity/real_names_text/pack.json'
bad = []
POS = {'GK','CB','LB','RB','DM','CM','AM','LW','RW','ST'}
def player(p, where):
    if not isinstance(p.get('name'), str) or not p['name'].strip(): bad.append(where + ': name')
    if p.get('pos') not in POS: bad.append(where + ': pos ' + str(p.get('pos')))
    if not isinstance(p.get('number'), int): bad.append(where + ': number')
    r = p.get('rating')
    if not isinstance(r, (int, float)) or not 30 <= r <= 99: bad.append(where + ': rating')
txt = open(wf, encoding='utf8').read()
W = json.loads(txt[txt.index('=') + 1:].rstrip().rstrip(';'))
ids = set(); n = 0
for lg in W['leagues']:
    for k in ('id', 'ar', 'en', 'country', 'clubs'):
        if k not in lg: bad.append('league ' + str(lg.get('id')) + ': ' + k)
    for c in lg['clubs']:
        n += 1; w = lg['id'] + '/' + c.get('id', '?')
        if c['id'] in ids: bad.append(w + ': duplicate id')
        ids.add(c['id'])
        if not c['id'].startswith('w_'): bad.append(w + ': id must start with w_')
        for k in ('ar', 'en', 'strength', 'kit'):
            if k not in c: bad.append(w + ': ' + k)
        if not 0 < c.get('strength', 0) <= 1: bad.append(w + ': strength')
        for k in ('shirt', 'shorts', 'socks'):
            if not re.match(r'^#[0-9a-fA-F]{6}$', c.get('kit', {}).get(k, '')): bad.append(w + ': kit ' + k)
        pl = c.get('players', [])
        if len(pl) < 11: bad.append(w + ': fewer than 11 players')
        if not any(p.get('pos') == 'GK' for p in pl): bad.append(w + ': no goalkeeper')
        nums = [p.get('number') for p in pl]
        if len(nums) != len(set(nums)): bad.append(w + ': duplicate shirt numbers')
        for i, p in enumerate(pl): player(p, w + '#' + str(i))
P = json.load(open(pf, encoding='utf8'))
for tid, t in P.get('teams', {}).items():
    if not t.get('name'): bad.append('pack ' + tid + ': name')
for tid, pl in P.get('players', {}).items():
    if len(pl) < 11: bad.append('pack ' + tid + ': fewer than 11 players')
    for i, p in enumerate(pl): player(p, 'pack ' + tid + '#' + str(i))
print('world clubs', n, 'pack teams', len(P.get('teams', {})), 'problems', len(bad))
for b in bad[:40]: print(' ', b)
sys.exit(1 if bad else 0)
