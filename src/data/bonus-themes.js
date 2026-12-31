import { LEVELS, LEVEL_MAP } from "./levels.js";
import { hashSeed, mulberry32 } from "../maze-gen.js";

function makeQuips(name, themeThing, foodJoke, specific) {
  return [
    ...specific,
    `I like hamburgers AND ${themeThing}! Let's race!`,
    `${name} is warmed up and zooming at turbo speed!`,
    `Wait up! Did you drop a giant ${foodJoke} back there?!`,
    `Hold still! Nobody leaves without racing ${name}!`,
    `Watch those fingers fly—${name} is right behind you!`,
    `Hehehe! Bet you can't type faster than ${name} can sprint!`,
    `Ready, set, GIGGLE! Time for a high-speed chase!`
  ];
}

function makeDefeatQuips(name, excuse) {
  return [
    `Aww man! ${excuse} — no fair!`,
    `Hmph! ${name} demands a rematch right after snack time!`,
    `Whoa, your fingers are way too fast for ${name}! I'm pouting now!`,
    `Booo! Next time ${name} is wearing rocket-powered sneakers!`
  ];
}

export const BONUS_PROMPTS = [
  "Dancing under the sparkling disco ball, our fearless typist zoomed past every silly creature at lightning speed!",
  "Wait a second! Who left seventeen suitcases, three giant pretzels, and a rubber ducky on the airport carousel?",
  "Across the neon mall atrium, the speedy shopping cart rattled wildly while our hero typed without a single pause.",
  "Deep inside the enchanted forest, friendly squirrels cheered from the mossy oak branches as the chase accelerated!",
  "Aboard the starlit space station, zero-gravity kittens floated past glowing consoles while typing at eighty words per minute.",
  "Ahoy there! Captain Pancake sailed across the sunny harbor searching for the fastest keyboard champion in the kingdom!",
  "Through the frosted gingerbread archway, rainbow sprinkles tumbled everywhere as our escape artist sprinted to victory!",
  "Keep your shoulders relaxed, eyes looking two words ahead, and fingers floating smoothly over the home row for maximum speed!",
  "Even when the hallway vacuum and the disco bear teamed up, clean rhythm and steady accuracy carried our hero straight to the exit.",
  "Every single star you collect across these endless bonus worlds boosts your legend higher in the Grand Hall of Fame!"
];

