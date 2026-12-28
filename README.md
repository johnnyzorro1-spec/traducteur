# Traducteur ES ⇄ FR

Application web pour Android : espagnol entendu → texte français, et français dit → espagnol à voix haute.
Voir `CONCEPTION.md` pour les écrans et les choix techniques.

## Installer (GitHub Pages, gratuit)
1. Sur GitHub, créez un dépôt **public**, par exemple `traducteur`. GitHub Pages gratuit demande un dépôt public.
2. Déposez-y tout le contenu de ce dossier, en gardant les sous-dossiers `js` et `icones`.
3. Dans le dépôt : **Settings > Pages > Source : Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
4. Après une ou deux minutes, la page est à l'adresse `https://VOTRE-NOM.github.io/traducteur/`.
5. Sur le téléphone, ouvrez cette adresse **dans Chrome**, puis menu ⋮ > **Ajouter à l'écran d'accueil**.

## Avant le premier test
- **Micro :** au premier appui, Chrome demande l'accès au micro. Répondez **Autoriser**.
- **Voix espagnole :** Android > Paramètres > (Système >) Langues > **Synthèse vocale** > moteur Google > installez la voix **espagnole**. Le nom exact du menu change selon le téléphone.
- **Accent :** dans `js/config.js`, `langueEspagnol` peut passer de `es-ES` à `es-MX`, `es-US` ou `es-DO` selon la personne.

## Tester
1. Appuyez sur **🎤 Espagnol**, faites parler quelqu'un en espagnol (ou une vidéo), puis **✔ Traduire** : le français s'affiche.
2. Appuyez sur **🎤 Français**, parlez, puis **✔ Traduire et dire** : le téléphone parle en espagnol. **🔊 Redire** répète.
3. Test hors ligne : en mode avion, l'écran s'ouvre mais la reconnaissance et la traduction ne marchent pas. C'est normal.

## Ce qui est fait
- L'écran complet, les deux modes et le bouton Redire.
- L'écoute continue, avec relance automatique si Chrome coupe après un silence.
- La traduction par MyMemory, sans clé, avec découpage des longs textes.
- La voix espagnole, avec avertissement si elle n'est pas installée.
- L'installation sur l'écran d'accueil et la mise en cache de l'interface.

## Ce qui n'a pas été testé
- **Rien n'a été essayé sur un vrai téléphone ni avec un vrai micro.** Seule la syntaxe JavaScript et le découpage du texte ont été vérifiés.
- L'appel réel à MyMemory n'a pas pu être testé d'ici, l'accès réseau étant bloqué.
- La relance automatique de l'écoute peut se comporter différemment selon la version de Chrome.
- Les limites de MyMemory (5 000 caractères par jour sans courriel) viennent de leur page, lue le 27 déc. 2026.

## Ce qui reste à faire
- **DeepL (meilleure traduction) :** la clé ne doit pas être mise dans le code, parce que la page est publique. Il faut un petit relais (par exemple une fonction Cloudflare Workers gratuite) qui garde la clé et reçoit `{ texte, de, vers }`. Mettre ensuite son adresse dans `deeplProxy` et `service: 'deepl'` dans `js/config.js`.
- Icônes PNG 192 et 512 px si Chrome refuse l'icône SVG à l'installation.
- Option : historique des phrases traduites, choix de l'accent depuis l'écran.
- Option : application Android native si la version web ne suffit pas.

## Pour Claude Code
Ce dossier est complet et autonome. Une session Claude Code peut le prendre tel quel pour le tester, ajouter le relais DeepL ou le convertir en application native.
