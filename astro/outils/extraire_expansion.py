# -*- coding: utf-8 -*-
"""Reprend TELLE QUELLE la section « Roadmap » (phases + carte d'Afrique) du site actuel pour le site AstroWind.
- HTML : la section sans son en-tete (refait dans la page), classes d'apparition .fd retirees.
- CSS  : toutes les regles qui visent .rm-* (y compris dans les @media) + les @keyframes qu'elles utilisent.
Usage : python extraire_expansion.py <baobab-site> <baobab-astro>"""
import json
import re
import sys

site, astro = sys.argv[1], sys.argv[2]
h = open(f'{site}/index.html', encoding='utf-8').read()
a = h.index('<section id="roadmap">')
b = h.index('</section>', a)
sec = h[a:b]
# en-tete : textes gardes pour la page
intro = sec[sec.index('<div class="roadmap-intro'):sec.index('<!-- Timeline modules')]
chapeau = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.search(r'<p class="sbody">(.*?)</p>', intro, re.S).group(1))).strip()
corps = sec[sec.index('<!-- Timeline modules'):]
corps = re.sub(r'\s(fd\d?)(?=["\s])', '', corps)          # retire les classes d'apparition
corps = corps.replace('class=" ', 'class="')
open(f'{astro}/src/data/expansion.html', 'w', encoding='utf-8').write(corps)
json.dump({'chapeau': chapeau}, open(f'{astro}/src/data/expansion.json', 'w', encoding='utf-8'), ensure_ascii=False)

css = open(f'{site}/assets/css/site1.css', encoding='utf-8').read()


def blocs(s):
    """decoupe en blocs de premier niveau (selecteur, corps) avec appariement des accolades"""
    i, out = 0, []
    while i < len(s):
        j = s.find('{', i)
        if j < 0:
            break
        tete = s[i:j].strip()
        prof, k = 1, j + 1
        while prof and k < len(s):
            prof += {'{': 1, '}': -1}.get(s[k], 0)
            k += 1
        out.append((re.sub(r'/\*.*?\*/', '', tete, flags=re.S).strip(), s[j + 1:k - 1]))
        i = k
    return out


garde, anims = [], set()
for tete, corps_css in blocs(css):
    if tete.startswith('@media'):
        dedans = [f'{t}{{{c}}}' for t, c in blocs(corps_css) if 'rm-' in t]
        if dedans:
            garde.append(f'{tete}{{\n' + '\n'.join(dedans) + '\n}')
    elif not tete.startswith('@') and 'rm-' in tete:
        garde.append(f'{tete}{{{corps_css}}}')
for r in garde:
    anims.update(re.findall(r'animation(?:-name)?\s*:\s*([\w-]+)', r))
for tete, corps_css in blocs(css):
    m = re.match(r'@keyframes\s+([\w-]+)', tete)
    if m and m.group(1) in anims:
        garde.append(f'{tete}{{{corps_css}}}')
# memes couleurs que le site actuel, limitees a la section ; polices servies par Astro
racine = ('#roadmap{--b:#0F4C3F;--b3:#186C59;--bl:rgba(15,76,63,.18);--bs:rgba(15,76,63,.08);--g:#B8860B;--g3:#D9A426;'
          '--ink:#1A1915;--ink-2:#2B2A24;--ivory:#F6F1E7;--ivory-2:#EFE8D8;--line:rgba(26,25,21,.09);--muted:#6B6A5F;'
          '--muted-2:#9A9788;--paper:#FBF7EE;--plum:#6B2D5C;--sky:#1E6091;--success:#0F7A4A;--terra:#C2410C;}')
texte = '\n'.join(garde)
texte = texte.replace("'Fraunces',serif", 'var(--font-fraunces),serif').replace("'JetBrains Mono',monospace", 'var(--font-mono),monospace')
open(f'{astro}/src/styles/expansion.css', 'w', encoding='utf-8').write(
    '/* Repris tel quel de baobab-site/assets/css/site1.css (regles .rm-*), par outils/extraire_expansion.py */\n'
    + racine + '\n' + texte + '\n')
print('html', len(corps), 'car. | regles css', len(garde), '| animations', sorted(anims))
print('chapeau :', chapeau[:120])
print('variables css utilisees :', sorted(set(re.findall(r'var\((--[\w-]+)', '\n'.join(garde) + corps))))
