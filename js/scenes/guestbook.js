/* js/scenes/guestbook.js · scene `guestbook`: cap / reaksi singkat di buku tamu, sebelum tirai ditutup.
   Tiap tombol di dock = satu cap; tekan lagi untuk melepas. Cap menempel di halaman buku dengan putaran acak.
   Isi bisa diganti lewat BDAY.cfg.guestbook (opsional), `guestbook: false` mematikan scene. */
(function (BDAY) {
  'use strict';

  var DEFAULTS = {
    title: "Post-Screening",
    hint: "Pick just one stamp before the curtain closes.",
    added: "1 stamp placed. Switch it anytime, or close the curtain.",
    skip: "Skip",
    close: "Turn off the lights",
    stamps: [
      { icon: "🥹", text: "Touched" },
      { icon: "🫠", text: "Melted" },
      { icon: "☺️", text: "Smiling" },
      { icon: "🤭", text: "Shy" },
      { icon: "😐", text: "Just okay" },
      { icon: "😒", text: "Meh" },
    ]
  };

  var C = null, D = null, page, board, dateEl, hintEl, picks, skip, close, slots = [], pickBtns = [], placed = {};

  function U() { return BDAY.util; }
  function str(v, d) { return typeof v === 'string' && v.trim() ? v : d; }

  function data() {
    var c = BDAY.cfg && BDAY.cfg.guestbook, list;
    if (!c || typeof c !== 'object') c = {};
    list = (Array.isArray(c) ? c : Array.isArray(c.stamps) ? c.stamps : []).map(function (s) {
      if (typeof s === 'string') return { icon: '', text: s };
      return s && typeof s === 'object' && str(s.text, '') ? { icon: str(s.icon, ''), text: s.text.trim() } : null;
    }).filter(Boolean).slice(0, 9);
    return {
      title: str(c.title, DEFAULTS.title),
      hint: str(c.hint, DEFAULTS.hint),
      stamps: list.length ? list : DEFAULTS.stamps
    };
  }
  function when() {
    var w = BDAY.show && BDAY.show.wishTime;
    return w instanceof Date && !isNaN(w.getTime()) ? w : U().now();
  }
  function label(btn, key, fallback) {
    var t = (btn.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t || t === key) btn.textContent = fallback;
    return btn;
  }
  function still(el) {
    if (!el || typeof el.getAnimations !== 'function') return;
    try { el.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) { /* ignore */ }
  }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function light() {
    try {
      if (!page || !page.getClientRects().length) return;
      var r = page.getBoundingClientRect();
      BDAY.room.cue('spot');
      BDAY.room.place({ spot: { x: r.left + r.width / 2, y: r.top + r.height / 2, r: (Math.max(r.width, r.height) / 2 + 80) / 0.72 } });
      if (BDAY.sign && typeof BDAY.sign.glow === 'function') BDAY.sign.glow(0.3);
    } catch (err) { U().fault('scene:guestbook', err); }
  }

  /* ---- cap: satu per tombol, menempel di slotnya ---- */
  function count() { return Object.keys(placed).length; }
  function sync() {
    var n = count();
    hintEl.textContent = n ? n + 'The stamp is already in place. Add some more, or close the curtain.' : D.hint;
    if (n) {
      skip.hidden = true;
      if (close.hidden) BDAY.ui.show(close);
      C.phase('stamped');
    } else {
      close.hidden = true;
      if (skip.hidden) BDAY.ui.show(skip);
      C.phase('pick');
    }
    BDAY.state.guestbook = { stamps: Object.keys(placed).map(function (i) { return D.stamps[i].text; }) };
  }
  function addStamp(i) {
    var el = U().el, s = D.stamps[i], w = when(), red = C.reduced;
    var node = el('div', {
      class: 'guest-ink',
      style: { '--r': rand(-14, 14).toFixed(1) + 'deg', '--dx': rand(-8, 8).toFixed(0) + 'px', '--dy': rand(-6, 6).toFixed(0) + 'px' }
    },
      s.icon ? el('span', { class: 'guest-ink__icon', 'aria-hidden': 'true', text: s.icon }) : null,
      el('span', { class: 'guest-ink__text', text: s.text }),
      el('span', { class: 'guest-ink__time', text: U().fmtDate(w) }));
    slots[i].appendChild(node);
    placed[i] = node;
    U().animate(node, red ? [{ opacity: 0 }, { opacity: 0.9 }]
      : [{ opacity: 0, scale: '1.8' }, { opacity: 0.9, scale: '0.95', offset: 0.7 }, { opacity: 0.9, scale: '1' }],
      { ms: red ? 150 : 260, easing: U().EASE.out, fill: 'none', reduced: 'run' });
    try { BDAY.sfx.play('tick'); } catch (e) { /* ignore */ }
  }
  function removeStamp(i) {
    var node = placed[i], gone = function () { if (node.parentNode) node.parentNode.removeChild(node); };
    delete placed[i];
    var p = U().animate(node, [{ opacity: 0.9 }, { opacity: 0 }], { ms: 150, fill: 'forwards', reduced: 'run' });
    if (p && typeof p.then === 'function') p.then(gone, gone); else gone();
  }
  function toggle(btn) {
    var b = btn && btn.closest ? btn.closest('[data-choice]') : btn;
    var i = b ? parseInt(b.getAttribute('data-choice'), 10) : NaN, s = D.stamps[i];
    if (isNaN(i) || !s) return;
    var on = !placed[i];
    if (on) addStamp(i); else removeStamp(i);
    pickBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    BDAY.ui.say('Cap ' + s.text + (on ? ' ditempel.' : ' dilepas.'));
    sync();
  }
  function clear() {
    placed = {};
    slots.forEach(function (s) { s.innerHTML = ''; });
    pickBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    BDAY.state.guestbook = { stamps: [] };
  }

  function mount(root, ctx) {
    var el = U().el;
    C = ctx;
    D = data();

    slots = [];
    board = el('div', { class: 'guest-board' }, D.stamps.map(function () {
      var n = el('div', { class: 'guest-slot' });
      slots.push(n);
      return n;
    }));
    dateEl = el('p', { class: 'guest-date' });
    page = el('div', { class: 'guest-page' }, el('h2', { class: 'guest-title', text: D.title }), board, dateEl);
    root.appendChild(el('div', { class: 'guest-stage' }, page));

    pickBtns = D.stamps.map(function (s, i) {
      return el('button', { type: 'button', class: 'guest-pick', 'data-action': 'guest-stamp', 'data-choice': String(i), 'aria-pressed': 'false' },
        s.icon ? el('span', { class: 'guest-pick__icon', 'aria-hidden': 'true', text: s.icon }) : null,
        el('span', { class: 'guest-pick__text', text: s.text }));
    });
    hintEl = el('p', { class: 'direction', hidden: true, text: D.hint });
    picks = el('div', { class: 'guest-picks', role: 'group', 'aria-label': D.title, hidden: true }, pickBtns);
    skip = label(BDAY.ui.ghost('guestbook.skip', 'guest-skip'), 'guestbook.skip', 'Lewati');
    close = label(BDAY.ui.tape('card.lightsOff', 'lights-off'), 'card.lightsOff', 'Matikan lampunya');
    skip.hidden = true;
    close.hidden = true;
    ctx.dock.appendChild(hintEl);
    ctx.dock.appendChild(picks);
    ctx.dock.appendChild(el('div', { class: 'dock__row' }, close, skip));

    ctx.action('guest-stamp', function (target) { toggle(target); });
    ctx.action('guest-skip', function () { ctx.next(); });
    ctx.action('lights-off', function () { ctx.next(); });
  }

  function enter(ctx) {
    var w = when();
    C = ctx;
    still(page);
    still(ctx.dock);
    ctx.dock.style.opacity = '';
    clear();
    dateEl.textContent = U().fmtDate(w) + ' · ' + U().fmtTime(w);
    hintEl.textContent = D.hint;
    [hintEl, picks, skip, close].forEach(function (n) { n.hidden = true; });
    page.style.opacity = '0';
    BDAY.ui.chrome.mode('on');
    ctx.phase('pick');
    light();
    ctx.at(300, function () {
      page.style.opacity = '';
      U().animate(page, ctx.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }],
        { ms: ctx.reduced ? 200 : 500, easing: U().EASE.out, fill: 'none', reduced: 'run' });
      BDAY.ui.say(D.title + '. ' + D.hint);
    });
    ctx.at(800, function () {
      BDAY.ui.show(hintEl);
      BDAY.ui.show(picks);
      if (!count()) BDAY.ui.show(skip);
    });
  }

  /* menuju tirai: halaman dan dock memudar (600 ms), sama seperti scene card */
  function exit(ctx) {
    var o = { ms: ctx.reduced ? 200 : 600, easing: U().EASE.out, fill: 'forwards', reduced: 'run' };
    return Promise.all([
      U().animate(page, [{ opacity: 1 }, { opacity: 0 }], o),
      U().animate(ctx.dock, [{ opacity: 1 }, { opacity: 0 }], o)
    ]);
  }

  function reset(ctx) {
    still(page);
    if (ctx && ctx.dock) { still(ctx.dock); ctx.dock.style.opacity = ''; }
    page.style.opacity = '';
    clear();
    [hintEl, picks, skip, close].forEach(function (n) { n.hidden = true; });
  }

  BDAY.scene('guestbook', {
    phases: ['pick', 'stamped'],
    entry: { action: 'credits-next', label: 'card.next', via: 'cut' },
    available: function (cfg) { return !(cfg && cfg.guestbook === false); },
    mount: mount,
    enter: enter,
    exit: exit,
    reset: reset,
    resize: light
  });
})(window.BDAY = window.BDAY || {});