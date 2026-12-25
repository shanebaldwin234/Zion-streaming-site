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
    return esc(day) + '<br>' + esc(time);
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

  // ------------------------------------------------------------- the feed
  function render(d) {
    var s = d.status || {};
    var el;
    if (s.headline) {
      (el = q('headline')) && (el.textContent = s.headline);
      (el = q('summary')) && (el.textContent = s.summary || '', el.hidden = !s.summary);
    }

    var watch = (s.watch || []).filter(function (w) { return w && w.label && safeUrl(w.url); });
    if ((el = q('watch'))) {
      el.innerHTML = watch.map(function (w) {
        return '<a class="btn" href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener">' + esc(w.label) + ' <span class="arrow"></span></a>';
      }).join('');
      el.hidden = !watch.length;
      (el = q('watch-empty')) && (el.hidden = !!watch.length);
    }
    if ((el = q('next-wrap'))) {
      el.hidden = !s.next_broadcast;
      (el = q('next')) && (el.textContent = s.next_broadcast || '');
    }

    if ((el = q('timeline')) && d.updates && d.updates.length) {
      el.innerHTML = d.updates.map(function (u) {
        var link = u.link_label && safeUrl(u.link_url)
          ? '<a class="btn btn--ghost" href="' + esc(safeUrl(u.link_url)) + '" target="_blank" rel="noopener">' + esc(u.link_label) + ' <span class="arrow"></span></a>' : '';
        return '<li class="zm-entry">' +
          '<div class="zm-entry__when">' + when(u.at) + (u.pinned ? '<br><span class="zm-entry__pin">Pinned</span>' : '') + '</div>' +
          '<div><h3 class="zm-entry__title">' + esc(u.title) + '</h3><div class="zm-entry__body">' + paras(u.body) + '</div>' + link + '</div>' +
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

  // ------------------------------------------------------------- share
  var share = q('share');
  if (share) {
    share.addEventListener('click', function () {
      var url = 'https://www.zionstreaming.com/updates/';
      var data = { title: 'Zion Media updates', text: 'Where Zion Media is posting news and where to watch.', url: url };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      var was = share.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
        share.textContent = 'Link copied';
        setTimeout(function () { share.textContent = was; }, 2200);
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
      done.scrollIntoView({ block: 'center', behavior: 'smooth' });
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
