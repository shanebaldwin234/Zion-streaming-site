/* Channel updates: the status line, where to watch, the timeline and the sign-up form.
   Used by /updates/ and by the status card on the home page.

   The team posts updates on theziongathering.com/updates-admin. This file reads them from the
   same database next-gathering.js already reads, with the same public key. Every page ships
   with hand-written words in the HTML, so if the request fails the page still says something true. */
(function () {
  'use strict';

  var BASE = 'https://hnxkdtuisagmzhgjpxol.supabase.co/rest/v1/rpc/';
  // The gathering site's publishable key: public by design, the same one its own pages ship.
  var KEY = 'sb_publishable_7PPF5DhTU-K2x-y8xy5IaA_sK9mesxI';
  var SAVED = 'zm-updates';
  var REFRESH_MS = 3 * 60 * 1000;

  function q(name) { return document.querySelector('[data-zm="' + name + '"]'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return /^https:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function paras(text) {
    return String(text || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var day = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    var time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    return esc(day) + ' &middot; ' + esc(time);
  }

  function rpc(name, body) {
    return fetch(BASE + name, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, data: j }; });
    });
  }

  // ------------------------------------------------------------- where to find us
  var RUMBLE = 'https://rumble.com/user/zionmedia';

  // One line per place. Add the address and remove the slashes to switch a place on.
  var PLACES = [
    { icon: 'rumble', name: 'Rumble', url: RUMBLE, line: 'Live Sunday, December 27. Our video library is moving here.', featured: true },
    { icon: 'x', name: 'X', url: 'https://x.com/zionstreaming', line: 'Announcements and clips' },
    { icon: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/zionstreaming/', line: 'Clips and photos' },
    { icon: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@zionstreaming', line: 'Short clips' },
    { icon: 'spotify', name: 'Spotify', url: 'https://open.spotify.com/show/1yGg83HdSmHNABPeVVvT4j', line: 'Listen to the podcast' },
    { icon: 'apple', name: 'Apple Podcasts', url: 'https://podcasts.apple.com/us/podcast/zion-media/id1817265894', line: 'Listen to the podcast' },
    // { icon: 'facebook', name: 'Facebook', url: '', line: '' },
    // { icon: 'twitch', name: 'Twitch', url: '', line: '' },
    // { icon: 'kick', name: 'Kick', url: '', line: '' },
    // { icon: 'discord', name: 'Discord', url: '', line: '' },
    // { icon: 'patreon', name: 'Patreon', url: '', line: '' },
    // { icon: 'youtube', name: 'YouTube', url: '', line: '' },
  ];

  // Single-colour glyphs, drawn on a 24 by 24 grid. A place without one gets the play mark.
  var GLYPHS = {
    play: '<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    rumble: '<path d="M6 4.5c0-1.2 1.3-1.9 2.3-1.300l11 7.500c.9.600.9 2 0 2.600l-11 7.500c-1 .700-2.3 0-2.3-1.200z"/><circle cx="11" cy="12" r="1.500"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
    instagram: '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    tiktok: '<path d="M14 3v12a4.500 4.500 0 1 1-4.500-4.500M14 3c.400 3 2.500 5 5.500 5.300"/>',
    spotify: '<circle cx="12" cy="12" r="9.500"/><path d="M7 9.500c3.500-1 7-.600 10 1M7.500 13c2.800-.700 5.700-.400 8 .900M8 16.200c2.200-.500 4.300-.300 6.200.700"/>',
    apple: '<circle cx="12" cy="10" r="2.500"/><path d="M11 15h2l-.500 6h-1zM7.500 15a6.500 6.500 0 1 1 9 0M6 18.500a10 10 0 1 1 12 0"/>'
  };

  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }

  // Links the team posts win over the ones above for the same site; new sites are added.
  function drawPlaces(watch) {
    var box = q('tiles');
    if (!box) return;
    var list = PLACES.map(function (p) {
      var own = watch.filter(function (w) { return host(w.url) === host(p.url); })[0];
      return { icon: p.icon, name: p.name, line: p.line, featured: p.featured, url: own ? own.url : p.url };
    });
    var extra = watch.filter(function (w) {
      return !PLACES.some(function (p) { return host(p.url) === host(w.url); });
    }).map(function (w) { return { icon: 'play', name: w.label, line: 'Watch here', url: w.url }; });
    list.splice.apply(list, [1, 0].concat(extra));
    box.innerHTML = list.map(function (p) {
      return '<a class="zm-tile' + (p.featured ? ' zm-tile--featured' : '') + '" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
        '<span class="zm-tile__glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (GLYPHS[p.icon] || GLYPHS.play) + '</svg></span>' +
        '<span class="zm-tile__text"><span class="zm-tile__name">' + esc(p.name) + '</span><span class="zm-tile__line">' + esc(p.line) + '</span></span>' +
        '<span class="zm-tile__arrow" aria-hidden="true">&rarr;</span></a>';
    }).join('');
  }

  // ------------------------------------------------------------- next broadcast
  var START = Date.parse('2026-12-28T02:00:00Z'); // Sunday December 27, 7:00 PM Mountain
  var LIVE_MS = 2 * 60 * 60 * 1000;
  var customNext = '';

  function show(name, on) { var el = q(name); if (el) el.hidden = !on; }
  function set(name, text) { var el = q(name); if (el && el.textContent !== String(text)) el.textContent = text; }

  function tick() {
    if (!q('count')) return;
    var left = START - Date.now();
    var started = left <= 0;
    // Words the team posted replace the built-in date and countdown, unless they name the same time.
    var custom = !!customNext && !(/dec(ember|\.)?\s*27/i.test(customNext) && /\b7(:00)?\s*p/i.test(customNext));
    // The live page reads this to light its "On air" sign.
    document.documentElement.setAttribute('data-broadcast', custom ? 'custom' : !started ? 'soon' : left > -LIVE_MS ? 'live' : 'over');
    set('next', customNext);
    show('next', custom);
    show('next-default', !custom);
    show('count', !custom && !started);
    show('live-line', !custom && !started);
    show('ics', !custom && !started);
    show('state', !custom && started);
    set('next-label', !custom && started ? 'Broadcast' : 'Next broadcast');
    set('state', left > -LIVE_MS ? 'Live now on Rumble' : 'Watch the replay on Rumble');
    if (started) return;
    var mins = Math.ceil(left / 60000);
    set('days', Math.floor(mins / 1440));
    set('hours', Math.floor(mins % 1440 / 60));
    set('minutes', mins % 60);
  }

  var lastWatch = '';
  function useWatch(watch) {
    var key = JSON.stringify(watch);
    if (key === lastWatch) return;
    lastWatch = key;
    drawPlaces(watch);
    var rumble = watch.filter(function (w) { return host(w.url) === 'rumble.com'; })[0];
    var main = rumble || watch[0];
    var btn = q('primary');
    if (btn) {
      btn.setAttribute('href', main ? main.url : RUMBLE);
      set('primary-label', !main || rumble ? 'Watch on Rumble' : /^watch\b/i.test(main.label) ? main.label : 'Watch on ' + main.label);
    }
    var state = q('state');
    if (state) state.setAttribute('href', rumble ? rumble.url : RUMBLE);
  }

  useWatch([]);
  if (q('count')) {
    tick();
    setInterval(tick, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  }

  // ------------------------------------------------------------- the feed
  function render(d) {
    var s = d.status || {};
    var el;
    if (s.headline) {
      (el = q('headline')) && (el.textContent = s.headline);
      (el = q('summary')) && (el.textContent = s.summary || '', el.hidden = !s.summary);
    }

    useWatch((s.watch || []).filter(function (w) { return w && w.label && safeUrl(w.url); }));
    customNext = String(s.next_broadcast || '').trim();
    tick();

    if ((el = q('timeline')) && d.updates && d.updates.length) {
      el.innerHTML = d.updates.map(function (u) {
        var link = u.link_label && safeUrl(u.link_url)
          ? '<a class="btn btn--ghost" href="' + esc(safeUrl(u.link_url)) + '" target="_blank" rel="noopener">' + esc(u.link_label) + ' <span class="arrow"></span></a>' : '';
        return '<li class="zm-entry">' +
          '<div class="zm-entry__when">' + when(u.at) + (u.pinned ? '<span class="zm-entry__pin">Pinned</span>' : '') + '</div>' +
          '<h3 class="zm-entry__title">' + esc(u.title) + '</h3><div class="zm-entry__body">' + paras(u.body) + '</div>' + link +
          '</li>';
      }).join('');
    }
    if ((el = q('checked'))) {
      el.textContent = 'Checked for news at ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. This page checks again by itself every few minutes.';
    }
  }

  function load() {
    return rpc('media_updates_public').then(function (r) {
      if (r.ok && r.data && r.data.ok) render(r.data);
    }).catch(function () { /* the hand-written words stay */ });
  }

  if (window.fetch) {
    load();
    if (q('timeline')) {
      setInterval(function () { if (!document.hidden) load(); }, REFRESH_MS);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
    }
  }

  // ------------------------------------------------------------- copy link
  var share = q('share');
  if (share) {
    share.hidden = false;
    share.addEventListener('click', function () {
      var url = 'https://www.zionstreaming.com/updates/';
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
        set('share-status', 'Link copied. You can paste it into a message.');
        setTimeout(function () { set('share-status', ''); }, 4000);
      }).catch(function () { window.prompt('Copy this link:', url); });
    });
  }

  // ------------------------------------------------------------- sign up
  var form = document.getElementById('zm-form');
  if (!form) return;
  var shown = Date.now();
  var btn = document.getElementById('zm-submit');
  var msg = document.getElementById('zm-msg');
  var card = document.getElementById('zm-form-card');
  var done = document.getElementById('zm-done-card');
  var LABEL = btn.textContent;

  function saved() { try { return JSON.parse(localStorage.getItem(SAVED) || 'null'); } catch (e) { return null; } }
  function say(text, focus) { msg.textContent = text; msg.hidden = false; if (focus) focus.focus(); }
  function showDone(s) {
    card.hidden = true; done.hidden = false;
    document.getElementById('zm-done-who').textContent = 'Signed up as ' + s.email + '.';
    document.getElementById('zm-done-texts').hidden = !s.texts;
  }

  var phone = document.getElementById('zm-phone'), texts = document.getElementById('zm-texts');
  // Ticking "text me" with no number, or typing a number, should never surprise anyone.
  phone.addEventListener('input', function () { if (!phone.value.trim()) texts.checked = false; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.hidden = true;
    var name = document.getElementById('zm-name').value.trim();
    var email = document.getElementById('zm-email').value.trim();
    var tel = phone.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('Please enter a valid email address.', document.getElementById('zm-email')); return; }
    var digits = tel.replace(/\D/g, '');
    if (tel && (digits.length < 10 || digits.length > 15)) { say('That mobile number does not look complete. Include the area code, or leave it blank.', phone); return; }
    if (texts.checked && !tel) { say('Add your mobile number to get texts, or untick the box.', phone); return; }

    btn.disabled = true; btn.textContent = 'Adding you\u2026';
    var from = new URLSearchParams(location.search).get('from') || 'zionstreaming';
    rpc('media_updates_join', {
      p_name: name, p_email: email, p_phone: tel || null, p_texts: !!texts.checked, p_source: from,
      p_guard: { website: document.getElementById('zm-website').value, ms: Date.now() - shown }
    }).then(function (r) {
      btn.disabled = false; btn.textContent = LABEL;
      if (!r.ok || !r.data || !r.data.ok) {
        say((r.data && r.data.error) || 'The sign-up is not open yet. Please try again in a little while, or write to Info@zionstreaming.com and we will add you by hand.');
        return;
      }
      var s = { email: email.toLowerCase(), texts: !!(texts.checked && tel) };
      try { localStorage.setItem(SAVED, JSON.stringify(s)); } catch (err) {}
      showDone(s);
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    }).catch(function () {
      btn.disabled = false; btn.textContent = LABEL;
      say('We could not reach the list just now. Check your connection and try again.');
    });
  });

  document.getElementById('zm-not-me').addEventListener('click', function () {
    try { localStorage.removeItem(SAVED); } catch (e) {}
    done.hidden = true; card.hidden = false;
    form.reset(); shown = Date.now();
    document.getElementById('zm-email').focus();
  });

  var s = saved();
  if (s && s.email) showDone(s);
})();
