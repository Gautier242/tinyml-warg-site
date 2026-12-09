// TinyML public site: FR/EN button. Copied as is to site-public/assets/langue.js by site_public.py.
// The choice is kept in the browser's local storage (no cookie, nothing sent anywhere).
(function () {
  function garder(l) { try { localStorage.setItem('langue', l); } catch (e) { /* storage disabled: nothing is kept */ } }
  var a = document.getElementById('bascule-langue');
  if (a) a.addEventListener('click', function () {
    garder(a.hreflang);
    a.href = a.getAttribute('href').split('#')[0] + location.hash;  // same anchor in the other language
  });
  // index.html: both versions are in the page, only one is shown (both without JavaScript).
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
