/* fix.js: muat PALING AKHIR (setelah extras.js) */
(function () {
  'use strict';
  var C = window.CONFIG || {};

  /* 1. tinggi thumbnail dipaksa lewat padding (aman di Safari iPhone, termasuk di dalam <button>) */
  var st = document.createElement('style');
  st.textContent = '.thumb{flex:none;width:100%;height:0;padding-bottom:62.5%;aspect-ratio:auto}';
  document.head.appendChild(st);

  /* 2. logo cadangan (monogram B) supaya tidak pernah muncul tanda tanya */
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ff9a4d"/><stop offset="1" stop-color="#c24a00"/></linearGradient></defs>' +
    '<rect width="100" height="100" fill="#0b0b0e"/><circle cx="50" cy="50" r="44" fill="none" stroke="url(#g)" stroke-width="5"/>' +
    '<text x="50" y="66" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="46" text-anchor="middle" fill="url(#g)">B</text></svg>';
  var FALLBACK = 'data:image/svg+xml,' + encodeURIComponent(svg);
  var url = C.logo || FALLBACK;

  document.querySelectorAll(
    'img[src="favicon.svg"],.logo-mark img,.badge img,.curtain img,footer img,.heroorb img,.thumb .ph img'
  ).forEach(function (img) {
    img.referrerPolicy = 'no-referrer';            /* hindari blokir hotlink dari postimg */
    img.onerror = function () { img.onerror = null; img.src = FALLBACK; };
    img.src = url;
  });
})();
