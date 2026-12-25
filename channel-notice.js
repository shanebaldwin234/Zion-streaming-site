/* The notice across the top of every page while the Zion Media YouTube channel is offline
   (YouTube removed it on 2026-12-24). It also sends the old "watch on YouTube" links to the
   updates page, so nobody lands on a dead channel.

   When the channel is back: delete this file's script tag from each page (or empty this file). */
(function () {
  'use strict';
  var HUB = '/updates/';
  var onHub = /^\/updates\/?$/.test(location.pathname);

  // The Zion Media channel only. The music channel (@zionmediamusic) is a different account.
  var dead = document.querySelectorAll('a[href*="youtube.com/@ZionMedia_"]');
  for (var i = 0; i < dead.length; i++) {
    dead[i].setAttribute('href', HUB);
    dead[i].removeAttribute('target');
  }

  if (onHub || document.querySelector('.zm-notice')) return;
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/updates.css?v=1225d';
  document.head.appendChild(css);

  var band = document.createElement('div');
  band.className = 'zm-notice';
  band.setAttribute('role', 'region');
  band.setAttribute('aria-label', 'Channel notice');
  band.innerHTML = '<div class="zm-notice__inner"><span class="zm-notice__dot" aria-hidden="true"></span>' +
    '<span>The Zion Media YouTube channel is offline.</span>' +
    '<a href="' + HUB + '">See updates and where to watch</a></div>';
  var head = document.querySelector('.masthead');
  if (head && head.parentNode) head.parentNode.insertBefore(band, head);
  else document.body.insertBefore(band, document.body.firstChild);
})();
