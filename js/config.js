// Réglages de l'application. Rien de secret ici : ce fichier est public sur GitHub Pages.
window.CONFIG = {
  langueFrancais: 'fr-FR',   // reconnaissance du français ('fr-CA' pour le Québec)
  vitesseVoix: 0.95,

  // Langues proposées dans les deux listes. code : reconnaissance et voix ; mm : code pour la traduction.
  langues: [
    { code: 'es-ES', mm: 'es', nom: 'Espagnol (Espagne)', court: 'Espagnol' },
    { code: 'es-US', mm: 'es', nom: 'Espagnol (Amérique latine)', court: 'Espagnol' },
    { code: 'en-US', mm: 'en', nom: 'Anglais (États-Unis)', court: 'Anglais' },
    { code: 'en-GB', mm: 'en', nom: 'Anglais (Royaume-Uni)', court: 'Anglais' },
    { code: 'pt-BR', mm: 'pt', nom: 'Portugais (Brésil)', court: 'Portugais' },
    { code: 'it-IT', mm: 'it', nom: 'Italien', court: 'Italien' },
    { code: 'de-DE', mm: 'de', nom: 'Allemand', court: 'Allemand' },
    { code: 'zh-CN', mm: 'zh-CN', nom: 'Chinois (mandarin)', court: 'Chinois' }
  ],
  langueParDefaut: 'es-ES',  // au premier lancement ; ensuite, le dernier choix est gardé sur le téléphone

  // Service de traduction : 'mymemory' (gratuit, sans clé) ou 'deepl' (clé requise, voir README).
  service: 'mymemory',

  // MyMemory : 5 000 caractères par jour sans courriel, 50 000 avec un courriel ici (facultatif).
  mymemoryCourriel: '',

  // DeepL : ne mettez PAS de clé ici, elle serait visible publiquement. Voir README, « À faire ».
  deeplProxy: ''
};
