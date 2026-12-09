# Accueil du site Baobab (source Astro)

Source de la page d'accueil de https://baobabsuper.app, construite sur le modèle libre
AstroWind (licence MIT, voir `LICENSE.md`) avec Astro et Tailwind.

- Textes : `src/data/baobab.json` et `src/data/expansion.*`, extraits de l'ancien `index.html`
  par `outils/extraire_contenu.py` et `outils/extraire_expansion.py` (rien n'est réécrit à la main).
- Page : `src/pages/index.astro` (sections, styles, liste d'attente, effet 3D).
- Couleurs et polices : `src/components/CustomStyles.astro`, `astro.config.ts`.
- Écrans du produit : captures du prototype, dans `src/assets/images/baobab/`.

Publier :

```
npm ci            # une fois
npm run build     # produit dist/
./publier.sh      # copie la page compilée à la racine du site
```

Les autres pages (`about.html`, `partners.html`…) et `assets/` restent à la racine du dépôt.
