// Composant « traduction » : envoie le texte au service choisi dans config.js.
window.Traduction = (function () {
  const LIMITE_MYMEMORY = 480; // MyMemory refuse les requêtes de plus de 500 octets environ

  // Coupe un long texte en morceaux aux fins de phrase.
  function decouper(texte, max) {
    const phrases = texte.match(/[^.!?¿¡]+[.!?]*\s*/g) || [texte];
    const morceaux = [];
    let courant = '';
    for (const p of phrases) {
      if ((courant + p).length > max && courant) { morceaux.push(courant); courant = ''; }
      courant += p;
    }
    if (courant) morceaux.push(courant);
    return morceaux;
  }

  // MyMemory mélange des traductions écrites par n'importe qui (souvent fausses pour les phrases courtes)
  // et sa traduction automatique. On prend la traduction automatique (« MT! ») quand elle existe.
  const normaliser = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

  function choisirMyMemory(json) {
    const matches = Array.isArray(json.matches) ? json.matches : [];
    const auto = matches.find(m => m['created-by'] === 'MT!' && m.translation);
    if (auto) return auto.translation;
    return json.responseData.translatedText;
  }

  async function viaMyMemory(texte, de, vers) {
    const morceaux = decouper(texte, LIMITE_MYMEMORY);
    const resultats = [];
    for (const m of morceaux) {
      const url = new URL('https://api.mymemory.translated.net/get');
      url.searchParams.set('q', m);
      url.searchParams.set('langpair', de + '|' + vers);
      url.searchParams.set('mt', '1');          // traduction automatique
      url.searchParams.set('onlyprivate', '1'); // sans la mémoire publique, souvent fausse ou non traduite
      if (CONFIG.mymemoryCourriel) url.searchParams.set('de', CONFIG.mymemoryCourriel);
      const rep = await fetch(url);
      if (!rep.ok) throw new Error('Service de traduction indisponible (' + rep.status + ')');
      const json = await rep.json();
      if (json.responseStatus !== 200 && json.responseStatus !== '200') {
        throw new Error('Traduction refusée : ' + (json.responseDetails || json.responseStatus));
      }
      const t = choisirMyMemory(json);
      if (normaliser(t) === normaliser(m)) throw new Error('Le service a renvoyé le texte sans le traduire. Réessayez.');
      resultats.push(t);
    }
    return resultats.join(' ');
  }

  // DeepL ne doit jamais être appelé directement depuis le téléphone avec la clé dans le code :
  // il faut un petit relais (proxy) qui garde la clé. Voir README, « À faire ».
  async function viaDeepL(texte, de, vers) {
    if (!CONFIG.deeplProxy) throw new Error('DeepL choisi, mais aucun relais n\'est configuré.');
    const rep = await fetch(CONFIG.deeplProxy, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texte, de, vers })
    });
    if (!rep.ok) throw new Error('Relais DeepL indisponible (' + rep.status + ')');
    return (await rep.json()).traduction;
  }

  async function traduire(texte, de, vers) {
    if (!texte.trim()) return '';
    return CONFIG.service === 'deepl' ? viaDeepL(texte, de, vers) : viaMyMemory(texte, de, vers);
  }

  return { traduire, decouper, choisirMyMemory };
})();
