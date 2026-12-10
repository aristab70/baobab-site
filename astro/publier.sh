#!/usr/bin/env bash
# Copie les pages compilees (dist/ : accueil, telecharger) a la racine du site, sans toucher aux autres pages.
set -euo pipefail
ici="$(cd "$(dirname "$0")" && pwd)"
racine="$(dirname "$ici")"
test -f "$ici/dist/index.html" || { echo "dist/ absent : lancer npm run build"; exit 1; }
rm -rf "$racine/_astro"
cp -r "$ici/dist/_astro" "$racine/_astro"
for f in index.html 404.html robots.txt sitemap-index.xml sitemap-0.xml; do
  cp "$ici/dist/$f" "$racine/$f"
done
# pages en dossier (servies a /<nom>/ par le frontal)
for d in telecharger; do
  test -f "$ici/dist/$d/index.html" || { echo "dist/$d absent"; exit 1; }
  rm -rf "$racine/$d"
  cp -r "$ici/dist/$d" "$racine/$d"
done
echo "publie dans $racine : index.html, 404.html, telecharger/, _astro/, robots.txt, sitemaps"
