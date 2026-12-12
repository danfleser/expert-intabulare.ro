// Google Analytics 4 and the Google Maps embed behind the cookie banner (one source for every page; loaded by <script src="/js/ga-consent.js" defer>).
// Consent Mode v2: everything denied by default. Nothing is requested from Google until the visitor accepts
// (the acceptCookies cookie set by the cookie banner); then gtag.js loads and lead clicks are counted.
(function () {
  var ID = 'G-MB84RV9KC4', w = window, on = false;
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  // The Google Maps embed (home page) is put in only after consent; the page holds a plain link until then.
  function showMap() {
    var box = document.querySelector('.maps');
    if (!box || box.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d27372.065394154706!2d23.69070672328658!3d46.326653687869495!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4749578f1113eda7%3A0x79df4f368ffdd9!2sBirou%20particular%20Cadastru%2C%20Topografie%2C%20Releveu%20-%20Trasare%2C%20Intabulare%2C%20Extras%20CF!5e0!3m2!1sen!2sro!4v1665154001276!5m2!1sen!2sro";
    f.title = 'Hartă — Birou Cadastru și Topografie, Aiud';
    f.setAttribute('allowfullscreen', '');
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    box.textContent = '';
    box.appendChild(f);
  }

  function start() {
    if (on) return;
    on = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    showMap();
  }

  if (/(^|; )acceptCookies=true/.test(document.cookie)) start();

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('.acceptcookies')) { start(); return; }
    if (!on) return;
    var a = t.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '', name = '';
    if (h.indexOf('tel:') === 0) name = 'click_telefon';
    else if (h.indexOf('mailto:') === 0) name = 'click_email';
    else if (/^https?:\/\/(api\.whatsapp\.com|wa\.me)\//.test(h)) name = 'click_whatsapp';
    if (name) gtag('event', name);
  });
})();
