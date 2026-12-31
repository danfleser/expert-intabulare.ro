// The cookie window, our record of each choice, and what waits for a yes: Google Analytics 4 and the Google Maps embed.
// One source for every page (<script src="/js/privacy-choice.js" defer>). Ad blockers block addresses with "consent" in them.
// Nothing is requested from Google until the visitor accepts. Why the record: Legea 506/2004 art. 4 (5^6), proof of each
// choice and its moment. It goes to PostHog by a plain request, without its library, and again on the next page until it arrives.
(function () {
  var GA = 'G-MB84RV9KC4';
  var POSTHOG = 'phc_vzf7PZmUxm2eUkwSKevvBWeKTTHk4PawNWx7KFJHbowP'; // public key, it can only send
  var KEY = 'cookie-choice';
  var MONTHS = 11; // PostHog keeps a record for 1 year, so a choice is asked again before its proof is gone
  var VERSION = 1; // goes up when the text below or what a yes starts changes: every visitor is asked again
  var lang = document.documentElement.lang === 'en' ? 'en' : 'ro';
  var T = {
    ro: {
      title: 'Respectăm confidențialitatea ta',
      body: 'Folosim cookie-uri ca să îmbunătățim experiența și să vedem cum este folosit <span style="white-space:nowrap">site-ul</span>.',
      policy: 'Politica de confidențialitate',
      yes: 'Alegerea ta acum: acceptat.', no: 'Alegerea ta acum: refuzat.',
      refuse: 'Respinge tot', accept: 'Acceptă tot', aria: 'Alegerea cookie-urilor'
    },
    en: {
      title: 'We value your privacy',
      body: 'We use cookies to improve your experience and see how the site is used.',
      policy: 'Privacy Policy',
      yes: 'Your choice now: accepted.', no: 'Your choice now: refused.',
      refuse: 'Reject all', accept: 'Accept all', aria: 'Cookie choice'
    }
  }[lang];

  var w = window, saved = read(), tagLoaded = false, on = false, box = null, opener = null, mapLink = '';
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  // ---------- the choice, in this browser: { id, record, at, version, yes, sent } ----------
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* the choice holds for this page only */ }
  }
  function counts() {
    if (!saved || String(saved.version).split('-')[1] !== String(VERSION)) return false;
    var end = new Date(saved.at);
    end.setMonth(end.getMonth() + MONTHS);
    return end > new Date();
  }
  function uuid() {
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) {
      return (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16);
    });
  }

  function send() {
    var c = saved;
    fetch('https://eu.i.posthog.com/i/v0/e/', {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        api_key: POSTHOG,
        event: 'cookie_choice',
        uuid: c.record, // the same record sent twice counts once
        distinct_id: c.id,
        timestamp: c.at,
        properties: { version: c.version, statistics: c.yes, map: c.yes, $process_person_profile: false, $geoip_disable: true }
      })
    }).then(function (r) {
      if (!r.ok || !saved || saved.record !== c.record) return;
      saved.sent = true;
      write();
    }).catch(function () { /* sent again by the next page */ });
  }

  // ---------- what waits for a yes ----------
  function showMap() {
    var m = document.querySelector('.maps');
    if (!m || m.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d27372.065394154706!2d23.69070672328658!3d46.326653687869495!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4749578f1113eda7%3A0x79df4f368ffdd9!2sBirou%20particular%20Cadastru%2C%20Topografie%2C%20Releveu%20-%20Trasare%2C%20Intabulare%2C%20Extras%20CF!5e0!3m2!1sen!2sro!4v1665154001276!5m2!1sen!2sro";
    f.title = 'Hartă — Birou Cadastru și Topografie, Aiud';
    f.setAttribute('allowfullscreen', '');
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapLink = m.innerHTML;
    m.textContent = '';
    m.appendChild(f);
  }

  function start() {
    if (on) return;
    on = true;
    w['ga-disable-' + GA] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (!tagLoaded) {
      tagLoaded = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
      document.head.appendChild(s);
      gtag('js', new Date());
      gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false });
    }
    showMap();
  }

  function stop() {
    w['ga-disable-' + GA] = true; // a Google tag already on the page sends nothing more
    if (on) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      var m = document.querySelector('.maps');
      if (m && mapLink) m.innerHTML = mapLink;
    }
    on = false;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      ['', ';domain=' + location.hostname, ';domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }

  // ---------- the window ----------
  function open() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'cookiealert';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.aria);
    box.innerHTML = '<p class="cookie-title">' + T.title + '</p><p>' + T.body + ' <a href="/privacy-policy.html">' + T.policy + '</a></p>' +
      (counts() ? '<p>' + (saved.yes ? T.yes : T.no) + '</p>' : '') +
      '<div class="cookie-actions"><button class="btn btn-ink btn-sm" type="button" data-choice="no">' + T.refuse + '</button>' +
      '<button class="btn btn-ink btn-sm" type="button" data-choice="yes">' + T.accept + '</button></div>';
    document.body.appendChild(box);
  }
  function close() {
    if (box) box.remove();
    box = null;
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  }
  function apply() {
    if (saved.yes) start(); else stop();
  }
  function choose(yes) {
    saved = { id: (saved && saved.id) || uuid(), record: uuid(), at: new Date().toISOString(), version: lang + '-' + VERSION, yes: yes, sent: false };
    write();
    apply();
    close();
    send();
  }

  document.cookie = 'acceptCookies=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'; // the yes from before the record: no provable time
  if (counts()) {
    apply();
    if (!saved.sent) send();
  } else open();

  // a choice made in another tab holds here too
  w.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    saved = read();
    if (counts()) { apply(); close(); }
  });

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var b = t.closest('[data-choice]');
    if (b) { choose(b.getAttribute('data-choice') === 'yes'); return; }
    b = t.closest('[data-cookie-settings]');
    if (b) { opener = b; open(); box.focus({ preventScroll: true }); return; }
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
