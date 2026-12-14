/* js/scenes/booth.js · the photo booth overlay, opened from the curtain's "Take your moment" tape.
   She takes a photo of her expression right now: live camera behind a frame (a PNG with a transparent
   hole, or a built-in polaroid when there is none), a 3-2-1 count, then Retake / Save. The photo lives
   only in memory on her phone: nothing is uploaded, stored or sent. "Send a message" just opens the
   replyLink (no text, no picture); she writes to the maker herself. No camera? A file input with
   capture="user" opens the phone camera instead and the result is framed the same way.
   Registers the global actions open-booth, close-booth, booth-start, booth-shoot, booth-retake,
   booth-save, booth-fallback. Words: ui.booth.* in config.js; frame and options: config.booth. */
(function (BDAY) {
  'use strict';
  var MAX = 1600, view = null, frameP = null;

  function U() { return BDAY.util; }
  function fault(err) { U().fault('scene:booth', err); }
  function raw() { return window.BDAY_CONFIG || {}; }
  function conf() {
    var b = raw().booth, h;
    if (!b || typeof b !== 'object') b = {};
    h = b.hole && typeof b.hole === 'object' ? b.hole : null;
    if (h && !['x', 'y', 'w', 'h'].every(function (k) { return typeof h[k] === 'number' && h[k] >= 0 && h[k] <= 1; })) h = null;
    var gap = typeof b.gap === 'string' && b.gap.trim() ? b.gap.trim() : 'blur';
    if (gap !== 'blur') {   // a CSS colour, or "none"
      var probe = document.createElement('i').style;
      probe.color = gap;
      if (gap === 'none') gap = '';
      else if (!probe.color) gap = 'blur';
    }
    return { frame: typeof b.frame === 'string' ? b.frame.trim() : '', hole: h, mirror: b.mirror === true, gap: gap,
      caption: typeof b.caption === 'string' ? b.caption : 'Happy birthday, {name}' };
  }
  function me() { var c = BDAY.cfg || {}; return { name: c.name || '', nickname: c.nickname || c.name || '', from: c.from || '' }; }
  function cameraOk() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext === true && !BDAY.env.inApp;
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function fit(w, h) { var k = Math.min(1, MAX / Math.max(w, h)); return { w: Math.round(w * k), h: Math.round(h * k) }; }
  function wishTime() {
    var w = BDAY.show && BDAY.show.wishTime;
    return w instanceof Date && !isNaN(w.getTime()) ? w : U().now();
  }

  /* ---- the frame: { layer: canvas to draw over the photo, src: data URL for the preview, W, H, hole } ---- */
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var i = new Image();
      i.onload = function () { resolve(i); };
      i.onerror = function () { reject(new Error('frame not loaded: ' + src)); };
      i.src = src;
    });
  }
  /* Finding the hole. A transparent pixel has alpha < 16. The mask is shrunk by a few pixels so that thin
     gaps between stickers no longer join the hole to the little pockets around it, then the LARGEST
     connected transparent area is the hole, and its bounding box (grown back by the same few pixels) is
     where the photo goes. Stickers that poke into the hole, or sit over its middle, no longer shrink it.
     config.booth.hole ({x,y,w,h} as 0..1 fractions) overrides all of this. */
  function shrink(m, W, H, R) {
    var t = new Uint8Array(m.length), out = new Uint8Array(m.length), x, y, a, b, i;
    for (y = 0; y < H; y++) {                       // rows: a run [a,b] of ones keeps [a+R, b-R]
      x = 0;
      while (x < W) {
        if (!m[y * W + x]) { x++; continue; }
        a = x;
        while (x < W && m[y * W + x]) x++;
        for (i = a + R; i <= x - 1 - R; i++) t[y * W + i] = 1;
      }
    }
    for (x = 0; x < W; x++) {                       // columns, the same
      y = 0;
      while (y < H) {
        if (!t[y * W + x]) { y++; continue; }
        a = y;
        while (y < H && t[y * W + x]) y++;
        for (i = a + R; i <= y - 1 - R; i++) out[i * W + x] = 1;
      }
    }
    return out;
  }
  function findHole(data, W, H) {
    var n = W * H, m = new Uint8Array(n), i;
    for (i = 0; i < n; i++) m[i] = data[i * 4 + 3] < 16 ? 1 : 0;
    var R = Math.max(2, Math.round(Math.min(W, H) / 180));
    var e = shrink(m, W, H, R), seen = new Uint8Array(n), stack = new Int32Array(n), best = null;
    for (i = 0; i < n; i++) {
      if (!e[i] || seen[i]) continue;
      var sp = 0, area = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
      stack[sp++] = i;
      seen[i] = 1;
      while (sp) {
        var q = stack[--sp], x = q % W, y = (q - x) / W;
        area++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && e[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; stack[sp++] = q - 1; }
        if (x < W - 1 && e[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; stack[sp++] = q + 1; }
        if (y > 0 && e[q - W] && !seen[q - W]) { seen[q - W] = 1; stack[sp++] = q - W; }
        if (y < H - 1 && e[q + W] && !seen[q + W]) { seen[q + W] = 1; stack[sp++] = q + W; }
      }
      if (!best || area > best.area) best = { area: area, x0: x0, x1: x1, y0: y0, y1: y1 };
    }
    if (!best || best.area < n * 0.01) return null;
    var x = Math.max(0, best.x0 - R), y = Math.max(0, best.y0 - R);
    return { x: x, y: y, w: Math.min(W, best.x1 + R + 1) - x, h: Math.min(H, best.y1 + R + 1) - y };
  }
  function fromPng(img, o) {
    var W = img.naturalWidth, H = img.naturalHeight;
    if (!W || !H) return null;
    var S = fit(W, H), c = canvas(S.w, S.h), g = c.getContext('2d');
    if (!g) return null;
    g.drawImage(img, 0, 0, S.w, S.h);
    var src, hole = null;
    try {   // a canvas tainted by a file:// image throws here: then the built-in frame is used
      var data = g.getImageData(0, 0, S.w, S.h).data;
      src = c.toDataURL('image/png');
      hole = findHole(data, S.w, S.h);
    } catch (e) { return null; }
    if (o.hole) hole = { x: o.hole.x * S.w, y: o.hole.y * S.h, w: o.hole.w * S.w, h: o.hole.h * S.h };
    if (!hole || hole.w < S.w * 0.1 || hole.h < S.h * 0.1) hole = { x: S.w * 0.08, y: S.h * 0.08, w: S.w * 0.84, h: S.h * 0.62 };
    return { layer: c, src: src, W: S.w, H: S.h, hole: hole };
  }
  function triplet(name, hex) {
    var s = U().token(name), m;
    if (hex) {
      m = /^#([0-9a-f]{6})$/i.exec(s);
      if (m) { var x = parseInt(m[1], 16); return [x >> 16 & 255, x >> 8 & 255, x & 255]; }
      return null;
    }
    m = s.split(',').map(function (c) { return parseInt(c, 10); });
    return m.length === 3 && m.every(function (c) { return isFinite(c); }) ? m : null;
  }
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  /* no PNG (or it failed): a polaroid made here, so the booth always works */
  function builtIn(o) {
    var m = me(), cap = o.caption.replace(/\{(name|nickname)\}/g, function (x, k) { return m[k]; }).replace(/\s+/g, ' ').trim(), date = U().fmtDate(wishTime());
    return Promise.all([
      BDAY.fonts.load('700 1em "Shantell Sans"', cap),
      BDAY.fonts.load('italic 400 1em "Courier Prime"', date)
    ]).then(function () {
      var W = 1080, H = 1350, c = canvas(W, H), g = c.getContext('2d');
      if (!g) return null;
      var wick = triplet('--rgb-wick') || [255, 241, 214], tung = triplet('--rgb-tungsten') || wick, ink = triplet('--c-ink', true) || [11, 13, 27];
      var hand = (U().token('--font-hand') || 'sans-serif'), script = (U().token('--font-script') || 'monospace');
      var hole = { x: 90, y: 90, w: 900, h: 900 };
      var gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, rgb(wick));
      gr.addColorStop(1, rgb([0, 1, 2].map(function (i) { return wick[i] + (tung[i] - wick[i]) * 0.14; })));
      g.fillStyle = gr;
      g.beginPath();
      g.rect(0, 0, W, H);
      g.rect(hole.x, hole.y, hole.w, hole.h);
      g.fill('evenodd');
      g.strokeStyle = 'rgba(11,13,27,.18)';
      g.lineWidth = 6;
      g.strokeRect(hole.x - 3, hole.y - 3, hole.w + 6, hole.h + 6);
      g.fillStyle = rgb(ink);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (cap) {
        var size = 68;
        g.font = '700 ' + size + 'px ' + hand;
        while (size > 36 && g.measureText(cap).width > W - 180) { size -= 2; g.font = '700 ' + size + 'px ' + hand; }
        g.fillText(cap, W / 2, 1160);
      }
      g.globalAlpha = 0.7;
      g.font = 'italic 400 34px ' + script;
      g.fillText(date, W / 2, 1255);
      g.globalAlpha = 1;
      return { layer: c, src: c.toDataURL('image/png'), W: W, H: H, hole: hole };
    });
  }
  function loadFrame() {
    if (frameP) return frameP;
    var o = conf();
    var built = function () { return builtIn(o); };
    frameP = (o.frame
      ? loadImage(o.frame).then(function (img) {
        var f = fromPng(img, o);
        if (!f) throw new Error('the frame canvas is tainted or empty');
        return f;
      }).then(null, function (err) {
        console.warn('[booth] ' + (err && err.message ? err.message : err) + ': using the built-in frame');
        try { BDAY.notes.add('boothFrame', { file: o.frame }); } catch (e) { /* ignore */ }
        return built();
      })
      : built()).then(null, function (err) { fault(err); return null; });
    return frameP;
  }

  /* a photo cover-fitted into a rectangle (flipped inside it when mirrored) */
  function cover(g, src, sw, sh, dx, dy, dw, dh, mirror) {
    var k = Math.max(dw / sw, dh / sh), cw = dw / k, ch = dh / k;
    g.save();
    g.beginPath();
    g.rect(dx, dy, dw, dh);
    g.clip();
    if (mirror) { g.translate(2 * dx + dw, 0); g.scale(-1, 1); }
    g.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, dx, dy, dw, dh);
    g.restore();
  }
  /* The photo under the whole frame. Layer 1 fills every pixel the frame leaves see-through outside the
     hole (small gaps between stickers) so the saved picture has no transparent spots: a soft blur of the
     photo itself ("blur"), or a plain colour (config.booth.gap). Layer 2 is the photo in the hole. Layer 3
     is the frame. */
  function compose(f, src, sw, sh, mirror, gap) {
    var c = canvas(f.W, f.H), g = c.getContext('2d'), h = f.hole;
    if (gap === 'blur') {
      var b1 = canvas(48, Math.max(1, Math.round(48 * f.H / f.W))), b2 = canvas(240, Math.max(1, Math.round(240 * f.H / f.W)));
      cover(b1.getContext('2d'), src, sw, sh, 0, 0, b1.width, b1.height, mirror);
      b2.getContext('2d').drawImage(b1, 0, 0, b2.width, b2.height);   // two soft up-steps = a blur without ctx.filter
      g.drawImage(b2, 0, 0, f.W, f.H);
    } else if (gap) {
      g.fillStyle = gap;
      g.fillRect(0, 0, f.W, f.H);
    }
    g.fillStyle = '#0B0D1B';
    g.fillRect(h.x, h.y, h.w, h.h);
    cover(g, src, sw, sh, h.x, h.y, h.w, h.h, mirror);
    g.drawImage(f.layer, 0, 0);
    return c;
  }
  function fileName() {
    var s = BDAY.t('booth.fileName') || 'my-moment';
    try { s = s.toLocaleLowerCase(BDAY.cfg.locale); } catch (e) { s = s.toLowerCase(); }
    s = s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().replace(/\s+/g, '-').replace(/-{2,}/g, '-').replace(/^[-.]+|[-.]+$/g, '');
    return s || 'my-moment';
  }

  /* ---- the view ---- */
  function note(v, key) {
    if (view !== v) return;
    if (BDAY.ui.text(v.status, 'booth.' + key, null, { say: true })) BDAY.ui.show(v.status);
  }
  function clearNote(v) { v.status.setAttribute('hidden', ''); }
  function stopStream(v) {
    if (v.stream) { try { v.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* ignore */ } }
    v.stream = null;
    v.video.srcObject = null;
    v.video.hidden = true;
    v.back.srcObject = null;
    v.back.hidden = true;
  }
  /* the camera on, in the hole and (blurred) behind the whole frame */
  function showLive(v) {
    v.video.hidden = false;
    v.back.hidden = conf().gap !== 'blur';
    var pl = v.back.play && !v.back.hidden ? v.back.play() : null;
    if (pl && pl.catch) pl.catch(function () { /* ignore */ });
  }
  function cancelTimers(v) { v.timers.forEach(function (id) { BDAY.clock.cancel(id); }); v.timers = []; }
  function revoke(v) {
    if (v.url) { try { (window.URL || window.webkitURL).revokeObjectURL(v.url); } catch (e) { /* ignore */ } }
    v.url = null;
    v.href = null;
  }
  function teardown() {
    var v = view;
    if (!v) return;
    view = null;
    cancelTimers(v);
    stopStream(v);
    revoke(v);
  }
  /* which tapes show in which mode; the primary one takes focus */
  function setMode(v, mode, quiet) {
    v.mode = mode;
    var cam = cameraOk() && !v.noCam, vis = {
      intro: { start: cam, fallback: true },
      live: { shoot: true },
      result: { save: !!BDAY.env.canDownload, retake: true }
    }[mode] || {};
    ['start', 'shoot', 'save', 'retake', 'fallback'].forEach(function (k) { v[k].hidden = !vis[k]; });
    var p = mode === 'intro' ? (cam ? v.start : v.fallback) : mode === 'live' ? v.shoot
      : mode === 'result' ? (vis.save ? v.save : v.retake) : null;
    if (p && !quiet) { p.hidden = true; BDAY.ui.show(p, { focus: true }); }
    return p;
  }

  function startCamera(v) {
    if (view !== v || v.mode !== 'intro' || v.starting) return;
    v.starting = true;
    clearNote(v);
    v.ready.then(function (f) {
      if (view !== v) return;
      if (!f) { v.starting = false; note(v, 'failed'); return; }
      var p;
      try {
        p = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      } catch (e) { v.starting = false; v.noCam = true; setMode(v, 'intro'); note(v, 'noCamera'); return; }
      p.then(function (stream) {
        v.starting = false;
        if (view !== v) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* ignore */ } return; }
        v.stream = stream;
        v.source = 'camera';
        v.video.onloadedmetadata = function () {
          v.video.onloadedmetadata = null;
          var pl = v.video.play();
          if (pl && pl.catch) pl.catch(function () { /* the picture still shows */ });
          if (view === v && v.stream) { showLive(v); setMode(v, 'live'); }
        };
        v.back.srcObject = stream;
        v.video.srcObject = stream;
        v.timers.push(BDAY.clock.after(6000, function () {   // a stream that never starts
          if (view === v && v.mode === 'intro' && v.stream && !v.video.videoWidth) {
            stopStream(v);
            v.noCam = true;
            setMode(v, 'intro');
            note(v, 'failed');
          }
        }));
      }, function (err) {
        v.starting = false;
        if (view !== v) return;
        var n = err && err.name;
        v.noCam = true;
        setMode(v, 'intro');
        note(v, n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError' ? 'noCamera' : 'denied');
      });
    });
  }
  function shoot(v) {
    if (view !== v || v.mode !== 'live' || !v.video.videoWidth) return;
    setMode(v, 'count');
    clearNote(v);
    var say = BDAY.t('booth.countdown');
    if (say) BDAY.ui.say(say);
    var n = 3;
    var step = function () {
      if (view !== v || v.mode !== 'count') return;
      if (n === 0) { snap(v); return; }
      v.count.textContent = String(n);
      v.count.hidden = false;
      try { BDAY.sfx.play('tick'); } catch (e) { /* ignore */ }
      if (!BDAY.env.reducedMotion) U().animate(v.count, [{ opacity: 0, scale: '1.4' }, { opacity: 1, scale: '1' }], { ms: 350, fill: 'none' });
      n -= 1;
      v.timers.push(BDAY.clock.after(1000, step));
    };
    step();
  }
  function snap(v) {
    v.count.hidden = true;
    var vid = v.video, c;
    try { c = compose(v.frame, vid, vid.videoWidth, vid.videoHeight, conf().mirror, conf().gap); } catch (err) {
      fault(err);
      stopStream(v);
      setMode(v, 'intro');
      note(v, 'failed');
      return;
    }
    stopStream(v);
    try { BDAY.sfx.play('pop'); } catch (e) { /* ignore */ }
    U().vibrate(30);
    if (!BDAY.env.reducedMotion) U().animate(v.flash, [{ opacity: 0.9 }, { opacity: 0 }], { ms: 400, fill: 'none' });
    showResult(v, c);
  }
  function showResult(v, c) {
    var fail = function () { if (view !== v) return; setMode(v, 'intro'); note(v, 'failed'); };
    var finish = function (url, owned) {
      if (view !== v) { if (owned) { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } } return; }
      revoke(v);
      v.url = owned ? url : null;
      v.href = url;
      v.result.src = url;
      v.result.hidden = false;
      v.video.hidden = true;
      v.back.hidden = true;
      setMode(v, 'result');
      if (!BDAY.env.canDownload) note(v, 'savedIos');   // iPhone and in-app browsers: press and hold the photo
    };
    try {
      var URLs = window.URL || window.webkitURL;
      if (typeof c.toBlob === 'function' && URLs && typeof URLs.createObjectURL === 'function') {
        c.toBlob(function (b) { if (!b) fail(); else { try { finish(URLs.createObjectURL(b), true); } catch (e) { fault(e); fail(); } } }, 'image/png');
      } else finish(c.toDataURL('image/png'), false);
    } catch (err) { fault(err); fail(); }
  }
  function save(v) {
    if (view !== v || v.mode !== 'result' || !v.href) return;
    var a = U().el('a', { href: v.href, download: fileName() + '.png' });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    note(v, 'saved');
  }
  function retake(v) {
    if (view !== v || v.mode !== 'result') return;
    v.result.hidden = true;
    v.result.removeAttribute('src');
    revoke(v);
    clearNote(v);
    setMode(v, 'intro');
    if (v.source === 'camera' && cameraOk() && !v.noCam) startCamera(v);
    else if (v.source === 'file') v.input.click();
  }
  function fromFile(v) {
    var file = v.input.files && v.input.files[0];
    v.input.value = '';
    if (!file || view !== v) return;
    var URLs = window.URL || window.webkitURL, url = URLs.createObjectURL(file), img = new Image();
    clearNote(v);
    setMode(v, 'busy');
    img.onload = function () {
      try { URLs.revokeObjectURL(url); } catch (e) { /* ignore */ }
      if (view !== v) return;
      v.ready.then(function (f) {
        if (view !== v) return;
        try {
          v.source = 'file';
          showResult(v, compose(f, img, img.naturalWidth, img.naturalHeight, false, conf().gap));
        } catch (err) { fault(err); setMode(v, 'intro'); note(v, 'failed'); }
      });
    };
    img.onerror = function () {
      try { URLs.revokeObjectURL(url); } catch (e) { /* ignore */ }
      if (view === v) { setMode(v, 'intro'); note(v, 'failed'); }
    };
    img.src = url;
  }

  function open(opener) {
    var el = U().el, ui = BDAY.ui, cfg = BDAY.cfg || {};
    var v = { mode: 'intro', timers: [], stream: null, url: null, href: null, source: null, frame: null, noCam: false, starting: false };
    var title = el('h2', { class: 'booth-title', id: 'booth-title' });
    var labelled = ui.text(title, 'booth.title');
    v.close = ui.ghost('booth.close', 'close-booth', { hidden: false });
    v.privacy = el('p', { class: 'note booth-privacy' });
    ui.text(v.privacy, 'booth.privacy');
    v.back = el('video', { class: 'booth-back', playsinline: true, muted: true, autoplay: true, hidden: true, 'aria-hidden': 'true' });
    v.back.muted = true;
    v.video = el('video', { class: 'booth-video', playsinline: true, muted: true, autoplay: true, hidden: true, 'aria-hidden': 'true' });
    v.video.muted = true;
    v.frameImg = el('img', { class: 'booth-frame', alt: '', 'aria-hidden': 'true', draggable: 'false' });
    v.result = el('img', { class: 'booth-result', alt: BDAY.t('booth.resultAlt') || '', hidden: true });
    v.count = el('div', { class: 'booth-count', 'aria-hidden': 'true', hidden: true });
    v.flash = el('div', { class: 'booth-flash', 'aria-hidden': 'true' });
    v.stage = el('div', { class: 'booth-stage', hidden: true }, v.back, v.video, v.frameImg, v.result, v.count, v.flash);
    v.status = el('p', { class: 'note booth-status', role: 'status', hidden: true });
    v.start = ui.tape('booth.start', 'booth-start');
    v.shoot = ui.tape('booth.shoot', 'booth-shoot');
    v.save = ui.tape('booth.save', 'booth-save');
    v.retake = ui.tape('booth.retake', 'booth-retake', { variant: 'gaffer' });
    v.fallback = ui.tape('booth.fallback', 'booth-fallback', { variant: 'gaffer' });
    v.message = cfg.replyLink ? ui.linkTape(cfg.from ? 'booth.message' : 'booth.messageNoName', cfg.replyLink, 'booth-message', { hidden: false }) : null;
    v.input = el('input', { type: 'file', accept: 'image/*', capture: 'user', hidden: true, tabindex: '-1', 'aria-hidden': 'true' });
    v.input.addEventListener('change', function () { try { fromFile(v); } catch (err) { fault(err); } });
    var content = el('div', { class: 'booth-page' },
      el('div', { class: 'booth-head' }, labelled ? title : el('span'), v.close),
      v.privacy, v.stage, v.status,
      el('div', { class: 'booth-actions' }, v.start, v.shoot, v.save, v.retake, v.fallback, v.message, v.input));
    var primary = null;
    ui.overlay.open('booth', {
      returnTo: opener,
      focus: null,
      build: function (o) {
        view = v;                                     // set here: open() may first close another overlay
        if (labelled) o.setAttribute('aria-labelledby', 'booth-title');
        o.appendChild(content);
        o.scrollTop = 0;
        primary = setMode(v, 'intro', true);
      }
    });
    if (primary) ui.show(primary, { focus: true });
    /* the frame loads (or is drawn) while she reads; the stage appears when it is ready */
    v.ready = loadFrame().then(function (f) {
      if (view !== v) return f;
      v.frame = f;
      if (!f) { v.noCam = true; setMode(v, 'intro'); note(v, 'failed'); return f; }
      v.stage.style.setProperty('--ar', String(f.W / f.H));
      var gap = conf().gap;
      if (gap && gap !== 'blur') v.stage.style.background = gap;
      var pct = function (a, b) { return (a / b * 100).toFixed(3) + '%'; };
      v.video.style.left = pct(f.hole.x, f.W);
      v.video.style.top = pct(f.hole.y, f.H);
      v.video.style.width = pct(f.hole.w, f.W);
      v.video.style.height = pct(f.hole.h, f.H);
      v.frameImg.src = f.src;
      v.stage.removeAttribute('hidden');
      return f;
    });
  }

  BDAY.ui.onAction('open-booth', function (el) { open(el); });
  BDAY.ui.onAction('close-booth', function () { BDAY.ui.overlay.close(); });
  BDAY.ui.onAction('booth-start', function (el) { if (view && el === view.start) startCamera(view); });
  BDAY.ui.onAction('booth-shoot', function (el) { if (view && el === view.shoot) shoot(view); });
  BDAY.ui.onAction('booth-save', function (el) { if (view && el === view.save) save(view); });
  BDAY.ui.onAction('booth-retake', function (el) { if (view && el === view.retake) retake(view); });
  BDAY.ui.onAction('booth-fallback', function (el) { if (view && el === view.fallback) view.input.click(); });
  BDAY.on('overlay', function (d) { if (!d || d.name !== 'booth') teardown(); });
  /* a hidden tab must not keep the camera on */
  BDAY.on('visibility', function (d) {
    var v = view;
    if (!d || !d.hidden || !v || !v.stream) return;
    cancelTimers(v);
    stopStream(v);
    v.count.hidden = true;
    if (v.mode === 'live' || v.mode === 'count' || v.mode === 'intro') setMode(v, 'intro', true);
  });
})(window.BDAY = window.BDAY || {});