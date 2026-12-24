# Lionny's portfolio

A small website: Kimi's room, campaigns, art, videos, a game console with "Kimi's climb", and the resume.
It is plain files (no app to install), so it can be hosted for free on GitHub Pages.

## Changing words and pictures

Almost everything you see lives in **content.js**. Open it in Notepad (right-click → Open with → Notepad).

- Change any text between the quote marks `"like this"`. Keep the quote marks and the comma at the end of the line.
- **Pictures:** put the file in the `images` folder, then write its name, e.g. `image: "images/blind-date.jpg"`.
  Leave it as `""` and a coloured placeholder shows instead.
- **Campaign pictures:** under `work:`, each campaign has `images: [""]`. For several pictures:
  `images: ["images/bd-1.jpg", "images/bd-2.jpg"]`.
- **Videos:** under `videos:`, paste a TikTok, Instagram or YouTube link into `link: ""`.
- **Your art:** under `art:`, change the title, the medium and the picture.
- **Your photo on the About page:** `photo: "images/me.jpg"` under `about:`.
- **The game's chapters:** under `journey:`. Chapters go from oldest (bottom of the climb) to newest (top).
  Copy a whole `{ ... },` chapter to add one. `tag` is the word on the platform (under about 12 letters),
  `year` is the little flag, `stat` is the number to remember (or `""`).
- **Opening choices** ("Explore the room", "Just the resume"...): under `start:`.
- **Labels under the things in the room:** under `room:`.
- **What Kimi says:** under `kimi:`.
  - `point:` is what Kimi says when someone points at a thing in the room (Kimi also turns to look at it).
  - `clock:` and `clockLate:` are the clock lines. `{time}` is swapped for the time in Singapore.

Save the file, then refresh the page to see the change. If the page goes blank, a quote mark or comma is
probably missing on the line you changed.

**Your resume:** replace `resume.pdf` with a new file of the same name.

**Colours and fonts:** at the very top of `style.css`.

## The little extras in the room (added Dec 2026)

- **Clock on the wall:** always shows Singapore time. Point at it (or tap it) and Kimi says the time.
- **Lamp on the shelf:** click it to turn the room to night, click again for day.
- **Speaker button** (top right, next to Resume): turns on a little game tune plus soft, cute click sounds.
  Off until a visitor presses it. The browser makes all the sounds, so there are no sound files. To change
  the tune, edit the numbers in `MELODY` in `shared.js` (60 = middle C, 0 = a rest); `BEAT` sets the speed.
- **Designs on phones:** swipe one at a time, with dots underneath.
- **Campaign pages:** a line beside the story fills as you read, with Kimi walking down it. On phones,
  tabs at the top jump to The brief / What I did / What happened.
- **404.html:** the page people see if they open a link that doesn't exist (Kimi with a map).

- **Kimi:** stroke her with the mouse for hearts, click her 5 times fast and she gets dizzy, leave the room
  alone for about 20 seconds and she naps. Turning the music on (or typing k-i-m-i) makes her dance.
- **Hidden stars:** 5 stars are hidden around the site (room, designs, videos, about, say hello). A counter
  shows how many you've found; click it for a hint. Find all 5 for confetti and a card with your resume.
- **Counting numbers:** results like 4.4M and 3,000+ count up when they come into view.
- **Copying the email** sends a little letter flying into a postbox.
- **Sparkles** pop out wherever anyone clicks.

Their words are in content.js under `kimi:` (pet, dizzy, wake, dance) and `stars:`.

These all live in `extras.js` (room), `shared.js` (sounds) and the bottom of `style.css`.
To take one out, ask Claude, or delete its block (each starts with a `----------` line).

**After changing a .js or .css file:** in index.html, case.html and 404.html the file names end in `?v=1224f`.
Change that number (to anything new, e.g. the date) so visitors' browsers fetch the new file instead of an old saved copy.

**Magnifying glass cursor:** in `shared.js`, `ZOOM = 2` sets how much it zooms in.

## Even more Kimi fun (added 24 Dec 2026)

- **Seasons:** Kimi wears a Santa hat and snow falls in December, a party hat for New Year, red lanterns on the wall for Chinese New Year. The dates are in `content.js` under `seasons`. Chinese New Year moves every year, so update its dates. To add your birthday, fill in `from` and `to` on the birthday line (for example `"07-14"`).
- **Hat rack** (under the shelf): each click gives Kimi the next hat (beret, chef, graduation cap, bucket hat, crown, none). Visitors' choices are remembered on their own device. Kimi's lines for each hat are in `content.js` under `fun.hats`.
- **Tap the floor:** Kimi waddles to that spot. On phones she walks back to her place after a few seconds so she never covers anything.
- **Snack plate** (on the floor): drag the dumpling or bubble tea to Kimi, or tap one and she walks over to eat it. After 4 snacks she gets full and naps. Lines: `fun.yum`, `fun.full`.
- **Sticker book** (the 📒 button next to the stars): visitors earn a sticker for each fun thing they find. The list is in `content.js` under `stickerBook`. You can change the emoji, names and hints, but keep the first word (the id) the same.
- **Shake your phone** in the room and everything jiggles. Android phones work straight away. iPhones need a tap on "Turn on phone shaking" in the sticker book first.
- **Postbox letter:** clicking the postbox in the room opens a little letter before the contact page. The words are in `content.js` under `fun.letterHi`, `fun.letterText` and `fun.letterSign`.

## Looking at it on your computer

Double-click `index.html`. Everything works except that some browsers block the game's fonts from a file;
online it is fine.

## Publishing for free (GitHub Pages)

You do the sign-in and clicks; Claude can guide you in Chrome.

1. Sign in to github.com (account **aje1sss**).
2. Create a new repository named **aje1sss.github.io**, set to Public. Tick nothing else.
3. On the new repository, click **uploading an existing file**, drag in **everything inside this
   portfolio folder** (not the folder itself), and click **Commit changes**.
4. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**,
   folder **/ (root)**, then **Save**.
5. After a minute or two the site is live at **https://aje1sss.github.io**.

To update it later: open the repository, click **Add file → Upload files**, drag in the changed files and
commit. They replace the old ones.

Cost: free. Anything in this folder becomes public, including your email address and the resume PDF.

On phones, anything you drag (or Kimi after a walk) slides back to its own spot after a few seconds, so nothing stays on top of anything else. In the sticker book, tapping a sticker shows how to get it.

## Videos: the TikTok-style phone (added 24 Dec 2026)

- The Videos page shows **one phone**. Visitors swipe up (or use the ↑ ↓ arrows) to go to the next video, tap to play it right inside the phone (TikTok's own free player), and double-tap for hearts. The words beside it (views, title, what you did, buttons) change with each video.
- The list is still `videos` in `content.js`. Each video needs a `cover` (a phone screenshot) and, to play inside the phone, its TikTok `link`.
- On **campaign pages on phones**, if a campaign has two or more phone screenshots (`images/ph-...`), they become one swipeable phone too. If a screenshot matches a video's `cover`, tapping plays that TikTok.
- The code is in `swipe.js`.

## Tidier first visit (added 24 Dec 2026)

- The opening screen has a **"Just show me the work"** button that goes straight to Campaigns (words in `content.js` under `start`).
- The 5 hidden stars now live inside the sticker book (the "Star hunter" sticker shows how many are found, and tapping it gives a hint). There's one 📒 button, and it only appears after a visitor earns their first sticker or star.
- On phones the room is lighter: no snack plate or hat rack (computers keep them). Each sticker can be marked `"phone"` or `"computer"` in `content.js` so the book only lists what's possible on that device.
