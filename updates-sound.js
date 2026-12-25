/* The entrance song on /updates/, "110%".
   It tries to start by itself once per visit and never loops. Most phones and many browsers
   block sound until the visitor asks for it; then the button simply offers to play it.
   It stops for anything else that plays, and when the visitor leaves the tab. */
(function () {
  'use strict';
  var box = document.getElementById('zm-sound');
  var audio = document.getElementById('zm-song');
  if (!box || !audio || !audio.play) return;
  var playBtn = document.getElementById('zm-sound-play');
  var muteBtn = document.getElementById('zm-sound-mute');
  var label = document.getElementById('zm-sound-label');
  var PLAYED = 'zm-song-played';
  var wanted = false; // true from the moment we ask for sound until something stops it

  function played() { try { return sessionStorage.getItem(PLAYED) === '1'; } catch (e) { return false; } }
  function remember() { try { sessionStorage.setItem(PLAYED, '1'); } catch (e) {} }

  function draw() {
    var on = !audio.paused && !audio.ended;
    box.classList.toggle('is-playing', on);
    box.classList.toggle('is-muted', audio.muted);
    playBtn.setAttribute('aria-label', on ? 'Pause the song 110%' : 'Play the song 110%');
    label.textContent = on ? '110%' : 'Play 110%';
    muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute the song' : 'Mute the song');
    muteBtn.hidden = !on && !audio.currentTime;
  }

  function stop() { wanted = false; audio.pause(); }
  function start() {
    wanted = true;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { wanted = false; draw(); }); // blocked: the button stays on offer
  }

  // Two copies of this page open at once: the newest one to play wins.
  var channel = window.BroadcastChannel ? new BroadcastChannel('zm-song') : null;
  if (channel) channel.onmessage = stop;

  audio.volume = 0.7;
  audio.addEventListener('playing', function () {
    if (!wanted && document.hidden) { stop(); return; }
    remember();
    if (channel) channel.postMessage('playing');
  });
  ['play', 'playing', 'pause', 'ended', 'volumechange'].forEach(function (n) { audio.addEventListener(n, draw); });
  audio.addEventListener('error', function () { stop(); box.hidden = true; });

  playBtn.addEventListener('click', function () { if (audio.paused) start(); else stop(); });
  muteBtn.addEventListener('click', function () { audio.muted = !audio.muted; });

  // Give way to any other sound or video on the page, to embedded players, and to links that open elsewhere.
  function otherPlaying() {
    return [].some.call(document.querySelectorAll('audio, video'), function (m) { return m !== audio && !m.paused && !m.muted; });
  }
  document.addEventListener('play', function (e) { if (e.target !== audio) stop(); }, true);
  window.addEventListener('blur', function () {
    setTimeout(function () { var a = document.activeElement; if (a && a.tagName === 'IFRAME') stop(); }, 0);
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[target="_blank"]');
    if (a) stop();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else enter(); });

  var tried = false;
  function enter() {
    if (tried || document.hidden) return; // opened in a background tab: wait until it is looked at
    tried = true;
    var saver = navigator.connection && navigator.connection.saveData;
    if (!played() && !saver && !otherPlaying()) start();
  }

  box.hidden = false;
  draw();
  enter();
})();