export const BONUS_THEMES = [
  {
    themeId: "disco",
    name: "Disco Dance Hall",
    subtitle: "Boogie Beatdown",
    tileset: "./assets/tiles/bonus_disco_tiles.png",
    bgm: "./assets/music/bonus_disco.mp3",
    palette: {
      floor: "#f3e8ff", floorAlt: "#e9d5ff", wall: "#7e22ce", wallAlt: "#6b21a8",
      wallTop: "#c084fc", wallStroke: "#2e1065", propPrimary: "#f472b6", propSecondary: "#38bdf8",
      trackBg: "#2e1065", trackStripe: "#4c1d95", trackFloor: "#a855f7", trackCurb: "#ec4899", badgeBg: "#9333ea"
    },
    monsters: [
      {
        id: "boogie-bear", name: "Boogie Bear", color: "#c084fc", accent: "#f472b6", pitch: 260, caughtLabel: "DISCO HUG!",
        quips: makeQuips("Boogie Bear", "sparkly disco boots", "glitter burger", [
          "Groovy! Put on your dancing shoes and SPRINT!",
          "My afro has a tiny mirror ball inside! Chase time!",
          "Boogie-woogie! Can you type to a funky disco beat?!"
        ]),
        defeatQuips: makeDefeatQuips("Boogie Bear", "My platform shoes got stuck on the dance floor")
      },
      {
        id: "disco-mimic", name: "Disco-Ball Mimic", color: "#e2e8f0", accent: "#38bdf8", pitch: 440, caughtLabel: "DAZZLED!",
        quips: makeQuips("Disco-Ball Mimic", "shiny mirror squares", "sparkle taco", [
          "Sparkle-spin! Look at my 400 tiny mirrors!",
          "Spinning at 100 RPM and chasing right after YOU!",
          "Flashy lights! Fast fingers! Let's boogie!"
        ]),
        defeatQuips: makeDefeatQuips("Disco-Ball Mimic", "I spun myself dizzy right before the finish")
      },
      {
        id: "roller-ghost", name: "Roller-Skate Ghost", color: "#bae6fd", accent: "#f472b6", pitch: 380, caughtLabel: "SKATE TAG!",
        quips: makeQuips("Roller-Skate Ghost", "neon roller skates", "cotton candy", [
          "Boooo-gie! My neon wheels light up when I chase!",
          "Zooming around the rink! Watch out for my spin move!",
          "Ghostly groove! Bet you can't out-type my skates!"
        ]),
        defeatQuips: makeDefeatQuips("Roller-Skate Ghost", "My neon wheel hit a stray confetti piece")
      }
    ],
    boss: {
      id: "dj-funky-frog", name: "DJ Funky Frog", color: "#22c55e", accent: "#facc15", pitch: 220, isBoss: true, caughtLabel: "FUNK DROP!",
      quips: makeQuips("DJ Funky Frog", "giant headphones", "fly-free cheeseburger", [
        "RIBBIT! Dropping the sickest typing beat in the galaxy!",
        "Turn up the bass! Can your fingers match my turntable tempo?!",
        "Croak-a-doodle-groove! Nobody out-dances DJ Funky Frog!"
      ]),
      defeatQuips: makeDefeatQuips("DJ Funky Frog", "My record scratched right at the chorus")
    },
    prompts: [
      "Dancing under the sparkling disco ball, our fearless typist zoomed past every groovy monster at 100% speed!",
      "Boogie Bear's glittery platform boots squeaked across the neon dance floor while our fingers flew without a pause!",
      "DJ Funky Frog spun 78 groovy vinyl records, yet nobody could match our lightning-fast keyboard rhythm!",
      "Watch out for the Disco-Ball Mimic! Four hundred tiny mirrors flashed as we sprinted past the velvet rope!",
      "Roller-Skate Ghost attempted a triple spin near the snack bar, sending 14 glittery cupcakes tumbling into the air!",
      "Under rainbow spotlights and funky basslines, clean accuracy turned every tricky word into pure dance-floor magic!",
      "Can you type faster than a funky frog wearing oversized gold headphones and neon green sunglasses?",
      "Between the mirrored pillars and glowing tiles, our escape artist moonwalked straight toward the golden exit!",
      "Even when the disco smoke machine puffed out cotton-candy clouds, our steady posture kept the streak alive!",
      "Hit every key on the beat, keep your eyes two words ahead, and boogie right into the Grand Hall of Fame!"
    ]
  },
  {
    themeId: "apartment",
    name: "Apartment Building",
    subtitle: "Hallway Hijinks",
    tileset: "./assets/tiles/bonus_apartment_tiles.png",
    bgm: "./assets/music/bonus_apartment.mp3",
    palette: {
      floor: "#f5f0e6", floorAlt: "#e6dec8", wall: "#d6b588", wallAlt: "#c49f6c",
      wallTop: "#f3e3c6", wallStroke: "#4a3520", propPrimary: "#68d391", propSecondary: "#f6ad55",
      trackBg: "#f7efe2", trackStripe: "#eadbc4", trackFloor: "#c2b29b", trackCurb: "#8c765a", badgeBg: "#b45309"
    },
    monsters: [
      {
        id: "slipper-gremlin", name: "Slipper Gremlin", color: "#fb923c", accent: "#fef08a", pitch: 460, caughtLabel: "COZY TAG!",
        quips: makeQuips("Slipper Gremlin", "fluffy bunny slippers", "pancake stack", [
          "Shuffle-shuffle! Have you seen my other bunny slipper?!",
          "I hid all the remote controls under the sofa—CHASE TIME!",
          "Fluffy toes at turbo speed! Try to escape Apartment 4B!"
        ]),
        defeatQuips: makeDefeatQuips("Slipper Gremlin", "My fluffy bunny ears flopped over my eyes")
      },
      {
        id: "hallway-vacuum", name: "Hallway Vacuum", color: "#ef4444", accent: "#cbd5e1", pitch: 200, caughtLabel: "VROOOM!",
        quips: makeQuips("Hallway Vacuum", "carpet crumbs", "giant pretzel", [
          "VROOOOM! I'm cleaning up every stray typo in the hall!",
          "Watch your shoelaces—my turbo suction is ON!",
          "Bzzz-whirrr! The cleanest, fastest chase in the building!"
        ]),
        defeatQuips: makeDefeatQuips("Hallway Vacuum", "My power cord ran out two feet before the finish")
      },
      {
        id: "couch-slime", name: "Couch-Cushion Slime", color: "#60a5fa", accent: "#fde047", pitch: 330, caughtLabel: "SQUISHED!",
        quips: makeQuips("Couch-Cushion Slime", "lost quarters", "pizza slice", [
          "Boing! I found 37 cents and a Cheeto inside my cushions!",
          "Pillow fort champion coming right down the corridor!",
          "Squish-squash! Let's see how fast you type!"
        ]),
        defeatQuips: makeDefeatQuips("Couch-Cushion Slime", "I bounced straight into a laundry basket")
      }
    ],
    boss: {
      id: "speedy-landlord", name: "Speedy Superintendent", color: "#3b82f6", accent: "#f59e0b", pitch: 240, isBoss: true, caughtLabel: "KEY RING!",
      quips: makeQuips("Speedy Superintendent", "a giant jingly keyring", "deli sandwich", [
        "Jingle-jangle! I have 247 keys and I'm racing you to the lobby!",
        "Hold the elevator! Nobody beats my hallway sprint!",
        "Keys rattling at top speed—show me your fastest typing!"
      ]),
      defeatQuips: makeDefeatQuips("Speedy Superintendent", "I dropped my 247 keys everywhere")
    },
    prompts: [
      "Wait a second! Who left 14 fluffy bunny slippers and a giant stack of pancakes outside Apartment 4B?",
      "Hallway Vacuum roared down the carpeted corridor at full suction while our hero vaulted over a laundry basket!",
      "Speedy Superintendent jingled all 247 brass keys, racing our fearless typist straight toward the lobby elevator!",
      "Couch-Cushion Slime bounced past the mailboxes with 37 cents, two lost remotes, and a crispy pretzel in tow!",
      "Never try to outrun a turbocharged vacuum cleaner without keeping both hands floating cleanly on the home row!",
      "Between Floor 3 and Floor 9, three giggly neighbors cheered from their doorways as our WPM climbed sky-high!",
      "Slipper Gremlin tried to hide behind a potted fern, then accidentally tripped over his own fuzzy pink ears!",
      "Although the elevator played cheesy polka music, our sharp accuracy carried us down the stairwell in record time!",
      "From the noisy washing machines to the sunny rooftop garden, every clean keystroke brought freedom closer!",
      "Even when the hallway vacuum and the slipper gremlin teamed up, steady rhythm carried our hero to victory!"
    ]
  },
  {
    themeId: "airport",
    name: "Airport Terminal",
    subtitle: "Boarding Gate Dash",
    tileset: "./assets/tiles/bonus_airport_tiles.png",
    bgm: "./assets/music/bonus_airport.mp3",
    palette: {
      floor: "#e2e8f0", floorAlt: "#cbd5e1", wall: "#1e3a8a", wallAlt: "#1d4ed8",
      wallTop: "#60a5fa", wallStroke: "#0f172a", propPrimary: "#f59e0b", propSecondary: "#38bdf8",
      trackBg: "#dbeafe", trackStripe: "#bfdbfe", trackFloor: "#94a3b8", trackCurb: "#475569", badgeBg: "#1d4ed8"
    },
    monsters: [
      {
        id: "runaway-suitcase", name: "Runaway Suitcase", color: "#f97316", accent: "#fde047", pitch: 310, caughtLabel: "BAGGAGE!",
        quips: makeQuips("Runaway Suitcase", "squeaky spinner wheels", "airport pretzel", [
          "Rattle-roll! My four spinner wheels are going rogue!",
          "Gate B42 is closing in ten seconds—SPRINT!",
          "I'm packed with 90 pairs of socks and zero brakes!"
        ]),
        defeatQuips: makeDefeatQuips("Runaway Suitcase", "One of my spinner wheels went sideways")
      },
      {
        id: "pretzel-seagull", name: "Pretzel Seagull", color: "#f8fafc", accent: "#fb923c", pitch: 540, caughtLabel: "MINE! MINE!",
        quips: makeQuips("Pretzel Seagull", "salty soft pretzels", "french fry", [
          "SQUAWK! Is that a warm cinnamon pretzel in your hand?!",
          "Cleared for takeoff in Terminal C! Chase time!",
          "Flap-swoop! Nobody out-flies the Pretzel Seagull!"
        ]),
        defeatQuips: makeDefeatQuips("Pretzel Seagull", "I got distracted by a dropped french fry")
      },
      {
        id: "security-imp", name: "Luggage-Tag Imp", color: "#38bdf8", accent: "#f43f5e", pitch: 470, caughtLabel: "TAGGED!",
        quips: makeQuips("Luggage-Tag Imp", "shiny boarding passes", "bagel", [
          "BEEP! Please remove your shoes—actually keep them on and RUN!",
          "Final boarding call for Flight 404 to Fast-Finger Island!",
          "Moving walkway turbo boost engaged!"
        ]),
        defeatQuips: makeDefeatQuips("Luggage-Tag Imp", "I stepped onto the backwards moving walkway")
      }
    ],
    boss: {
      id: "captain-turbo-jet", name: "Captain Turbo Jet", color: "#0284c7", accent: "#facc15", pitch: 210, isBoss: true, caughtLabel: "JET STREAM!",
      quips: makeQuips("Captain Turbo Jet", "shiny aviator sunglasses", "in-flight peanuts", [
        "WHOOSH! Fasten your seatbelts—we're cruising at supersonic WPM!",
        "This is your Captain speaking: prepare for a high-speed chase!",
        "Jet engines roaring! Let's see if you can outrun the runway!"
      ]),
      defeatQuips: makeDefeatQuips("Captain Turbo Jet", "Air traffic control put me in a holding pattern")
    },
    prompts: [
      "Wait a second! Who left 17 runaway suitcases, 3 giant pretzels, and a rubber ducky on Carousel #4?",
      "Final boarding call at Gate B42! Runaway Suitcase zoomed down the moving walkway with zero brakes!",
      "Pretzel Seagull swooped past the gift shop, squawking loudly for warm cinnamon twists and crispy french fries!",
      "Captain Turbo Jet adjusted his shiny aviator sunglasses and announced a supersonic typing sprint down Terminal C!",
      "Luggage-Tag Imp accidentally hopped onto the backwards escalator while our hero blazed past security in 12 seconds!",
      "Cleared for takeoff! Relax your shoulders, look ahead, and let your fingers cruise smoothly at eighty WPM!",
      "Across the polished terminal floor, sparkling runway lights flashed outside as our typing streak hit a new record!",
      "Excuse me, Control Tower! We have an unidentified hero typing faster than a commercial airliner at Gate 9!",
      "Dodging rolling duffel bags and sleepy travelers, we sprinted past the coffee kiosk without a single typo!",
      "Fasten your seatbelts and keep your accuracy crisp, because this high-altitude escape is heading for gold!"
    ]
  },
  {
    themeId: "mall",
    name: "Shopping Mall",
    subtitle: "Food Court Frenzy",
    tileset: "./assets/tiles/bonus_mall_tiles.png",
    bgm: "./assets/music/bonus_mall.mp3",
    palette: {
      floor: "#fff1f2", floorAlt: "#ffe4e6", wall: "#f472b6", wallAlt: "#ec4899",
      wallTop: "#fbcfe8", wallStroke: "#500724", propPrimary: "#2dd4bf", propSecondary: "#facc15",
      trackBg: "#fdf2f8", trackStripe: "#fce7f3", trackFloor: "#e2e8f0", trackCurb: "#94a3b8", badgeBg: "#db2777"
    },
    monsters: [
      {
        id: "mall-duck", name: "Mall-Walker Duck", color: "#facc15", accent: "#2dd4bf", pitch: 510, caughtLabel: "POWER WALK!",
        quips: makeQuips("Mall-Walker Duck", "matching neon visors", "cinnamon roll", [
          "QUACK! Power-walking 10 laps before the toy store opens!",
          "Swing those wings! Check out my pedometer score!",
          "Excuse me! Coming through the food court at top speed!"
        ]),
        defeatQuips: makeDefeatQuips("Mall-Walker Duck", "My pedometer stopped counting right at the fountain")
      },
      {
        id: "food-pretzel", name: "Food-Court Pretzel", color: "#d97706", accent: "#fef3c7", pitch: 390, caughtLabel: "TWISTED!",
        quips: makeQuips("Food-Court Pretzel", "warm cheddar dip", "lemonade", [
          "Twist and shout! I'm warm, salty, and super speedy!",
          "Free sample alert! Catch me—wait no, RUN!",
          "Fresh out of the oven and zooming past the arcade!"
        ]),
        defeatQuips: makeDefeatQuips("Food-Court Pretzel", "I got myself tied up in a pretzel knot")
      },
      {
        id: "escalator-ghost", name: "Escalator Ghost", color: "#c4b5fd", accent: "#38bdf8", pitch: 350, caughtLabel: "GOING UP!",
        quips: makeQuips("Escalator Ghost", "shiny shopping bags", "frozen yogurt", [
          "Boooo! Going up to Level 2—better type fast!",
          "Sale! 100% off on silly chases today only!",
          "Floating past the toy store window at turbo speed!"
        ]),
        defeatQuips: makeDefeatQuips("Escalator Ghost", "I accidentally rode the down escalator")
      }
    ],
    boss: {
      id: "mega-cart", name: "Mega Shopping Cart", color: "#e11d48", accent: "#facc15", pitch: 230, isBoss: true, caughtLabel: "CHECKOUT!",
      quips: makeQuips("Mega Shopping Cart", "one wobbly front wheel", "giant pizza", [
        "CLANK-ROLL! All four wheels are finally spinning straight—RUN!",
        "Cleanup in Aisle 7! Mega Shopping Cart is at max velocity!",
        "Express lane checkout! Can your fingers beat my chrome bumper?!"
      ]),
      defeatQuips: makeDefeatQuips("Mega Shopping Cart", "My wobbly front wheel started squeaking again")
    },
    prompts: [
      "Across the neon mall atrium, Mega Shopping Cart rattled wildly while our hero typed without a single pause!",
      "Cleanup in Aisle 7! Mall-Walker Duck power-walked 10 laps before the toy store even unlocked its doors!",
      "Food-Court Pretzel leaped out of the warm oven, dribbling cheddar dip across the shiny marble fountain!",
      "Escalator Ghost floated past the arcade at 50% off, waving three glittery shopping bags and a frozen yogurt!",
      "With one wobbly front wheel squeaking like a trumpet, Mega Shopping Cart chased us past the pretzel stand!",
      "Flash sale on high-speed accuracy! Keep your fingers light and rhythmic as we sprint through the food court!",
      "Wait a minute - did a duck wearing neon visors just challenge our champion to a race past the bookstore?",
      "Between the sparkling arcade cabinets and giant indoor palm trees, our unstoppable typing streak soared higher!",
      "Although the free-sample tray smelled like warm cinnamon rolls, our fearless runner kept typing at full throttle!",
      "Zoom past the express checkout lane with ninety-eight percent accuracy and claim your shiny Hall of Fame stars!"
    ]
  },
  {
    themeId: "forest",
    name: "Enchanted Forest",
    subtitle: "Woodland Sprint",
    tileset: "./assets/tiles/bonus_forest_tiles.png",
    bgm: "./assets/music/bonus_forest.mp3",
    palette: {
      floor: "#ecfccb", floorAlt: "#d9f99d", wall: "#15803d", wallAlt: "#166534",
      wallTop: "#4ade80", wallStroke: "#052e16", propPrimary: "#ef4444", propSecondary: "#facc15",
      trackBg: "#dcfce7", trackStripe: "#bbf7d0", trackFloor: "#a16207", trackCurb: "#713f12", badgeBg: "#15803d"
    },
    monsters: [
      {
        id: "acorn-squirrel", name: "Acorn Squirrel", color: "#b45309", accent: "#fde68a", pitch: 550, caughtLabel: "NUTTY!",
        quips: makeQuips("Acorn Squirrel", "crunchy golden acorns", "peanut butter cup", [
          "Chitter-chatter! I buried 900 acorns and forgot where!",
          "Fluffy tail turbo mode! Race you to the big oak tree!",
          "Squeak! Watch me zig-zag through the pine cones!"
        ]),
        defeatQuips: makeDefeatQuips("Acorn Squirrel", "I stopped to check if a rock was an acorn")
      },
      {
        id: "bouncy-toadstool", name: "Bouncy Toadstool", color: "#ef4444", accent: "#ffffff", pitch: 420, caughtLabel: "BOING!",
        quips: makeQuips("Bouncy Toadstool", "red polka-dot caps", "berry pie", [
          "Boing-boing! I'm a fun-guy—get it, fungi?! Now RUN!",
          "Sprouting at supersonic speed down the mossy trail!",
          "Watch out for my super-springy mushroom hop!"
        ]),
        defeatQuips: makeDefeatQuips("Bouncy Toadstool", "My polka-dot cap bounced into a fern")
      },
      {
        id: "giggling-fox", name: "Giggling Fox", color: "#ea580c", accent: "#fff7ed", pitch: 450, caughtLabel: "OUTSMARTED!",
        quips: makeQuips("Giggling Fox", "bushy orange tails", "apple cider", [
          "Yip-yip! The quick brown fox is ACTUALLY chasing you!",
          "Hehehe! Bet you've typed my sentence a hundred times!",
          "Leaping over logs at lightning woodland speed!"
        ]),
        defeatQuips: makeDefeatQuips("Giggling Fox", "You typed faster than even the quick brown fox")
      }
    ],
    boss: {
      id: "grandpa-grizzly", name: "Grandpa Grizzly", color: "#78350f", accent: "#f59e0b", pitch: 175, isBoss: true, caughtLabel: "HONEY HUG!",
      quips: makeQuips("Grandpa Grizzly", "jars of wildflower honey", "blueberry pancakes", [
        "GROWL-GIGGLE! I just woke up from hibernation and I'm SPEEDY!",
        "Smell those campfire pancakes?! Race me to the clearing!",
        "Stomp-stomp! Grandpa Grizzly still has the fastest paws in the woods!"
      ]),
      defeatQuips: makeDefeatQuips("Grandpa Grizzly", "My honey jar slowed me down—good race, kiddo")
    },
    prompts: [
      "Deep inside the enchanted forest, friendly squirrels cheered from mossy oak branches as the chase accelerated!",
      "Acorn Squirrel buried 900 golden acorns before breakfast and promptly forgot which tree held his favorite snacks!",
      "Bouncy Toadstool hopped across the sunlit fern trail, giggling wildly at his own terrible mushroom puns!",
      "Watch out! Giggling Fox actually jumped over the lazy wooden log and started sprinting right behind us!",
      "Grandpa Grizzly woke up from hibernation smelling blueberry pancakes and zoomed down the pine-needle path!",
      "Beneath towering emerald branches and sparkling fireflies, steady typing rhythm carried our hero over the brook!",
      "Even when three cheeky chipmunks tossed pinecones onto the trail, our nimble fingers never broke their flow!",
      "Racing past the hollow oak tree, we smelled warm wildflower honey, crisp apple cider, and woodland adventure!",
      "Keep your posture tall like a giant redwood and let every crisp keystroke echo across the misty valley!",
      "With golden sunlight streaming through the leafy canopy, our escape artist blazed straight to the clearing!"
    ]
  },
  {
    themeId: "space",
    name: "Space Station",
    subtitle: "Zero-G Zoom",
    tileset: "./assets/tiles/bonus_space_tiles.png",
    bgm: "./assets/music/bonus_space.mp3",
    palette: {
      floor: "#1e293b", floorAlt: "#334155", wall: "#0284c7", wallAlt: "#0369a1",
      wallTop: "#38bdf8", wallStroke: "#020617", propPrimary: "#facc15", propSecondary: "#a855f7",
      trackBg: "#0f172a", trackStripe: "#1e293b", trackFloor: "#475569", trackCurb: "#38bdf8", badgeBg: "#0284c7"
    },
    monsters: [
      {
        id: "moon-alien", name: "Moon-Cheese Alien", color: "#4ade80", accent: "#facc15", pitch: 520, caughtLabel: "BEAMED UP!",
        quips: makeQuips("Moon-Cheese Alien", "three wiggly antennae", "astro-burger", [
          "Beep-zorp! Take me to your cheeseburgers!",
          "My three eyes can read your keyboard from orbit!",
          "Zorp! Engaging silly warp drive right now!"
        ]),
        defeatQuips: makeDefeatQuips("Moon-Cheese Alien", "My saucer ran out of stardust")
      },
      {
        id: "zero-g-cat", name: "Zero-G Space Cat", color: "#f8fafc", accent: "#f472b6", pitch: 500, caughtLabel: "MEOW-ORBIT!",
        quips: makeQuips("Zero-G Space Cat", "floating laser dots", "tuna sandwich", [
          "Meow! My space helmet is extra shiny today!",
          "Purr-pulsion thrusters at 100%! Try to outrun me!",
          "Floating through the airlock at cosmic speed!"
        ]),
        defeatQuips: makeDefeatQuips("Zero-G Space Cat", "I floated upside down and chased a floating yarn ball")
      },
      {
        id: "bleep-bot", name: "Bleep-Bloop Bot", color: "#94a3b8", accent: "#38bdf8", pitch: 370, caughtLabel: "BEEP-TAG!",
        quips: makeQuips("Bleep-Bloop Bot", "blinking rainbow LEDs", "microchip cookie", [
          "BEEP-BOOP! Calculating 99.9% chance of a hilarious chase!",
          "My turbo treads are freshly oiled for hyperspace!",
          "Computing your WPM... impressive! Engaging boost!"
        ]),
        defeatQuips: makeDefeatQuips("Bleep-Bloop Bot", "Error 404: Victory not found! Beep-groan")
      }
    ],
    boss: {
      id: "admiral-comet", name: "Admiral Comet", color: "#6366f1", accent: "#fde047", pitch: 215, isBoss: true, caughtLabel: "STARBURST!",
      quips: makeQuips("Admiral Comet", "a glittering stardust trail", "meteor meatballs", [
        "WHOOSH! Shooting across the galaxy at warp speed!",
        "All hands to typing stations! Admiral Comet has arrived!",
        "Can your fingers outrun a genuine shooting star?!"
      ]),
      defeatQuips: makeDefeatQuips("Admiral Comet", "You zipped right past my comet tail! Unbelievable")
    },
    prompts: [
      "Aboard the starlit space station, zero-gravity kittens floated past glowing consoles while typing at 80 WPM!",
      "Moon-Cheese Alien blinked all three wiggly antennae and politely asked which galaxy makes the best burgers!",
      "Bleep-Bloop Bot calculated a 99.9% probability of a hilarious chase, then accidentally tripped over an asteroid!",
      "Admiral Comet streaked through the observation deck, leaving a glittering stardust trail across Sector 12!",
      "Zero-G Space Cat engaged purr-pulsion thrusters at 100%, chasing a floating laser dot right past the airlock!",
      "Mission Control reports record-breaking finger velocity as our fearless astronaut rockets toward the escape pod!",
      "Even in zero gravity, calm breathing and crisp home-row placement keep your accuracy locked onto the target!",
      "Warning: 42 floating tuna sandwiches have escaped the space cafeteria and are drifting through Corridor B!",
      "Past twinkling nebulae and humming warp reactors, every clean word boosted our starship past light speed!",
      "Three, two, one - blast off! Outrun Admiral Comet and etch your name across the cosmic Hall of Fame!"
    ]
  },
  {
    themeId: "pirate",
    name: "Pirate Harbor",
    subtitle: "Plank-Walk Pursuit",
    tileset: "./assets/tiles/bonus_pirate_tiles.png",
    bgm: "./assets/music/bonus_pirate.mp3",
    palette: {
      floor: "#fef3c7", floorAlt: "#fde68a", wall: "#92400e", wallAlt: "#78350f",
      wallTop: "#d97706", wallStroke: "#451a03", propPrimary: "#0ea5e9", propSecondary: "#ef4444",
      trackBg: "#e0f2fe", trackStripe: "#bae6fd", trackFloor: "#b45309", trackCurb: "#78350f", badgeBg: "#b45309"
    },
    monsters: [
      {
        id: "parrot-rascal", name: "Parrot Rascal", color: "#ef4444", accent: "#22c55e", pitch: 530, caughtLabel: "SQUAWK!",
        quips: makeQuips("Parrot Rascal", "crunchy sea crackers", "pirate burger", [
          "SQUAWK! Polly wants a cheeseburger AND a fast race!",
          "Shiver me feathers! Type faster, matey!",
          "Flap-flap! I memorized the whole treasure map!"
        ]),
        defeatQuips: makeDefeatQuips("Parrot Rascal", "Squawk! Me feathers got ruffled by your speed")
      },
      {
        id: "barrel-crab", name: "Barrel Crab", color: "#f97316", accent: "#fef08a", pitch: 440, caughtLabel: "SNIP-SNAP!",
        quips: makeQuips("Barrel Crab", "sideways scuttle speed", "fish sticks", [
          "Click-clack! Watch how fast I scuttle sideways!",
          "Aha! Thought I was an ordinary barrel, did ya?!",
          "Snip-snap! Race me down the sunny pier!"
        ]),
        defeatQuips: makeDefeatQuips("Barrel Crab", "I scuttled sideways right into a pile of ropes")
      },
      {
        id: "silly-swashbuckler", name: "Silly Swashbuckler", color: "#2563eb", accent: "#facc15", pitch: 310, caughtLabel: "AHOY!",
        quips: makeQuips("Silly Swashbuckler", "giant foamy swords", "cinnamon bun", [
          "Ahoy! Prepare to be tickled by my foam cutlass!",
          "Yo-ho-ho and a bottle of apple juice! CHASE TIME!",
          "Swinging from the rigging at high-seas speed!"
        ]),
        defeatQuips: makeDefeatQuips("Silly Swashbuckler", "Blimey! Me pirate hat blew clean overboard")
      }
    ],
    boss: {
      id: "captain-pancake", name: "Captain Pancake", color: "#d97706", accent: "#ef4444", pitch: 195, isBoss: true, caughtLabel: "SYRUP SPLASH!",
      quips: makeQuips("Captain Pancake", "a maple-syrup compass", "stack of flapjacks", [
        "ARRR! I sail the Seven Seas in search of crispy pancakes and burgers!",
        "All hands on keyboard! Nobody outruns Captain Pancake!",
        "Hoist the main sail—full typing speed ahead!"
      ]),
      defeatQuips: makeDefeatQuips("Captain Pancake", "Shiver me syrup! You out-sailed the fastest pirate captain")
    },
    prompts: [
      "Ahoy there! Captain Pancake sailed across the sunny harbor searching for the fastest keyboard champion alive!",
      "Parrot Rascal squawked from the crow's nest, demanding 12 sea crackers and a double cheeseburger immediately!",
      "Barrel Crab scuttled sideways down the wooden pier at 60 knots, snapping playfully at our hero's shoelaces!",
      "Silly Swashbuckler swung from the rigging with a giant foam cutlass, laughing wildly over the splashing waves!",
      "Hoist the main sail and keep both hands steady on deck - stormy WPM winds are blowing across Pirate Harbor!",
      "Shiver me syrup! Captain Pancake consulted his maple-syrup compass and spotted our escape artist near Dock 7!",
      "Racing past stacked treasure chests and coiled ropes, we typed cleanly without dropping a single gold doubloon!",
      "Although three giggling seagulls tried to steal our map, sharp accuracy guided our ship straight through the cove!",
      "Every crisp word sends salty sea spray flying as we out-sail the funniest pirate crew on the Seven Seas!",
      "Full speed ahead, matey! Cross the harbor archway and claim a gleaming chest of Hall of Fame stars!"
    ]
  },
  {
    themeId: "candy",
    name: "Candy Kingdom",
    subtitle: "Sugar-Rush Sprint",
    tileset: "./assets/tiles/bonus_candy_tiles.png",
    bgm: "./assets/music/bonus_candy.mp3",
    palette: {
      floor: "#fff5f7", floorAlt: "#fed7e2", wall: "#f687b3", wallAlt: "#ed64a6",
      wallTop: "#fbb6ce", wallStroke: "#702459", propPrimary: "#68d391", propSecondary: "#f6e05e",
      trackBg: "#fff5f7", trackStripe: "#fed7e2", trackFloor: "#fbd38d", trackCurb: "#ed8936", badgeBg: "#d53f8c"
    },
    monsters: [
      {
        id: "gummy-worm", name: "Wiggly Gummy Worm", color: "#ec4899", accent: "#38bdf8", pitch: 490, caughtLabel: "WIGGLE-HUG!",
        quips: makeQuips("Wiggly Gummy Worm", "sour rainbow sugar", "gummy burger", [
          "Wiggle-wobble! I'm half raspberry, half blue-razz, 100% fast!",
          "Stretching down the wafer hallway right behind you!",
          "Sweet chase! Let's see how fast your fingers dance!"
        ]),
        defeatQuips: makeDefeatQuips("Wiggly Gummy Worm", "I got stuck on a sticky caramel tile")
      },
      {
        id: "marshmallow-knight", name: "Marshmallow Knight", color: "#ffffff", accent: "#93c5fd", pitch: 340, caughtLabel: "FLUFFED!",
        quips: makeQuips("Marshmallow Knight", "puffy graham-cracker armor", "hot cocoa", [
          "Huzzah! The fluffiest knight in Candy Kingdom challenges you!",
          "En garde! My pretzel lance is ready for a race!",
          "Bounce-clank! Nobody outruns Sir Squishy!"
        ]),
        defeatQuips: makeDefeatQuips("Marshmallow Knight", "My fluffy armor bounced me backwards")
      },
      {
        id: "sprinkle-slime", name: "Sprinkle Slime", color: "#38bdf8", accent: "#facc15", pitch: 430, caughtLabel: "SPRINKLED!",
        quips: makeQuips("Sprinkle Slime", "rainbow jimmies", "ice cream sundae", [
          "Sploosh! I'm covered in ten thousand rainbow sprinkles!",
          "Sugar rush activated! Zooming past the lollipop trees!",
          "Hehehe! Bet you can't type faster than a frosting blob!"
        ]),
        defeatQuips: makeDefeatQuips("Sprinkle Slime", "I dropped half my sprinkles trying to catch up")
      }
    ],
    boss: {
      id: "king-cupcake", name: "King Cupcake", color: "#f43f5e", accent: "#fef08a", pitch: 225, isBoss: true, caughtLabel: "FROSTED!",
      quips: makeQuips("King Cupcake", "a towering vanilla-swirl crown", "cherry-on-top burger", [
        "BEHOLD! King Cupcake commands a royal typing sprint!",
        "My buttercream swirl is extra aerodynamic today—RUN!",
        "Sweetest, fastest boss in the Candy Kingdom! Show me your best WPM!"
      ]),
      defeatQuips: makeDefeatQuips("King Cupcake", "My cherry on top tumbled off at the finish line")
    },
    prompts: [
      "Through the frosted gingerbread archway, rainbow sprinkles tumbled everywhere as our hero sprinted to victory!",
      "Wiggly Gummy Worm stretched 18 feet down the peppermint hallway, bouncing joyfully over chocolate-chip tiles!",
      "Marshmallow Knight lowered his crunchy pretzel lance and challenged our champion to a royal sugar-rush race!",
      "Sprinkle Slime splashed across the lollipop plaza, leaving 10,000 colorful jimmies sparkling in his wake!",
      "Behold King Cupcake! His towering vanilla-swirl crown wobbled wildly as he zoomed past the caramel bridge!",
      "Watch out for the sticky butterscotch puddles - clean, steady keystrokes will keep your sneakers flying smoothly!",
      "Wait a second! Did a marshmallow knight just offer us hot cocoa in the middle of a ninety-WPM chase?",
      "Between giant waffle cones and glowing cotton-candy clouds, our typing accuracy stayed sweeter than frosting!",
      "Even during a full-blown Candy Kingdom sugar rush, relaxed shoulders and crisp focus win every single race!",
      "Dash past the peppermint gates and claim the sweetest victory stars in the entire Grand Hall of Fame!"
    ]
  }
];

