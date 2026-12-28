// Composant « app » : relie les boutons et les listes de langues aux trois services.
(function () {
  const $ = (id) => document.getElementById(id);
  const etat = (t) => { $('etat').textContent = t; };
  const avertir = (t) => { const f = $('avertissement'); f.textContent = t; f.hidden = !t; };

  if (!Reconnaissance.disponible()) {
    avertir('La reconnaissance vocale ne marche pas dans ce navigateur. Ouvrez la page dans Chrome sur Android.');
    ['btn-es', 'btn-fr'].forEach(id => $(id).disabled = true);
  }

  // --- Choix des langues, gardé sur le téléphone pour la prochaine ouverture ---
  const CLE = { 1: 'traducteur.langue1', 2: 'traducteur.langue2' };
  const trouverLangue = (code) => CONFIG.langues.find(l => l.code === code) || CONFIG.langues[0];
  const lire = (n) => { try { return localStorage.getItem(CLE[n]); } catch (e) { return null; } };
  const garder = (n, code) => { try { localStorage.setItem(CLE[n], code); } catch (e) { /* stockage indisponible */ } };
  const langue = (n) => trouverLangue($('langue-' + n).value);

  [1, 2].forEach(n => {
    const liste = $('langue-' + n);
    CONFIG.langues.forEach(l => liste.add(new Option(l.nom, l.code)));
    liste.value = trouverLangue(lire(n) || CONFIG.langueParDefaut).code;
    liste.addEventListener('change', () => { garder(n, liste.value); afficherLangues(); verifierVoix(); });
  });

  function afficherLangues() {
    const l1 = langue(1), l2 = langue(2);
    const min = (t) => t.toLowerCase();
    $('titre-1').textContent = l1.court + ' → texte français';
    $('btn-es').textContent = '🎤 ' + l1.court;
    $('etiq-1-entendu').textContent = 'Entendu (' + min(l1.court) + ')';
    $('titre-2').textContent = 'Français → voix ' + min(l2.court);
    $('etiq-2-traduit').textContent = 'Traduction (' + min(l2.court) + ')';
  }

  function verifierVoix() {
    if (!Voix.disponible()) return;
    const l2 = langue(2);
    avertir(Voix.aVoix(l2.code) ? ''
      : 'Aucune voix ' + l2.court.toLowerCase() + ' trouvée. Dans Android : Paramètres > Synthèse vocale > installez cette langue.');
  }

  afficherLangues();

  let enCours = null; // une seule écoute à la fois

  function brancher({ bouton, boutonFin, liste, langueEcoute, sens, zoneEntendu, zoneTraduit, apres }) {
    const rec = Reconnaissance.disponible()
      ? Reconnaissance.creer(langueEcoute(), (texte, erreur) => {
          if (erreur) { etat(erreur); remettre(); return; }
          $(zoneEntendu).textContent = texte;
        })
      : null;

    function remettre() {
      $(bouton).classList.remove('ecoute');
      $(bouton).disabled = false;
      $(boutonFin).disabled = true;
      $(liste).disabled = false;
      enCours = null;
    }

    $(bouton).addEventListener('click', () => {
      if (enCours) return;
      enCours = bouton;
      $(zoneEntendu).textContent = '';
      $(zoneTraduit).textContent = '';
      $(bouton).classList.add('ecoute');
      $(bouton).disabled = true;
      $(boutonFin).disabled = false;
      $(liste).disabled = true; // pas de changement de langue pendant l'écoute
      etat('J\'écoute…');
      rec.demarrer(langueEcoute());
    });

    $(boutonFin).addEventListener('click', async () => {
      $(boutonFin).disabled = true;
      etat('Traduction…');
      const texte = await rec.arreter();
      remettre();
      $(zoneEntendu).textContent = texte;
      if (!texte) { etat('Rien entendu. Réessayez.'); return; }
      try {
        const { de, vers } = sens();
        const traduit = await Traduction.traduire(texte, de, vers);
        $(zoneTraduit).textContent = traduit;
        etat('Prêt');
        if (apres) await apres(traduit);
      } catch (e) {
        etat(e.message);
      }
    });
  }

  // Mode 1 : langue de l'autre personne entendue → français écrit
  brancher({ bouton: 'btn-es', boutonFin: 'btn-es-fin', liste: 'langue-1',
    langueEcoute: () => langue(1).code,
    sens: () => ({ de: langue(1).mm, vers: 'fr' }),
    zoneEntendu: 'es-entendu', zoneTraduit: 'es-traduit' });

  // Mode 2 : français dit → langue choisie, dite à voix haute
  let langueDite = langue(2).code;
  brancher({ bouton: 'btn-fr', boutonFin: 'btn-fr-fin', liste: 'langue-2',
    langueEcoute: () => CONFIG.langueFrancais,
    sens: () => ({ de: 'fr', vers: langue(2).mm }),
    zoneEntendu: 'fr-entendu', zoneTraduit: 'fr-traduit',
    apres: async (traduit) => {
      langueDite = langue(2).code;
      $('btn-redire').disabled = false;
      etat('Je parle…');
      try { await Voix.dire(traduit, langueDite); etat('Prêt'); } catch (e) { etat(e.message); }
    } });

  $('btn-redire').addEventListener('click', () => {
    const t = $('fr-traduit').textContent;
    if (t) Voix.dire(t, langueDite).catch(e => etat(e.message));
  });

  // Vérifie la voix un peu après le chargement (les voix arrivent en retard sur Android).
  setTimeout(verifierVoix, 1500);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
