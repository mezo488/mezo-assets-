# fails when any team in teams.json has no real club name or fewer than 11 real players in the real-names pack. Run before every release that adds teams or leagues.
import json, sys
t = json.load(open('data/teams.json')); p = json.load(open('identity/real_names_text/pack.json'))
miss = [i for i in t if i not in p['teams'] or len(p['players'].get(i, [])) < 11]
dm = set(json.load(open('data/declared_missing.json'))['ids']) if __import__('os').path.exists('data/declared_missing.json') else set()
undeclared = [i for i in miss if i not in dm]
print('declared missing', len(miss) - len(undeclared), 'undeclared', len(undeclared))
print('teams', len(t), 'covered', len(t) - len(miss), 'missing', len(miss))
sys.exit(1 if undeclared else 0)
