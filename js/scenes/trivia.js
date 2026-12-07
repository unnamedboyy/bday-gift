/* js/scenes/trivia.js · scene `trivia`: kuis santai & receh di antara projector dan cake. */
(function (BDAY) {
  'use strict';

  var DEFAULT_QUESTIONS = [
    {
      q: 'Kalau lagi keluar nyari makan tanpa rencana, opsi paling aman itu...',
      options: [
        'Kopi + camilan asin',
        'Mie atau nasi hangat',
        'Es manis dulu, mikir belakangan'
      ],
      answer: 1,
      note: 'Pilihan aman yang jarang bikin nyesel.'
    },
    {
      q: 'Mode paling sering muncul kalau hari lagi padat-padatnya?',
      options: [
        'Sok produktif padahal ngantuk',
        'Hemat baterai sejak jam tiga sore',
        'Ketawa sendiri gara-gara hal random'
      ],
      answer: 1,
      note: 'Wajar banget, baterai sosial ada batasnya.'
    },
    {
      q: 'Kalimat paling jujur pas diajak jalan dadakan?',
      options: [
        '"Gas, asal nggak macet parah"',
        '"Boleh, tapi pulang jangan kemalaman"',
        '"Tergantung menunya apa dulu"'
      ],
      answer: 2,
      note: 'Prioritas utama jelas urusan perut.'
    }
  ];

  var C = null;
  var stageBox = null;
  var counterEl = null;
  var questionEl = null;
  var optionsBox = null;
  var feedbackEl = null;
  var nextBtn = null;
  var cakeBtn = null;

  var items = [];
  var idx = 0;
  var picked = -1;
  var finished = false;

  function U() {
    return BDAY.util;
  }

  function questions() {
    var cfgList = BDAY.cfg && Array.isArray(BDAY.cfg.trivia) ? BDAY.cfg.trivia : null;
    if (cfgList && cfgList.length) return cfgList;
    return DEFAULT_QUESTIONS;
  }

  function goToCake() {
    if (BDAY.director && typeof BDAY.director.goTo === 'function') {
      BDAY.director.goTo('cake', { via: 'dip', trigger: 'trivia-done' });
      return;
    }
    if (C && typeof C.next === 'function') C.next();
  }

  function renderQuestion() {
    var total = items.length;
    if (!total) {
      finished = true;
      if (counterEl) counterEl.hidden = true;
      if (questionEl) questionEl.textContent = 'Sesi kuis selesai.';
      if (optionsBox) optionsBox.innerHTML = '';
      if (feedbackEl) {
        feedbackEl.textContent = '';
        feedbackEl.hidden = true;
      }
      if (nextBtn) nextBtn.hidden = true;
      if (cakeBtn) BDAY.ui.show(cakeBtn, { focus: true });
      return;
    }

    var item = items[idx];
    picked = -1;
    if (C && typeof C.phase === 'function') C.phase('q-' + (idx + 1));

    if (counterEl) {
      counterEl.textContent = 'Pertanyaan ' + (idx + 1) + ' / ' + total;
      BDAY.ui.show(counterEl, { rise: false });
    }
    if (questionEl) {
      questionEl.textContent = item.q || '';
      BDAY.ui.show(questionEl);
    }
    if (feedbackEl) {
      feedbackEl.textContent = '';
      feedbackEl.hidden = true;
    }
    if (nextBtn) nextBtn.hidden = true;
    if (cakeBtn) cakeBtn.hidden = true;

    if (!optionsBox) return;
    optionsBox.innerHTML = '';

    var opts = Array.isArray(item.options) ? item.options : [];
    opts.forEach(function (optText, i) {
      var btn = U().el('button', {
        type: 'button',
        class: 'trivia-opt',
        'data-action': 'pick-trivia',
        'data-choice': String(i),
        text: optText
      });
      optionsBox.appendChild(btn);
    });

    if (BDAY.ui && typeof BDAY.ui.say === 'function') {
      BDAY.ui.say(item.q || '');
    }
  }

  function handlePick(btnEl) {
    if (picked >= 0 || finished) return;
    var choice = parseInt(btnEl.getAttribute('data-choice'), 10);
    if (isNaN(choice)) return;
    picked = choice;

    var item = items[idx] || {};
    var isRight = typeof item.answer === 'number' ? choice === item.answer : true;
    var allBtns = optionsBox ? Array.prototype.slice.call(optionsBox.querySelectorAll('.trivia-opt')) : [];

    allBtns.forEach(function (b, i) {
      b.disabled = true;
      if (i === choice) {
        b.classList.add('is-selected');
        b.classList.add(isRight ? 'is-right' : 'is-alt');
      }
    });

    var msg = item.note
      ? item.note
      : isRight
        ? 'Pas banget tebakannya.'
        : 'Beda dikit, tapi boleh juga.';

    if (feedbackEl) {
      feedbackEl.textContent = msg;
      BDAY.ui.show(feedbackEl);
    }
    if (BDAY.ui && typeof BDAY.ui.say === 'function') {
      BDAY.ui.say(msg);
    }

    var isLast = idx >= items.length - 1;
    if (isLast) {
      finished = true;
      if (nextBtn) nextBtn.hidden = true;
      if (cakeBtn) BDAY.ui.show(cakeBtn, { focus: true });
    } else if (nextBtn) {
      BDAY.ui.show(nextBtn, { focus: true });
    }
  }

  function handleNext() {
    if (picked < 0 || finished) return;
    if (idx < items.length - 1) {
      idx += 1;
      renderQuestion();
    }
  }

  function mount(root, ctx) {
    C = ctx;
    var el = U().el;

    counterEl = el('p', { class: 'counter trivia-counter', hidden: true });
    questionEl = el('h2', { class: 'line trivia-question', hidden: true });
    optionsBox = el('div', { class: 'trivia-options', role: 'group' });
    stageBox = el('div', { class: 'trivia-card' }, counterEl, questionEl, optionsBox);
    root.appendChild(stageBox);

    feedbackEl = el('p', { class: 'direction trivia-feedback', hidden: true });
    nextBtn = BDAY.ui.tape('trivia.next', 'next-trivia');
    cakeBtn = BDAY.ui.tape('projector.bringCake', 'trivia-to-cake');

    if (nextBtn && !nextBtn.textContent) nextBtn.textContent = 'Lanjut';
    if (cakeBtn && !cakeBtn.textContent) cakeBtn.textContent = 'Bawa keluar kuenya';

    ctx.dock.appendChild(feedbackEl);
    ctx.dock.appendChild(nextBtn);
    ctx.dock.appendChild(cakeBtn);

    ctx.action('pick-trivia', function (target) {
      handlePick(target);
    });
    ctx.action('next-trivia', function () {
      handleNext();
    });
    ctx.action('trivia-to-cake', function () {
      goToCake();
    });
  }

  function enter(ctx) {
    C = ctx;
    items = questions().slice();
    idx = 0;
    picked = -1;
    finished = false;

    if (BDAY.director && typeof BDAY.director.shotState === 'function') {
      BDAY.director.shotState('table', 'hidden', { ms: 0 });
    }
    if (BDAY.room && typeof BDAY.room.cue === 'function') {
      BDAY.room.cue('warm');
    }
    if (BDAY.ui && BDAY.ui.chrome && typeof BDAY.ui.chrome.mode === 'function') {
      BDAY.ui.chrome.mode('on');
    }

    renderQuestion();
  }

  function exit() {
    picked = -1;
  }

  function reset() {
    idx = 0;
    picked = -1;
    finished = false;
    items = [];
    if (optionsBox) optionsBox.innerHTML = '';
    if (feedbackEl) {
      feedbackEl.textContent = '';
      feedbackEl.hidden = true;
    }
    if (nextBtn) nextBtn.hidden = true;
    if (cakeBtn) cakeBtn.hidden = true;
  }

  BDAY.scene('trivia', {
    phases: ['q-1', 'q-2', 'q-3'],
    entry: { action: 'open-trivia', label: 'projector.bringCake', via: 'dip' },
    mount: mount,
    enter: enter,
    exit: exit,
    reset: reset
  });
})(window.BDAY = window.BDAY || {});