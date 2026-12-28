// Composant « reconnaissance vocale » : enveloppe la Web Speech API de Chrome.
// Écoute en continu jusqu'à ce qu'on appelle arreter(), puis renvoie tout le texte entendu.
window.Reconnaissance = (function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  function disponible() { return !!SR; }

  function creer(langue, surMiseAJour) {
    if (!SR) throw new Error('Reconnaissance vocale non disponible : utilisez Chrome sur Android.');
    const rec = new SR();
    rec.lang = langue;
    rec.continuous = true;        // ne s'arrête pas après la première phrase
    rec.interimResults = true;    // montre le texte au fur et à mesure
    rec.maxAlternatives = 1;

    let final = '';
    let provisoire = '';
    let actif = false;
    let resoudreFin = null;

    rec.onresult = (ev) => {
      provisoire = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) final += t + ' ';
        else provisoire += t;
      }
      surMiseAJour((final + provisoire).trim());
    };

    // Chrome Android coupe parfois l'écoute après un silence : on relance tant qu'on n'a pas appuyé sur « Traduire ».
    rec.onend = () => {
      if (actif) { try { rec.start(); } catch (e) { /* déjà relancé */ } return; }
      if (resoudreFin) resoudreFin((final + provisoire).trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === 'no-speech' || ev.error === 'aborted') return;
      actif = false;
      const messages = {
        'not-allowed': 'Micro refusé. Dans Chrome : icône à gauche de l\'adresse > Autorisations > Micro > Autoriser. Puis rechargez la page.',
        'service-not-allowed': 'Reconnaissance vocale bloquée. Ouvrez la page dans Chrome lui-même, pas dans une autre application.',
        'audio-capture': 'Aucun micro trouvé. Vérifiez que Chrome a le droit d\'utiliser le micro dans les réglages d\'Android.',
        'network': 'Pas de connexion Internet : la reconnaissance vocale en a besoin.'
      };
      surMiseAJour('', messages[ev.error] || ('Erreur micro : ' + ev.error));
    };

    return {
      demarrer(langueChoisie) { if (langueChoisie) rec.lang = langueChoisie; final = ''; provisoire = ''; actif = true; rec.start(); },
      arreter() {
        return new Promise((res) => { actif = false; resoudreFin = res; rec.stop(); });
      }
    };
  }

  return { disponible, creer };
})();
