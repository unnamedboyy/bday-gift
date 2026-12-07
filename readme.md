# Happy Birthday

<img width="1440" height="900" alt="preview" src="assets/images/preview-v3.jpg" />


## A Happy Birthday surprise in HTML5, CSS3 and JavaScript.

URL: http://tiny.cc/brthday-web

Technology Used: HTML5 CSS3 JavaScript (no jQuery, no Bootstrap, nothing to install)

## FAQ
<sub>Click a question to open it.</sub>

<details>
<summary><b>Where do i change things?</b></summary>

```
Only in config.js. Open it with any text editor (Notepad, TextEdit, VS Code...).
Change the words between the quote marks, keep the commas, and save.
Then open index.html?preview in your browser to check everything.
You never need to touch index.html, the css or the js.
```

</details>

<details>
<summary><b>How can i change the name?</b></summary>

```
config.js, part 1:
  name: "Baabyy",      her name, shown all through the show
  nickname: "Baby",    used for "Not yet, Baby." and "For Baby" on the letter ("" = her name)
```

</details>

<details>
<summary><b>How can i change the picture?</b></summary>

```
Put your photos in assets/images, then list them in config.js, part 5:
  { src: "assets/images/photo1.jpg", caption: "The day we met" },
1 to 12 photos, any size and any shape. They are shown whole, never cropped.
caption is optional ("" = no caption).
Tip: keep each photo under ~2000 px and ~1 MB so it opens fast on her phone.
Her picture for the "Starring" slide is portrait: "assets/images/person.png" (part 1).
Heads-up: photo3.jpg to photo5.jpg are copies of photo1.jpg and photo2.jpg. Replace or delete them.
```

</details>

<details>
<summary><b>How can i change the messages?</b></summary>

```
config.js, part 7. Your message sits between two backticks ` ... `
Type it line by line. Leave ONE empty line to start a new card.
Up to 5 lines fit on a card (a longer card is split into smaller cards for you).
No empty lines at all? Then the lines are grouped into cards of about 3.
Apostrophes and emoji are fine. Just never type a backtick inside it.
```

</details>

<details>
<summary><b>The words say her/his - how do I change them?</b></summary>

```
Every word on the screen lives in config.js (mostly part 9, "ui"), and the notes
in config.js talk about "her" (the birthday girl) and "you" (the one who sends it).
Want it the other way round, or for anyone else? Open config.js, search for
her / his / she / he and change the words you see. Keep the quote marks and the
{curly} words. Nothing outside config.js needs to change.
```

</details>

<details>
<summary><b>How can i change the music?</b></summary>

```
Put your mp3 in assets/audio, then in config.js, part 6:
  src: "assets/audio/your-song.mp3",
Leave nameAt, beat and songLength alone. They only fit hbd.mp3, and with another
song the big moment simply restarts your song from the top.
(Advanced: want your song to "sing her name" too? Set nameAt to the second where the
name is sung, beat to the seconds per beat, and songLength to the song's length.)
```

</details>

<details>
<summary><b>How can i put her age on the cake?</b></summary>

```
config.js, part 4:
  age: 24,     number candles "2" and "4"
  age: null,   plain candles instead, as many as candles: 5 (1 to 9)
```

</details>

<details>
<summary><b>Can it stay locked until her birthday?</b></summary>

```
config.js, part 3:
  birthdayDate: "2026-12-01",
Before midnight of that day (on her phone's clock) she sees a countdown,
and the show opens by itself at 00:00. "" = never locked.
To test it before the day, open index.html?preview (it skips the lock).
```

</details>

<details>
<summary><b>How can i add a "Write back" button?</b></summary>

```
config.js, part 2:
  from: "Kay",
  replyLink: "https://wa.me/6281234567890",
At the very end she gets a "Write back to Alex" button that opens your chat.
For WhatsApp, use your number with the country code, no + and no spaces.
Instagram works too: "https://ig.me/m/yourusername"
```

</details>

<details>
<summary><b>How can i translate it or change the words on the buttons?</b></summary>

```
config.js, part 9 ("ui"). Every word on the screen is there.
Change the words but keep the {curly} ones, they are filled in for you.
Set locale (for example "id-ID") and clock ("24h") so dates and times match.
```

</details>

<details>
<summary><b>What is googleAnalyticsId?</b></summary>

```
It counts visits with Google Analytics. The id in the file belongs to the original author,
so put your own (G-XXXXXXXXXX) or "" for no tracking at all.
Visits from ?preview and ?scene= are never counted.
```

</details>

<details>
<summary><b>It says "This page couldn't start"</b></summary>

```
There's a typo in config.js. Undo your last change there and reload.
Usual suspects: a missing comma at the end of a line, a missing quote mark,
or a backtick inside your message.
```

</details>
