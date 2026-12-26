/* The entrance song on /updates/, "110%".
   It tries to start by itself every time the page opens, softly: it fades in from silence to a low
   volume, and it never loops. Most phones and many browsers block sound until the visitor
   asks for it; then the button simply offers to play it.
   The visitor's volume and mute are remembered. A visitor who muted it is not played to again.
   It keeps playing while the visitor looks at other tabs and links. It stops for anything else that
   plays on this page, and for links to places with sound of their own, such as the Rumble broadcast. */
(function () {
  'use strict';
  var box = document.getElementById('zm-sound');
  var audio = document.getElementById('zm-song');
  if (!box || !audio || !audio.play) return;
  var playBtn = document.getElementById('zm-sound-play');
  var muteBtn = document.getElementById('zm-sound-mute');
  var vol = document.getElementById('zm-sound-vol');
  var label = document.getElementById('zm-sound-label');
  var VOL = 'zm-song-vol';
  var MUTED = 'zm-song-muted';
  var SOFT = 0.35;      // the volume it settles at unless the visitor picks another
  var wanted = false;   // true from the moment we ask for sound until something stops it
  var fadeMs = 0;       // the fade to run when sound actually starts
  var fadeTimer = null;

  function get(store, key) { try { return store.getItem(key); } catch (e) { return null; } }
  function set(store, key, value) { try { store.setItem(key, value); } catch (e) {} }

  // iPhones and iPads ignore a page's volume: only the device's own buttons set it.
  var canVol = (function () {
    try {
      var was = audio.volume;
      audio.volume = 0.5;
      var ok = Math.abs(audio.volume - 0.5) < 0.01;
      audio.volume = was;
      return ok;
    } catch (e) { return false; }
  })();
  // Phones get one round button: tap for sound on, tap for sound off.
  var small = window.matchMedia ? window.matchMedia('(max-width: 699px)') : { matches: false };

  var target = parseFloat(get(localStorage, VOL));
  if (!(target >= 0 && target <= 1)) target = SOFT;
  audio.muted = get(localStorage, MUTED) === '1';

  function setVol(v) { if (canVol) { try { audio.volume = Math.max(0, Math.min(1, v)); } catch (e) {} } }
  function endFade() { if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; } }
  function fadeIn(ms) {
    endFade();
    if (!canVol) return;
    var t0 = Date.now();
    setVol(0);
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      setVol(target * k * k);
      if (k >= 1) endFade();
    }, 60);
  }

  function draw() {
    var on = !audio.paused && !audio.ended;
    var started = on || audio.currentTime > 0;
    box.classList.toggle('is-playing', on);
    box.classList.toggle('is-muted', audio.muted);
    box.classList.toggle('is-sounding', on && !audio.muted);
    playBtn.setAttribute('aria-label', on ? 'Pause the song “110%”' : 'Play the song “110%”');
    label.textContent = on ? '“110%”' : 'Play “110%”';
    muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute the song' : 'Mute the song');
    muteBtn.hidden = !started;
    if (vol) vol.hidden = !started || !canVol;
  }

  function stop() { wanted = false; fadeMs = 0; endFade(); audio.pause(); setVol(target); }
  function start(ms) {
    wanted = true;
    fadeMs = ms;
    setVol(0);
    var p = audio.play();
    if (p && p.catch) p.catch(function () { wanted = false; fadeMs = 0; setVol(target); draw(); }); // blocked: the button stays on offer
  }
  function unmute() { audio.muted = false; set(localStorage, MUTED, '0'); }

  // Two copies of this page open at once: the newest one to play wins.
  var channel = window.BroadcastChannel ? new BroadcastChannel('zm-song') : null;
  if (channel) channel.onmessage = stop;

  setVol(target);
  if (vol) vol.value = String(Math.round(target * 100));
  audio.addEventListener('playing', function () {
    if (!wanted && document.hidden) { stop(); return; }
    if (fadeMs) { fadeIn(fadeMs); fadeMs = 0; }
    if (channel) channel.postMessage('playing');
  });
  ['play', 'playing', 'pause', 'ended', 'volumechange'].forEach(function (n) { audio.addEventListener(n, draw); });
  audio.addEventListener('ended', function () { endFade(); setVol(target); });
  audio.addEventListener('error', function () { stop(); box.hidden = true; });

  playBtn.addEventListener('click', function () {
    if (!audio.paused && audio.muted && small.matches) { unmute(); return; }
    if (audio.paused) { unmute(); start(700); } else stop();
  });
  muteBtn.addEventListener('click', function () {
    audio.muted = !audio.muted;
    set(localStorage, MUTED, audio.muted ? '1' : '0');
  });
  if (vol) vol.addEventListener('input', function () {
    endFade();
    fadeMs = 0;
    target = Math.max(0, Math.min(1, Number(vol.value) / 100));
    set(localStorage, VOL, String(target));
    if (audio.muted && target > 0) unmute();
    setVol(target);
  });

  // Give way to any other sound or video on the page, to embedded players, and to links that open a player elsewhere.
  var HAS_SOUND = /(^|\.)(rumble|youtube|spotify|tiktok|podcasts\.apple|music\.apple)\.com$/i;
  function otherPlaying() {
    return [].some.call(document.querySelectorAll('audio, video'), function (m) { return m !== audio && !m.paused && !m.muted; });
  }
  document.addEventListener('play', function (e) { if (e.target !== audio) stop(); }, true);
  window.addEventListener('blur', function () {
    setTimeout(function () { var a = document.activeElement; if (a && a.tagName === 'IFRAME') stop(); }, 0);
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[target="_blank"]');
    if (a && HAS_SOUND.test(a.hostname)) stop();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) enter(); });

  var tried = false;
  function enter() {
    if (tried || document.hidden) return; // opened in a background tab: wait until it is looked at
    tried = true;
    var saver = navigator.connection && navigator.connection.saveData;
    if (!saver && !audio.muted && !otherPlaying()) start(4000);
  }

  // Coming back with the Back button can restore the page without reloading it: that counts as opening it.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    tried = false;
    audio.currentTime = 0;
    enter();
  });

  box.hidden = false;
  draw();
  enter();
})();