const TIER_PREFIXES = ["", "Turbo ", "Cosmic ", "Golden ", "Ultra ", "Hyper "];

/**
 * Generates a deterministic Bonus Level definition for levelNumber >= 8.
 * Scales cleanly: Lv.8 = 50 WPM, Lv.9 = 60 WPM, ..., Lv.15+ = 120 WPM!
 */
export function createBonusLevelDef(levelNumber, profileSeed) {
  const num = Math.max(8, Number(levelNumber) || 8);
  const bonusIdx = num - 8; // 0 for Lv.8 (50 WPM), 7 for Lv.15 (120 WPM)
  const bossWpm = Math.min(120, 50 + bonusIdx * 10);
  const baseWpm = Math.max(40, bossWpm - Math.round(bossWpm * 0.18));

  // Deterministically shuffle the 8 bonus themes per profile seed
  const rand = mulberry32(hashSeed(profileSeed, "bonus_theme_order"));
  const order = BONUS_THEMES.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const cycle = Math.floor(bonusIdx / order.length);
  const theme = order[bonusIdx % order.length];
  const prefix = TIER_PREFIXES[cycle % TIER_PREFIXES.length];

  return {
    id: `bonus_${num}`,
    index: num - 1,
    number: num,
    isBonus: true,
    themeId: theme.themeId,
    name: `${prefix}${theme.name}`,
    subtitle: `${theme.subtitle} (Bonus World)`,
    focus: `Endless Speed Challenge — ${bossWpm} WPM!`,
    wpmRange: `${baseWpm}–${bossWpm} WPM`,
    baseWpm,
    bossWpm,
    mazeW: Math.min(37, 29 + (bonusIdx % 5) * 2),
    mazeH: Math.min(29, 21 + (bonusIdx % 5) * 2),
    monsterCount: 6,
    tileset: theme.tileset,
    bgm: theme.bgm,
    palette: theme.palette,
    monsters: theme.monsters,
    boss: theme.boss,
    prompts: Array.isArray(theme.prompts) && theme.prompts.length > 0 ? theme.prompts : BONUS_PROMPTS
  };
}

/**
 * Resolves either a main world (Levels 1-7) or a procedural Bonus World (bonus_8, bonus_9, ...).
 */
export function resolveLevelDef(levelId, profileSeed = 1337) {
  if (LEVEL_MAP[levelId]) return LEVEL_MAP[levelId];
  const m = /^bonus_(\d+)$/.exec(String(levelId || ""));
  if (m) return createBonusLevelDef(Number(m[1]), profileSeed);
  return LEVELS[0];
}
