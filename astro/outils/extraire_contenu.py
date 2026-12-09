# -*- coding: utf-8 -*-
"""Extrait les TEXTES du site actuel (index.html) vers src/data/baobab.json du nouveau site AstroWind.
Les textes sont repris a l'identique : on ne reecrit rien de memoire.
Usage : python extraire_contenu.py <index.html source> <baobab.json cible>"""
import html
import json
import re
import sys

src, cible = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()


def txt(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def bloc(debut, fin):
    a = h.index(debut)
    return h[a:h.index(fin, a)]


def premiere_phrase(s):
    m = re.match(r'(.+?[.!?])(\s|$)', s)
    return m.group(1) if m else s


out = {}

# --- piliers
piliers = []
for m in re.finditer(r'<div class="pillar [^"]*">(.*?)<div class="pillar-tags">(.*?)</div>\s*</div>', h, re.S):
    corps, tags = m.group(1), m.group(2)
    titre = txt(re.search(r'class="pillar-title">(.*?)</div>', corps, re.S).group(1))
    realite = txt(re.search(r'class="pillar-why"><span class="pillar-lbl">La réalité</span><p>(.*?)</p>', corps, re.S).group(1))
    reponse = txt(re.search(r'class="pillar-desc">(.*?)</div>', corps, re.S).group(1))
    piliers.append({'titre': titre, 'realite': realite, 'reponse': reponse, 'reponse_courte': premiere_phrase(reponse),
                    'tags': [txt(t) for t in re.findall(r'<span class="ptag">(.*?)</span>', tags)]})
assert len(piliers) == 8, len(piliers)
out['piliers'] = piliers


# --- portes et profils
def cartes(debut, fin):
    b = bloc(debut, fin)
    res = []
    for m in re.finditer(r'<article class="porte[^"]*">(.*?)</article>', b, re.S):
        c = m.group(1)
        lien = re.search(r'<a class="porte-lien" href="([^"]+)">(.*?)</a>', c, re.S)
        res.append({
            'pour': txt(re.search(r'class="porte-pour">(.*?)</span>', c, re.S).group(1)),
            'nom': txt(re.search(r'class="porte-nom">(.*?)</h3>', c, re.S).group(1)),
            'realite': txt(re.sub(r'<span class="pillar-lbl">.*?</span>', '', re.search(r'class="porte-why">(.*?)</p>', c, re.S).group(1))),
            'reponse': txt(re.sub(r'<span class="pillar-lbl[^"]*">.*?</span>', '', re.search(r'class="porte-ans">(.*?)</p>', c, re.S).group(1))),
            'lien': {'href': lien.group(1), 'texte': txt(lien.group(2)).rstrip(' →')} if lien else None,
        })
    return res


out['portes'] = cartes('id="ecosysteme"', 'id="profils"')
out['profils'] = cartes('id="profils"', 'id="partis-pris"')
assert len(out['portes']) == 8 and len(out['profils']) == 6

# --- entetes de blocs (kicker, titre, chapeau) tels qu'au site
def entete(debut):
    b = h[h.index(debut):]
    return {'kicker': txt(re.search(r'class="portes-kicker">(.*?)</span>', b, re.S).group(1)),
            'titre_html': re.search(r'class="portes-title">(.*?)</h2>', b, re.S).group(1).strip(),
            'chapeau': txt(re.search(r'class="portes-lead">(.*?)</p>', b, re.S).group(1))}


out['entete_portes'] = entete('id="ecosysteme"')
out['entete_profils'] = entete('id="profils"')
out['entete_partis'] = entete('id="partis-pris"')
out['note_portes'] = txt(re.search(r'id="ecosysteme".*?class="portes-etat">(.*?)</p>', h, re.S).group(1))
out['entete_pourquoi'] = {'kicker': 'Pourquoi Baobab ?', 'titre': 'Huit piliers.', 'titre_em': 'Un écosystème complet.', 'chapeau': txt(re.search(r'id="pourquoi".*?<p[^>]*>(.*?)</p>', h, re.S).group(1))}
out['note_profils'] = txt(re.search(r'id="profils".*?class="portes-etat">(.*?)</p>', h, re.S).group(1))

# --- partis pris
partis = []
for m in re.finditer(r'<article class="parti">(.*?)</article>', bloc('id="partis-pris"', '<!-- ── HOW IT WORKS'), re.S):
    c = m.group(1)
    partis.append({
        'titre': txt(re.search(r'class="parti-titre">(.*?)</h3>', c, re.S).group(1)),
        'promesse': txt(re.search(r'class="parti-promesse">(.*?)</p>', c, re.S).group(1)),
        'realite': txt(re.sub(r'<span class="pillar-lbl">.*?</span>', '', re.search(r'class="porte-why">(.*?)</p>', c, re.S).group(1))),
        'preuves': [{'nom': txt(n), 'texte': txt(t).lstrip(': ').strip()} for n, t in re.findall(r'<li><b>(.*?)</b>(.*?)</li>', c, re.S)],
    })
assert len(partis) == 3
out['partis'] = partis

# --- modules par univers
onglets = dict(re.findall(r'<button class="mod-tab[^"]*" data-cat="([a-z]+)" role="tab"[^>]*>([^<]+)<span', h))
onglets.pop('all', None)
univers = {k: {'cle': k, 'nom': v.strip(), 'modules': []} for k, v in onglets.items()}
for m in re.finditer(r'<div class="mod-tile" data-cat="([a-z]+)">(.*?)</div></div>', h, re.S):
    pass
for m in re.finditer(r'<div class="mod-tile" data-cat="([a-z]+)">.*?class="mod-tile-name">(.*?)</div></div><div class="mod-tile-why">(.*?)</div><div class="mod-tile-desc">(.*?)</div>', h, re.S):
    univers[m.group(1)]['modules'].append({'nom': txt(m.group(2)), 'parce': txt(m.group(3)), 'fonction': txt(m.group(4))})
assert sum(len(u['modules']) for u in univers.values()) == 44
out['univers'] = list(univers.values())

# --- comment ca marche
b = bloc('id="comment"', '</section>')
out['etapes'] = [{'titre': txt(t), 'texte': txt(d)} for t, d in re.findall(r'class="step-title">(.*?)</div>\s*<div class="step-desc">(.*?)</div>', b, re.S)]

# --- Bao Mesh
b = bloc('id="mesh"', '</section>')
tete = [t for t in re.sub(r'<[^>]+>', '|', b[b.index('>') + 1:b.index('mesh-feats')]).split('|') if t.strip()]
out['mesh'] = {'kicker': txt(tete[0]), 'titre': txt(tete[1]), 'titre_em': txt(tete[2]), 'chapeau': txt(tete[3]),
               'points': [{'titre': txt(t), 'texte': txt(d)} for t, d in re.findall(r'<div class="mf[^"]*">.*?<h4[^>]*>(.*?)</h4><p[^>]*>(.*?)</p>', b, re.S)]}

# --- hero
b = bloc('class="hero"', '</section>')
out['hero'] = {'tagline': txt(re.search(r'class="hero-tagline">(.*?)</div>', b, re.S).group(1)),
               'sous_titre': txt(re.search(r'class="hero-sub[^"]*">(.*?)</p>', b, re.S).group(1)) if re.search(r'class="hero-sub', b) else ''}

json.dump(out, open(cible, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('piliers', len(piliers), '| portes', len(out['portes']), '| profils', len(out['profils']), '| partis', len(partis),
      '| univers', [(u['nom'], len(u['modules'])) for u in out['univers']], '| etapes', len(out['etapes']),
      '| mesh', len(out['mesh']['points']), repr(out['mesh']['titre'])[:60], '| hero', repr(out['hero']['sous_titre'])[:60])
