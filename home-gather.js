/* Home page: the light and dark switch, the phone menu, and a spare gathering picture. */
(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.querySelector('.zh-theme');
  var tint = document.querySelector('meta[name="theme-color"]');
  var media = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function saved() { try { return localStorage.getItem('zs-theme'); } catch (e) { return null; } }

  function paint(theme) {
    root.setAttribute('data-theme', theme);
    if (btn) btn.setAttribute('aria-checked', String(theme === 'dark'));
    if (tint) tint.setAttribute('content', theme === 'dark' ? '#0a0b0d' : '#f8f7f4');
  }
  paint(root.getAttribute('data-theme') || 'dark');
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('zs-theme', next); } catch (e) {}
    paint(next);
  });
  // Follow the device until the visitor picks for themselves.
  if (media && media.addEventListener) media.addEventListener('change', function () {
    if (!saved()) paint(media.matches ? 'light' : 'dark');
  });

  var menu = document.querySelector('.zh-menu');
  var nav = document.getElementById('nav');
  function open(on) { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', String(on)); }
  if (menu && nav) {
    menu.addEventListener('click', function () { open(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); }
    });
  }

  var art = document.querySelector('.zh-gather__art');
  var spare = '/images/awaken-gather-hero.webp';
  function useSpare() { if (art.getAttribute('src') !== spare) art.setAttribute('src', spare); }
  if (art) {
    art.addEventListener('error', useSpare);
    if (art.complete && art.currentSrc && !art.naturalWidth) useSpare();
  }
})();
