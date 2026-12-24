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
- **Speaker button** (top right, next to Resume): turns small click sounds on. Sounds are off until a
  visitor presses it. The sounds are made by the browser, so there are no sound files.
- **Designs on phones:** swipe one at a time, with dots underneath.
- **Campaign pages:** a line beside the story fills as you read, with Kimi walking down it. On phones,
  tabs at the top jump to The brief / What I did / What happened.
- **404.html:** the page people see if they open a link that doesn't exist (Kimi with a map).

These all live in `extras.js` (room), `shared.js` (sounds) and the bottom of `style.css`.
To take one out, ask Claude, or delete its block (each starts with a `----------` line).

**After changing a .js or .css file:** in index.html, case.html and 404.html the file names end in `?v=1224`.
Change that number (to anything new, e.g. the date) so visitors' browsers fetch the new file instead of an old saved copy.

**Magnifying glass cursor:** in `shared.js`, `ZOOM = 2` sets how much it zooms in.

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
