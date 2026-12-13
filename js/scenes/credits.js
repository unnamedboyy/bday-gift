/* js/scenes/credits.js · scene `credits`: papan cast & crew iseng, setelah card dan sebelum guestbook.
   Teks bergulir pelan (WAAPI, jalan di compositor). Tahan layar untuk jeda. Reduced motion: daftar statis
   yang bisa digulir sendiri. Isi bisa diganti lewat BDAY.cfg.credits (opsional), `credits: false` mematikan scene. */
(function (BDAY) {
  'use strict';

  var DEFAULTS = {
    title: "Cast & Crew",
    subtitle: "A little surprise that was (almost) unplanned",
    entries: [
      { role: "Main Character", name: "You" },
      { role: "Producer", name: "Biyu, yes, that fish"},
      { role: "Director", name: "{from}, who panicking for ideas since last week" },
      { role: "Scriptwriter", name: "{from} again, staring into space at midnight" },
      { role: "Director of Photography", name: "Every screenshot and camera roll memory" },
      { role: "Production Designer", name: "Late-night moodboards and rough sketches" },
      { role: "Music Arranger", name: "Youtube music & my own ears" },
      { role: "Special Effects", name: "Warm wishes and quiet excitement" },
      { role: "Supporting Cast", name: "3 AM americano" }, 
      { role: "Special Thanks", name: "You, for still watching up to here" },
    ],
    footer: "Made with a good mood",
    end: "THE END",                              // "" = tanpa tulisan penutup
    hint: "Hold the screen if you want to pause.",
    skip: "Skip",
    next: "Next"
  };

  var C = null, win, track, hint, skip, next, anim = null, finished = false, land = false;

  function U() { return BDAY.util; }
  function str(v, d) { return typeof v === 'string' && v.trim() ? v : d; }

  function data() {
    var c = BDAY.cfg && BDAY.cfg.credits, list;
    if (!c || typeof c !== 'object') c = {};
    list = Array.isArray(c) ? c : c.entries;
    list = (Array.isArray(list) ? list : []).map(function (e) {
      if (Array.isArray(e)) return { role: str(e[0], ''), name: str(e[1], '') };
      return e && typeof e === 'object' ? { role: str(e.role, ''), name: str(e.name, '') } : null;
    }).filter(function (e) { return e && (e.role || e.name); });
    return {
      title: str(c.title, DEFAULTS.title),
      subtitle: typeof c.subtitle === 'string' ? c.subtitle : DEFAULTS.subtitle,
      entries: list.length ? list : DEFAULTS.entries,
      footer: typeof c.footer === 'string' ? c.footer : DEFAULTS.footer,
      end: typeof c.end === 'string' ? c.end : DEFAULTS.end
    };
  }

  /* label dari config bila ada; kalau kuncinya belum ada di config, pakai teks cadangan */
  function label(btn, key, fallback) {
    var t = (btn.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t || t === key) btn.textContent = fallback;
    return btn;
  }
  function still(el) {
    if (!el || typeof el.getAnimations !== 'function') return;
    try { el.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) { /* ignore */ }
  }
  function conceal(el, heir) {
    if (!el || el.hidden) return;
    if (heir && !heir.hidden && el.contains(document.activeElement)) { try { heir.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    el.hidden = true;
  }
  function landscape() { return window.innerWidth > window.innerHeight; }

  /* lampu sorot di tengah panel, sama seperti scene card */
  function light() {
    try {
      BDAY.room.cue('spot');
      BDAY.room.place({ spot: { x: window.innerWidth / 2, y: window.innerHeight * 0.45, r: '58vmin' } });
      if (BDAY.sign && typeof BDAY.sign.glow === 'function') BDAY.sign.glow(0.3);
    } catch (err) { U().fault('scene:credits', err); }
  }

  /* gulungan berhenti saat baris terakhir ("TAMAT") ada di sekitar tengah panel */
  function endY() {
    return Math.min(0, Math.round(win.clientHeight * 0.62 - track.offsetHeight));
  }
  function stop() {
    if (!anim) return;
    try { anim.cancel(); } catch (e) { /* ignore */ }
    anim = null;
  }
  function finish() {
    if (finished || !C) return;
    finished = true;
    stop();
    if (!win.classList.contains('is-static')) track.style.transform = 'translateY(' + endY() + 'px)';
    conceal(hint, next);
    conceal(skip, next);
    C.phase('end');
    BDAY.ui.show(next, { focus: true });
  }
  function begin(ctx) {
    var wh = win.clientHeight;
    if (ctx.reduced || !wh || typeof track.animate !== 'function') {
      win.classList.add('is-static');
      win.setAttribute('tabindex', '0');
      track.style.transform = '';
      finish();
      return;
    }
    var to = endY(), ms = U().clamp((wh - to) / 0.055, 9000, 45000);
    anim = track.animate(
      [{ transform: 'translateY(' + wh + 'px)' }, { transform: 'translateY(' + to + 'px)' }],
      { duration: ms, easing: 'linear', fill: 'forwards' });
    anim.onfinish = function () { if (C && C.isCurrent()) finish(); };
    hint.textContent = 'Hold the screen if you want to pause.';
    BDAY.ui.show(hint);
  }
  function hold(on) {
    if (!anim || finished) return;
    try { if (on) anim.pause(); else anim.play(); } catch (e) { /* ignore */ }
  }

  function mount(root, ctx) {
    var el = U().el, D = data();
    C = ctx;

    track = el('div', { class: 'credits-track' },
      el('h2', { class: 'credits-title', text: D.title }),
      D.subtitle ? el('p', { class: 'credits-sub', text: D.subtitle }) : null,
      el('dl', { class: 'credits-list' }, D.entries.map(function (e) {
        return el('div', { class: 'credits-row' },
          e.role ? el('dt', { class: 'credits-role', text: e.role }) : null,
          e.name ? el('dd', { class: 'credits-name', text: e.name }) : null);
      })),
      D.footer ? el('p', { class: 'credits-foot', text: D.footer }) : null,
      D.end ? el('p', { class: 'credits-end', text: D.end }) : null);
    win = el('div', { class: 'credits-window', role: 'region', 'aria-label': D.title }, track);
    root.appendChild(el('div', { class: 'credits-stage' }, win));

    hint = el('p', { class: 'direction', hidden: true });
    skip = label(BDAY.ui.ghost('credits.skip', 'credits-skip'), 'credits.skip', 'Lewati');
    next = label(BDAY.ui.tape('credits.next', 'credits-next'), 'credits.next', 'Lanjut');
    skip.hidden = true;
    next.hidden = true;
    ctx.dock.appendChild(hint);
    ctx.dock.appendChild(el('div', { class: 'dock__row' }, next, skip));

    ctx.action('credits-skip', function () { ctx.next(); });
    ctx.action('credits-next', function () { ctx.next(); });

    /* tahan untuk jeda, lepas untuk lanjut */
    ctx.listen(win, 'pointerdown', function () { hold(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { ctx.listen(win, n, function () { hold(false); }); });
  }

  function enter(ctx) {
    C = ctx;
    finished = false;
    land = landscape();
    stop();
    still(win);
    still(ctx.dock);
    ctx.dock.style.opacity = '';
    win.style.opacity = '';
    win.scrollTop = 0;
    win.classList.toggle('is-static', !!ctx.reduced);
    if (ctx.reduced) win.setAttribute('tabindex', '0'); else win.removeAttribute('tabindex');
    track.style.transform = ctx.reduced ? '' : 'translateY(' + (win.clientHeight || window.innerHeight) + 'px)';
    [hint, skip, next].forEach(function (n) { n.hidden = true; });
    light();
    BDAY.ui.chrome.mode('on');
    BDAY.state.credits = { rolling: true };
    ctx.phase('roll');
    U().animate(win, [{ opacity: 0 }, { opacity: 1 }], { ms: ctx.reduced ? 200 : 500, easing: U().EASE.out, fill: 'none', reduced: 'run' });
    BDAY.ui.say(str(BDAY.cfg && BDAY.cfg.credits && BDAY.cfg.credits.title, DEFAULTS.title));
    ctx.at(500, function () { begin(ctx); });
    ctx.at(1200, function () { if (!finished) BDAY.ui.show(skip); });
  }

  /* menuju guestbook: panel dan dock memudar (400 ms), gulungan berhenti di tempat */
  function exit(ctx) {
    if (anim) { try { anim.pause(); } catch (e) { /* ignore */ } }
    var o = { ms: ctx.reduced ? 200 : 400, easing: U().EASE.out, fill: 'forwards', reduced: 'run' };
    return Promise.all([
      U().animate(win, [{ opacity: 1 }, { opacity: 0 }], o),
      U().animate(ctx.dock, [{ opacity: 1 }, { opacity: 0 }], o)
    ]);
  }

  function reset(ctx) {
    stop();
    finished = false;
    still(win);
    if (ctx && ctx.dock) { still(ctx.dock); ctx.dock.style.opacity = ''; }
    win.style.opacity = '';
    win.scrollTop = 0;
    track.style.transform = '';
    [hint, skip, next].forEach(function (n) { n.hidden = true; });
    BDAY.state.credits = { rolling: false };
  }

  /* rotasi layar di tengah gulungan: lompat ke akhir (seperti scene record) */
  function resize() {
    var l = landscape();
    if (l === land) return;
    land = l;
    if (C && C.phase() === 'roll' && anim) finish();
  }

  BDAY.scene('credits', {
    phases: ['roll', 'end'],
    entry: { action: 'lights-off', label: 'card.lightsOff', via: 'cut' },
    available: function (cfg) { return !(cfg && cfg.credits === false); },
    mount: mount,
    enter: enter,
    exit: exit,
    reset: reset,
    resize: resize
  });
})(window.BDAY = window.BDAY || {});