// Service worker minimal : garde l'interface en cache pour qu'elle s'ouvre vite.
// La reconnaissance vocale et la traduction demandent quand même Internet.
const CACHE = 'traducteur-v2';
const FICHIERS = ['./', './index.html', './style.css', './manifest.webmanifest', './icones/icone.svg', './icones/icone-192.png', './icones/icone-512.png',
  './js/config.js', './js/reconnaissance.js', './js/traduction.js', './js/voix.js', './js/app.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // ne jamais mettre en cache les appels de traduction
  // Réseau d'abord, pour recevoir tout de suite les corrections ; le cache sert seulement hors ligne.
  e.respondWith(fetch(e.request)
    .then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request)));
});
