# -*- coding: utf-8 -*-
"""Builds data/fiction_clubs.js: real club and league names (sourced from Wikipedia,
CC BY-SA), fictional players, positions, shirt numbers and ratings on our own scale.
Nothing here comes from a squad database: only club/league names are real.
"""
import json, re, random, sys, os

ROOT = '/downloads/football3d'
src = open(os.path.join(ROOT, 'data/world_clubs.js'), encoding='utf-8').read()
REAL = json.loads(src[src.index('=') + 1:].rstrip().rstrip(';'))
WIKI = json.load(open('/tmp/wiki_clubs_final.json', encoding='utf-8'))

GROUP = {
 'eng1': 'en', 'eng2': 'en', 'eng3': 'en', 'sco1': 'en', 'usa1': 'en', 'cyp1': 'gr',
 'esp1': 'es', 'esp2': 'es', 'arg1': 'es', 'mex1': 'es', 'col1': 'es', 'ecu1': 'es',
 'chi1': 'es', 'uru1': 'es', 'per1': 'es',
 'ita1': 'it', 'ita2': 'it', 'bra1': 'pt', 'por1': 'pt',
 'ger1': 'de', 'ger2': 'de', 'aut1': 'de', 'sui1': 'de',
 'fra1': 'fr', 'fra2': 'fr', 'bel1': 'fr',
 'ned1': 'nl',
 'pol1': 'sl', 'cze1': 'sl', 'cro1': 'sl', 'svk1': 'sl', 'rou1': 'sl', 'hun1': 'hu',
 'den1': 'no', 'swe1': 'no',
 'gre1': 'gr', 'jpn1': 'jp', 'kor1': 'jp',
 'ksa1': 'ar', 'mar1': 'ar', 'alg1': 'ar',
}
FIRST = {
 'en': ['Jack', 'Harry', 'Owen', 'Callum', 'Lewis', 'Nathan', 'Ryan', 'Dean', 'Kyle', 'Joel', 'Aaron', 'Elliot', 'Mason', 'Connor', 'Bradley', 'Toby', 'Alfie', 'Reece'],
 'es': ['Mateo', 'Nico', 'Bruno', 'Iker', 'Adrián', 'Pablo', 'Sergi', 'Diego', 'Julián', 'Tomás', 'Franco', 'Lautaro', 'Emiliano', 'Rodrigo', 'Álvaro', 'Hugo', 'Marcos', 'Iván'],
 'it': ['Luca', 'Marco', 'Matteo', 'Andrea', 'Davide', 'Simone', 'Federico', 'Riccardo', 'Gianluca', 'Alessio', 'Lorenzo', 'Tommaso', 'Nicolò', 'Stefano', 'Dario', 'Pietro'],
 'de': ['Jonas', 'Leon', 'Finn', 'Lukas', 'Maximilian', 'Tim', 'Nico', 'Elias', 'Julian', 'Fabian', 'Marvin', 'Niklas', 'Tobias', 'Lennard', 'Simon', 'Felix'],
 'fr': ['Théo', 'Lucas', 'Enzo', 'Nathan', 'Hugo', 'Mathis', 'Yanis', 'Noah', 'Kilian', 'Amine', 'Rayan', 'Maxence', 'Clément', 'Bilal', 'Sacha', 'Ilan'],
 'pt': ['João', 'Pedro', 'Gabriel', 'Rafael', 'Vinícius', 'Caio', 'Diogo', 'Matheus', 'Bruno', 'Thiago', 'Guilherme', 'Felipe', 'André', 'Eduardo', 'Leandro', 'Murilo'],
 'nl': ['Sven', 'Bram', 'Daan', 'Luuk', 'Thijs', 'Ruben', 'Jesse', 'Stijn', 'Milan', 'Koen', 'Teun', 'Joost', 'Niels', 'Sem', 'Lars', 'Wout'],
 'sl': ['Jakub', 'Tomáš', 'Piotr', 'Marko', 'Filip', 'Mateusz', 'Ondřej', 'Luka', 'Adam', 'Kamil', 'Vojtěch', 'Miha', 'Bartosz', 'David', 'Ivan', 'Pavel'],
 'hu': ['Bence', 'Márk', 'Dávid', 'Zsolt', 'Attila', 'Gergő', 'Tamás', 'Levente', 'Ádám', 'Balázs', 'Krisztián', 'Nándor'],
 'no': ['Emil', 'Mikkel', 'Oliver', 'Magnus', 'Noah', 'Aksel', 'Viktor', 'Elias', 'Hugo', 'Sander', 'Linus', 'Jonas'],
 'gr': ['Nikos', 'Giorgos', 'Kostas', 'Dimitris', 'Vasilis', 'Panos', 'Stelios', 'Andreas', 'Christos', 'Thanasis', 'Manolis', 'Alexis'],
 'jp': ['Ren', 'Sota', 'Haruto', 'Kaito', 'Yuto', 'Riku', 'Sora', 'Takumi', 'Daichi', 'Kenta', 'Sho', 'Min-jun', 'Ji-ho', 'Seo-jun', 'Hyun-woo', 'Tae-yang'],
 'ar': ['Youssef', 'Karim', 'Omar', 'Bilal', 'Anas', 'Ziad', 'Hamza', 'Ilyes', 'Ayoub', 'Riad', 'Nabil', 'Fares', 'Mehdi', 'Salem', 'Tarek', 'Wael'],
}
LAST = {
 'en': ['Hollis', 'Bramley', 'Whitlock', 'Ferris', 'Ashdown', 'Penrose', 'Hargreave', 'Colby', 'Thorne', 'Merrick', 'Sedgwick', 'Winslow', 'Balfour', 'Carrow', 'Huxley', 'Drayton'],
 'es': ['Aguirre', 'Berrío', 'Cabrera', 'Delgado', 'Escobar', 'Fuentes', 'Gaitán', 'Herrera', 'Ibarra', 'Jaramillo', 'Lozano', 'Medina', 'Nogales', 'Ocampo', 'Paredes', 'Quiroga', 'Rivas', 'Sosa'],
 'it': ['Bellini', 'Caruso', 'Danesi', 'Ferraro', 'Gallo', 'Lombardi', 'Marchetti', 'Neri', 'Orsini', 'Pagni', 'Rinaldi', 'Sartori', 'Toscano', 'Vanni', 'Zanetti', 'Bruno'],
 'de': ['Achterberg', 'Baumann', 'Dressler', 'Eichhorn', 'Gerlach', 'Hofmann', 'Kellner', 'Lindner', 'Merkel', 'Neuhaus', 'Reinhardt', 'Schuster', 'Trautmann', 'Vogel', 'Wagner', 'Zimmer'],
 'fr': ['Beaulieu', 'Charbonneau', 'Delcourt', 'Ferrand', 'Gaudin', 'Hurel', 'Joubert', 'Lemoine', 'Marchand', 'Nogaret', 'Pellerin', 'Roussel', 'Sauvage', 'Thibault', 'Vasseur', 'Girard'],
 'pt': ['Almeida', 'Barroso', 'Cardoso', 'Dourado', 'Esteves', 'Fonseca', 'Guerra', 'Lins', 'Machado', 'Nogueira', 'Peixoto', 'Queiroz', 'Rezende', 'Sampaio', 'Teixeira', 'Vasconcelos'],
 'nl': ['Bakhuis', 'Coenen', 'Driessen', 'Evers', 'Groot', 'Hoekstra', 'Jansen', 'Kuipers', 'Lemmens', 'Meijer', 'Nieuwenhuis', 'Oosterhuis', 'Prins', 'Rietveld', 'Smit', 'Veenstra'],
 'sl': ['Bartoš', 'Cieślak', 'Doležal', 'Fiala', 'Grabowski', 'Horváth', 'Janků', 'Kovač', 'Lis', 'Marek', 'Novák', 'Ostrowski', 'Pavlík', 'Rybár', 'Šimek', 'Vrána'],
 'hu': ['Bartha', 'Csordás', 'Dénes', 'Erdélyi', 'Fekete', 'Gulyás', 'Hajdu', 'Illés', 'Kerekes', 'Lakatos', 'Molnár', 'Nagy'],
 'no': ['Aaberg', 'Berglund', 'Dahlin', 'Eklund', 'Fjeld', 'Gundersen', 'Halvorsen', 'Iversen', 'Jonsson', 'Karlsen', 'Lindqvist', 'Møller'],
 'gr': ['Andreadis', 'Chatzis', 'Dimopoulos', 'Fotakis', 'Georgiou', 'Hatzis', 'Iliadis', 'Kalogeris', 'Lambrou', 'Mavridis', 'Nikolaou', 'Petridis'],
 'jp': ['Sakamoto', 'Nakamura', 'Fujita', 'Hayashi', 'Kobayashi', 'Miyata', 'Ogawa', 'Sato', 'Takahashi', 'Yamada', 'Kim', 'Park', 'Choi', 'Jung', 'Kang', 'Yoon'],
 'ar': ['Benali', 'Chraibi', 'Daoudi', 'El Amrani', 'Fahmy', 'Ghali', 'Hamdi', 'Idrissi', 'Jaziri', 'Khalil', 'Mansour', 'Nasser', 'Rahmani', 'Sabri', 'Tazi', 'Zerrouki'],
}
POS = ['GK', 'GK', 'RB', 'CB', 'CB', 'LB', 'CB', 'RB', 'CM', 'DM', 'CM', 'AM', 'LW', 'RW', 'ST', 'ST', 'CM', 'LB']
KITS = ['#c8102e', '#1b3a6b', '#0b6e3a', '#f2a900', '#5b1a8a', '#e4572e', '#0f7f9c', '#8c1c13',
        '#2b2d42', '#f4f4f4', '#1d3557', '#6a994e', '#b5179e', '#3a0ca3', '#ff6b35', '#004e64',
        '#7f5539', '#264653', '#e9c46a', '#0d1b2a']


