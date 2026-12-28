# Traducteur ES ⇄ FR : document de conception

## But
Une application sur téléphone Android pour parler avec une personne hispanophone :
1. **Espagnol → texte français.** J'appuie sur « Espagnol », la personne parle, j'appuie sur « Traduire » et je lis la traduction française à l'écran.
2. **Français → voix espagnole.** J'appuie sur « Français », je parle, j'appuie sur « Traduire et dire » et le téléphone dit la traduction en espagnol à voix haute.

## Choix technique
Une application web installable (PWA), ouverte dans Chrome sur Android puis ajoutée à l'écran d'accueil.
- Rien à compiler, pas de magasin d'applications, pas d'Android Studio.
- Hébergée gratuitement sur GitHub Pages, parce que le micro exige une page en https.
- Code en HTML, CSS et JavaScript simple, sans outil de construction.

Alternative écartée pour l'instant : une application Android native (Kotlin). Meilleure intégration, mais il faut Android Studio pour compiler et installer.

## Services utilisés
| Rôle | Service | Coût | Clé | Internet |
|---|---|---|---|---|
| Reconnaissance vocale | Web Speech API de Chrome (serveurs de Google) | Gratuit | Non | Oui |
| Traduction | MyMemory | Gratuit : 5 000 caractères/jour, 50 000 avec un courriel | Non | Oui |
| Traduction (option) | DeepL API Free | Gratuit jusqu'à 500 000 caractères/mois | Oui, et un relais | Oui |
| Voix espagnole | Synthèse vocale d'Android | Gratuit | Non | Non, si la voix est installée |

## Écran (un seul)
- En-tête : titre et ligne d'état (« Prêt », « J'écoute… », « Traduction… », « Je parle… », ou l'erreur).
- Carte 1, « Espagnol → texte français » : boutons « 🎤 Espagnol » et « ✔ Traduire », texte entendu en petit, traduction en gros.
- Carte 2, « Français → voix espagnole » : boutons « 🎤 Français » et « ✔ Traduire et dire », texte entendu, traduction, bouton « 🔊 Redire ».
- Bandeau jaune d'avertissement si le navigateur n'a pas la reconnaissance vocale ou s'il manque la voix espagnole.

## Fonctionnement
1. Appui sur un bouton micro : l'écoute démarre en continu, le bouton devient rouge, le texte s'affiche au fur et à mesure. Une seule écoute à la fois.
2. Si Chrome coupe l'écoute après un silence, l'application la relance seule jusqu'à l'appui sur « Traduire ».
3. Appui sur « Traduire » : fin de l'écoute, envoi du texte au service de traduction, en morceaux de moins de 480 caractères coupés aux fins de phrase.
4. Mode 2 seulement : la traduction est dite avec une voix espagnole, avec possibilité de la redire.

## Composants (un fichier chacun)
| Fichier | Rôle |
|---|---|
| `index.html` | Structure de l'écran |
| `style.css` | Apparence, gros boutons faciles à toucher |
| `js/config.js` | Réglages : langues, vitesse de voix, service de traduction |
| `js/reconnaissance.js` | Écoute du micro et texte reconnu |
| `js/traduction.js` | Appel à MyMemory ou au relais DeepL, découpage du texte |
| `js/voix.js` | Choix de la voix espagnole et lecture à voix haute |
| `js/app.js` | Liens entre boutons, écoute, traduction et voix |
| `manifest.webmanifest`, `icones/icone.svg` | Installation sur l'écran d'accueil |
| `sw.js` | Mise en cache de l'interface (pas des traductions) |

## Confidentialité
- La voix est envoyée aux serveurs de Google par Chrome pour être reconnue.
- Le texte est envoyé à MyMemory (ou DeepL) pour être traduit.
- Rien n'est enregistré par l'application elle-même.
