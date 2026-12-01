/* Lead capture shared by every page: click tracking, route prefill and the mobile menu. */
(function () {
  // Paste the Google Analytics 4 measurement ID (G-XXXXXXXXXX) to switch tracking on.
  // While this is empty, no analytics script is loaded and nothing is sent.
  // Update privacy.html before switching it on.
  var GA_ID = '';
  var PHONE = '917010123465';

  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(tag);
  }

  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';

  // Event data holds the page name only: never names, numbers or addresses.
  window.nsrTrack = function (name) {
    if (window.gtag) window.gtag('event', name, { page_name: page, transport_type: 'beacon' });
  };

  function title(slug) {
    return slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  var route = page.match(/^(.+)-to-(.+)-taxi$/);
  var area = page.match(/^taxi-in-(.+)$/);
  var pickup = route ? title(route[1]) : area ? title(area[1]) : '';
  var destination = route ? title(route[2]) : '';

  // Carry the route or area from a landing page into the fare form and WhatsApp.
  if (pickup) {
    var query = new URLSearchParams({ pickup: pickup });
    if (destination) query.set('destination', destination);
    document.querySelectorAll('a[href="index.html#book"]').forEach(function (a) {
      a.setAttribute('href', 'index.html?' + query.toString() + '#book');
    });
    var message = 'Hello NSR GO TAXI, I need a taxi from ' + pickup +
      (destination ? ' to ' + destination : '') + '. Travel date: ';
    document.querySelectorAll('a[href^="https://wa.me/' + PHONE + '"]').forEach(function (a) {
      a.setAttribute('href', 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message));
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('tel:') === 0) window.nsrTrack('call_click');
    else if (href.indexOf('https://wa.me/') === 0) window.nsrTrack('whatsapp_click');
  });

  // The homepage menu is handled by script.js; other pages with a menu button need it here.
  var menu = document.querySelector('.menu');
  var header = document.querySelector('.header');
  if (menu && header && !document.getElementById('fareForm')) {
    menu.setAttribute('aria-label', 'Open menu');
    menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.textContent = open ? '✕' : '☰';
    });
  }
})();
