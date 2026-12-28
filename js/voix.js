// Composant « voix » : lit un texte à voix haute avec la synthèse vocale du téléphone.
window.Voix = (function () {
  let voixChoisie = null;

  function choisirVoix() {
    const toutes = speechSynthesis.getVoices();
    const lang = CONFIG.voixEspagnol.toLowerCase();
    voixChoisie = toutes.find(v => v.lang.toLowerCase() === lang)
      || toutes.find(v => v.lang.toLowerCase().startsWith('es'))
      || null;
  }

  if ('speechSynthesis' in window) {
    choisirVoix();
    speechSynthesis.onvoiceschanged = choisirVoix; // les voix arrivent parfois après le chargement
  }

  function disponible() { return 'speechSynthesis' in window; }
  function aVoixEspagnole() { return !!voixChoisie; }

  function dire(texte) {
    return new Promise((res, rej) => {
      if (!disponible()) return rej(new Error('Synthèse vocale non disponible.'));
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texte);
      u.lang = CONFIG.voixEspagnol;
      if (voixChoisie) u.voice = voixChoisie;
      u.rate = CONFIG.vitesseVoix;
      u.onend = () => res();
      u.onerror = (e) => rej(new Error('Erreur de voix : ' + e.error));
      speechSynthesis.speak(u);
    });
  }

  return { disponible, aVoixEspagnole, dire };
})();
