// Menu et pied de page du site Baobab (memes liens que le site actuel).
export const headerData = {
  links: [
    { text: 'Pourquoi Baobab ?', href: '/#pourquoi' },
    { text: 'Modules', href: '/#modules' },
    { text: 'Bao Mesh', href: '/#mesh' },
    { text: 'Expansion', href: '/#roadmap' },
    { text: 'À propos', href: '/about.html' },
    { text: 'Partenaires', href: '/partners.html' },
    { text: 'Carrières', href: '/careers.html' },
  ],
  actions: [{ text: 'Rejoindre la bêta', href: '/#rejoindre', variant: 'primary' as const }],
};

export const footerData = {
  links: [
    {
      title: 'Découvrir',
      links: [
        { text: 'Pourquoi Baobab ?', href: '/#pourquoi' },
        { text: "L'écosystème", href: '/#ecosysteme' },
        { text: 'Les six profils', href: '/#profils' },
        { text: 'Les modules', href: '/#modules' },
        { text: 'Bao Mesh, sans réseau', href: '/#mesh' },
        { text: 'Feuille de route', href: '/#roadmap' },
      ],
    },
    {
      title: 'Entreprise',
      links: [
        { text: 'À propos', href: '/about.html' },
        { text: 'Partenaires', href: '/partners.html' },
        { text: 'Carrières', href: '/careers.html' },
        { text: 'Contact', href: 'mailto:contact@baobabsuper.app' },
      ],
    },
    {
      title: 'Légal',
      links: [
        { text: 'Confidentialité', href: '/confidentialite.html' },
        { text: 'Rejoindre la bêta', href: '/#rejoindre' },
      ],
    },
  ],
  secondaryLinks: [],
  socialLinks: [],
  footNote: '© 2026 Speed Network SAS · Yaoundé · Cameroun · Tous droits réservés · contact@baobabsuper.app',
};
