/* THE LISTENING ROOM — a store window. Every recording the room holds, one entry each. (rebuilt 2026-11-07)
   Everyone sees every entry and can play its 30-second preview (media/previews/<id>-30s.mp3).
   free: true  = opens in full on this site after the free sign-up (first name and email). Only these two have a
                 full file in the repo (full: the path under media/). Every other recording plays in full only for
                 paying members, inside the Payhip membership; the page shows its preview and the members' door.
   shelf:  free | sessions (the teachings and crossings) | sittings (the short practices and the long sittings)
   mins:   the length shown on the page, as Tony labels it.   dur: the full recording, in seconds.
   at:     where the preview starts in the full recording (seconds), 1 s before the voice clearly begins.
   bed:    creek | dawn | desert | ocean | hearth        field: water | dawn | wind | stars | embers
   img:    a still in media/img/      video: a loop in media/video/ (or null)
   Source of every recording: the recordings folder in Dropbox/2026 ANCESTRAL PEAKS. */
window.PEAKS_SESSIONS = {
  "sessions": [
    {
      "id": "morning-water", "shelf": "free", "free": true, "open": true, "n": "A gift", "where": "the water", "title": "Morning Water",
      "blurb": "Wherever you are: on a plane over the ocean, in a parked car before work, at a kitchen table before anyone else is up. Bring your own water with you, hold a small stone, and the stone breath is counted with you. Then three minutes of water, strings and flute to sit in.",
      "line": "We'll start with the breath. The stone breath, the way it was taught to me.",
      "mins": "11 min", "dur": 690, "at": 29, "bed": "creek", "field": "water", "video": "v-garden-waterfall", "img": "flagstaff-waterfall-photo-1200",
      "full": "audio/morning-water.mp3", "env": "env/morning-water.env.js"
    },
    {
      "id": "week1-settle-yourself-first", "shelf": "free", "free": true, "n": "Week one", "where": "first light", "title": "Settle yourself first",
      "blurb": "The runner on Big Mountain, the stone in his hand, why the eyes narrow under stress, and the breath counted with you at the end.",
      "line": "Standing tall, widening your view, and softening your jaw tells your body it is safe to think again.",
      "mins": "6 min", "dur": 382, "at": 7.5, "bed": "dawn", "field": "dawn", "video": "v-dawn-meadow", "img": "canyon-de-chelly-1600",
      "full": "audio/week1-settle-yourself-first.mp3", "env": "env/week1-settle-yourself-first.env.js"
    },
    {
      "id": "the-pocket", "shelf": "free", "free": true, "n": "Three minutes", "where": "the creek", "title": "The Pocket",
      "blurb": "Relax the mind, the face and the jaw. The pebble on the tongue, then three rounds of four in, four hold, six out. The one to run on a Tuesday.",
      "line": "Okay, now breathe normal.",
      "mins": "3 min", "dur": 179, "at": 1.2, "bed": "creek", "field": "water", "video": "v-creek-rapids", "img": "oakcreek-rapids-1400",
      "full": "abundance/abundance-the-pocket.mp3", "env": "env/the-pocket.env.js"
    },

    {
      "id": "a-word-before-you-begin", "shelf": "sessions", "n": "A talk", "where": "before the sessions", "title": "A Word Before You Begin",
      "what": "A talk to ride with: the year that went wrong, the way home, the habits that carry a life.",
      "blurb": "What he told a room of college students: the first year that went wrong, the way back home, and the small morning habits that carry a life.",
      "line": "May I approach everything I do with purpose, with dignity, and with beauty.",
      "mins": "9 min", "dur": 523, "at": 0, "bed": "dawn", "field": "dawn", "video": null, "img": "meadow-trail-walker-1600"
    },
    {
      "id": "before-we-start", "shelf": "sessions", "n": "Begin here", "where": "the creek", "title": "Before We Start",
      "what": "The shortest way in: the stream at first light, one round of the breath, a body scan and thanks.",
      "blurb": "The stream at first light, the pebble that calls you, one round of the breath into a body scan, and gratitude. The shortest way in.",
      "line": "Your job is not to worry. To stay in the moment, to stay calm at all times.",
      "mins": "6 min", "dur": 364, "at": 10.5, "bed": "creek", "field": "water", "video": "v-pebbles", "img": "oakcreek-pebbles-photo-1400"
    },
    {
      "id": "week2-know-what-you-steer-by", "shelf": "sessions", "n": "Week two", "where": "the Pacific", "title": "Know what you steer by",
      "what": "Find the one direction that holds when everything else moves.",
      "blurb": "Ten million square miles of open water, the houses where the stars rise, the 1976 crossing to Tahiti, and the one direction that holds.",
      "line": "What is your house? The one direction that holds when everything else moves.",
      "mins": "5 min", "dur": 299, "at": 5.35, "bed": "ocean", "field": "stars", "video": "v-pacific-sunset", "img": "pacific-rocks-1600"
    },
    {
      "id": "week3-what-holds-in-a-storm", "shelf": "sessions", "n": "Week three", "where": "the sand", "title": "What holds in a storm",
      "what": "What the caravan's guide does when the wall of sand rolls in.",
      "blurb": "The salt caravan out of Timbuktu, the guide who reads the sand by day and the stars by night, and what he does when the wall of sand rolls in.",
      "line": "The sand and the stars fail at different times, so together they never fail at once.",
      "mins": "4 min", "dur": 219, "at": 4.85, "bed": "desert", "field": "wind", "video": null, "img": "dune-slope-1600"
    },
    {
      "id": "the-empty-quarter", "shelf": "sessions", "n": "The crossing", "where": "the sand", "title": "The Empty Quarter",
      "what": "The well is dry on the fourth day: the trained thing he did instead of running.",
      "blurb": "On the fourth day the well was dry. A man alone in the largest sand desert on earth, and the trained thing he did instead of running.",
      "line": "At that moment the fear says run, and out there the fear is always wrong.",
      "mins": "6 min", "dur": 382, "at": 4.55, "bed": "desert", "field": "wind", "video": null, "img": "dune-bank-1600"
    },
    {
      "id": "the-far-messengers-of-time", "shelf": "sessions", "n": "The longest crossing", "where": "the fire", "title": "The Far Messengers of Time",
      "what": "By the fire: the keepers of memory, and what crosses from a grandmother to her great-grandchildren.",
      "blurb": "Between a grandmother and her great-grandchildren lies a gap wider than any desert. The keepers of memory, the song that is the country, the book carriers, the names of the rice.",
      "line": "When one of the old keepers is gone, a whole library burns.",
      "mins": "6 min", "dur": 377, "at": 6.75, "bed": "hearth", "field": "embers", "video": null, "img": "fire-moon-1600"
    },
    {
      "id": "the-gratitude-meditation", "shelf": "free", "free": true, "n": "Morning practice", "where": "first light", "title": "The Gratitude Meditation",
      "blurb": "The full gratitude sitting: the stream, walking feather-light, the medicines, the pebble on the tongue, four rounds of the stone breath, and the eagle watching over you.",
      "line": "Thank you for taking this journey. Thank you for still being here. You are beautiful, you are strong.",
      "mins": "8 min", "dur": 484, "at": 4.65, "bed": "dawn", "field": "dawn", "video": "v-garden-waterfall", "img": "creek-log-1400",
      "full": "sessions/the-gratitude-meditation.mp3"
    },

    {
      "id": "the-journey-of-the-stone", "shelf": "sittings", "n": "Two minutes", "where": "the creek", "title": "The Journey of the Stone",
      "what": "Two minutes with a stone in your hand: its long road, and your thanks.",
      "blurb": "The pebble's long road, from the lava and the river to the palm of your hand, and the thanks you give it.",
      "line": "This stone is older than you, and it will be older than your grandchildren.",
      "mins": "2 min", "dur": 156, "at": 4.0, "bed": "creek", "field": "water", "video": null, "img": "hand-stone-1400"
    },
    {
      "id": "the-dry-spring", "shelf": "sittings", "n": "Three minutes", "where": "the sand", "title": "The Dry Spring",
      "what": "When the spring runs dry, what holds underneath. For the storm.",
      "blurb": "A spring that ran dry, and what held underneath it. For the storm, and for the crossing.",
      "line": "You do not make the calm. You retrieve it.",
      "mins": "3 min", "dur": 169, "at": 4.1, "bed": "desert", "field": "wind", "video": null, "img": "dunes-footprints-1600"
    },
    {
      "id": "the-abundance-meditation", "shelf": "sittings", "n": "Fifteen minutes", "where": "headphones", "title": "The Abundance Meditation",
      "what": "Made for headphones: the stream, the stone breath counted, then a full minute on your own.",
      "blurb": "Made for headphones. The stream, the pebble that calls you, the journey of the rock, the eagle, the stone breath counted, then a full minute on your own.",
      "line": "The museum of proof in you.",
      "mins": "15 min", "dur": 888, "at": 16.4, "bed": "creek", "field": "water", "video": "v-creek-rapids-2", "img": "oakcreek-fall-log-1400"
    },
    {
      "id": "four-movements", "shelf": "sittings", "n": "Seventeen minutes", "where": "for the drive", "title": "Four Movements",
      "what": "Made for driving, working and training. Nothing in it asks you to close your eyes.",
      "blurb": "The Road, The Stone, The Crossing, The Return. Made for driving, working and training, so nothing in it asks you to close your eyes.",
      "line": "Far to the east, they are singing.",
      "mins": "17 min", "dur": 999, "at": 8.8, "bed": "desert", "field": "wind", "video": null, "img": "sand-road-1600"
    },
    {
      "id": "the-morning-journey", "shelf": "sittings", "n": "Nineteen minutes", "where": "facing the Peaks", "title": "The Morning Journey",
      "what": "A meditation at breakfast, facing the Peaks: gratitude, the stone breath, the crossing east.",
      "blurb": "A morning meditation at breakfast, facing the Peaks: a gratitude inventory, the pebble's long journey, the stone breath counted, then the crossing east to where they are still singing.",
      "line": "Feel the rhythm of the earth. Feel the heartbeat.",
      "mins": "19 min", "dur": 1118, "at": 5.85, "bed": "dawn", "field": "dawn", "video": null, "img": "peaks-morning-2000"
    },
    {
      "id": "the-full-crossing", "shelf": "sittings", "n": "Twenty-seven minutes", "where": "the long sitting", "title": "The Full Crossing",
      "what": "A proven long sitting, kept whole: the crossing, the eagle, the blessing.",
      "blurb": "The crossing, the breath, the eagle, the ancient trail, the museum of proof, the young chief and the blessing. A proven long sitting, kept whole.",
      "line": "The calm did not make him comfortable. The calm made him remember.",
      "mins": "27 min", "dur": 1655, "at": 8.9, "bed": "desert", "field": "wind", "video": null, "img": "peaks-trail-2200"
    },
    {
      "id": "the-whole-crossing", "shelf": "sittings", "n": "Forty-three minutes", "where": "the whole arc", "title": "The Whole Crossing",
      "what": "The whole arc in one sitting, for a morning with time to give it.",
      "blurb": "The whole arc in one sitting: the gratitude inventory, the pebble meditation, the breath rounds by the creek, the east singing, the crossing, the eagle, the young chief, the blessing.",
      "line": "You store it in your bones in the quiet days.",
      "mins": "43 min", "dur": 2584, "at": 91.7, "bed": "dawn", "field": "dawn", "video": null, "img": "sedona-sunset-2200"
    }
  ],
  "notes": [
    { "id": "note-11-go-running-early", "title": "Go running early", "sub": "A grandmother's teaching", "dur": 56, "bed": "dawn", "img": "red-trail-walker-800", "free": true, "full": "notes/note-11-go-running-early.mp3" },
    { "id": "note-18-you-have-to-be-in-state", "title": "You have to be in state", "sub": "Settle yourself first", "dur": 79, "bed": "dawn", "img": "ls-in-state-1000" },
    { "id": "note-21-he-knew-by-his-pelvic-bone", "title": "He knew by his pelvic bone", "sub": "Know what you steer by", "dur": 49, "bed": "ocean", "img": "ls-pelvic-bone-1000" },
    { "id": "note-22-blindfolded-in-the-hull", "title": "Blindfolded in the hull", "sub": "Know what you steer by", "dur": 70, "bed": "ocean", "img": "ls-blindfolded-hull-1000" },
    { "id": "note-23-under-sixty-beats", "title": "Under sixty beats", "sub": "The breath", "dur": 59, "bed": "creek", "img": "oakcreek-fall-800", "free": true, "full": "notes/note-23-under-sixty-beats.mp3" },
    { "id": "note-24-the-birds-and-the-cloud", "title": "The birds and the cloud", "sub": "Know what you steer by", "dur": 72, "bed": "ocean", "img": "ls-birds-cloud-1000" },
    { "id": "note-27-panic-in-the-desert", "title": "Panic in the desert", "sub": "What holds in a storm", "dur": 60, "bed": "desert", "img": "sedona-bellrock-800" },
    { "id": "note-34-the-runner-pick-up-a-pebble-run-east", "title": "Pick up a pebble, run east", "sub": "The runner", "dur": 56, "bed": "dawn", "img": "ls-pebble-east-1000", "free": true, "full": "notes/note-34-the-runner-pick-up-a-pebble-run-east.mp3" },
    { "id": "note-35-the-races-were-spiritual", "title": "The races were spiritual", "sub": "The runner", "dur": 54, "bed": "dawn", "img": "ls-races-spiritual-1000" },
    { "id": "note-44-look-at-the-positivity", "title": "Look at the positivity", "sub": "What holds in a storm", "dur": 67, "bed": "hearth", "img": "ls-positivity-1000" }
  ],
  /* THE COACHING PAGES (11/26): /listen/move/, /listen/drive/, /listen/rest/. Short guides made for each, in the
     narration voice. Same rule as the room: everyone hears 30 seconds (media/previews/<id>-30s.mp3); free: true opens
     in full after the free sign-up (full: the path under media/); the others play in full inside the membership.
     Drive guides keep the eyes open and never hold the breath. Move guides never hold the breath.
     THE WORKOUTS (11/26): whole sessions with their own music and a coach, from the workout score (the full member
     files are m4a and go into the membership; Out the Door is the free one). In them the stone breath, with its hold,
     is counted only while walking or standing still, before the work; nothing is held once the effort begins. */
  "guides": [
    { "id": "move-before-the-first-step", "kind": "New guide", "title": "Before the First Step", "blurb": "Stand tall, widen your view, soften the jaw, and choose how you want to feel when you come back. Then begin slower than you think you should.", "mins": "2 min", "dur": 133, "bed": "dawn", "img": "ls-first-step-1000", "free": true, "full": "guides/move-before-the-first-step.mp3" },
    { "id": "move-the-steady-middle", "kind": "New guide", "title": "The Steady Middle", "blurb": "For the part where the mind starts to talk. The breath keeps moving, never held, and you check the jaw, the shoulders, the hands and the eyes.", "mins": "3 min", "dur": 176, "bed": "dawn", "img": "ls-steady-middle-1000" },
    { "id": "move-coming-down", "kind": "New guide", "title": "Coming Down", "blurb": "An easy walk, long breaths out, a look around, and thanks for the legs, the lungs and the time you made.", "mins": "2 min", "dur": 139, "bed": "dawn", "img": "peaks-meadow-evening-800" },
    { "id": "drive-before-you-pull-out", "kind": "New guide", "title": "Before You Pull Out", "blurb": "A minute or two in the parked car, eyes open. Easy hands on the wheel, a wide view, and one question: how do I want to arrive?", "mins": "2 min", "dur": 130, "bed": "desert", "img": "peaks-morning-1000", "free": true, "full": "guides/drive-before-you-pull-out.mp3" },
    { "id": "drive-the-long-road", "kind": "New guide", "title": "The Long Road", "blurb": "For the highway and the commute. Eyes far and wide, easy hands, a tall back, and a way to come back when the mind has left.", "mins": "3 min", "dur": 188, "bed": "desert", "img": "valley-sunset-900" },
    { "id": "drive-when-traffic-tightens", "kind": "New guide", "title": "When Traffic Tightens", "blurb": "Someone cut in, or you are late and every light is red. Loosen the hands one notch, widen your view, and leave more room than you want to.", "mins": "2 min", "dur": 144, "bed": "desert", "img": "sedona-juniper-1600" },
    { "id": "rest-setting-the-day-down", "kind": "New guide", "title": "Setting the Day Down", "blurb": "The face, the shoulders, the belly, the feet, one piece at a time. Then the day seen from high on the mountain, one thanks, and the pack set down.", "mins": "3 min", "dur": 158, "bed": "hearth", "img": "peaks-lake-sunset-1000", "free": true, "full": "guides/rest-setting-the-day-down.mp3" },
    { "id": "rest-the-stone-breath-at-night", "kind": "New guide", "title": "The Stone Breath at Night", "blurb": "The stone in your hand, four slow rounds counted with you, four in, four held, six out, and then the creek in the dark.", "mins": "3 min", "dur": 193, "bed": "creek", "img": "hand-stone-800" },
    { "id": "rest-awake-in-the-night", "kind": "New guide", "title": "Awake in the Night", "blurb": "For three in the morning. No clock, the weight of the blanket, a long quiet breath out, and the thoughts going by like cloud over the peak.", "mins": "2 min", "dur": 144, "bed": "hearth", "img": "fire-moon-800" },
    { "id": "workout-out-the-door", "kind": "Workout", "title": "Out the Door", "blurb": "The starter, for the days when starting is the whole task. The door words and three breaths, a walk, then an easy run or a strong walk, and one short lift if you want it.", "mins": "10 min", "dur": 600, "bed": "dawn", "img": "sym-out-the-door-800", "free": true, "full": "guides/workout-out-the-door.m4a" },
    { "id": "workout-the-push", "kind": "Workout", "title": "The Push", "blurb": "For when five minutes is what you have. One easy minute, a build with a countdown, ninety seconds strong, and a long breath to come down.", "mins": "5 min", "dur": 278, "bed": "dawn", "img": "sym-push-5-800" },
    { "id": "workout-the-push-last-two-miles", "kind": "Workout", "title": "The Push, the last two miles", "blurb": "For the second half of a run, the follow-through. Three pushes that grow, short recoveries that keep your feet moving, and the coaching on the beat all the way through the finish.", "mins": "15 min", "dur": 869, "bed": "dawn", "img": "sym-last-two-miles-800" },
    { "id": "workout-the-night-run", "kind": "Workout", "title": "The Night Run", "blurb": "Thirty minutes. A walk and the stone breath, counted on the drum, before the work begins. Then the beat sets your stride, the coach says less as you work harder, and the music carries the push.", "mins": "30 min", "dur": 1799, "bed": "dawn", "img": "sym-night-run-800" },
    { "id": "workout-the-long-carry", "kind": "Workout", "title": "The Long Carry", "blurb": "Forty-five steady minutes with few words. The gratitude footfall, the Headlamp Circle, two short surges, and long stretches where the music runs alone.", "mins": "45 min", "dur": 2700, "bed": "dawn", "img": "sym-long-carry-800" },
    { "id": "workout-strength-and-intervals", "kind": "Workout", "title": "Strength and Intervals", "blurb": "For the gym or the garage. A warm-up, six rounds of two minutes of work and one of rest, a short finisher, and a long breath out. The coaching comes in the rests.", "mins": "35 min", "dur": 2101, "bed": "dawn", "img": "sym-strength-intervals-800" }
  ],
  /* the order on each coaching page: new guides and recordings from the room, by the moment they fit */
  "coach": {
    "move": [
      { "h": "Before you start", "ids": ["move-before-the-first-step", "note-11-go-running-early"] },
      { "h": "While you move", "ids": ["move-the-steady-middle", "four-movements", "note-35-the-races-were-spiritual", "note-18-you-have-to-be-in-state"] },
      { "h": "When you finish", "ids": ["move-coming-down", "the-journey-of-the-stone"] },
      { "h": "Whole workouts, with music", "ids": ["workout-out-the-door", "workout-the-push", "workout-the-push-last-two-miles", "workout-the-night-run", "workout-the-long-carry", "workout-strength-and-intervals"] }
    ],
    "drive": [
      { "h": "Before you pull out", "ids": ["drive-before-you-pull-out", "note-23-under-sixty-beats"] },
      { "h": "On the road", "ids": ["drive-the-long-road", "four-movements", "a-word-before-you-begin", "note-22-blindfolded-in-the-hull", "note-27-panic-in-the-desert"] },
      { "h": "When it tightens", "ids": ["drive-when-traffic-tightens", "note-44-look-at-the-positivity"] }
    ],
    "rest": [
      { "h": "Unwinding", "ids": ["rest-setting-the-day-down", "the-pocket", "before-we-start"] },
      { "h": "In bed", "ids": ["rest-the-stone-breath-at-night", "the-abundance-meditation", "the-full-crossing"] },
      { "h": "If you wake", "ids": ["rest-awake-in-the-night", "the-dry-spring"] }
    ]
  },
  /* THE MOMENTS (12/10/2026, Tony: "think of a ceo going into one of those rooms", then "make it look amazing as rooms
     that you enter"): the Listening Room's thirteen member sessions set out by the moment a person is in, each in one group
     only, shortest first. Each moment is a room you step into: its own photograph from media/img/ (img, alt) or film from
     media/video/ (film; its poster is <film>-poster.jpg), its name, one warm line (sub), then its sessions.
     notes: true puts the ten voice notes right after that room ("for the drive, or before a hard meeting").
     scene: the sound bed while the room is in view (one of the room's five beds).
     A session missing from every group still shows, in a last group of its own. */
  "moments": [
    { "key": "morning", "chip": "Morning", "h": "Morning", "sub": "Before the phone and the inbox, give the day a calm beginning.", "scene": "dawn", "label": "first light",
      "img": "sedona-juniper-1600", "alt": "Morning light on the red rocks of Sedona, framed by juniper",
      "ids": ["before-we-start", "the-morning-journey", "the-whole-crossing"] },
    { "key": "big-moment", "chip": "Before a big moment", "h": "Before a big moment", "sub": "A few minutes to steady yourself before the meeting, the call, the conversation that matters.", "scene": "creek", "label": "the creek", "notes": true,
      "film": "v-creek-rapids", "alt": "Oak Creek running over the rocks",
      "ids": ["the-journey-of-the-stone", "week2-know-what-you-steer-by"] },
    { "key": "on-the-road", "chip": "On the road", "h": "On the road", "sub": "For the drive and the commute, with your eyes open on the road.", "scene": "desert", "label": "the road",
      "img": "oakcreek-rim-2000", "alt": "Oak Creek Canyon from the overlook beside the road",
      "ids": ["a-word-before-you-begin", "four-movements"] },
    { "key": "hard-day", "chip": "A hard day", "h": "A hard day", "sub": "When it is heavy and the fear says run, come and sit here a while.", "scene": "desert", "label": "the sand",
      "img": "redwoods-1600", "alt": "A quiet creek in the shade of the redwoods",
      "ids": ["the-dry-spring", "week3-what-holds-in-a-storm", "the-empty-quarter"] },
    { "key": "night", "chip": "Night", "h": "Night", "sub": "Set the day down. Unwind, and let sleep come.", "scene": "hearth", "label": "the fire",
      "img": "peaks-lake-sunset-2000", "alt": "The Peaks at sundown over still water",
      "ids": ["the-far-messengers-of-time", "the-abundance-meditation", "the-full-crossing"] }
  ]
};
