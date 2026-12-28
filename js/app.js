// Composant « app » : relie les boutons aux trois services.
(function () {
  const $ = (id) => document.getElementById(id);
  const etat = (t) => { $('etat').textContent = t; };
  const avertir = (t) => { const f = $('avertissement'); f.textContent = t; f.hidden = !t; };

  if (!Reconnaissance.disponible()) {
    avertir('La reconnaissance vocale ne marche pas dans ce navigateur. Ouvrez la page dans Chrome sur Android.');
    ['btn-es', 'btn-fr'].forEach(id => $(id).disabled = true);
  }

  let enCours = null; // une seule écoute à la fois

  function brancher({ bouton, boutonFin, langueEcoute, de, vers, zoneEntendu, zoneTraduit, apres }) {
    const rec = Reconnaissance.disponible()
      ? Reconnaissance.creer(langueEcoute, (texte, erreur) => {
          if (erreur) { etat(erreur); remettre(); return; }
          $(zoneEntendu).textContent = texte;
        })
      : null;

    function remettre() {
      $(bouton).classList.remove('ecoute');
      $(bouton).disabled = false;
      $(boutonFin).disabled = true;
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
      etat('J\'écoute…');
      rec.demarrer();
    });

    $(boutonFin).addEventListener('click', async () => {
      $(boutonFin).disabled = true;
      etat('Traduction…');
      const texte = await rec.arreter();
      remettre();
      $(zoneEntendu).textContent = texte;
      if (!texte) { etat('Rien entendu. Réessayez.'); return; }
      try {
        const traduit = await Traduction.traduire(texte, de, vers);
        $(zoneTraduit).textContent = traduit;
        etat('Prêt');
        if (apres) await apres(traduit);
      } catch (e) {
        etat(e.message);
      }
    });
  }

  // Mode 1 : espagnol entendu → français écrit
  brancher({ bouton: 'btn-es', boutonFin: 'btn-es-fin', langueEcoute: CONFIG.langueEspagnol,
    de: 'es', vers: 'fr', zoneEntendu: 'es-entendu', zoneTraduit: 'es-traduit' });

  // Mode 2 : français dit → espagnol parlé
  brancher({ bouton: 'btn-fr', boutonFin: 'btn-fr-fin', langueEcoute: CONFIG.langueFrancais,
    de: 'fr', vers: 'es', zoneEntendu: 'fr-entendu', zoneTraduit: 'fr-traduit',
    apres: async (traduit) => {
      $('btn-redire').disabled = false;
      etat('Je parle…');
      try { await Voix.dire(traduit); etat('Prêt'); } catch (e) { etat(e.message); }
    } });

  $('btn-redire').addEventListener('click', () => {
    const t = $('fr-traduit').textContent;
    if (t) Voix.dire(t).catch(e => etat(e.message));
  });

  // Vérifie la voix espagnole un peu après le chargement (les voix arrivent en retard sur Android).
  setTimeout(() => {
    if (Voix.disponible() && !Voix.aVoixEspagnole()) {
      avertir('Aucune voix espagnole trouvée. Dans Android : Paramètres > Synthèse vocale > installez l\'espagnol.');
    }
  }, 1500);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
