(function () {
  'use strict';
  var QRIS = 'https://i.postimg.cc/QxH0KVJ9/QRIS-GUE.jpg';
  var header = document.querySelector('header');
  var nav = header && header.querySelector('nav');

  /* --- dock: atas saat di puncak, bawah saat di-scroll (hanya HP) --- */
  var mq = matchMedia('(max-width:700px)');
  function dock() {
    var low = mq.matches && (header.classList.contains('low') ? scrollY > 20 : scrollY > 80);
    if (header.classList.contains('low') === low) return;
    header.classList.toggle('low', low);
    header.classList.add('swap');
    setTimeout(function () { header.classList.remove('swap'); }, 500);
  }
  if (header) {
    addEventListener('scroll', dock, { passive: true });
    addEventListener('resize', dock);
    dock();
  }

  /* --- tombol + popup QRIS --- */
  var m = document.createElement('div');
  m.className = 'qmodal'; m.setAttribute('aria-hidden', 'true');
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML =
    '<div class="qcard">' +
      '<button class="qx" type="button" aria-label="Tutup">✕</button>' +
      '<h4>Bayar lewat QRIS</h4>' +
      '<p>Scan memakai e-wallet atau m-banking.</p>' +
      '<div class="qimg"><img alt="QRIS" referrerpolicy="no-referrer"></div>' +
      '<a class="qlink" target="_blank" rel="noopener" href="' + QRIS + '">Buka gambar penuh</a>' +
    '</div>';
  document.body.appendChild(m);

  function open() {
    var im = m.querySelector('img');
    if (!im.src) im.src = QRIS;
    m.classList.add('on'); m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.qx')) close(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  if (nav) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'qris'; b.setAttribute('aria-label', 'Tampilkan QRIS');
    b.innerHTML =
      '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h3M20 17v4"/></svg><span>QRIS</span>';
    b.addEventListener('click', open);
    nav.insertBefore(b, nav.querySelector('.cta'));
  }
})();
