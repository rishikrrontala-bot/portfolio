// ─────────────────────────────────────────────────────────────────────────────
//  THE PROJECT CATALOG
//  General copy and project stories. Interactive labels live in the components.
//  Add an object to `work` and it appears in the index, the drag-grid, the
//  counter and its category filter, and gets its own page automatically.
//  `npm test` checks every entry before it can ship.
// ─────────────────────────────────────────────────────────────────────────────

export const identity = {
  name: 'Rishik Rontala',
  headline: ['Rishik', 'Rontala'],
  discipline: 'Computer science & artificial intelligence',
  proposition:
    'I’m a high school student in New Jersey. I built an app that lives in the notch on my Mac.',
  location: 'New Jersey, US',
  timezone: 'America/New_York',
  email: 'rishikrrontala@gmail.com',
  availability: 'I’m open to internships, research and hackathon teams in 2026/27.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot' },
    { label: 'Devpost', href: 'https://devpost.com/rishikrrontala-bot' },
  ],
};

export const about = {
  title: ['Eight minutes', 'late.'],
  kicker: 'About me',
  paragraphs: [
    'I missed the hackathon deadline for Earshot by eight minutes. It still works. Type a message on one phone and it plays a burst of tones that another phone can read across the room.',
    'I’m interested in what gets lost when software tries to read people. Take Hookline, my video editor. “Let me be specific” looks like a promising place to start a clip. Usually, the part worth keeping comes right after it.',
    'I build most of these on my own. I use AI coding tools to help debug and, on some projects, write most of the code. I’ve explained my part in each write-up.',
  ],
};

// ── Work ────────────────────────────────────────────────────────────────────
//
// Five categories, fixed. They are the filter chips on the work index, so the
// list stays this short on purpose: every project picks exactly ONE. If a new
// project seems to need a sixth, it belongs in the closest of these five.
export const categories = ['AI & ML', 'Health & Science', 'Education', 'Tools', 'Interactive'];

