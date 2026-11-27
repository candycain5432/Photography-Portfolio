/* ==========================================================================
   data.js: all the words on the site, and the caption for every photo.

   The photo files themselves (sizes, camera settings, times) are listed in
   js/frames.js, which tools/import-photos.py writes for you. This file is the
   part you edit by hand.
   ========================================================================== */

window.SITE = {
  name: "William Cain",
  email: "contact@williamcain.net",
  home: "https://williamcain.net",
  airport: "RDU",

  socials: [
    { label: "Portfolio", href: "https://williamcain.net" },
    { label: "GitHub", href: "https://github.com/candycain5432" },
    { label: "YouTube", href: "https://www.youtube.com/@CandyCain5432" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/william-cain-98458b448/" },
    { label: "Ko-fi", href: "https://ko-fi.com/williamcain" },
  ],

  hero: {
    hello: "hey! I'm William and I",
    title: ["Look", "up."],
    statement: "I take pictures of planes.",
    intro:
      "Mostly at RDU, with a Canon Rebel T3i and a 75–300mm lens. " +
      "Every frame below came off that camera, from two afternoons at the airport.",
    // Frames the viewfinder at the top cycles through. `focus` is where the plane
    // is in the photo (0–1 across, 0–1 down), so the focus box can find it.
    frames: [
      { id: "planes/IMG_5239", focus: [0.53, 0.52] },
      { id: "nov-27-edit/IMG_6293", focus: [0.66, 0.55] },
      { id: "planes/IMG_5163", focus: [0.3, 0.5] },
      { id: "nov-27-edit/IMG_5784", focus: [0.42, 0.37] },
      { id: "planes/IMG_5432", focus: [0.3, 0.52] },
      { id: "nov-27-edit/IMG_5750", focus: [0.6, 0.65] },
      { id: "planes/IMG_5032", focus: [0.62, 0.48] },
    ],
  },

  // Stickers around the viewfinder (visitors can drag them). {frames} and
  // {airlines} are filled in with the real counts.
  stickers: ["{frames} frames", "Canon T3i", "{airlines} airlines", "RDU spotter", "75–300mm"],

  // One takeoff, frame by frame. Scrolling plays it.
  sequence: {
    title: "{seconds} seconds",
    note: "one takeoff, four frames",
    text:
      "A Copa 737 leaving RDU, from just over the fence to a dot in the sky. " +
      "Scroll to play it; the times are straight off the camera.",
    frames: [
      { id: "planes/IMG_4978", label: "over the fence" },
      { id: "planes/IMG_4979", label: "over the trees" },
      { id: "planes/IMG_4983", label: "climbing" },
      { id: "planes/IMG_4997", label: "gone" },
    ],
  },

  // One entry per shoot folder (the folder name, lower-case, spaces → dashes).
  shoots: {
    "planes": {
      title: "Bluebird Sunday",
      sky: "Clear · fall colors",
      text:
        "Not a cloud in the sky and the trees right at peak color. Most of these are " +
        "departures climbing out over the leaves, plus a PC-12 and one Air France 777.",
    },
    "nov-27-edit": {
      title: "The day after Thanksgiving",
      sky: "Overcast · holiday traffic",
      text:
        "Heavy gray clouds and a busy holiday schedule: lots of landings, lots of " +
        "regional jets, and an Eastern Air Express 737 I didn't expect to see.",
    },
  },

  gear: [
    { name: "Canon Rebel T3i", note: "my main camera, every frame here" },
    { name: "Canon EF 75–300mm", note: "f/4–5.6, the lens on every shot here" },
    { name: "Canon T100", note: "lighter second body" },
    { name: "Panasonic FZ1000", note: "bridge camera" },
    { name: "DJI Mini 3 Pro", note: "drone" },
  ],

  about: [
    "I write code, build gadgets, and take pictures of planes. This is the planes part.",
    "Most of it happens at RDU with the Rebel T3i and the 75–300mm. I leave the shutter " +
    "at 1/1000 so a jet on its takeoff roll comes out sharp, and zoom in as far as the " +
    "plane lets me. A takeoff is over in a few seconds, so I shoot in bursts and sort " +
    "it out later. That's actually why I'm building Cull, a tool that goes through a " +
    "shoot and picks the sharpest frame in each burst.",
  ],
  next: "My FAA Part 61 pilot certificate, so one day I'll be on the other side of the lens.",

  contact:
    "Want a print, want to use a photo, spotted something I got wrong, or just want to talk planes? " +
    "Send me an email.",

  // The link under each ★ favorite in the photo viewer. It opens an email to you
  // about that photo. {caption} and {link} are filled in. Set picksOnly: false to
  // offer prints of every photo, or delete this block to turn the link off.
  prints: {
    text: "Want this one on your wall? Ask me about a print",
    subject: "Print: {caption}",
    body: "Hi William,\n\nI'd like a print of this one:\n{caption}\n{link}\n\nSize I'm thinking of:\n",
    picksOnly: true,
  },

  // Frames of the same airline shot within this many seconds of each other are
  // one burst (one plane going past), and stack into a single tile in the gallery.
  burstGap: 8,
};

/* --------------------------------------------------------------------------
   Captions. One line per photo, keyed "<shoot>/<file name>".
     airline  groups the photo on the departures board and in the filters
     caption  shows under the photo and in the viewer
     phase    takeoff · climb · landing · taxi · close  (optional)
     pick     true puts a star on it and includes it in "Picks"
   New photos get a blank line added above the marker at the bottom when you run
   tools/import-photos.py. Anything left blank shows up as "Unsorted".
   -------------------------------------------------------------------------- */
window.CAPTIONS = {
  /* ---- Sunday, Nov 1 ---- */
  "planes/IMG_4731": { airline: "American", caption: "American 737 over the fall colors", phase: "climb", pick: true },
  "planes/IMG_4737": { airline: "American", caption: "Same 737, still climbing", phase: "climb" },
  "planes/IMG_4744": { airline: "American", caption: "Past the pines", phase: "climb" },
  "planes/IMG_4746": { airline: "American", caption: "Heading out", phase: "climb" },
  "planes/IMG_4750": { airline: "American", caption: "American 737, heading out", phase: "climb" },
  "planes/IMG_4763": { airline: "American", caption: "American 737 through the branches", phase: "climb" },
  "planes/IMG_4795": { airline: "Frontier", caption: "Frontier taxiing past the trees", phase: "taxi" },
  "planes/IMG_4798": { airline: "Frontier", caption: "Frontier between the leaves", phase: "taxi", pick: true },
  "planes/IMG_4809": { airline: "Frontier", caption: "Frontier over the hedge", phase: "taxi" },
  "planes/IMG_4811": { airline: "Frontier", caption: "Frontier rolling by", phase: "taxi" },
  "planes/IMG_4817": { airline: "Delta", caption: "Delta on the runway", phase: "taxi" },
  "planes/IMG_4820": { airline: "Delta", caption: "Delta, framed by the maple", phase: "taxi" },
  "planes/IMG_4823": { airline: "Delta", caption: "Delta behind the red leaves", phase: "taxi", pick: true },
  "planes/IMG_4840": { airline: "Delta Connection", caption: "Delta CRJ lifting off", phase: "takeoff" },
  "planes/IMG_4844": { airline: "Delta Connection", caption: "Delta CRJ climbing into the blue", phase: "climb", pick: true },
  "planes/IMG_4849": { airline: "Delta Connection", caption: "Delta CRJ climbing out", phase: "climb" },
  "planes/IMG_4863": { airline: "Delta Connection", caption: "CRJ banking under the clouds", phase: "climb", pick: true },
  "planes/IMG_4874": { airline: "Delta Connection", caption: "CRJ, going, going…", phase: "climb" },
  "planes/IMG_4895": { airline: "Volaris", caption: "Volaris A320 on the taxiway", phase: "taxi" },
  "planes/IMG_4898": { airline: "Volaris", caption: "Volaris A320", phase: "taxi" },
  "planes/IMG_4902": { airline: "Volaris", caption: "Volaris between two trees", phase: "taxi" },
  "planes/IMG_4913": { airline: "Volaris", caption: "Volaris A320 up close", phase: "taxi", pick: true },
  "planes/IMG_4925": { airline: "United", caption: "United through the trees", phase: "taxi" },
  "planes/IMG_4931": { airline: "United", caption: "United 737 MAX clearing the treeline", phase: "climb", pick: true },
  "planes/IMG_4937": { airline: "United", caption: "United 737 MAX climbing out", phase: "climb", pick: true },
  "planes/IMG_4946": { airline: "United", caption: "United 737 MAX, banking away", phase: "climb" },
  "planes/IMG_4947": { airline: "United", caption: "Heading out over the trees", phase: "climb" },
  "planes/IMG_4957": { airline: "Breeze", caption: "Breeze A220 climbing out", phase: "climb" },
  "planes/IMG_4961": { airline: "Breeze", caption: "Breeze A220", phase: "climb" },
  "planes/IMG_4978": { airline: "Copa", caption: "Copa 737 over the fence", phase: "takeoff", pick: true },
  "planes/IMG_4979": { airline: "Copa", caption: "Copa 737 over the trees", phase: "takeoff" },
  "planes/IMG_4983": { airline: "Copa", caption: "Copa 737 above the orange leaves", phase: "climb", pick: true },
  "planes/IMG_4997": { airline: "Copa", caption: "Copa 737, gone", phase: "climb" },
  "planes/IMG_5011": { airline: "Frontier", caption: "Frontier taxiing", phase: "taxi" },
  "planes/IMG_5019": { airline: "Frontier", caption: "Frontier between the trees", phase: "taxi" },
  "planes/IMG_5022": { airline: "Frontier", caption: "Frontier A321", phase: "taxi", pick: true },
  "planes/IMG_5024": { airline: "Frontier", caption: "Frontier A321, full length", phase: "taxi" },
  "planes/IMG_5032": { airline: "Breeze", caption: "Breeze A220 in its blue livery", phase: "climb", pick: true },
  "planes/IMG_5035": { airline: "Breeze", caption: "Breeze A220 climbing", phase: "climb" },
  "planes/IMG_5038": { airline: "Breeze", caption: "Breeze A220", phase: "climb" },
  "planes/IMG_5043": { airline: "United", caption: "United 737 taxiing", phase: "taxi" },
  "planes/IMG_5049": { airline: "United", caption: "United 737 behind the hedge", phase: "taxi" },
  "planes/IMG_5054": { airline: "Aeroméxico", caption: "Aeroméxico climbing into the blue", phase: "climb" },
  "planes/IMG_5077": { airline: "United", caption: "United 737 in Star Alliance colors", phase: "taxi" },
  "planes/IMG_5083": { airline: "United", caption: "Star Alliance 737 between the trees", phase: "taxi" },
  "planes/IMG_5087": { airline: "United", caption: "Star Alliance, nose first", phase: "taxi", pick: true },
  "planes/IMG_5097": { airline: "United", caption: "Star Alliance tail", phase: "taxi", pick: true },
  "planes/IMG_5113": { airline: "United", caption: "Star Alliance 737, full length", phase: "taxi" },
  "planes/IMG_5119": { airline: "General aviation", caption: "Single-engine overhead", phase: "climb" },
  "planes/IMG_5120": { airline: "General aviation", caption: "Single-engine overhead", phase: "climb" },
  "planes/IMG_5125": { airline: "General aviation", caption: "Single-engine, heading out", phase: "climb" },
  "planes/IMG_5127": { airline: "General aviation", caption: "Small plane between the clouds", phase: "climb" },
  "planes/IMG_5135": { airline: "General aviation", caption: "Small plane, big sky", phase: "climb" },
  "planes/IMG_5136": { airline: "General aviation", caption: "Small plane, big sky", phase: "climb" },
  "planes/IMG_5140": { airline: "General aviation", caption: "Small plane, bigger sky", phase: "climb", pick: true },
  "planes/IMG_5141": { airline: "General aviation", caption: "Almost out of frame", phase: "climb" },
  "planes/IMG_5157": { airline: "General aviation", caption: "Pilatus PC-12 climbing out", phase: "climb" },
  "planes/IMG_5159": { airline: "General aviation", caption: "Pilatus PC-12 over the clouds", phase: "climb" },
  "planes/IMG_5163": { airline: "General aviation", caption: "Pilatus PC-12, prop spinning", phase: "climb", pick: true },
  "planes/IMG_5167": { airline: "General aviation", caption: "Pilatus PC-12 against the clouds", phase: "climb" },
  "planes/IMG_5170": { airline: "General aviation", caption: "Pilatus PC-12, banking", phase: "climb", pick: true },
  "planes/IMG_5203": { airline: "Breeze", caption: "Breeze A220 climbing", phase: "climb" },
  "planes/IMG_5213": { airline: "Breeze", caption: "Breeze A220", phase: "climb" },
  "planes/IMG_5217": { airline: "Breeze", caption: "Breeze A220, tiny against the clouds", phase: "climb" },
  "planes/IMG_5219": { airline: "Breeze", caption: "Breeze A220, tiny against the clouds", phase: "climb" },
  "planes/IMG_5224": { airline: "Breeze", caption: "Breeze A220 banking", phase: "climb" },
  "planes/IMG_5226": { airline: "Delta", caption: "Delta A319 behind the hedge", phase: "taxi" },
  "planes/IMG_5229": { airline: "Delta", caption: "Delta A319", phase: "taxi", pick: true },
  "planes/IMG_5230": { airline: "Delta", caption: "Delta A319 rolling", phase: "taxi" },
  "planes/IMG_5239": { airline: "Avelo", caption: "Avelo 737 climbing out", phase: "climb", pick: true },
  "planes/IMG_5241": { airline: "Avelo", caption: "Avelo 737", phase: "climb", pick: true },
  "planes/IMG_5255": { airline: "Avelo", caption: "Avelo 737 heading out", phase: "climb" },
  "planes/IMG_5271": { airline: "Avelo", caption: "Avelo, on its way", phase: "climb" },
  "planes/IMG_5278": { airline: "Delta", caption: "Delta taxiing past", phase: "taxi" },
  "planes/IMG_5288": { airline: "Delta", caption: "Delta climbing over the trees", phase: "climb" },
  "planes/IMG_5289": { airline: "Delta", caption: "Delta climbing out", phase: "climb" },
  "planes/IMG_5291": { airline: "Delta", caption: "Delta heading out", phase: "climb" },
  "planes/IMG_5304": { airline: "American", caption: "American over a thin cloud", phase: "climb" },
  "planes/IMG_5318": { airline: "American", caption: "American above the cloud line", phase: "climb" },
  "planes/IMG_5319": { airline: "United Express", caption: "United Express E175 climbing", phase: "climb" },
  "planes/IMG_5334": { airline: "General aviation", caption: "PC-12 overhead", phase: "climb" },
  "planes/IMG_5339": { airline: "General aviation", caption: "PC-12 straight overhead", phase: "climb", pick: true },
  "planes/IMG_5358": { airline: "American", caption: "American behind the hedge", phase: "taxi" },
  "planes/IMG_5366": { airline: "American", caption: "American taxiing", phase: "taxi" },
  "planes/IMG_5371": { airline: "Delta Connection", caption: "Delta CRJ climbing", phase: "climb", pick: true },
  "planes/IMG_5374": { airline: "Delta Connection", caption: "Delta CRJ climbing out", phase: "climb" },
  "planes/IMG_5375": { airline: "Delta Connection", caption: "Delta CRJ climbing out", phase: "climb" },
  "planes/IMG_5376": { airline: "Delta Connection", caption: "Delta CRJ, heading out", phase: "climb" },
  "planes/IMG_5385": { airline: "Frontier", caption: "Frontier through the trees", phase: "taxi" },
  "planes/IMG_5388": { airline: "Frontier", caption: "Frontier climbing out", phase: "climb", pick: true },
  "planes/IMG_5397": { airline: "Frontier", caption: "Frontier climbing", phase: "climb" },
  "planes/IMG_5429": { airline: "Air France", caption: "Air France 777", phase: "taxi" },
  "planes/IMG_5432": { airline: "Air France", caption: "Air France 777 up close", phase: "taxi", pick: true },
  "planes/IMG_5433": { airline: "Air France", caption: "Air France 777", phase: "taxi", pick: true },

  /* ---- Friday, Nov 27 ---- */
  "nov-27-edit/IMG_5458": { airline: "Delta", caption: "Delta lining up", phase: "taxi" },
  "nov-27-edit/IMG_5462": { airline: "Delta", caption: "Delta rotating", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_5465": { airline: "Delta", caption: "Delta lifting off", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_5481": { airline: "Delta Connection", caption: "Delta CRJ, engine and tail", phase: "close", pick: true },
  "nov-27-edit/IMG_5483": { airline: "Delta Connection", caption: "CRJ cockpit", phase: "close", pick: true },
  "nov-27-edit/IMG_5484": { airline: "Delta Connection", caption: "Delta CRJ up close", phase: "close" },
  "nov-27-edit/IMG_5510": { airline: "American Eagle", caption: "American Eagle on final", phase: "landing" },
  "nov-27-edit/IMG_5520": { airline: "American Eagle", caption: "American Eagle on short final", phase: "landing" },
  "nov-27-edit/IMG_5532": { airline: "American Eagle", caption: "American Eagle touching down", phase: "landing" },
  "nov-27-edit/IMG_5540": { airline: "American Eagle", caption: "American Eagle E175 rolling out", phase: "landing" },
  "nov-27-edit/IMG_5561": { airline: "Delta", caption: "Delta 737 on final", phase: "landing" },
  "nov-27-edit/IMG_5569": { airline: "Delta", caption: "Delta 737 on final, over the lights", phase: "landing" },
  "nov-27-edit/IMG_5576": { airline: "Delta", caption: "Delta landing", phase: "landing" },
  "nov-27-edit/IMG_5581": { airline: "Delta", caption: "Delta about to touch down", phase: "landing" },
  "nov-27-edit/IMG_5597": { airline: "Delta", caption: "Delta 737 taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5627": { airline: "jetBlue", caption: "jetBlue A320 on final", phase: "landing" },
  "nov-27-edit/IMG_5633": { airline: "jetBlue", caption: "jetBlue A320 on short final", phase: "landing" },
  "nov-27-edit/IMG_5645": { airline: "jetBlue", caption: "jetBlue A320 flaring", phase: "landing" },
  "nov-27-edit/IMG_5670": { airline: "Frontier", caption: "Frontier taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5680": { airline: "Frontier", caption: "Frontier taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5701": { airline: "jetBlue", caption: "jetBlue taxiing", phase: "taxi", pick: true },
  "nov-27-edit/IMG_5706": { airline: "Frontier", caption: "Frontier A321", phase: "taxi", pick: true },
  "nov-27-edit/IMG_5713": { airline: "Frontier", caption: "Frontier and a Delta CRJ", phase: "taxi" },
  "nov-27-edit/IMG_5728": { airline: "Frontier", caption: "Frontier behind the leaves", phase: "taxi" },
  "nov-27-edit/IMG_5750": { airline: "Frontier", caption: "Frontier rotating", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_5773": { airline: "Frontier", caption: "Frontier into the clouds", phase: "climb" },
  "nov-27-edit/IMG_5779": { airline: "Frontier", caption: "Frontier climbing out", phase: "climb" },
  "nov-27-edit/IMG_5780": { airline: "Frontier", caption: "Frontier under a gray sky", phase: "climb", pick: true },
  "nov-27-edit/IMG_5784": { airline: "Southwest", caption: "Southwest 737 on approach", phase: "landing", pick: true },
  "nov-27-edit/IMG_5811": { airline: "American Eagle", caption: "American Eagle CRJ taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5845": { airline: "American", caption: "American 737 taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5854": { airline: "American", caption: "American, nose first", phase: "close", pick: true },
  "nov-27-edit/IMG_5863": { airline: "American", caption: "American and a Delta CRJ", phase: "taxi" },
  "nov-27-edit/IMG_5866": { airline: "Delta", caption: "Delta taxiing", phase: "taxi" },
  "nov-27-edit/IMG_5884": { airline: "Delta", caption: "Delta 717", phase: "taxi", pick: true },
  "nov-27-edit/IMG_5955": { airline: "Eastern Air Express", caption: "Eastern Air Express 737 about to touch down", phase: "landing", pick: true },
  "nov-27-edit/IMG_5963": { airline: "Eastern Air Express", caption: "Eastern Air Express 737", phase: "taxi" },
  "nov-27-edit/IMG_5976": { airline: "Eastern Air Express", caption: "Eastern Air Express taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6009": { airline: "Delta", caption: "Delta 737 and a Delta CRJ", phase: "taxi" },
  "nov-27-edit/IMG_6017": { airline: "American", caption: "American behind the pole", phase: "taxi" },
  "nov-27-edit/IMG_6022": { airline: "American", caption: "American rolling", phase: "takeoff" },
  "nov-27-edit/IMG_6029": { airline: "American", caption: "American 737 rotating", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_6031": { airline: "American", caption: "American 737 lifting off", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_6052": { airline: "American", caption: "American climbing out", phase: "climb" },
  "nov-27-edit/IMG_6055": { airline: "jetBlue", caption: "jetBlue A220 and a United jet at the far end", phase: "taxi" },
  "nov-27-edit/IMG_6059": { airline: "Delta Connection", caption: "Delta CRJ taking off", phase: "takeoff" },
  "nov-27-edit/IMG_6085": { airline: "United", caption: "United taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6098": { airline: "General aviation", caption: "Business jet in the clouds", phase: "climb", pick: true },
  "nov-27-edit/IMG_6106": { airline: "jetBlue", caption: "jetBlue and a Delta CRJ", phase: "taxi" },
  "nov-27-edit/IMG_6111": { airline: "jetBlue", caption: "jetBlue in blue, behind a Delta CRJ", phase: "taxi", pick: true },
  "nov-27-edit/IMG_6117": { airline: "United", caption: "United taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6127": { airline: "United", caption: "United under big clouds", phase: "taxi" },
  "nov-27-edit/IMG_6133": { airline: "United", caption: "United and a Delta CRJ", phase: "taxi" },
  "nov-27-edit/IMG_6148": { airline: "American Eagle", caption: "American Eagle landing through the bushes", phase: "landing" },
  "nov-27-edit/IMG_6159": { airline: "American Eagle", caption: "American Eagle", phase: "taxi" },
  "nov-27-edit/IMG_6167": { airline: "jetBlue", caption: "jetBlue in blue", phase: "taxi" },
  "nov-27-edit/IMG_6174": { airline: "jetBlue", caption: "jetBlue and United", phase: "taxi" },
  "nov-27-edit/IMG_6212": { airline: "jetBlue", caption: "jetBlue in the dark blue livery, into the clouds", phase: "climb" },
  "nov-27-edit/IMG_6214": { airline: "jetBlue", caption: "jetBlue between the clouds", phase: "climb" },
  "nov-27-edit/IMG_6222": { airline: "jetBlue", caption: "jetBlue under the clouds", phase: "climb" },
  "nov-27-edit/IMG_6235": { airline: "General aviation", caption: "Business jet on final", phase: "landing", pick: true },
  "nov-27-edit/IMG_6239": { airline: "United", caption: "United taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6249": { airline: "United", caption: "United taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6278": { airline: "United", caption: "United climbing out", phase: "climb" },
  "nov-27-edit/IMG_6285": { airline: "United Express", caption: "United Express taxiing", phase: "taxi" },
  "nov-27-edit/IMG_6292": { airline: "United Express", caption: "United Express", phase: "taxi" },
  "nov-27-edit/IMG_6293": { airline: "United Express", caption: "United Express E175", phase: "close", pick: true },
  "nov-27-edit/IMG_6325": { airline: "Airfield ops", caption: "Airfield ops out on the field", phase: "taxi" },
  "nov-27-edit/IMG_6338": { airline: "American", caption: "American and a Delta tail", phase: "taxi" },
  "nov-27-edit/IMG_6357": { airline: "American", caption: "American climbing", phase: "climb" },
  "nov-27-edit/IMG_6363": { airline: "American", caption: "American past the lamp post", phase: "climb" },
  "nov-27-edit/IMG_6373": { airline: "American", caption: "American into the clouds", phase: "climb" },
  "nov-27-edit/IMG_6375": { airline: "American", caption: "American climbing out", phase: "climb" },
  "nov-27-edit/IMG_6377": { airline: "American", caption: "American climbing out", phase: "climb" },
  "nov-27-edit/IMG_6378": { airline: "American", caption: "American, heading out", phase: "climb" },
  "nov-27-edit/IMG_6386": { airline: "Copa", caption: "Copa 737 taxiing", phase: "taxi", pick: true },
  "nov-27-edit/IMG_6414": { airline: "Frontier", caption: "Frontier with a Delta behind", phase: "taxi", pick: true },
  "nov-27-edit/IMG_6415": { airline: "Frontier", caption: "Frontier and Delta", phase: "taxi" },
  "nov-27-edit/IMG_6429": { airline: "Delta", caption: "Delta lifting off", phase: "takeoff" },
  "nov-27-edit/IMG_6437": { airline: "Delta", caption: "Delta climbing, Copa taxiing", phase: "climb" },
  "nov-27-edit/IMG_6448": { airline: "Delta", caption: "Delta over the treetops", phase: "climb" },
  "nov-27-edit/IMG_6449": { airline: "Copa", caption: "Copa and an Embraer", phase: "taxi" },
  "nov-27-edit/IMG_6480": { airline: "Airfield ops", caption: "Airfield ops truck", phase: "taxi" },
  "nov-27-edit/IMG_6481": { airline: "Air Canada Express", caption: "Air Canada Express", phase: "taxi" },
  "nov-27-edit/IMG_6504": { airline: "Air Canada Express", caption: "Air Canada Express", phase: "taxi" },
  "nov-27-edit/IMG_6508": { airline: "Air Canada Express", caption: "Air Canada Express E175", phase: "taxi", pick: true },
  "nov-27-edit/IMG_6544": { airline: "jetBlue", caption: "jetBlue on the takeoff roll", phase: "takeoff" },
  "nov-27-edit/IMG_6546": { airline: "Frontier", caption: "Frontier on the takeoff roll", phase: "takeoff" },
  "nov-27-edit/IMG_6549": { airline: "Frontier", caption: "Frontier rotating", phase: "takeoff", pick: true },
  "nov-27-edit/IMG_6573": { airline: "Frontier", caption: "Frontier climbing into the clouds", phase: "climb", pick: true },
  "nov-27-edit/IMG_6595": { airline: "American Eagle", caption: "American Eagle landing", phase: "landing" },
  "nov-27-edit/IMG_6614": { airline: "United Express", caption: "United Express climbing", phase: "climb", pick: true },
  "nov-27-edit/IMG_6647": { airline: "Air Canada Express", caption: "Air Canada Express taking off", phase: "takeoff" },
  "nov-27-edit/IMG_6652": { airline: "Air Canada Express", caption: "Air Canada Express lifting off", phase: "takeoff" },
  "nov-27-edit/IMG_6667": { airline: "Air Canada Express", caption: "Air Canada Express climbing", phase: "climb" },
  "nov-27-edit/IMG_6669": { airline: "Air Canada Express", caption: "Air Canada Express climbing", phase: "climb" },
  "nov-27-edit/IMG_6682": { airline: "American", caption: "American under storm clouds", phase: "climb", pick: true },
  "nov-27-edit/IMG_6690": { airline: "American", caption: "American climbing into the gray", phase: "climb" },
  "nov-27-edit/IMG_6692": { airline: "American", caption: "American, almost gone", phase: "climb" },

  /* new photos land here */
};