def base_strength(tier, lid):
    # our own scale, not derived from any market value
    t1 = 0.66 if lid in ('eng1', 'esp1', 'ita1', 'ger1', 'fra1') else 0.60
    return {1: t1, 2: 0.50, 3: 0.44}.get(tier, 0.55)


def gen_players(rng, g, strength, n=18):
    first, last = FIRST[g], LAST[g]
    used_nums, used_names, out = set(), set(), []
    nums = [1, 12] + [n for n in range(2, 40) if n not in (1, 12)]
    for i in range(n):
        pos = POS[i] if i < len(POS) else rng.choice(['CB', 'CM', 'ST'])
        num = nums[i] if i < len(nums) else rng.randint(40, 60)
        while num in used_nums:
            num = rng.randint(40, 60)
        used_nums.add(num)
        for _ in range(40):
            nm = rng.choice(first) + ' ' + rng.choice(last)
            if nm not in used_names:
                break
        used_names.add(nm)
        adj = {'GK': -3, 'CB': -2, 'LB': -1, 'RB': -1, 'DM': 0, 'CM': 1, 'AM': 2, 'LW': 2, 'RW': 2, 'ST': 3}[pos]
        rating = int(round(38 + strength * 58 + adj + rng.uniform(-4, 4)))
        rating = max(42, min(93, rating))
        out.append({'number': num, 'name': nm, 'pos': pos, 'rating': rating})
    return out