// One object per project. Order here does not matter — `projects` below sorts
// by featured position, then by completion date (YYYY-MM-DD) and
// numbers them, so `index` and `year` are never written by hand.
//
// Projects can have public links, a demo inside the portfolio, or both. A link marked
// `secondary: true` appears only on the project page, not on the index card —
// for projects with more than one demo or repository.
const work = [
  {
    slug: 'blackout',
    title: 'BLACKOUT',
    titleLines: ['BLACKOUT'],
    kicker: 'Spatial rehearsal for PICO OS 6',
    date: '2026-12-25',
    role: 'Theater design, sightline model and rehearsal flow, with Codex assistance on Kotlin and tests',
    status: 'Completed prototype',
    category: 'Interactive',
    hue: 330,
    summary: 'Move a curtain until a stage trick works from all 27 seats in a virtual theater.',
    lead: 'From seat A1, the assistant is still in plain view. Move the curtain 60 centimeters and she disappears.',
    body: [
      'BLACKOUT lets a stage director rehearse a disappearance from the audience’s side. Three seats give the trick away at the opening cue. In the PICO app you can pick any seat and move the curtain. Go too far and people on the other side start losing sight of the magician. At 1.2 meters, the assistant disappears from all 27 tested seats and the magician stays visible.',
      'The miniature shows the two rays that decide each seat’s result. I also added a seated view where the chairs shift faster than the stage when you lean, so you can see the room’s depth from your seat. The model checks horizontal sightlines for two stationary performers. I tested the controls and rendering in the official PICO emulator. Physical headset behavior and live staging remain untested.',
    ],
    highlights: [
      ['Room', '27 marked seats in one synthetic theater'],
      ['Safe cue', 'Curtain edge at 1.2 m in the supplied model'],
      ['Stack', 'Kotlin, OpenGL ES and the PICO Spatial SDK'],
      ['Verification', '43 muted emulator steps passed on the seated-parallax build'],
    ],
    links: [
      { label: 'Source and setup', href: 'https://github.com/rishikrrontala-bot/BLACKOUT' },
      {
        label: 'Seat tour',
        href: 'https://github.com/rishikrrontala-bot/BLACKOUT/blob/main/evidence/velvet/Seat-tour.mp4',
      },
      {
        label: 'Emulator evidence',
        href: 'https://github.com/rishikrrontala-bot/BLACKOUT/blob/main/evidence/lean/README.md',
        secondary: true,
      },
    ],
  },
  {
    slug: 'snowball-siege',
    title: 'Snowball Siege',
    titleLines: ['Snowball', 'Siege'],
    kicker: 'Browser game / AI-assisted prototype',
    date: '2026-12-25',
    role: 'Game concept, mechanics, levels and progression, with code and art assistance credited in-game',
    status: 'Published',
    category: 'Interactive',
    hue: 205,
    summary:
      'Defend three snowy towns on Christmas Eve, then play timed runs and boss fights in Arcade.',
    lead: 'The snowmen come alive on Christmas Eve. You have until midnight to hold the town.',
    body: [
      'I designed Snowball Siege around a choice you make every few seconds. You can stay put long enough to aim, or dash through the crowd to get some breathing room. Find three stars to freeze enemies. Beat a boss and you can bring its power into the next fight. The campaign runs across three maps, and Arcade lets you jump into timed runs or challenge the bosses.',
      'I directed the concept, mechanics, levels and progression. I used Codex for the game engine, reference code and debugging, and typed portions of that reference code myself. The game credits Codex and OpenAI ImageGen for the art. You can start with the instructions or go straight into the first wave.',
    ],
    highlights: [
      ['Campaign', '10 waves across three maps'],
      ['Arcade', 'Timed runs and three boss fights'],
      ['Control', 'Mouse aim or keyboard auto-aim'],
      ['Credits', 'Game direction by Rishik Rontala, code by Codex, art by Codex and OpenAI ImageGen'],
    ],
    links: [
      { label: 'Play the game', href: 'https://rishikrrontala-bot.github.io/Snowball--Seige/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/Snowball--Seige' },
    ],
  },
  {
    slug: 'dynamic-island',
    title: 'Ledge Vale',
    titleLines: ['Ledge', 'Vale'],
    kicker: 'A Dynamic Island for Mac',
    date: '2026-12-13',
    role: 'I built the Mac app and its notch controls.',
    status: 'Completed prototype',
    category: 'Tools',
    hue: 265,
    summary: 'I keep playback and coding activity next to the camera on my Mac.',
    lead: 'I wanted to see what Claude Code and Codex were doing without switching windows.',
    body: [
      'I built Ledge Vale around the camera on my MacBook. My usual setup has music controls on the left and Claude Code and Codex activity on the right. I can swap either widget for a focus timer.',
      'Move the pointer up to the camera and the island opens. I added a 50-millisecond delay so it ignores a pointer passing through. Move away and it folds back up right away.',
      'I also added battery and Bluetooth status and a shelf for files. Dropping a file there moves it into local storage. Put Back returns it to its original folder.',
    ],
    notes:
      'The Mac app runs locally. The portfolio uses sample activity and a silent player. The browser timer resets when you leave this page.',
    highlights: [
      ['Platform', 'macOS 13 or later'],
      ['Timer presets', '5, 15, 25 and 45 minutes'],
      ['Stack', 'Swift and SwiftUI'],
      ['Product', 'Ledge Vale by Vorelci'],
    ],
    demo: 'Explore the island',
    links: [{ label: 'Visit Ledge Vale', href: 'https://ledgevale.xyz/' }],
  },
  {
    slug: 'slop-lint',
    title: 'slop-lint',
    titleLines: ['slop-lint'],
    kicker: 'Landing page linter / JARVIS Builds',
    date: '2026-12-10',
    role: 'I built the command-line tool, its rules and the two test pages.',
    status: 'Completed prototype',
    category: 'Tools',
    hue: 62,
    summary: 'Find repeated design choices on a landing page and see exactly where they show up.',
    lead: 'One arrow on a button looks fine. Why does every button on the page have one?',
    body: [
      'I kept seeing the same details together. A pill above the headline, one word in italics, then three matching cards. I wrote a command-line tool that opens the page in Chromium and marks the elements that match each rule.',
      'To check it, I made two pages. I crammed every pattern I could into a coffee ad. The library page just lists its hours and a contact link. The linter caught all 13 patterns on the ad and none on the library page.',
      'The score goes up as different patterns pile up. It can’t tell me who made the page or whether the design works. That’s why I included the marked screenshot and the evidence for each match.',
    ],
    notes:
      'Each rule adds its weight once. After the second match, each additional rule adds two more points, up to 100. The tool inspects one desktop view and skips content inside iframes and canvas drawings.',
    highlights: [
      ['Input', 'A URL or a local HTML file'],
      ['Output', 'Terminal report, JSON and annotated PNG'],
      ['Checks', '13 design patterns'],
      ['Stack', 'Node.js, TypeScript and Playwright'],
    ],
    demo: 'Compare the reports',
    links: [],
  },
  {
    slug: 'docmin',
    title: 'DocMin',
    titleLines: ['DocMin'],
    kicker: 'Swift utility for macOS',
    date: '2026-12-10',
    role: 'macOS app and release builds',
    status: 'Shipped',
    category: 'Tools',
    hue: 113,
    summary: 'Tuck away your Mac’s menu bar icons in one click and choose which ones stay visible.',
    lead: 'I wanted fewer icons next to the clock on my Mac. I still wanted the rest one click away.',
    body: [
      'DocMin puts a thin divider beside its own menu bar button. Hold Command and drag an icon across the divider to choose whether it stays visible. You can have the icons tuck away again after a few seconds, and the timer waits while your pointer is still up there.',
      'The tricky bit was the newer macOS menu bar. It ignores a divider wider than the whole menu bar, so DocMin sizes the divider to fit to the right of the notch while taking up the room the hidden icons need. A camera or microphone indicator changes how much room there is, so the app adjusts its layout during calls. I tested it on a MacBook with a notch. External displays, Intel Macs and macOS 13–15 are still unverified.',
    ],
    highlights: [
      ['Stack', 'Swift, with no dependencies'],
      ['Shortcut', 'Control + Option + Command + M'],
      ['Privacy', 'Runs without an account or network access'],
      ['Release', 'v1.1.0 universal app, ad-hoc signed'],
    ],
    links: [
      {
        label: 'View releases',
        href: 'https://github.com/rishikrrontala-bot/DocMin/releases/tag/v1.1.0',
      },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/DocMin' },
    ],
  },
  {
    slug: 'saksi',
    title: 'SAKSI',
    titleLines: ['SAKSI'],
    kicker: 'COMPSPHERE 12 finalist / Solo build',
    date: '2026-11-22',
    role: 'I designed and built the reporting flow, receipt and verification contract.',
    status: 'Shipped',
    category: 'Tools',
    hue: 12,
    summary: 'A way to report campus misconduct and keep a receipt you can verify independently.',
    lead: 'If you report a university to its own office, you should leave with a receipt the office can’t rewrite.',
    body: [
      'SAKSI means “witness” in Indonesian. A student or medical resident can file from a browser without giving a name or opening an account. An AI model helps organize their account in Bahasa Indonesia or English. They can edit every field before the browser encrypts the report and anchors a fingerprint on Base Sepolia.',
      'The reporter keeps a PDF called the Sealed Receipt. Its QR code lets them check when they filed, even if the app goes away. The task force signs its acknowledgment and the contract enforces the escalation window. A one-time access code shows membership in an institution. How the code was handed out, the device used and the timing of a network request can still affect anonymity.',
    ],
    notes:
      'My 2026 proposal specified Lisk Sepolia. After that test network closed, I deployed the same contract to Base Sepolia. The receipt contains the report ID, transaction hash, commitment and salt. It can establish that a particular report existed at a given time. It can’t establish whether the report is true.',
    highlights: [
      ['Event', 'COMPSPHERE 12 finalist, top 30'],
      ['Receipt', 'PDF and QR with a verifiable timestamp'],
      ['Public record', 'Hashes, timestamps and a status byte'],
      ['Tests', '15 Hardhat tests passed. Foundry suite unrun.'],
    ],
    links: [
      { label: 'Live app', href: 'https://saksi-compsphere.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/saksi' },
      {
        label: 'Contract',
        href: 'https://base-sepolia.blockscout.com/address/0x5ccf07245d652380b1d13f6a72dc351389648150',
        secondary: true,
      },
    ],
  },
  {
    slug: 'elsewhen',
    title: 'Elsewhen',
    titleLines: ['Else', 'when'],
    kicker: 'Congressional App Challenge / Solo entry',
    date: '2026-10-26',
    role: 'I led the concept, research and design, with AI coding assistants on implementation.',
    status: 'Submitted',
    category: 'Interactive',
    hue: 298,
    summary: 'Explore the same place across years in 360°, then open the archive behind the scene.',
    lead: 'In Dallas I watched people photograph a set of cattle-drive sculptures and walk away. Back in New Jersey, I realized I’d been doing the same thing.',
    body: [
      'Elsewhen opens at Nassau Hall in 1783. Jump to 1903 and drag a lens across the scene to see the two years meet. Each numbered marker opens a short story with citations. If a date or number doesn’t appear in its source, the app throws the story out.',
      'To scan a new place, turn with your phone. It takes a frame every 30° and stitches the panorama on the device. A dated archive image is required for a reconstruction and sits beside the finished interpretation. The 1936 Old Barracks scene uses a cropped Library of Congress photograph. If you publish a visit, the app strips photo metadata and rounds its location.',
    ],
    notes:
      'The phone corrects compass headings using the 2025 World Magnetic Model. For locations, Elsewhen checks sources including Wikimedia Commons and the Library of Congress. The story filter also checks for hints of the future, even a phrase like “would later become.” My 2026 Congressional App Challenge submission passed 464 unit and integration tests and 64 browser checks.',
    highlights: [
      ['Entry', '2026 Congressional App Challenge, submitted October 26'],
      ['Scene', 'Panorama stitched on the phone'],
      ['Sources', 'Dated archive image beside each reconstruction'],
      ['Release checks', '464 unit and integration tests, 64 browser checks'],
    ],
    links: [
      { label: 'Live app', href: 'https://elsewhen-iota.vercel.app' },
      { label: 'Demo video', href: 'https://youtu.be/DSXnmuaCh9c' },
    ],
  },
  {
    slug: 'runofflab',
    title: 'RunoffLab',
    titleLines: ['Runoff', 'Lab'],
    kicker: 'Stormwater simulation / Mercer County Park',
    date: '2026-10-19',
    role: 'I chose the problem, data and tests. AI coding assistants wrote the implementation.',
    status: 'Shipped',
    category: 'Health & Science',
    hue: 249,
    summary: 'Run the same storm twice over New Jersey terrain and see what rain gardens change.',
    lead: 'Place a rain garden at Mercer County Park, run the same storm again and follow the water that used to collect there.',
    body: [
      'I used public New Jersey LiDAR to make a 384-meter test site with four-meter cells. You can scrub the before and after runs to the same second. A water balance follows what ends up on the surface, in the soil, in the gardens, at the edge and in the lake.',
      'I also tested a fine-tuned model that picked garden locations. It beat a simple downhill rule on held-out simulations by a small, statistically inconclusive margin, then lost to that rule at Mercer. The public demo uses recorded model suggestions and runs the water simulation live. Field calibration is outside the scope of this experiment.',
    ],
    notes:
      'A Web Worker runs the water model. I used 4,000 simulated cases across 25 terrain families for the placement experiment, keeping whole families out of training. The greedy search captured 99.3% of the best known improvement, the trained model 61.8% and the downhill rule 56.7%. The browser reruns the simulation for each recorded suggestion. These results can’t predict flooding at a particular site.',
    highlights: [
      ['Terrain', 'Public LiDAR at Mercer County Park'],
      ['Model', '4B model trained on 4,000 simulated cases'],
      ['Comparison', 'Greedy simulator search reached 99.3% of best-known improvement'],
      ['Scope', 'Educational experiment with stated assumptions'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/runofflab/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/runofflab' },
    ],
  },
  {
    slug: 'patchline',
    title: 'Patchline',
    titleLines: ['Patch', 'line'],
    kicker: 'Smart-bandage research / Three prototypes',
    date: '2026-10-16',
    role: 'I built the simulator, recording workbench and hardware draft as a solo project.',
    status: 'Completed prototype',
    category: 'Health & Science',
    hue: 345,
    summary: 'Three smart-bandage prototypes for testing when a sensor reading can be trusted.',
    lead: 'I started with a bandage idea and ended up spending more time on what to do when a sensor gets things wrong.',
    body: [
      'The first Patchline, for UnivaBio 2026, simulates four wound-environment signals. A small classifier reads them and a separate quality check holds the simulated response if a sensor looks faulty. Patchline Lab, the Next Founders edition, takes a CSV of recorded data and calls each comparison within tolerance, outside it or uncertain. You can click any finding to see the reading behind it.',
      'For Patchline Bench, I drafted a PCB, compiled ESP32 firmware and trained a classifier on simulated runs. It reached 89.7% accuracy on held-out runs and missed 31 of 100 injected sensor faults. Physical measurements are still pending. All three builds stay within nonclinical research and simulation.',
    ],
    notes:
      'Lab includes 5,000 UCI temperature readings and keeps all 76 gaps visible. For Bench I used 1,200 simulated runs for training, 300 for model selection and 300 for testing. Macro F1 was 89.4%. Those results say nothing about how the classifier would perform on a patient.',
    highlights: [
      ['Editions', 'Simulator, Lab and Bench'],
      ['Example data', '5,000 credited UCI temperature readings with 76 gaps preserved'],
      ['Hardware', 'PCB draft and ESP32 firmware, with bench measurements pending'],
      ['Scope', 'Research only. No diagnosis, dose or device control.'],
    ],
    links: [
      { label: 'Live demo', href: 'https://patchline-bench.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/patchline-bench' },
      { label: 'Lab demo', href: 'https://patchline-lab.vercel.app', secondary: true },
      {
        label: 'Lab source',
        href: 'https://github.com/rishikrrontala-bot/patchline-lab',
        secondary: true,
      },
      {
        label: 'Simulator demo',
        href: 'https://rishikrrontala-bot.github.io/patchline/',
        secondary: true,
      },
      {
        label: 'Simulator source',
        href: 'https://github.com/rishikrrontala-bot/patchline',
        secondary: true,
      },
    ],
  },
  {
    slug: 'set-room',
    title: 'Set Room',
    titleLines: ['Set', 'Room'],
    kicker: 'Classroom game / Daily competition',
    date: '2026-10-15',
    role: 'I built the boards, scoring, accounts and class leaderboards.',
    status: 'Shipped',
    category: 'Education',
    hue: 157,
    summary: 'Give each class the same twelve cards and see who finds all six sets first.',
    lead: 'A class can stare at the same twelve cards for minutes. Then someone spots the last set and the timer stops.',
    body: [
      'A teacher starts a league and shares a room code. The default board stays put from the first match to the sixth. One card can belong to several sets, so the group keeps looking at the same cards a little differently each time. The server checks each triple and saves the finish time with the New York puzzle date when the last set arrives.',
      'I kept unfinished rounds in the history as well. Teachers can see what happened if they switch classes mid-round, save a room for another device and export the history as a CSV. Practice gives hints without adding a ranked time. Email verification and password recovery are outside the current build.',
    ],
    highlights: [
      ['Board', 'Twelve cards with exactly six sets in Original'],
      ['Modes', 'Original, Refill and Sprint'],
      ['Scoring', 'Server-verified matches and a New York puzzle date'],
      ['Setting', 'Supervised classroom play'],
    ],
    links: [
      { label: 'Live app', href: 'https://set-room.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/set-room' },
    ],
  },
  {
    slug: 'offcut',
    title: 'Offcut',
    titleLines: ['Offcut'],
    kicker: 'Banana Hacks 2026 / Solo entry',
    date: '2026-10-11',
    role: 'I built the image processing, paper matching and printable cutting plan.',
    status: 'Submitted',
    category: 'Interactive',
    hue: 82,
    summary: 'Turn a photo of your paper scraps into a collage and print a life-size cutting plan.',
    lead: 'Click a square in an Offcut collage and it shows you exactly where to cut it from the paper on your desk.',
    body: [
      'Lay four to eight scraps on an A4 sheet and photograph them. OpenCV straightens the sheet, then a local model called SlimSAM suggests the edges of each scrap. You can correct those edges by hand before the browser matches pieces by color. Each paper square can be used once, and the app stops if there’s a shortage.',
      'Print the plan at 100% and measure the 20 mm square before cutting. Each piece has a number. The illustrated sample went through the same pipeline in browser tests. Tests with actual camera photos and assembly on paper are still ahead.',
    ],
    notes:
      'The Banana Hacks entry passed 59 unit tests and nine browser checks. The cutting plan labels illustrated inputs so a sample stays identifiable after printing.',
    highlights: [
      ['Entry', 'Submitted to Banana Hacks 2026'],
      ['Matching', 'Hungarian assignment using CIELAB color distance'],
      ['Photo privacy', 'Images stay in the browser'],
      ['Checks', '59 unit tests and 9 browser checks'],
    ],
    links: [
      { label: 'Live app', href: 'https://offcut-six.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/offcut' },
    ],
  },
  {
    slug: 'returnline',
    title: 'Returnline',
    titleLines: ['Return', 'line'],
    kicker: 'ImpactHack 2026 / Solo build',
    date: '2026-10-06',
    role: 'I built the notice review, planner and printable catch-up brief.',
    status: 'Shipped',
    category: 'Education',
    hue: 225,
    summary: 'Paste five class notices and make a two-day catch-up plan with quotes you can check.',
    lead: 'After an absence, finding out what you missed can take as long as starting the work.',
    body: [
      'Paste up to five class notices. Gemini proposes tasks, deadlines and materials you’re missing. I built a source check that rejects quotes it can’t find in the notices and only reads supported date phrases inside a verified quote. The student edits or removes items before making a plan.',
      'If you need a handout to do the work, Returnline puts the question first. It sorts the rest by deadline and shows what won’t fit in the time you have. You can print the brief, copy the questions or start with a labeled fictional example. Live analysis sends the pasted text to Gemini.',
    ],
    highlights: [
      ['Event', 'ImpactHack 2026'],
      ['Evidence', 'Exact quotes beside proposed tasks'],
      ['Plan', 'Two days, with blocked work and capacity visible'],
      ['Storage', 'Drafts saved in the browser'],
    ],
    links: [
      { label: 'Live demo', href: 'https://returnline.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/returnline' },
    ],
  },
  {
    slug: 'submitline',
    title: 'Submitline',
    titleLines: ['Submit', 'line'],
    kicker: 'LovHack Season 3 / Solo entry',
    date: '2026-10-04',
    role: 'I built the evidence board, link checks and exports.',
    status: 'Submitted',
    category: 'Tools',
    hue: 190,
    summary: 'Check which parts of your hackathon entry a judge can open, and flag what needs a look.',
    lead: 'A page can load while the video on it is still private. Those are two different checks.',
    body: [
      'With a deadline coming up, it’s easy to paste a link that only works when you’re signed in. Enter the rules and draft links, then see what a signed-out check can verify. A public GitHub repo, a YouTube duration and an ordinary page response each get their own evidence. If duration is unavailable, the video requirement stays open for manual review.',
      'Optional video analysis adds observations with timestamps. Drafts stay in the browser, and you can export the board as Markdown. You still make the eligibility call and submit the entry yourself.',
    ],
    highlights: [
      ['Entry', 'Submitted to LovHack Season 3 on October 4, 2026'],
      ['Link checks', 'Signed-out access, GitHub visibility and YouTube metadata'],
      ['Video', 'Optional, labeled deAPI observations'],
      ['Outcomes', 'Verified, blocked or needs human review'],
    ],
    links: [
      { label: 'Live demo', href: 'https://submitline.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/submitline' },
    ],
  },
  {
    slug: 'withheld',
    title: 'Withheld',
    titleLines: ['Withheld'],
    kicker: 'ML Empowerment Build Challenge / Solo entry',
    date: '2026-10-02',
    role: 'I built the training and evaluation pipeline and the College Scorecard browser.',
    status: 'Submitted',
    category: 'AI & ML',
    hue: 48,
    summary: 'Look up college program earnings and see where the data ends and an estimate begins.',
    lead: 'When the College Scorecard suppresses earnings for a program, that blank carries information worth keeping.',
    body: [
      'Withheld labels the source of each number, including the ones my model estimates. You can search for a school, open the source for a record and export the result with its label. Estimates come with intervals. A program with too little comparable data stays unknown.',
      'I split training, calibration and testing by institution family, so related schools stayed on one side of each split. The intervals fell short of their coverage target. And the held-out scores still come from programs whose outcomes were published, so there’s no accuracy claim for the entries the government suppressed.',
    ],
    highlights: [
      ['Entry', 'Submitted to ML Empowerment Build Challenge 3.0'],
      ['Data', 'U.S. Department of Education College Scorecard'],
      ['Model', 'LightGBM quantiles with separate calibration and testing'],
      ['Browser', 'Uses precomputed predictions'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/gibc-v2/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/gibc-v2' },
    ],
  },
  {
    slug: 'sightline',
    title: 'Sightline',
    titleLines: ['Sightline'],
    kicker: 'Next Byte Hacks V4 / Solo build',
    date: '2026-09-30',
    role: 'I built the geometry, stopping-distance model and interactive crossing.',
    status: 'Shipped',
    category: 'Education',
    hue: 143,
    summary: 'Move a parked van and watch a simulated driver’s view of a crossing change.',
    lead: 'Slide the van toward the crosswalk. A few feet can change when the driver first sees someone.',
    body: [
      'At this school crossing you can move the van and change the driver’s speed. A diagram puts the stretch of road the driver can see next to the distance the model says they need to react and brake.',
      'I kept those calculations in the same model for the 3D scene and the simpler diagram, so switching views preserves the result. You can share a scenario by URL and read the assumptions beside the trace. I built it for teaching, and its assumptions have no field validation.',
    ],
    highlights: [
      ['Event', 'Next Byte Hacks V4'],
      ['Controls', 'Van setback and approach speed'],
      ['Views', 'Interactive 3D scene and diagram fallback'],
      ['Model', 'Line of sight, reaction distance and braking distance'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/next-byte-hacks-v4/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/next-byte-hacks-v4' },
    ],
  },
  {
    slug: 'in-its-place',
    title: 'In Its Place',
    titleLines: ['In Its', 'Place'],
    kicker: 'LexHack 2026 / Solo prototype',
    date: '2026-09-27',
    role: 'I built the bill instruction parser and the source-linked comparison.',
    status: 'Completed prototype',
    category: 'Tools',
    hue: 210,
    summary: 'Follow twelve edits from a D.C. law into the Code section they changed.',
    lead: 'A bill might tell you to strike six words and insert a phrase. I wanted to see the sentence you’d actually end up reading.',
    body: [
      'In Its Place takes twelve instructions from D.C. Law 25-108 and applies them to an earlier version of D.C. Code § 38-501. You can read the resulting section next to its earlier text and click a change to find the exact instruction that made it.',
      'The parser runs in the browser without a model or an API key. When it can’t find the quoted text an instruction refers to, it raises a question and leaves the text alone. The prototype covers one section. Its replay is compared with the Council’s later version, with the differences still visible.',
    ],
    highlights: [
      ['Event', 'LexHack 2026'],
      ['Inputs', 'Checked-in D.C. Council XML snapshots'],
      ['Scope', 'One Code section and twelve edit instructions'],
      ['Failure handling', 'Unresolved targets stay open for review'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/lexhack-2026/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/lexhack-2026' },
    ],
  },
  {
    slug: 'stillwarm',
    title: 'Stillwarm',
    titleLines: ['Still', 'warm'],
    kicker: 'Remodeler tooling / Solo build',
    date: '2026-09-26',
    role: 'I built the service site, waitlist and operator workspace.',
    status: 'Shipped',
    category: 'Tools',
    hue: 304,
    summary: 'Turn a remodeler’s open estimates into a dated follow-up queue they can export.',
    lead: 'Once the estimate goes out, someone still has to remember to make the next call.',
    body: [
      'Stillwarm pulls names and open estimates from a CSV and turns them into a dated queue the person handling follow-ups can export. The estimate file is read in the browser and stays there. I also built a public calculator so remodelers can try out an example before working with their own numbers.',
      'The public waitlist runs through a validated server route and stores deduplicated signups in n8n. The workspace makes follow-ups easier to hand off. The operator still decides who to contact and when to reach out.',
    ],
    highlights: [
      ['Public site', 'Example calculator and live waitlist'],
      ['Workspace', 'Estimate CSV in, dated queue out'],
      ['Estimate privacy', 'Browser-local file processing'],
      ['Operation', 'Follow-up handled by a person'],
    ],
    links: [{ label: 'Live demo', href: 'https://stillwarm-opal.vercel.app' }],
  },
  {
    slug: 'scent-shelf',
    title: 'Scent Shelf',
    titleLines: ['Scent', 'Shelf'],
    kicker: 'Collection and blending notebook / Solo build',
    date: '2026-09-23',
    role: 'I built the collection, wear log and blend notebook.',
    status: 'Shipped',
    category: 'Tools',
    hue: 34,
    summary: 'Keep track of what’s in your perfume collection, what you wear and the blends you make.',
    lead: 'Keep a record of the bottle you reach for and the mix you’re still tinkering with in the same notebook.',
    body: [
      'Each bottle has a fill level, notes, a rating and a wear history. You can search the shelf, filter by scent family and keep things you want to try on a separate wishlist.',
      'You can record a blend in drops, milliliters or grams and see each ingredient’s share. Save a new version when you change the mix and leave yourself a note on how long it rested. The notebook lives in that browser. Optional perfume lookup uses a server function to keep its Gemini key off the page.',
    ],
    highlights: [
      ['Collection', 'Shelf, wishlist, notes and wear log'],
      ['Blends', 'Formula versions and resting times'],
      ['Storage', 'Browser-local to one device'],
      ['Lookup', 'Optional server-side search'],
    ],
    links: [
      { label: 'Live demo', href: 'https://scent-shelf-tau.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/scent-shelf' },
    ],
  },
  {
    slug: 'anxiety-guide',
    title: 'Breathing Room',
    titleLines: ['Breathing', 'Room'],
    kicker: 'Writing / A guide for teens',
    date: '2026-09-20',
    role: 'I wrote, organized and published the guide.',
    status: 'Published',
    category: 'Health & Science',
    hue: 205,
    summary: 'A plainspoken guide to anxiety for teens, with exercises and people to reach out to.',
    lead: 'I wrote this guide for teens who are trying to put a name to what they feel, and for the friends who want to help.',
    body: [
      'Breathing Room starts with what anxiety can feel like, including the ways it shows up in your body. There’s a breathing exercise you can follow on the page. There are also sections on everyday coping, when to ask for help and where to find someone to talk to.',
      'Friends and family have their own sections. I included examples of what can sound dismissive, even when you mean well, and linked to Crisis Text Line, Teen Line and the Jed Foundation.',
    ],
    highlights: [
      ['Format', 'One static, long-form page'],
      ['Audience', 'Teenagers, with sections for people supporting them'],
      ['On the page', 'Guided exercise and everyday coping ideas'],
      ['Resources', 'Named school, peer and crisis support options'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/anxiety-guide/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/anxiety-guide' },
    ],
  },
  {
    slug: 'earshot',
    title: 'Earshot',
    titleLines: ['Earshot'],
    kicker: 'Acoustic modem / Solo build',
    date: '2026-09-18',
    role: 'I designed the protocol and built the modem and browser interface with AI assistance.',
    status: 'Shipped',
    category: 'Interactive',
    hue: 358,
    summary: 'Play a short message as sound and let nearby phones turn the tones back into text.',
    lead: 'You can send a text across a room with both phones in airplane mode. The message travels through the speaker.',
    body: [
      'Load the page on both phones, then turn off Wi-Fi and cellular data. Type a message on one phone and it plays a series of tones. Every nearby phone listening through the page can turn those tones back into text. Anyone in range can read along.',
      'I used 16 data tones, spaced 125 Hz apart. Each lasts 32 milliseconds. A 28-byte alert takes about two seconds to send once. Accented letters can take more than one byte. Earshot repeats it because the sender has no way of knowing whether anyone heard it.',
      'In tests with simulated noise, the decoder read a message at −13 dB SNR. Two minutes of white noise produced zero false messages. Loud background noise can still drown out a message.',
    ],
    notes:
      'The full frame spans 1500–3625 Hz, including the start and end tones. The raw rate is 125 bits or about 15.6 bytes per second. A 28-byte alert takes about 2.0 seconds once or 6.0 seconds for three copies. The graph shows one complete frame, including its CRC-8 checksum.',
    highlights: [
      ['Protocol', '16-tone continuous-phase FSK'],
      ['Frequencies', '1,500–3,625 Hz'],
      ['Rate', '125 bits per second'],
      ['Tradeoff', 'Local broadcast with no acknowledgment'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/earshot/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/earshot' },
    ],
  },
  {
    slug: 'leaseleak',
    title: 'LeaseLeak',
    titleLines: ['Lease', 'Leak'],
    kicker: 'GatewayGS Hackathon 2 / Solo entry',
    date: '2026-09-16',
    role: 'I built the data pipeline, rent calculations, letters and checks on the AI memo.',
    status: 'Shipped',
    category: 'AI & ML',
    hue: 268,
    summary: 'Open a rent roll to compare local benchmarks and see the math behind renewal letters.',
    lead: 'If the memo tells you a unit is $150 below a benchmark, you should be able to find that exact number in the calculation.',
    body: [
      'LeaseLeak reads a CSV or spreadsheet and matches each unit by ZIP and bedroom count to HUD’s Small Area Fair Market Rent. Zillow’s rental index shows how rents vary by season. It can also compare voucher payment standards, flag a proposed increase against Census income benchmarks and draft renewal letters for review.',
      'The matching, math and letters run in the browser. The optional Gemini memo gets computed unit figures with tenant names stripped. I added a check that pulls dollars, percentages and months out of its reply and matches them back to the calculation. A figure that doesn’t match gets flagged where you can see it.',
    ],
    notes:
      'The 30% flag compares proposed rent with the ZIP code’s median household income. An individual tenant may earn much more or less. The Vercel function limits requests to 200 KB and checks the request origin.',
    highlights: [
      ['Entry', 'GatewayGS Hackathon 2'],
      ['Data', 'HUD Small Area FMR, Zillow ZORI and Census ACS'],
      ['Output', 'Unit comparisons, seasonal timing and renewal letters'],
      ['AI check', 'Cited figures matched to the engine output'],
    ],
    links: [
      { label: 'Live demo', href: 'https://leaseleak.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/leaseleak' },
    ],
  },
  {
    slug: 'habitat-pulse',
    title: 'Habitat Pulse',
    titleLines: ['Habitat', 'Pulse'],
    kicker: 'Hack the Habitat 2026 / Live data',
    date: '2026-09-13',
    role: 'I built the location search, data views and motion.',
    status: 'Shipped',
    category: 'Health & Science',
    hue: 171,
    summary: 'Look up a place to see its air quality, current weather and nearby threatened species.',
    lead: 'Search for where you live. You can open the original record for a threatened species found within fifty kilometers.',
    body: [
      'The browser fetches current weather and air data from Open-Meteo and nearby species records from GBIF. I sort by Red List severity and link each species back to its source. The site uses public data directly, so there’s no account or app server in the middle.',
      'I found a bug by trying the real GBIF endpoint. A comma-separated filter gave an empty list without an error, so I switched to repeated query parameters and added a test for the URL itself. Reduced-motion visitors and people opening a shared result get the expanded view immediately.',
    ],
    highlights: [
      ['Event', 'Hack the Habitat 2026'],
      ['Weather and air', 'Open-Meteo'],
      ['Species', 'GBIF records within 50 km'],
      ['Motion', 'Expanded opening frame with reduced motion'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/habitat-pulse-hero/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/habitat-pulse-hero' },
    ],
  },
  {
    slug: 'hookline',
    title: 'Hookline',
    titleLines: ['Hookline'],
    kicker: 'Video and transcript editor / Solo build',
    date: '2026-09-08',
    role: 'I built the scoring engine, browser editor, CLI and evaluation.',
    status: 'Shipped',
    category: 'AI & ML',
    hue: 69,
    summary: 'Find the strongest clips in a recording, fix the captions and export a vertical cut.',
    lead: '“Let me be specific about what I mean” used to look like a good place to start a clip. I changed the scoring rule to favor what comes next.',
    body: [
      'Hookline scores each sentence using eight signals, including opening shape, concreteness and whether it pays off a question. It looks for shifts in vocabulary to find topic boundaries, then uses the same boundaries for clips and chapters. When a transcript has no timestamps, I leave speaking pace out of the score.',
      'Open an English-language video and Whisper transcribes it in the browser. You can check where the crop switches speakers and fix the captions before exporting a vertical video with the captions burned in. The first run downloads about 77 MB for the model, plus runtime files. The video stays on your device.',
      'With a transcript alone you still get clips, titles, subtitles, chapters and a posting schedule. The same engine runs in a Node CLI and writes an ffmpeg script for rendering the clips.',
    ],
    highlights: [
      ['Input', 'Video with English speech or a transcript'],
      ['Method', 'Eight sentence signals and topic boundaries'],
      ['Video output', '720 × 1280 with original audio and burned-in captions'],
      ['Compatibility', 'Recent desktop Chrome and MP4 recommended'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/hookline/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/hookline' },
    ],
  },
  {
    slug: 'loop-room',
    title: 'Loop Room',
    titleLines: ['Loop', 'Room'],
    kicker: 'Code to Connect / Multiplayer browser build',
    date: '2026-09-05',
    role: 'I built the room, shared instruments, animation and video export.',
    status: 'Shipped',
    category: 'Interactive',
    hue: 324,
    summary: 'Make a two-bar loop with friends, animate eight frames together and export a video.',
    lead: 'Someone puts a beat on the grid. Someone else draws over a ghost of the last frame. The room turns it into a video you can take home.',
    body: [
      'Up to four people join with a room code and each takes an instrument. The synth notes stick to the C major pentatonic scale, so everyone can try a part. Once the loop is playing, the group takes turns drawing eight frames. The result plays inside a 3D room, and the export records two loops with sound.',
      'I wanted everyone to hear the beat together, so each browser renders the same grid locally against a shared start time. The audio clock schedules notes while the visual playhead follows along. Rooms live in memory and disappear when empty. The exported video is what you keep.',
    ],
    highlights: [
      ['Event', 'Code to Connect, Connect Online track'],
      ['Group size', 'Up to four people per room'],
      ['Sync', 'Shared clock, audio rendered locally'],
      ['Hosting', 'Free-tier server can sleep when idle'],
    ],
    links: [
      { label: 'Live demo', href: 'https://loop-room.onrender.com' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/loop-room' },
    ],
  },
  {
    slug: 'baseline',
    title: 'Baseline',
    titleLines: ['Baseline'],
    kicker: 'Hack for Humanity / Solo build',
    date: '2026-09-04',
    role: 'I built the interface, webcam measurement logic and tests.',
    status: 'Shipped',
    category: 'Health & Science',
    hue: 273,
    summary: 'A browser prototype for VOMS-style eye tasks with webcam processing kept on the device.',
    lead: 'I dimmed the interface before the first eye task because light and motion can affect the symptoms the task is meant to record.',
    body: [
      'Baseline walks through seven VOMS-style tasks, records symptoms and creates a printable summary to take to a clinician or teacher. MediaPipe runs locally, and I included the model and runtime with the app. Camera frames are read and discarded on the device.',
      'For an estimate of near point of convergence, the app uses apparent iris width as a rough scale. When there are too few frames for a measurement, it says the reading is unavailable. The labeled demo uses synthetic eye geometry so you can try the flow without a camera. Diagnosis and contact-sport clearance require clinical assessment and sit outside this prototype.',
    ],
    notes:
      'The app serves its own 11.7 MB runtime and 3.7 MB model. Its distance estimate assumes an iris width of 11.7 mm. That assumption varies from person to person, so the interface avoids treating a 0.1 cm shift as evidence that symptoms got worse. This is a research prototype.',
    highlights: [
      ['Event', 'Hack for Humanity 2026'],
      ['Flow', 'Prepare, Screen and Findings'],
      ['Privacy', 'Local MediaPipe runtime and model'],
      ['Demo', 'Synthetic geometry, labeled on screen'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/baseline/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/baseline' },
    ],
  },
  {
    slug: 'explain-it-back',
    title: 'Explain It Back',
    titleLines: ['Explain', 'It Back'],
    kicker: 'Prometheus August AI Challenge / Solo entry',
    date: '2026-08-30',
    role: 'I built the study flow, answer checks, evaluation and demo.',
    status: 'Submitted',
    category: 'AI & ML',
    hue: 222,
    summary: 'Explain a concept from memory and get one follow-up aimed at the part you skipped.',
    lead: 'Try explaining something with the notes closed. The place where you reach for a familiar term is often where the next question belongs.',
    body: [
      'You name a concept, explain it from memory and see your own words quoted back. Explain It Back picks one gap to ask about. If it catches you leaning on a term you haven’t explained, it asks you to try again without using that word.',
      'My first attempts at keeping the model from giving the answer away failed seven of nine adversarial probes. I added checks that can remove answer statements before they appear, and the page shows when that happens. The fixed guard benchmark and three live-model runs are published separately, so you can see how much the results vary.',
    ],
    notes:
      'The answer guard reached 97.6% F1 at 100% precision on 39 cases. Diagnostic F1 for the live model was 81.3%, 84.8% and 88.2% on three runs of the same 16 cases. Those are two separate tests. The browser suite also checked rendered contrast against WCAG 2.2 AA.',
    highlights: [
      ['Entry', 'Prometheus August AI Challenge'],
      ['Feedback', 'One follow-up grounded in the learner’s words'],
      ['Guard benchmark', '97.6% F1 across 39 leak cases, at 100% precision'],
      ['Live model', '81.3–88.2% F1 across three runs on 16 cases'],
    ],
    links: [
      { label: 'Live demo', href: 'https://rishikrrontala-bot.github.io/explain-it-back/' },
      { label: 'GitHub', href: 'https://github.com/rishikrrontala-bot/explain-it-back' },
    ],
  },
];

// Bookend the index and the next-project links with interactive and technical builds.
// New entries land in the middle automatically, newest first.
const position = new Map([
  ['blackout', -3], ['dynamic-island', -2], ['saksi', -1],
  ['loop-room', 1], ['baseline', 2], ['earshot', 3],
]);
export const projects = [...work]
  .sort((a, b) => (position.get(a.slug) ?? 0) - (position.get(b.slug) ?? 0) || b.date.localeCompare(a.date))
  .map((p, i) => ({
    ...p,
    index: String(i + 1).padStart(2, '0'),
    year: p.date.slice(0, 4),
  }));

// Each field note belongs to a project and is short enough for a phone.
export const worldFragments = projects.map((project) => ({
  kind: 'statement',
  text: project.summary,
  slug: project.slug,
}));

export const nav = [
  { label: 'Home', to: '/', hash: '#top' },
  { label: 'Work', to: '/', hash: '#work' },
  { label: 'Atlas', to: '/', hash: '#world' },
  { label: 'About', to: '/', hash: '#about' },
  { label: 'Contact', to: '/', hash: '#contact' },
];
