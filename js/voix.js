// Composant « voix » : lit un texte à voix haute avec la synthèse vocale du téléphone.
window.Voix = (function () {
  let toutes = [];
  function charger() { toutes = speechSynthesis.getVoices(); }

  if ('speechSynthesis' in window) {
    charger();
    speechSynthesis.onvoiceschanged = charger; // les voix arrivent parfois après le chargement
  }

  // Cherche la voix exacte (es-US), sinon une voix de la même langue (es-…).
  function trouver(langue) {
    const l = langue.toLowerCase().replace('_', '-');
    const base = l.split('-')[0];
    const norm = (v) => v.lang.toLowerCase().replace('_', '-');
    return toutes.find(v => norm(v) === l) || toutes.find(v => norm(v).split('-')[0] === base) || null;
  }

  function disponible() { return 'speechSynthesis' in window; }
  function aVoix(langue) { return !!trouver(langue); }

  function dire(texte, langue) {
    return new Promise((res, rej) => {
      if (!disponible()) return rej(new Error('Synthèse vocale non disponible.'));
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texte);
      u.lang = langue;
      const v = trouver(langue);
      if (v) u.voice = v;
      u.rate = CONFIG.vitesseVoix;
      u.onend = () => res();
      u.onerror = (e) => rej(new Error('Erreur de voix : ' + e.error));
      speechSynthesis.speak(u);
    });
  }

  return { disponible, aVoix, dire };
})();