def main():
    rng = random.Random(20261205)
    real_by_id = {l['id']: l for l in REAL['leagues']}
    # arabic names we already had, by normalised english name
    ar_map = {}
    for l in REAL['leagues']:
        for c in l['clubs']:
            ar_map.setdefault(re.sub(r'[^a-z0-9]', '', c['en'].lower()), c['ar'])

    leagues, cid = [], 1000
    for lid, entry in WIKI.items():
        real = real_by_id.get(lid, {})
        g = GROUP.get(lid, 'en')
        tier = real.get('tier', 1)
        base = base_strength(tier, lid)
        clubs = []
        names = entry['clubs']
        for i, en in enumerate(names):
            cid += 1
            spread = (len(names) - i) / max(1, len(names))
            strength = round(min(0.96, max(0.34, base * (0.82 + 0.30 * spread) + rng.uniform(-0.03, 0.03))), 2)
            kit = {'shirt': KITS[cid % len(KITS)], 'shorts': '#ffffff' if cid % 3 else '#111827',
                   'socks': KITS[(cid * 7) % len(KITS)]}
            clubs.append({'id': 'w_%d' % cid, 'en': en,
                          'ar': ar_map.get(re.sub(r'[^a-z0-9]', '', en.lower()), en),
                          'strength': strength, 'kit': kit,
                          'players': gen_players(rng, g, strength)})
        leagues.append({'id': lid, 'code': real.get('code', lid.upper()), 'ar': real.get('ar', lid),
                        'en': real.get('en', entry.get('article', lid)), 'country': real.get('country', ''),
                        'tier': tier, 'clubs': clubs})

    nat = real_by_id.get('nat')
    if nat:
        clubs = []
        for i, c in enumerate(nat['clubs']):
            cid += 1
            strength = round(min(0.96, max(0.40, 0.52 + 0.42 * (len(nat['clubs']) - i) / len(nat['clubs']) + rng.uniform(-0.04, 0.04))), 2)
            clubs.append({'id': 'w_%d' % cid, 'en': c['en'], 'ar': c['ar'], 'strength': strength,
                          'kit': {'shirt': c['kit']['shirt'], 'shorts': c['kit']['shorts'], 'socks': c['kit']['socks']},
                          'players': gen_players(rng, 'ar' if c['en'] in ('Egypt', 'Morocco', 'Algeria', 'Tunisia', 'Senegal', 'Ivory Coast', 'Ghana') else 'en', strength, 20)})
        leagues.append({'id': 'nat', 'code': 'NAT', 'ar': nat['ar'], 'en': nat['en'], 'country': nat['country'], 'tier': 1, 'clubs': clubs})

    data = {'note': 'أسماء الأندية والبطولات حقيقية (ويكيبيديا CC BY-SA). اللاعبون والأرقام والتقييمات خيالية ومولدة داخل اللعبة، والتقييمات على مقياسنا الخاص وليست من أي قاعدة بيانات.',
            'leagues': leagues}
    out = 'var KF_WORLD=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'data/fiction_clubs.js'), 'w', encoding='utf-8').write(out)
    n = sum(len(l['clubs']) for l in leagues)
    p = sum(len(c['players']) for l in leagues for c in l['clubs'])
    print('leagues', len(leagues), 'clubs', n, 'players', p, 'bytes', len(out))


main()
