// Site public TinyML : bouton FR/EN. Copié tel quel dans site-public/assets/langue.js par site_public.py.
// Le choix est gardé dans le stockage local du navigateur (pas de cookie, rien envoyé nulle part).
(function () {
  function garder(l) { try { localStorage.setItem('langue', l); } catch (e) { /* stockage désactivé : on n'en garde rien */ } }
  var a = document.getElementById('bascule-langue');
  if (a) a.addEventListener('click', function () {
    garder(a.hreflang);
    a.href = a.getAttribute('href').split('#')[0] + location.hash;  // même ancre dans l'autre langue
  });
  // index.html : les deux présentations sont dans la page, une seule est montrée (les deux sans JavaScript).
  var blocs = document.querySelectorAll('[data-langue]');
  if (!blocs.length) return;
  function montrer(l) {
    blocs.forEach(function (b) { b.hidden = b.getAttribute('data-langue') !== l; });
    document.documentElement.lang = l;
  }
  var l = null;
  try { l = localStorage.getItem('langue'); } catch (e) { l = null; }
  if (l !== 'fr' && l !== 'en') l = /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en';
  montrer(l);
  document.querySelectorAll('[data-choisir]').forEach(function (b) {
    b.addEventListener('click', function () { var c = b.getAttribute('data-choisir'); garder(c); montrer(c); });
  });
})();
