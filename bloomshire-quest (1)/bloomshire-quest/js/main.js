/* =========================================================
   Bloomshire Game Quest – behavior
   Sections: 1 CONFIG  2 Gallery  3 Tabs  4 Preview  5 Copy button  6 Theme
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. CONFIG (the part you edit) ----------
     Each item needs:  img/<id>.png  and  video/<id>.mp4
     where <id> is like sword-1, axe-3, staff-6, cosmetic-2.
     To add an item: add its files and one line below. */
  var CONFIG = {
    weapons: [
      { type: 'sword', info: 'Legendary sword, knocks back', names: ['Glacier Sword', 'Starlit Blade', 'Phoenix Blade', 'Runesteel Blade', 'Crimson Blade'] },
      { type: 'axe',   info: 'Legendary axe, knocks back',   names: ['Storm Axe', 'Venom Axe', 'Bloodmoon Axe', 'Abyssal Axe', 'Celestial Axe', 'Dragonfire Axe'] },
      { type: 'bow',   info: 'Legendary bow, knocks back',   names: ['Storm Bow', 'Venom Bow', 'Bloodmoon Bow', 'Abyssal Bow', 'Celestial Bow', 'Dragonfire Bow'] },
      { type: 'staff', info: 'Legendary staff, knocks back', names: ['Storm Staff', 'Venom Staff', 'Bloodmoon Staff', 'Abyssal Staff', 'Celestial Staff', 'Dragonfire Staff'] }
    ],
    cosmetics: {
      type: 'cosmetic', info: 'Cosmetic set, with its aura',
      names: ['Starfall Rider', 'Nine Tails Kitsune', 'Bloodmoon Hunter', 'Abyssal Captain', 'Sunlands Nomad', 'Lantern Festival', 'Royal Beekeeper', 'Sakura Bloom']
    }
  };

  function $(id) { return document.getElementById(id); }

  /* ---------- 2. Gallery ---------- */
  function makeTile(type, n, name, info) {
    var id = type + '-' + n;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'item';
    btn.dataset.type = type;
    btn.setAttribute('aria-label', 'Preview ' + name);

    var img = new Image();
    img.src = 'img/' + id + '.png';
    img.alt = '';
    img.loading = 'lazy';
    var label = document.createElement('span');
    label.textContent = name;
    btn.appendChild(img);
    btn.appendChild(label);

    btn._item = { id: id, name: name, info: info };   // used by the preview
    return btn;
  }

  var weaponGrid = $('weapon-grid');
  var cosmeticGrid = $('cosmetic-grid');

  CONFIG.weapons.forEach(function (g) {
    g.names.forEach(function (name, i) { weaponGrid.appendChild(makeTile(g.type, i + 1, name, g.info)); });
  });
  CONFIG.cosmetics.names.forEach(function (name, i) {
    cosmeticGrid.appendChild(makeTile(CONFIG.cosmetics.type, i + 1, name, CONFIG.cosmetics.info));
  });

  /* ---------- 3. Tabs ---------- */
  var tabList = $('weapon-tabs');
  var tabs = Array.prototype.slice.call(tabList.querySelectorAll('.tab'));

  function selectTab(tab, moveFocus) {
    var filter = tab.dataset.filter;
    tabs.forEach(function (t) {
      var on = (t === tab);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    Array.prototype.forEach.call(weaponGrid.children, function (tile) {
      tile.hidden = !(filter === 'all' || tile.dataset.type === filter);
    });
    if (moveFocus) tab.focus();
  }
  tabList.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (tab) selectTab(tab, false);
  });
  tabList.addEventListener('keydown', function (e) {
    var i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    var next = null;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowLeft')  next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === 'Home')       next = tabs[0];
    if (e.key === 'End')        next = tabs[tabs.length - 1];
    if (next) { e.preventDefault(); selectTab(next, true); }
  });

  /* ---------- 4. Preview pop-up (video, loops, no sound) ---------- */
  var box = $('lightbox'), video = $('lb-video');
  var nameEl = $('lb-name'), subEl = $('lb-sub'), countEl = $('lb-count');
  var btnClose = $('lb-close'), btnPrev = $('lb-prev'), btnNext = $('lb-next');
  var list = [], index = 0, lastFocus = null;

  function show(i) {
    index = (i + list.length) % list.length;       // wraps around
    var item = list[index]._item;
    nameEl.textContent = item.name;
    subEl.textContent = item.info;
    countEl.textContent = (index + 1) + ' / ' + list.length;
    video.poster = 'img/' + item.id + '.png';
    video.src = 'video/' + item.id + '.mp4';
    video.load();
    var p = video.play();
    if (p && p.catch) p.catch(function () {});     // phones may block autoplay; poster stays visible
  }

  function openPreview(tile) {
    list = Array.prototype.filter.call(tile.parentNode.children, function (t) { return !t.hidden; });
    btnPrev.hidden = btnNext.hidden = list.length < 2;
    lastFocus = tile;
    box.hidden = false;
    document.body.classList.add('no-scroll');
    show(list.indexOf(tile));
    btnClose.focus();
  }

  function closePreview() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    box.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }

  [weaponGrid, cosmeticGrid].forEach(function (grid) {
    grid.addEventListener('click', function (e) {
      var tile = e.target.closest('.item');
      if (tile) openPreview(tile);
    });
  });
  btnClose.addEventListener('click', closePreview);
  btnPrev.addEventListener('click', function () { show(index - 1); });
  btnNext.addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) closePreview(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') closePreview();
    if (e.key === 'ArrowLeft'  && list.length > 1) show(index - 1);
    if (e.key === 'ArrowRight' && list.length > 1) show(index + 1);
    if (e.key === 'Tab') {                         // keep Tab inside the pop-up
      var f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var touchX = null;                               // swipe on phones
  box.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (touchX === null || list.length < 2) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- 5. Copy hashtags button ---------- */
  var copyBtn = $('copy-tags'), copyTimer = null;
  function flash(text, ok) {
    copyBtn.textContent = text;
    copyBtn.classList.toggle('done', ok);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { copyBtn.textContent = 'Copy hashtags'; copyBtn.classList.remove('done'); }, 1800);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  copyBtn.addEventListener('click', function () {
    var text = copyBtn.dataset.copy;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { flash('Copied!', true); },
        function () {
          var ok = fallbackCopy(text);
          flash(ok ? 'Copied!' : 'Copy failed', ok);
        });
    } else {
      var ok = fallbackCopy(text);
      flash(ok ? 'Copied!' : 'Copy failed', ok);
    }
  });

  /* ---------- 6. Light / dark mode (remembered on this device) ---------- */
  var themeBtn = $('theme-toggle'), root = document.documentElement;
  function paintThemeBtn() { themeBtn.textContent = root.dataset.theme === 'light' ? 'Dark mode' : 'Light mode'; }
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (err) {}
    paintThemeBtn();
  });
  paintThemeBtn();
})();
