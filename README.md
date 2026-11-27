# William Cain | Photographs

Plane spotting at RDU: [williamcainphotos.com](https://williamcainphotos.com).
The sister site to [williamcain.net](https://williamcain.net), with the same sky, type and orange.

Plain HTML, CSS and JavaScript. No build step and no framework, so it deploys anywhere static.

## What's on the page

- **Viewfinder** (top): cycles through a few favorite shots like a camera: the focus box hunts
  for the plane, locks on, and the shutter fires. Visitors can press the orange shutter button.
- **Spotted at RDU**: a split-flap departures board with one row per airline. Click a row to
  filter the photos to that airline.
- **Takeoff**: one departure, frame by frame. Scrolling plays it, with the real times off the camera.
- **Days at the fence**: a boarding pass for each day out, with four favorites taped beside it.
- **Every frame**: the whole camera roll, grouped by day, filterable by day, airline and picks.
  Bursts (frames of one plane going past, seconds apart) stack into a single tile with a count;
  "Stack bursts" turns that off.
- **Viewer**: click any photo. Arrow keys or swipe to move, and every photo has its own link
  (`#photo=planes/IMG_5239`). Inside a burst, a strip shows each frame with its timing and
  **Play** runs through them at the real speed. ★ favorites get a "want a print?" link that
  starts an email about that photo.

## Structure

```
index.html              page layout; the JS fills in the content
css/styles.css          all the styling
js/data.js              ← EDIT THIS: all the words, plus a caption/airline for every photo
js/frames.js            every photo's size, time and camera settings (generated, don't edit)
js/main.js              builds the page and runs the interactive bits
img/<shoot>/            the web copies: NAME-s.webp (800px grid) and NAME-l.webp (2000px viewer)
tools/import-photos.py  turns a folder of JPEGs into the web copies + frames.js
tools/caption.py        the caption desk: caption photos in your browser (local only)
assets/                 fonts, favicon, og.jpg (the link preview image)
```

## Adding photos

1. Put the new shoot in its own folder next to the others, e.g. `../photos/dec-14/`.
   Each folder becomes one "day" on the site.
2. Run the importer (needs `pip install pillow`):

   ```bash
   python3 tools/import-photos.py ../photos
   ```

   It only converts photos it hasn't seen before, strips all metadata (including location)
   from the web copies, rewrites `js/frames.js`, and adds a blank line for each new photo to
   `js/data.js` just above `/* new photos land here */`.
3. Caption them on the caption desk:

   ```bash
   python3 tools/caption.py      # opens http://localhost:8001
   ```

   It shows each photo that still needs a caption, big, with buttons for the airline and
   phase, a caption box and a ★ toggle. **Enter** saves and moves to the next one. It
   suggests the airline from the frame just before (when it's the same pass), and can fill
   in the airline for the rest of a burst in one go. Each save rewrites that photo's line in
   `js/data.js`, so refresh the site to see it. It only runs on your computer.

   Or fill in the lines in `js/data.js` by hand:

   ```js
   "dec-14/IMG_7001": { airline: "Delta", caption: "Delta A321 rotating", phase: "takeoff", pick: true },
   ```

   - `airline` groups it on the board and in the filters (`Mystery` if you don't know)
   - `phase` is `takeoff`, `climb`, `landing`, `taxi` or `close`; it sets the board's remarks
   - `pick: true` stars it and adds it to "Picks"

   Anything left blank still shows up, under "Unsorted".
4. Add a block for the new day under `shoots` in `js/data.js` (the key is the folder name in
   lower case, with spaces as dashes) to give it a title, sky and a line of text for its
   boarding pass.

To change how far apart frames can be and still count as one burst, set `burstGap` (seconds)
in `js/data.js`. The print link's wording and email are under `prints` there too; set
`picksOnly: false` to offer prints of every photo, or delete the block to turn it off.

To change the viewfinder shots or the takeoff sequence, edit `hero.frames` or `sequence.frames`
in `js/data.js`. Viewfinder shots take a `focus: [x, y]` (0–1 across and down) for where the
plane is, so the focus box lands on it.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy (GitHub Pages)

Push to `main`. `CNAME` points the site at williamcainphotos.com. The old `albums.html` and
`Allphotos.html` now just redirect to the photos.

## Notes

- Respects reduced motion: the viewfinder doesn't auto-advance or blur, the board doesn't flip.
- Fonts: Mona Sans, Source Serif 4, Gochi Hand and B612 Mono, all under the SIL Open Font License.
