/* =========================================================================
   config.js  ·  "Your Name in Lights"  ·  Birthday-Website V3
   -------------------------------------------------------------------------
   EVERYTHING you can change lives in this one file: her name, your photos,
   the song, your message and every word on the screen. You never need to
   touch any other file.

   How to edit safely (no coding needed):
   1. Change only the words between the quote marks "like this".
      Apostrophes are fine inside them:  "I'm here"  works.
   2. Keep the commas at the ends of lines exactly where they are.
   3. Your message (part 7) sits between two backticks  `  ...  `
      Type it line by line. Leave ONE empty line to start a new card.
      Never type a backtick inside it.
   4. Save, then open  index.html?preview  in your browser. It skips the
      countdown and lists "rehearsal notes" if anything needs fixing.
   5. Lines that start with // are notes for you. The page ignores them.
   ========================================================================= */
window.BDAY_CONFIG = {

  /* ---------- 1. Who it's for --------------------------------------------- */
  name: "Tamara",        // her name, the way you'd write it in a sentence
  nickname: "Tam",      // what you call her. "" = use her name instead
  lights: "",            // what the sign spells at the big moment.
                         // "" = her name. Up to 20 letters; spaces allowed.
                         // Examples: "BAABYY", "HBD BABY". Two words can wrap to two lines.
  portrait: "assets/images/person.png",   // her picture for the "Starring" slide. "" = none

  /* ---------- 2. Who it's from -------------------------------------------- */
  from: "Kay",              // your name. "" = your name is never shown anywhere
  replyLink: "https://wa.me/6281344289836",         // optional: a link she can tap at the very end to message you,
                         // e.g. "https://wa.me/6281234567890". "" = no button

  /* ---------- 3. Dates and clocks ----------------------------------------- */
  birthdayDate: "2026-12-15",      // optional, written "YYYY-MM-DD", e.g. "2026-12-01".
                         // Before midnight of that day the page stays locked and shows
                         // a countdown. "" = never locked.
                         // Testing? Open index.html?preview to skip the lock.
  locale: "id-ID",       // how dates are written: "en-US", "en-GB", "id-ID", ...
  clock: "24h",          // "12h" shows 12:03 AM, "24h" shows 00:03

  /* ---------- 4. The cake -------------------------------------------------- */
  age: null,             // optional. A number like 24 puts number candles "2" and "4"
                         // on the cake. null = plain candles instead
  candles: 5,            // how many plain candles when age is null (1 to 9)

  /* ---------- 5. Photos (1 to 12, any shape) ------------------------------- */
  // Every photo is shown whole, never cropped. "caption" is optional: "" = none.
  // Only photo1.jpg and photo2.jpg are listed: photo3.jpg to photo5.jpg in the
  // folder are copies of them. To add a photo, put it in assets/images, copy the
  // example line below, remove the // in front of it and change the file name.
  // To remove a photo, delete its line.
  photos: [
    { src: "assets/images/1.jpeg", caption: "a daughter" },
    { src: "assets/images/2.jpeg", caption: "a sister" },
    { src: "assets/images/3.jpeg", caption: "a student" },
    { src: "assets/images/4.jpeg", caption: "a friend" },
    { src: "assets/images/5.jpeg", caption: "a dreamer" },
    { src: "assets/images/6.jpeg", caption: "a wanderer" },
    // { src: "assets/images/7.jpg", caption: "an artist" },
    // { src: "assets/images/8.jpeg", caption: "a rhythm" },
    { src: "assets/images/9.jpeg", caption: "a foodie" },
    { src: "assets/images/10.jpeg", caption: "a reader" },
    { src: "assets/images/11.jpeg", caption: "a spark" },
    { src: "assets/images/14.jpg", caption: "a bloom" },
    { src: "assets/images/15.jpg", caption: "a ... ?" },
    { src: "assets/images/16.jpeg", caption: "a princess" }

  ],

  /* ---------- 6. Music ----------------------------------------------------- */
  music: {
    src: "assets/audio/hbd.mp3",   // "" = no music at all
    volume: 0.9,                   // 0 (silent) to 1 (full)
    // At the big moment the room sings "happy birthday dear ..." and her name
    // lights up exactly on the name. These three numbers fit hbd.mp3 only.
    // Using another song? Leave them alone: when your song is a different
    // length, the page notices and restarts your song from the top instead.
    nameAt: 50.36,                 // the second where hbd.mp3 sings the name
    beat: 0.673,                   // seconds per beat (89 beats a minute)
    songLength: 77.45              // how long hbd.mp3 is, in seconds
  },

  /* ---------- 7. Your message ---------------------------------------------- */
  // One line here = one line on a card. An EMPTY line starts the next card.
  // Up to 5 lines fit on a card; a longer card is split into smaller cards for you.
  // No empty lines at all? Then the lines are grouped into cards of about 3.
  // Every word is shown exactly as you type it.
  message: `
  Today is...

  as beautiful as other days.

  but you realize,

  another year has gone
  in a blink of the eyes.

  however,
  do you know?

  today is just special,

  so special to you.

  that's why,
  let's make it...

  the best celebration ever.

  and let me share...
  a piece of happiness to you.

  I made all this...

  as a birthday present to you.

  I'm glad we met on Jogja.

  thanks for all the moments we've shared.

  I truly appreciate having you around.

  I wish you all the best.

  may your life be at ease.

  may all your wishes come true.

  remember...

  your dreams.

  every step you take...
  brings you closer to them.

  now things are different...

  real story of your life
  is just about to begin.

  indeed..

  but...
  don't worry.

  because...

  God has your back.

  and this year
  will be better.

  and I hope
  you'll find...

  happiness along the way.

  keep your spirit up,

  enjoy every single moment...

  that you experience today,

  fill it with your most beautiful smile,
  
  and make it the best memory..

  lastly...

  I'd like to wish you one more time...

  a very happy birthday Tamara <3
  `,

  /* ---------- 8. Analytics (optional) -------------------------------------- */
  googleAnalyticsId: "G-8SQ2H9J48M",   // "" = no tracking script is loaded at all

  /* ---------- 8b. Cast & Crew, Buku Tamu dan Photo Booth (scene tambahan) -- */
  // Semua teks di bagian ini bebas diganti. Kata dalam {kurung} diisi otomatis:
  // {name} {nickname} {from}. Baris yang memakai {from} tidak ditampilkan bila "from" kosong.
  // Mau mematikan satu scene? Tulis  credits: false,  atau  guestbook: false,

  // Papan Cast & Crew (setelah kartu ucapan). Satu baris = peran + nama.
  credits: {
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
  },

  // Buku Tamu (cap singkat sebelum tirai). Maksimal 9 cap; icon boleh "" (tanpa emoji).
  guestbook: {
    title: "Post-Screening",
    hint: "Pick just one stamp before the curtain closes.",
    added: "1 stamp placed. Switch it anytime, or close the curtain.",
    skip: "Skip",
    close: "Turn off the lights",
    single: true,                       // true = hanya satu cap; memilih cap lain menggantikan yang lama.
                                        // false = boleh beberapa cap sekaligus ("{n} cap" dipakai di "added")
    stamps: [
      { icon: "🥹", text: "Touched" },
      { icon: "🫠", text: "Melted" },
      { icon: "☺️", text: "Smiling" },
      { icon: "🤭", text: "Shy" },
      { icon: "😐", text: "Just okay" },
      { icon: "🙃", text: "Not a fan" },
    ]
  },

  // Photo booth ("Take your moment", di halaman terakhir). Dia memotret ekspresinya di balik frame,
  // bisa menyimpannya, dan satu tombol membuka WhatsApp (replyLink) dengan pesan kosong.
  // Foto tidak diupload dan tidak disimpan di mana pun. Teks tombolnya ada di ui.booth di bawah.
  booth: {
    frame: "assets/images/frame.png",   // PNG dengan lubang transparan di tengah (sekitar 1080 px lebarnya,
                                        // mis. 1080 x 1350). "" atau file yang gagal dimuat = frame polaroid
                                        // bawaan digambar otomatis.
    caption: "Happy birthday, {name}",  // tulisan di frame bawaan saja ("" = tanpa tulisan)
    mirror: false,                      // true = foto yang disimpan dicerminkan seperti pratinjau
    // hole: { x: 0.08, y: 0.08, w: 0.84, h: 0.62 },   // opsional: posisi wajah sebagai pecahan frame (0 sampai 1).
                                                         // Biasanya lubang ditemukan otomatis.
  },
  // Mau mematikan booth dan kembali ke link "Write back" biasa?  Tulis  booth: false,

  /* ---------- 9. Every word on the screen ---------------------------------- */
  // Reword or translate anything below. Words in {curly braces} are filled in
  // for you, so keep them as they are:
  //   {name} {nickname} {from} {lights} {age} {time} {date} {n} {total}
  // A line that uses {from} is simply not shown while "from" (part 2) is "".
  ui: {
    meta: {
      title: "Happy birthday, {name}"                     // the browser tab
    },
    chrome: {                                             // the thin bar at the top
      slate: "Scene {n} of {total}",
      soundHint: "(Sound on, if you can)",
      pauseMusic: "Pause music",
      playMusic: "Play music"
    },
    countdown: {                                          // only if birthdayDate is in the future
      slug: "INT. A DARK ROOM — NOT YET",
      lead: "Not yet, {nickname}.",
      line: "This room opens at midnight on your birthday.",
      oneDay: "{n} DAY",                                  // shown before the clock: 1 DAY 03:14:09
      manyDays: "{n} DAYS",                               // 2 DAYS 03:14:09
      hint: "(Leave this open. It starts by itself.)",
      timerLabel: "Time left until midnight"              // read aloud by screen readers
    },
    dark: {                                               // scene 1: the dark room
      slug: "INT. A DARK ROOM — {time}",
      leadOfficial: "It’s officially your birthday, {name}.",   // first hour of the day
      leadToday: "It’s your birthday, {name}.",                 // later on the birthday
      leadDefault: "Happy birthday, {name}.",                   // any other time
      line: "Every light in here is yours to turn on.",
      cordLabel: "Pull for the lights",
      cordAria: "Pull the cord to turn on the lights",
      cordHint: "(A tap works too.)",
      lightsUp: "(Lights up. It’s all for you.)",
      midnight: "(You came at midnight. Of course you did.)",
      playRecord: "Put the record on"
    },
    record: {                                             // scene 2: the record player
      playing: "(It’s your song today.)",
      blocked: "(No sound? Tap Play music, up top.)",
      missing: "(The record’s quiet tonight. The show goes on.)",
      projectorOn: "Turn on the projector"
    },
    projector: {                                          // scene 3: the photos
      starring: "STARRING",
      portraitAlt: "{name}",
      next: "Next photo",
      back: "Back",
      skip: "Skip to the cake",
      counter: "Photo {n} / {total}",
      photoAlt: "Photo {n} of {total}",
      captionHint: "(add a caption in config.js)",        // only seen with ?preview
      bringCake: "Bring out the cake"
    },
    cake: {                                               // scene 4: candles and the wish
      enter: "(Candles first. Then a wish.)",
      strike: "Strike a match",
      strikeHint: "(Tap it, or swipe the match along the box.)",
      light: "Light the candles",
      lightHint: "(Touch the flame to each wick, or tap Light the candles.)",
      counter: "{n} of {total} lit",
      candleAria: "Light candle {n} of {total}",
      wish: "Make a wish. Take your time.",
      hold: "Hold to blow out the candles",
      holdLonger: "Hold it a little longer.",
      useMic: "or blow into your mic",
      micNote: "(Nothing is recorded.)",
      listening: "Blow now. I’m listening.",
      micFailed: "Couldn’t hear you. Hold the label instead."
    },
    peak: {                                               // scene 5: your name in lights
      title: "Happy birthday,",
      wishMade: "(Wish made at {time}. Don’t tell anyone.)",
      openCard: "Open your card",
      encore: "Light your name again",
      sr: "Happy birthday, {name}. Your name is in lights.",
      srCustom: "Happy birthday, {name}. The sign says {lights}."
    },
    card: {                                               // scene 6: the cue cards
      next: "Next card",
      back: "Back",
      counter: "{n} / {total}",
      cardLabel: "Card {n} of {total}",
      lightsOff: "Turn off the lights",
      readAll: "Read it all at once"
    },
    letter: {                                             // the whole message on one page
      heading: "For {nickname}",
      stamp: "({date} · {time})",
      signoff: "— {from}",
      save: "Save it as a picture",
      saved: "(Saved. Look in your downloads.)",
      savedIos: "(Press and hold the picture to keep it.)",
      close: "Close",
      fileName: "a-letter-for-{name}"
    },
    curtain: {                                            // scene 7: one light stays on
      direction: "(The show’s over. One light stays on for you.)",
      title: "Happy birthday, {name}.",
      playbill: "Opening night · {date} · {time}",
      credit: "Lights, music and words by {from}.",
      replay: "Start from the top",
      relight: "or light the candles again",
      reply: "Write back to {from}",
      replyNoName: "Write back"
    },
    booth: {                                              // the photo booth (js/scenes/booth.js)
      open: "Take your moment",                           // the tape on the last page
      title: "What’s your expression right now?",
      privacy: "(Your photo stays on your phone. Nothing is uploaded.)",
      start: "Start camera",
      shoot: "Take photo",
      retake: "Retake",
      save: "Save photo",
      saved: "(Saved. It’s yours to keep.)",
      savedIos: "(Press and hold the photo to keep it.)",
      fallback: "Open your phone camera",
      message: "Send a message to {from}",
      messageNoName: "Send a message",
      close: "Close",
      denied: "(Camera blocked. Use your phone camera instead.)",
      noCamera: "(No camera here. Use your phone camera instead.)",
      failed: "(That didn’t work. Try again.)",
      countdown: "Photo in three seconds.",
      resultAlt: "Your photo in the frame",
      fileName: "my-moment-{name}"                        // the saved file's name
    },
    rehearsal: {                                          // notes for YOU, only with ?preview
      heading: "REHEARSAL NOTES",
      start: "(Tap anywhere to start the show.)",
      roll: "(Rehearsal: {scene}. Tap anywhere to roll.)",
      photoFailed: "{file} didn’t load, so it’s skipped.",
      tooManyPhotos: "Only the first 12 photos are shown.",
      portraitFailed: "{file} didn’t load. The Starring slide shows the name only.",
      musicFailed: "{file} didn’t load. The show runs without music.",
      songSync: "Your song isn’t {seconds} seconds long, so the big moment restarts it from the top.",
      signTrimmed: "The sign fits 20 characters, so it shows “{lights}”.",
      signEmoji: "The sign can’t light up emoji (a heart works), so it shows “{lights}”.",
      signSmall: "On phones the sign comes out small. A shorter word, or two words, reads bigger.",
      dateInvalid: "birthdayDate “{value}” isn’t a date like 2026-12-01, so there’s no countdown.",
      cardSplit: "A card had more than 5 lines, so it was split to fit.",
      replyRefused: "replyLink should start with https://, so the Write back button is hidden.",
      boothFrame: "{file} didn’t load, so the photo booth uses a built-in frame.",
      missingText: "Some words are missing in config.js: {key}.",
      unknownWord: "{key} has {word}, which the page doesn’t know, so it’s left out. Check the spelling."
    }
  }
};