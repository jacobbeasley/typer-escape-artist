export const LEVELS = [
  {
    id: "nursery",
    index: 0,
    number: 1,
    name: "Nursery",
    subtitle: "Playroom Escape",
    focus: "Home Row (a s d f j k l ;)",
    wpmRange: "3–6 WPM",
    baseWpm: 3,
    bossWpm: 6,
    tileset: "./assets/tiles/nursery_tiles.png",
    mazeW: 15,
    mazeH: 11,
    monsterCount: 3,
    bgm: "./assets/music/nursery.mp3",
    palette: {
      floor: "#fdf4e3",
      floorAlt: "#f6e7cc",
      wall: "#f5a7b8",
      wallAlt: "#8fd3c8",
      wallTop: "#ffe08a",
      wallStroke: "#4a3b52",
      propPrimary: "#7ec8e3",
      propSecondary: "#ffd166",
      trackBg: "#fff6e8",
      trackStripe: "#fde6d2",
      trackFloor: "#e3c598",
      trackCurb: "#c99e6b",
      badgeBg: "#ff8fab"
    },
    monsters: [
      {
        id: "sleepy-teddy",
        name: "Sleepy Teddy",
        sprite: "./assets/sprites/monsters/sleepy-teddy.png",
        color: "#a86b3e",
        accent: "#5e9ed6",
        pitch: 240,
        caughtLabel: "BEAR HUG!",
        quips: [
          "I like hamburgers! And I'm gonna share my naptime with YOU!",
          "Wait! Did you drop a giant gummy bear?!",
          "Hold still! My fluffy paws need a high-five!",
          "Yawn... I slept for 14 hours and now I am SUPER speedy!",
          "Do you have any extra pillows? I need seventeen!",
          "My nightcap has a turbo pom-pom! Chase time!",
          "Stop right there! I want to trade my blanket for a cheeseburger!",
          "I'm not even sleepy! Okay, maybe a tiny bit sleepy! RUN!",
          "Bet you can't type faster than a teddy bear in pajamas!",
          "Wait up! My teddy tummy wants a bedtime snack!"
        ],
        defeatQuips: [
          "Hmph! Too fast for my stubby little paws! No fair!",
          "Aww man! My nightcap slipped over my eyes, that's why I lost!",
          "Hey! You didn't even let me catch my breath! I'm pouting now!",
          "Booo! I'm taking my blankie and going back to bed!"
        ]
      },
      {
        id: "bouncy-duckling",
        name: "Bouncy Duckling",
        color: "#ffd43b",
        accent: "#ff8800",
        pitch: 520,
        caughtLabel: "QUACK ATTACK!",
        quips: [
          "Quack! Do you have any crackers in your pockets?!",
          "I like hamburgers, especially with extra crunchy pickles!",
          "Waddle race! Bet you can't type faster than I quack!",
          "Boing! Boing! Look how high my yellow feathers bounce!",
          "Excuse me, have you seen my rubber ducky cousin?!",
          "QUACK! I drank three cups of puddle water and I'm zooming!",
          "Hold everything! I want to show you my funny waddle dance!",
          "Wait! Are those French fries? Gimme one!",
          "Flap-flap! My tiny wings are practically jet engines!",
          "Quack-quack! Nobody outwaddles the Bouncy Duckling!"
        ],
        defeatQuips: [
          "QUACK! No fair! My webbed feet kept going flip-flop!",
          "Aww, feathers! I totally almost had you that time!",
          "Hmph! Next time I'm wearing roller skates, just you wait!",
          "Booo! I'm going back to the bubble bath to sulk!"
        ]
      },
      {
        id: "giggle-slime",
        name: "Giggle Slime",
        color: "#7ae582",
        accent: "#38b000",
        pitch: 420,
        caughtLabel: "BOING!",
        quips: [
          "Hehehe! I'm made of applesauce and giggles!",
          "Bounce with me! I smell like green apple bubble bath!",
          "Wait up! I want to show you my shiny marble!",
          "I like hamburgers, even though I accidentally squish them!",
          "Sploosh! I'm the bounciest blob in the whole playroom!",
          "Hehehe! Can you type while I do a wiggly jelly dance?!",
          "Boingy-boing! Catch me—wait no, I'm chasing YOU!",
          "Ooh, a keyboard! Does it taste like strawberry yogurt?",
          "Giggle-giggle! My jiggly toes are super ticklish!",
          "Hold still! I want to bounce right over your sneakers!"
        ],
        defeatQuips: [
          "Aww, splat! You zoomed right past my best bounce!",
          "Hmph! Now my jelly is all wobbly and grumpy!",
          "No fair! I got stuck on a fuzzy rug for a whole second!",
          "Booo! I'm not giggling anymore... okay maybe one tiny giggle!"
        ]
      }
    ],
    boss: {
      id: "giant-milk-bottle",
      name: "Captain Milk Bottle",
      sprite: "./assets/sprites/monsters/giant-milk-bottle.png",
      color: "#eef6ff",
      accent: "#6ec1e4",
      pitch: 200,
      isBoss: true,
      caughtLabel: "NAP TIME!",
      quips: [
        "HALT! Nobody leaves the Nursery without warm milk and cookies!",
        "I like hamburgers AND warm milk! Prepare to be out-sprinted!",
        "My superhero cape is freshly ironed and ready to zoom!",
        "Glug-glug! Calcium gives me SUPER CHASING POWER!",
        "Wait right there! Have you had your afternoon snack yet?!",
        "I am Captain Milk Bottle, defender of naptime and giggles!",
        "Stand back! My red boots are laced up for maximum speed!",
        "Whoosh! Nobody escapes the Playroom without a cookie duel!",
        "Glug! I'm 100% Grade-A silly and I'm right behind you!",
        "Show me your home-row keys, brave little typist!"
      ],
      defeatQuips: [
        "Glug-glug! Foiled again! My cape got caught on a toy block!",
        "Aww man! Even my superhero milk boots couldn't catch you!",
        "Hmph! Fine, you win! Take your cookies and go to Elementary School!",
        "No fair! You're way too speedy for a humble bottle of milk!"
      ]
    },
    prompts: [
      "fff jjj faf jaj dad sad lad all fall",
      "ask dad a lad had a salad as a flask",
      "jjj fff ddd kkk sss lll aaa dad sad",
      "a lad falls; a dad asks; all salads",
      "fads lads dads asks fall hall all glad",
      "sad lad had a flask; dad asks all",
      "dad had a flash; a lad had a salad",
      "all lads dash; dad has a gag; haha haha",
      "a glad dad had half a glass; ask al",
      "dash lad dash; a sad flask falls; aha",
      "dad asks a lad; shall all salads fall",
      "a gala hall had all glass flasks; aha",
      "haha a lad falls; dad had a glad gala",
      "ask al; a sad lass had a glass salad",
      "all dads dash; all lads flag a flash",
      "a half salad; a glass flask; ask dad",
      "dad had a hash; al asks; all glad lads",
      "flash a flag; dad falls; haha sad lad",
      "a lad lags; dad asks al; dash all hall",
      "glad dads add salad; all flasks slash",
      "haha a gag; dad had a sash; ask a lad",
      "all halls had flags; a glad lass asks",
      "sad dad sags; a lad adds half a salad",
      "dash as a flash; all glad dads ask al"
    ]
  },
  {
    id: "elementary",
    index: 1,
    number: 2,
    name: "Elementary School",
    subtitle: "Recess Hallways",
    focus: "Home + Top Row (q w e r t y u i o p)",
    wpmRange: "6–12 WPM",
    baseWpm: 6,
    bossWpm: 12,
    tileset: "./assets/tiles/elementary_tiles.png",
    mazeW: 19,
    mazeH: 15,
    monsterCount: 4,
    bgm: "./assets/music/elementary.mp3",
    palette: {
      floor: "#f5f7fa",
      floorAlt: "#e9eff5",
      wall: "#63b3ed",
      wallAlt: "#f6ad55",
      wallTop: "#fbd38d",
      wallStroke: "#2b4263",
      propPrimary: "#f687b3",
      propSecondary: "#68d391",
      trackBg: "#ebf8ff",
      trackStripe: "#d6eeff",
      trackFloor: "#d9d2c5",
      trackCurb: "#9e9689",
      badgeBg: "#4299e1"
    },
    monsters: [
      {
        id: "crayon-gremlin",
        name: "Crayon Gremlin",
        color: "#ff6b6b",
        accent: "#ffd93d",
        pitch: 460,
        caughtLabel: "DOODLED!",
        quips: [
          "I ate the macaroni art AND I still want hamburgers!",
          "Hold still! I want to draw a purple mustache on your shoes!",
          "Yellow crayon tastes like sunshine! Chase time!",
          "Look! I colored outside the lines on PURPOSE! Hehehe!",
          "Wait! Do you have the giant 64-pack with the sharpener?!",
          "I drew a dinosaur on the hallway wall and now I'm running!",
          "Magenta is my favorite flavor—I mean color! RUN!",
          "Stop! Let me sign your backpack with glitter glue!",
          "Scribble-scrabble! My waxy legs are super fast today!",
          "Wait up! Who took my favorite burnt-sienna crayon?!"
        ],
        defeatQuips: [
          "Aww, fiddlesticks! You escaped before I could draw a smiley face!",
          "Hmph! My wax shoes melted from chasing you so fast!",
          "No fair! I dropped my glitter glue right at the finish line!",
          "Booo! I'm drawing a grumpy cloud to show how upset I am!"
        ]
      },
      {
        id: "hall-hamster",
        name: "Hall-Pass Hamster",
        color: "#e6a15c",
        accent: "#fff1d0",
        pitch: 560,
        caughtLabel: "HALL PASS!",
        quips: [
          "Squeak! Do you have a hall pass for those speedy fingers?!",
          "My cheeks are stuffed with sunflower seeds and tiny burgers!",
          "Running in the hallway?! Now I HAVE to chase you!",
          "Squeak-squeak! I trained on my hamster wheel for 800 miles!",
          "Halt! Official Recess Patrol coming through!",
          "Wait! Did someone open a bag of cheddar goldfish crackers?!",
          "I'm tiny, I'm fluffy, and I'm zooming at 12 WPM!",
          "Hold on! Let me check if your shoelaces are double-knotted!",
          "Squeak! Nobody sneaks past the Hall-Pass Hamster!",
          "Watch out! My cheeks are full of snacks and determination!"
        ],
        defeatQuips: [
          "Squeak! No fair! You're faster than my turbo exercise wheel!",
          "Aww man! I dropped three sunflower seeds trying to keep up!",
          "Hmph! Fine, you get an honorary gold-star hall pass—this time!",
          "Booo! My tiny hamster legs are officially worn out!"
        ]
      },
      {
        id: "jump-rope-ghost",
        name: "Recess Ghost",
        color: "#e2e8f0",
        accent: "#90cdf4",
        pitch: 360,
        caughtLabel: "BOO-BERRY!",
        quips: [
          "Boooo! Want to play four-square at recess?!",
          "I forgot my lunchbox, so I'm borrowing your speed!",
          "Floaty race! Let's see your top-row keys!",
          "I like hamburgers! Wait... can ghosts eat pickles?!",
          "Oooooh! I'm the spookiest kid on the swing set!",
          "Boo! Don't look behind you, I'm floating super fast!",
          "Wait up! Who wants to trade a pudding cup for a riddle?!",
          "Double-dutch champion since 1998! Try to outrun me!",
          "Oooooh! My bedsheet cape is extra aerodynamic today!",
          "Hehehe! Tag, you're IT! Better start typing!"
        ],
        defeatQuips: [
          "Boooo! Not fair, you zoomed right through my spookiest trick!",
          "Aww, sheets! I got tangled up in my own jump rope!",
          "Hmph! I'm floating back to the monkey bars to pout!",
          "No fair! Even a ghost can't keep up with those fingers!"
        ]
      }
    ],
    boss: {
      id: "backpack-mimic",
      name: "Backpack Mimic",
      sprite: "./assets/sprites/monsters/backpack-mimic.png",
      color: "#e53e3e",
      accent: "#ecc94b",
      pitch: 280,
      isBoss: true,
      caughtLabel: "ZIPPED UP!",
      quips: [
        "GULP! I'm packed with 47 glue sticks and a giant hamburger!",
        "Before you leave Elementary School, outrun my bouncy straps!",
        "Zip-zip! I ate three math folders and I'm still hungry!",
        "Look at my googly eyes! They're locked right onto YOU!",
        "Clank! There's a squished banana from October inside me!",
        "Nobody escapes the hallway while I'm unzipped and ready!",
        "Hold still! I want to pack you some extra homework!",
        "Bounce-bounce! My lunchbox pocket gives me turbo boost!",
        "I'm the heaviest, sillier, speediest backpack in 4th grade!",
        "Zipper showdown! Let's see if your fingers can beat 14 WPM!"
      ],
      defeatQuips: [
        "Unzipped and outrun! Ugh, all my pencils fell out everywhere!",
        "Aww man! My strap snagged on a coat hook right at the end!",
        "Hmph! Fine, you win! I'm going to go sit in the lost-and-found!",
        "No fair! You're way too fast for my bouncy backpack legs!"
      ]
    },
    prompts: [
      "red kite flew high past the quiet tree yard",
      "play with your pet dog after the loud whistle",
      "write a little story for your happy tutor",
      "four yellow frogs hop past the water slide",
      "our playful puppy likes to leap for red kites",
      "keep your eyes up while your digits tap keys",
      "two silly hippos wore purple slippers at tea",
      "a fluffy ferret stole fifty hot sugar waffles",
      "three sleepy owls hooted softly at the puddles",
      "our tall giraffe likes fresh pears with syrup",
      "little turtles wiggled swiftly off the raft",
      "a goofy otter splashed water all off the rug",
      "two loud geese spotted a red kite up the hill",
      "fluffy puppies gallop gladly through the yard",
      "a jolly squirrel hid forty sweet yellow pears",
      "our silly koala wore polka dot shoes to play",
      "three swift horses leaped easily past the gate",
      "a little toad hopped quietly up the hot kettle",
      "two playful tigers juggled purple paper hats",
      "our sleepy dog drooled all off the soft sofa",
      "a happy pirate sailed a waffle raft to port",
      "four wiggly frogs did a silly jig at the lake",
      "that quirky parrot whistled a loud opera jig",
      "your eager puppy dashed swiftly up the stairs"
    ]
  },
  {
    id: "highschool",
    index: 2,
    number: 3,
    name: "High School",
    subtitle: "Locker Labyrinth",
    focus: "Full Lowercase Alphabet (adds Bottom Row)",
    wpmRange: "11–18 WPM",
    baseWpm: 11,
    bossWpm: 18,
    tileset: "./assets/tiles/highschool_tiles.png",
    mazeW: 23,
    mazeH: 17,
    monsterCount: 4,
    bgm: "./assets/music/highschool.mp3",
    palette: {
      floor: "#f0f4f8",
      floorAlt: "#dfe7ef",
      wall: "#38b2ac",
      wallAlt: "#319795",
      wallTop: "#81e6d9",
      wallStroke: "#1d4044",
      propPrimary: "#f6ad55",
      propSecondary: "#fc8181",
      trackBg: "#e6fffa",
      trackStripe: "#c6f6d5",
      trackFloor: "#cbd5e0",
      trackCurb: "#718096",
      badgeBg: "#319795"
    },
    monsters: [
      {
        id: "locker-ghost",
        name: "Locker Ghost",
        color: "#b2f5ea",
        accent: "#319795",
        pitch: 330,
        caughtLabel: "JAMMED!",
        quips: [
          "I forgot my locker combination again! Wait, let's race!",
          "I like cafeteria hamburgers even on Mystery Meat Tuesday!",
          "Boo! Don't let the tardy bell catch you!",
          "Left 14, right 32, left... oh forget it, CHASE TIME!",
          "Oooooh! Did you remember your gym socks today?!",
          "Clang! My locker door slammed shut so I'm haunting the hall!",
          "Wait! Can I borrow a #2 pencil for eternity?!",
          "I float faster between 3rd period and lunch!",
          "Boooo! Watch out for the bottom row—Z and X are tricky!",
          "Hold up! Someone left a half-eaten burrito in Locker 104!"
        ],
        defeatQuips: [
          "Click! My locker finally opened—and you already vanished! Ugh!",
          "Aww man! Now I'm late for ghostly homeroom AND I lost!",
          "Hmph! Your typing is way too smooth, it's totally unfair!",
          "Boooo! I'm going back inside Locker 104 to sulk!"
        ]
      },
      {
        id: "cafeteria-taco",
        name: "Cafeteria Taco",
        color: "#f6e05e",
        accent: "#e53e3e",
        pitch: 440,
        caughtLabel: "CRUNCHY!",
        quips: [
          "It's Taco Tuesday, why are you running away from deliciousness?!",
          "Extra salsa! Extra cheese! Extra typing speed!",
          "Wait! Tell me if hamburgers or tacos are better!",
          "Crunch-crunch! My shell is crispy and my legs are speedy!",
          "Watch out! Mild sauce is about to pass you on the left!",
          "Hold still! I dropped a piece of lettuce back there!",
          "Nobody skips lunch when the Cafeteria Taco is on patrol!",
          "Olé! Can you type the whole alphabet before I crunch?!",
          "I'm 100% cheesy goodness and 200% ready to race!",
          "Stop running! You're making my sour cream slide!"
        ],
        defeatQuips: [
          "Whoa, too spicy! You left me sitting in the lunch line!",
          "Aww, crumbs! My crunchy shell cracked from running so hard!",
          "Hmph! Next time I'm bringing guac for extra traction!",
          "No fair! You outran the tastiest taco in the cafeteria!"
        ]
      },
      {
        id: "sneaker-gremlin",
        name: "Gym-Squeak Imp",
        color: "#9f7aea",
        accent: "#f6e05e",
        pitch: 490,
        caughtLabel: "SQUEAK!",
        quips: [
          "Squeak-squeak! Time for the surprise gym mile!",
          "My sneakers are neon green and super bouncy!",
          "I like hamburgers right after dodgeball practice!",
          "Whistle blow! Drop and give me 20 words per minute!",
          "Squeak! Hear my shoes on the polished gym floor?!",
          "Wait up! I'm trying to beat the school hallway sprint record!",
          "No walking! Everybody jogs when the Gym-Squeak Imp arrives!",
          "Check out my sweatband! It adds +5 to silly speed!",
          "Left, right, left, right! Watch those fingers fly!",
          "Hehehe! Bet I can lap you around the bleachers!"
        ],
        defeatQuips: [
          "Squeak! New school record?! Ugh, my neon sneakers betrayed me!",
          "Aww man! I pulled a shoelace right before the finish line!",
          "Hmph! Fine, you get an A in Gym Class—now stop showing off!",
          "Booo! I'm gonna go sit on the bleachers and pout!"
        ]
      }
    ],
    boss: {
      id: "pop-quiz-owl",
      name: "Professor Pop-Quiz Owl",
      sprite: "./assets/sprites/monsters/pop-quiz-owl.png",
      color: "#805ad5",
      accent: "#ecc94b",
      pitch: 270,
      isBoss: true,
      caughtLabel: "POP QUIZ!",
      quips: [
        "HOOT! Surprise pop quiz! Every letter of the alphabet is on the test!",
        "Put away your notes and sprint across the keyboard!",
        "I like hamburgers, especially when grading quizzes at midnight!",
        "Hoot-hoot! My oversized glasses see EVERY single typo!",
        "Sharpen your pencils—actually, warm up your fingers!",
        "Question 1: Can you outrun a very round owl at 20 WPM?!",
        "Flap-flap! No hall passes until you beat this passage!",
        "HOOT! I brought 300 sheets of graph paper and a stopwatch!",
        "My feathers are ruffled and my quiz is READY!",
        "Show me all 26 letters without looking down!"
      ],
      defeatQuips: [
        "Hoot-groan! Straight A+ speed! My quiz papers blew everywhere!",
        "Aww, feathers! My glasses fogged up from flapping so fast!",
        "Hmph! Fine, you pass High School! Don't forget to study in College!",
        "No fair! Nobody has ever out-typed my pop quiz before!"
      ]
    },
    prompts: [
      "the quick brown fox jumps over the lazy dog near the gym",
      "bright zebra stripes zig and zag across the varsity banner",
      "seven cheerful musicians practice jazz music before lunch",
      "pack my box with five dozen crisp vanilla waffles today",
      "typing every letter cleanly builds smooth muscle memory",
      "we zoomed past the crowded lockers just before the final bell",
      "crazy penguins bounced giant beach balls down the hallway",
      "my clumsy backpack exploded confetti across the chemistry lab",
      "five buzzing bumblebees judged the varsity baking contest",
      "every band member juggled fuzzy trombones during halftime",
      "our goofy mascot zoomed backward on a squeaky skateboard",
      "sixteen velvet hamsters marched calmly into the cafeteria",
      "never mix bubblegum with mozzarella during algebra class",
      "two clever foxes solved the maze before the quiz began",
      "a giant chameleon camouflaged itself on the chalkboard",
      "vivid purple sneakers squeaked loudly on the gym floor",
      "bouncing monkeys borrowed seven calculators from room ten",
      "my favorite sandwich vanished mysteriously before recess",
      "brave zebras practiced backflips beside the trophy cabinet",
      "jazzy xylophones echoed wildly through the empty corridor",
      "a sleepy raccoon naps peacefully inside the lost and found",
      "eleven nimble gymnasts vaulted over a stack of textbooks",
      "our mischievous parrot mimicked the principal on the intercom",
      "zero zombies survived the great cafeteria broccoli blizzard"
    ]
  },
  {
    id: "college",
    index: 3,
    number: 4,
    name: "College",
    subtitle: "Midnight Campus",
    focus: "Shift Capitals & Basic Punctuation (. , ! ?)",
    wpmRange: "16–24 WPM",
    baseWpm: 16,
    bossWpm: 24,
    tileset: "./assets/tiles/college_tiles.png",
    mazeW: 27,
    mazeH: 21,
    monsterCount: 5,
    bgm: "./assets/music/college.mp3",
    palette: {
      floor: "#f5efe6",
      floorAlt: "#e8dfd1",
      wall: "#8c5a3c",
      wallAlt: "#6b4226",
      wallTop: "#c49a6c",
      wallStroke: "#3b2314",
      propPrimary: "#48bb78",
      propSecondary: "#ed8936",
      trackBg: "#fefcbf",
      trackStripe: "#faf089",
      trackFloor: "#cbb89d",
      trackCurb: "#8c6d46",
      badgeBg: "#b7791f"
    },
    monsters: [
      {
        id: "all-nighter-moth",
        name: "All-Nighter Moth",
        color: "#d6bcfa",
        accent: "#fbd38d",
        pitch: 480,
        caughtLabel: "LAMP TIME!",
        quips: [
          "Ooh, a glowing monitor! Wait, is that a late-night hamburger?!",
          "It's 2 AM and I still have three chapters to read!",
          "Follow the desk lamp! Don't forget your Shift key!",
          "LAMP! LAMP! Oh sorry, I got distracted—CHASE TIME!",
          "Flutter-flutter! Your screen is so bright and cozy!",
          "Wait! Did you just turn on dark mode?! Noooo!",
          "I drank four iced teas and now my wings go BRRRRR!",
          "Hold still! I want to study the shiny pixels on your hat!",
          "Capital letters! Exclamation points! Let's go!",
          "Ooh, a glowing EXIT sign! I mean—let's race!"
        ],
        defeatQuips: [
          "Flutter-ugh! I got distracted by a shiny desk lamp and lost!",
          "Aww man! Your capital letters were way too crisp!",
          "Hmph! Fine, I'm going to go nap on a lampshade!",
          "No fair! You typed faster than I could flap!"
        ]
      },
      {
        id: "ramen-slime",
        name: "Ramen Bowl Slime",
        color: "#f6ad55",
        accent: "#fc8181",
        pitch: 350,
        caughtLabel: "SLURP!",
        quips: [
          "Noodles at midnight! Want some extra broth?!",
          "I'm 90% curly ramen and 10% exam panic!",
          "I like hamburgers, but instant noodles cost 35 cents!",
          "Slurp-slurp! My chopsticks are ready for a race!",
          "Careful, I'm extra steamy and super wiggly!",
          "Wait! Did someone forget to put the flavor packet in?!",
          "Three minutes in the microwave and I'm at TOP SPEED!",
          "Boing! My curly noodle hair bounces when I chase!",
          "Hold up! Share your study notes and a spoon!",
          "Slurp! Bet you can't punctuate faster than I wiggle!"
        ],
        defeatQuips: [
          "Slurp-groan! You escaped faster than 3-minute noodles!",
          "Aww man! I spilled my broth trying to catch up!",
          "Hmph! Now my noodles are getting soggy AND I lost!",
          "No fair! You didn't even pause for a midnight snack!"
        ]
      },
      {
        id: "overdue-textbook",
        name: "Overdue Textbook",
        color: "#4a5568",
        accent: "#ecc94b",
        pitch: 220,
        caughtLabel: "LATE FEE!",
        quips: [
          "I weigh 14 pounds and I demand a proper citation!",
          "Read Chapter 12 right now, or RUN!",
          "I like hamburgers, just please don't drip ketchup on Page 402!",
          "THUMP! My hardcover is built for maximum chasing!",
          "You owe $4.50 in library late fees—pay up in WPM!",
          "Flip-flap! I have 1,200 pages of pure silliness!",
          "Wait! Who highlighted the entire page in neon yellow?!",
          "Don't dog-ear my corners! Chase mode activated!",
          "Punctuation check! Commas and question marks ahead!",
          "Stop right there! I have a pop footnote for you!"
        ],
        defeatQuips: [
          "Slam! You returned me right on time—drat!",
          "Aww, bookmarks! My heavy pages slowed me down!",
          "Hmph! Fine, late fee waived! Go celebrate!",
          "No fair! I barely got past the Table of Contents!"
        ]
      }
    ],
    boss: {
      id: "espresso-imp",
      name: "Dean Espresso Imp",
      sprite: "./assets/sprites/monsters/espresso-imp.png",
      color: "#744210",
      accent: "#f6e05e",
      pitch: 540,
      isBoss: true,
      caughtLabel: "CAFFEINE BUZZ!",
      quips: [
        "ZOOM! I just had six tiny espressos and a breakfast burger! Try to outrun ME!",
        "Capitalize your nouns and punctuate with style, scholar!",
        "NYOOOOM! My latte foam is swirling at 26 WPM!",
        "I haven't blinked since Tuesday! Let's RACE!",
        "Buzz-buzz! My little wings are vibrating at light speed!",
        "Wait! Is that decaf?! GET THAT AWAY FROM ME! RUN!",
        "Extra shot! Extra foam! Extra typing speed!",
        "I am Dean Espresso Imp and class is in FAST session!",
        "Hold onto your Shift key—here comes the caffeine tornado!",
        "Sip-sip-ZOOM! Can your fingers match my coffee power?!"
      ],
      defeatQuips: [
        "Whoa... crash! I suddenly need a giant decaf nap! Ugh!",
        "Aww, beans! Even six espressos weren't fast enough for you!",
        "Hmph! Fine, you graduated with honors! Stop running circles around me!",
        "No fair! I spilled my foam art right at the finish line!"
      ]
    },
    prompts: [
      "Wait, where did I leave my shiny blue backpack?",
      "Good morning! Coffee and pancakes make finals feel easy.",
      "Professor Owl asked, Can you finish the essay before noon?",
      "Yes! Erica, Shelby, Rosie, and William aced the campus maze!",
      "Hold the opposite Shift key for crisp, clean capital letters.",
      "Watch out for the Espresso Imp! He zooms across the quad!",
      "Whoa! Did someone bring a llama to Biology class again?",
      "Excuse me, Professor! My dog literally ate my flash drive!",
      "Quick! Grab your umbrella, because it is raining marshmallows!",
      "Jacob, Jennifer, Ava, and Boaz sprinted past the library clock.",
      "Wait a minute! Why is a raccoon wearing a graduation cap?",
      "Hooray! Free waffles in the Student Union until midnight!",
      "Hold on, did you hear that? The vending machine just burped!",
      "June, Yuna, Thea, and Adelaide cheered from the sunny quad!",
      "Sorry, Professor! I accidentally typed my essay in Pirate speak.",
      "Tesca and Leona raced the Espresso Imp around the fountain!",
      "Look out! A runaway laundry basket is rolling down the stairs!",
      "Wait, is this Calculus, or did I wander into Pancake History?",
      "Fantastic job! Your fingers are flying across the whole keyboard!",
      "Seriously? Who taught the campus squirrels how to skateboard?",
      "Oh no! My alarm clock played polka music at full volume!",
      "Bravo! You escaped Pop-Quiz Owl with sparkling clean accuracy!",
      "Hey there! Save me a seat near the warm cinnamon roll cart!",
      "Incredible! Even the sleepy dorm cat applauded that sprint!"
    ]
  },
  {
    id: "workplace",
    index: 4,
    number: 5,
    name: "Workplace",
    subtitle: "Cubicle Chaos",
    focus: "Numbers (0–9) & Everyday Punctuation",
    wpmRange: "22–30 WPM",
    baseWpm: 22,
    bossWpm: 30,
    tileset: "./assets/tiles/workplace_tiles.png",
    mazeW: 31,
    mazeH: 23,
    monsterCount: 5,
    bgm: "./assets/music/workplace.mp3",
    palette: {
      floor: "#edf2f7",
      floorAlt: "#e2e8f0",
      wall: "#667eea",
      wallAlt: "#5a67d8",
      wallTop: "#a3bffa",
      wallStroke: "#2c365e",
      propPrimary: "#48bb78",
      propSecondary: "#ecc94b",
      trackBg: "#e2e8f0",
      trackStripe: "#cbd5e0",
      trackFloor: "#a0aec0",
      trackCurb: "#4a5568",
      badgeBg: "#5a67d8"
    },
    monsters: [
      {
        id: "synergy-slime",
        name: "Synergy Slime",
        color: "#4fd1c5",
        accent: "#285e61",
        pitch: 340,
        caughtLabel: "CIRCLE BACK!",
        quips: [
          "Let's circle back on hamburgers at 3:30 PM!",
          "Per my last email, I am chasing you down the hall!",
          "Do you have 5 minutes to synergize our snacks?",
          "Let's put a pin in this and SPRINT!",
          "Wait! Can we take this chase offline?! Actually no, RUN!",
          "My necktie is clipped on and my KPIs are SUPER silly!",
          "Touching base! I'm right behind your swivel chair!",
          "Let's align our bandwidth and hit the number row!",
          "Going forward, I expect 110% maximum giggles!",
          "Ping! You have 47 unread messages from Synergy Slime!"
        ],
        defeatQuips: [
          "Action item complete: I totally lost! Ugh, back to the spreadsheet!",
          "Aww man! My synergy levels just dropped to zero!",
          "Hmph! Let's circle back next quarter when I'm faster!",
          "No fair! You crushed my quarterly chasing targets!"
        ]
      },
      {
        id: "coffee-bat",
        name: "Breakroom Bat",
        color: "#6b46c1",
        accent: "#f6ad55",
        pitch: 500,
        caughtLabel: "DONUT TAX!",
        quips: [
          "Who left half a glazed donut in the breakroom?!",
          "Flap-flap! I need 200% more productivity and 1 burger!",
          "Squeak! Someone forgot to refill the coffee pot again!",
          "Free bagels in Conference Room 4B! Race you there!",
          "I hang upside down from the ceiling tiles and wait for snacks!",
          "Hold on! Did you label your sandwich in the office fridge?!",
          "Flap! My tiny mug says 'World's Fastest Bat'!",
          "Break time is over—let's see those number keys!",
          "Wait up! Who took the last sprinkle donut?!",
          "Squeak-squeak! Swivel-chair grand prix starts NOW!"
        ],
        defeatQuips: [
          "Squeak! Fine, I'll go brew a fresh pot and sulk!",
          "Aww, crumbs! You beat me to the last donut!",
          "Hmph! My wings are tired from all those stairs!",
          "No fair! You zoomed right past the water cooler!"
        ]
      },
      {
        id: "calendar-monster",
        name: "Meeting Calendar",
        color: "#fc8181",
        accent: "#fff5f5",
        pitch: 300,
        caughtLabel: "BOOKED!",
        quips: [
          "Surprise! I scheduled 4 back-to-back meetings for you!",
          "Don't decline my invite—type faster!",
          "I like hamburgers, especially during a 12:00 PM lunch-and-learn!",
          "DING! Your 2:15 PM chase starts in 3... 2... 1!",
          "You clicked 'Maybe' so I'm chasing you to be sure!",
          "This meeting could have been an email, but a chase is funnier!",
          "Snooze button disabled! Time to sprint!",
          "Check your schedule: 100% chance of silly typing!",
          "Hold still! I need to sync our calendars!",
          "Flip-flip! Every page on my calendar says CHASE DAY!"
        ],
        defeatQuips: [
          "Meeting cancelled! Ugh, my whole afternoon is ruined!",
          "Aww man! You declined my calendar invite at 30 WPM!",
          "Hmph! Fine, I'll reschedule my comeback for next Friday!",
          "No fair! Nobody escapes a recurring Tuesday sync!"
        ]
      }
    ],
    boss: {
      id: "printer-goblin",
      name: "Chief Printer Goblin",
      sprite: "./assets/sprites/monsters/printer-goblin.png",
      color: "#38a169",
      accent: "#e53e3e",
      pitch: 260,
      isBoss: true,
      caughtLabel: "PC LOAD LETTER!",
      quips: [
        "PAPER JAM IN TRAY 2! I'm out of cyan ink and craving hamburgers!",
        "Type these numbers cleanly or I'll print 99 blank pages!",
        "BEEP-BOOP! Why did you click Print 14 times?! CHASE TIME!",
        "My crooked red necktie means I'm the BOSS of Tray 3!",
        "PC LOAD LETTER! Even I don't know what it means, RUN!",
        "Low on magenta! Wait, this is a black-and-white document! TOO BAD!",
        "Whirrr-clunk! My paper-feeder legs are running at 32 WPM!",
        "Hold still! I need to staple your report upside down!",
        "Out of toner! Out of patience! Full of silliness!",
        "Show me clean numbers and punctuation or face the paper jam!"
      ],
      defeatQuips: [
        "Beep-groan! Print job succeeded! Ugh, I jammed my own ankles!",
        "Aww, toner! You cleared the whole cubicle maze without a single jam!",
        "Hmph! Fine, I'm clocking out early to go pout in the supply closet!",
        "No fair! Even 99 blank pages couldn't slow you down!"
      ]
    },
    prompts: [
      "Send 5 cheerful memos before 3:30 PM - no excuses!",
      "Order 12 hamburgers, 4 fries, and 8 cold lemonades for Room 204.",
      "Our team finished 98% of the project in just 6 days!",
      "Please check Ticket #407: the printer says 'Out of Cyan' again.",
      "Between 9:00 and 11:45, we typed 350 clean words with zero jams.",
      "Reminder: Friday's pizza party starts at 12:15 in Suite 8B!",
      "Alert #19: Printer Goblin jammed Tray 2 with 47 glitter stickers!",
      "Can we move the 2:30 sync to 4:00? I need 15 minutes for tacos.",
      "Budget update: $42.50 spent on 18 giant pretzels for Floor 7.",
      "Great work! Customer smiles jumped 125% after our 9:05 launch!",
      "Help Desk #882: Someone set the coffee pot to 900% turbo brew!",
      "Please deliver 24 sticky notes and 3 rubber ducks to Desk 14C.",
      "Status 100% green: 6 spreadsheets balanced before 10:45 AM!",
      "Memo #512: The breakroom toaster now plays 80s rock at 11:00.",
      "We shipped 75 boxes, 19 laptops, and 1 giant trophy by 5:00 PM!",
      "Warning: Meeting Room 309 has 6 swivel chairs and 0 snacks left.",
      "Invoice #630: 100% pure awesomeness billed at $0.00 per minute!",
      "Quick check: Did 4 interns really build a fort on Floor 12?",
      "Agenda for 1:15 PM: 1) Burgers, 2) Charts, 3) Escape the boss!",
      "Ticket #901 closed in 4 minutes with 99.5% typing accuracy!",
      "Notice: Elevator #3 only stops at Floors 2, 4, 6, and 8 today.",
      "Our Q4 goal is 500 happy high-fives before 4:30 on Thursday!",
      "Check Row 28, Column 7: someone typed 'MEOW' 16 times in red!",
      "Congrats! Team 42 beat the 3:00 deadline with 17 minutes to spare!"
    ]
  },
  {
    id: "dungeon",
    index: 5,
    number: 6,
    name: "Dungeon",
    subtitle: "Torchlit Caverns",
    focus: "Multi-Clause Sentences & Tricky Combos",
    wpmRange: "28–36 WPM",
    baseWpm: 28,
    bossWpm: 36,
    tileset: "./assets/tiles/dungeon_tiles.png",
    mazeW: 35,
    mazeH: 27,
    monsterCount: 6,
    bgm: "./assets/music/dungeon.mp3",
    palette: {
      floor: "#d8d4cb",
      floorAlt: "#c9c4b8",
      wall: "#6b7280",
      wallAlt: "#4b5563",
      wallTop: "#9ca3af",
      wallStroke: "#1f2937",
      propPrimary: "#f59e0b",
      propSecondary: "#10b981",
      trackBg: "#374151",
      trackStripe: "#4b5563",
      trackFloor: "#9ca3af",
      trackCurb: "#6b7280",
      badgeBg: "#d97706"
    },
    monsters: [
      {
        id: "cheese-goblin",
        name: "Cheese Goblin",
        color: "#68d391",
        accent: "#ecc94b",
        pitch: 380,
        caughtLabel: "CHEESED!",
        quips: [
          "I like hamburgers, especially cheeseburgers with triple cheddar!",
          "Shiny coins? Nah, I guard the sacred grilled cheese!",
          "Hehehe! Smell my pocket mozzarella? It's aged to perfection!",
          "Wait! Do you prefer Swiss, cheddar, or mega-stringy cheese?!",
          "No hero passes without paying the Nacho Toll!",
          "Goblin speed activated! My green ears are flapping!",
          "Hold still! I want to share my dungeon fondue recipe!",
          "Cheddar! Gouda! Brie! RUN AWAY FROM ME!",
          "Ooh, a shiny keyboard! Does it come with crackers?!",
          "Hehehe! Bet you can't type 35 WPM while laughing!"
        ],
        defeatQuips: [
          "Aww, Swiss cheese! You're way too sharp for me!",
          "Hmph! I dropped my favorite cheddar wedge trying to catch you!",
          "No fair! That wasn't very gouda of you to run so fast!",
          "Booo! I'm going back to my cave to eat mac-and-cheese and pout!"
        ]
      },
      {
        id: "polite-skeleton",
        name: "Polite Skeleton",
        color: "#f7fafc",
        accent: "#a0aec0",
        pitch: 410,
        caughtLabel: "RATTLED!",
        quips: [
          "Pardon me, might I interest you in a brisk dungeon jog?",
          "My bones go clack-clack just like a mechanical keyboard!",
          "I like hamburgers! Though they do fall straight through my ribs!",
          "Excuse me! Do you happen to have a spare cup of tea?",
          "Splendid evening for a high-speed typing pursuit, isn't it?",
          "Clatter-clatter! Please watch your step on the mossy cobblestones!",
          "Oh dear, I dropped my monocle—no matter, tally-ho!",
          "Terribly sorry to chase you, it's simply dungeon policy!",
          "May I compliment your posture while I sprint after you?",
          "Rattle-rattle! Let's see your finest multi-clause sentences!"
        ],
        defeatQuips: [
          "Oh fiddlesticks! You outran me most thoroughly! How embarrassing!",
          "Drat! My left kneecap rattled loose right at the finish!",
          "Hmph! Splendid typing, though I am ever so slightly miffed!",
          "Well I never! I shall sit upon this barrel and sulk politely!"
        ]
      },
      {
        id: "mimic-chest",
        name: "Giggling Chest",
        color: "#b7791f",
        accent: "#f6e05e",
        pitch: 250,
        caughtLabel: "CHOMP-HUG!",
        quips: [
          "Surprise! Inside this treasure chest is... another chase!",
          "I only eat stray typos and extra-crunchy pickles!",
          "I like hamburgers! Way tastier than dusty gold coins!",
          "Creak-creak! Thought I was free loot, didn't ya?!",
          "Hehehe! My wooden lid goes chomp-chomp-chomp!",
          "Hold still! I've got 500 shiny stickers inside—just kidding, RUN!",
          "Clunk-clunk! Look how fast a treasure chest can hop!",
          "No key required—just pure typing speed!",
          "Peekaboo! The silliest mimic in the caverns has arrived!",
          "Hop-hop! Let's see if you can outrun my brass hinges!"
        ],
        defeatQuips: [
          "Clunk! Ugh, I tripped over my own padlock and lost!",
          "Aww man! You unlocked the true treasure and left me behind!",
          "Hmph! I'm slamming my lid shut in protest!",
          "No fair! Next time I'm hiding behind a bigger boulder!"
        ]
      }
    ],
    boss: {
      id: "chubby-dragon",
      name: "Barnaby the Chubby Dragon",
      sprite: "./assets/sprites/monsters/chubby-dragon.png",
      color: "#2f855a",
      accent: "#f6ad55",
      pitch: 180,
      isBoss: true,
      caughtLabel: "TOASTY HUG!",
      quips: [
        "RAWR! I flame-grill the best hamburgers in the whole dungeon!",
        "My tiny wings are flapping at 37 WPM—show me your heroic typing!",
        "Puff-puff! I toasted twelve marshmallows just for this chase!",
        "Stomp-stomp! Don't let my rosy cheeks fool you, I'm FAST!",
        "Excuse me, brave hero, do you smell barbecue?! That's ME!",
        "RAWR! Wait, was that scary? Let me try again—rawr! Now RUN!",
        "My tummy is round and my dragon boots are turbo-charged!",
        "Nobody leaves the Torchlit Caverns without racing Barnaby!",
        "Sizzle! Watch out for my friendly marshmallow breath!",
        "37 words per minute! Let's see those legendary fingers fly!"
      ],
      defeatQuips: [
        "Puff-puff! Aww man, my tiny wings are totally pooped! No fair!",
        "Hmph! Even a fire-breathing dragon can't catch you!",
        "Aww, burnt marshmallows! I wanted to win at least ONE race!",
        "Fine, you beat me! I'm gonna go grill a grumpy cheeseburger!"
      ]
    },
    prompts: [
      "The polite skeleton offered us warm cheese before the dungeon chase began.",
      "Although the torches flickered brightly, our hero sprinted cleanly through the stone archway.",
      "Whenever a chubby dragon smells fresh hamburgers, he forgets all about guarding his gold!",
      "Keep a calm, steady rhythm across every clause so your accuracy stays above ninety-five percent.",
      "Down the mossy corridor, three giggling goblins argued over who had the fastest keyboard.",
      "With nimble fingers and sharp focus, you can outrun any creature hiding in the caverns.",
      "Because the treasure chest was actually a ticklish mimic, we tiptoed past with zero hesitation.",
      "While Barnaby roasted giant marshmallows by the lava pit, our hero dashed toward the wooden gate!",
      "Even though the dungeon bridge wobbled wildly, steady keystrokes carried our runner across safely.",
      "Deep beneath the ancient fortress, a polite bat apologized for dropping pebbles on our helmet.",
      "Before the stone gargoyle finished sneezing, we zoomed around the corner and grabbed three shiny coins!",
      "Whenever you spot a tricky phrase ahead, breathe smoothly and let your fingers glide without rushing.",
      "Inside the glowing crystal cavern, four clumsy knights tried to juggle flaming cinnamon buns!",
      "Although the secret trapdoor looked suspicious, our brave escape artist leaped right over the lever.",
      "A friendly slime wearing a tiny wizard hat offered us directions, then promptly forgot left from right.",
      "Racing past the bubbling cauldron, we smelled roasted garlic, toasted cheese, and dragon-grilled burgers!",
      "If a sleepy goblin challenges you to a riddle, simply type faster than his wobbly knees can sprint.",
      "Through the echoing stone tunnel, sparks flew from the torches as our typing streak climbed higher!",
      "Even the grumpiest dungeon troll paused to admire our clean rhythm and fearless keyboard footwork.",
      "Just beyond the iron portcullis, golden light spilled across the flagstones to mark the final exit!",
      "While two skeletons debated their favorite soup recipe, our hero slipped quietly down the side passage.",
      "Every crisp word you type pushes the chaser farther behind until victory is completely unstoppable!",
      "Beware the sparkly puddle near the archway, because it turns ordinary sneakers into squeaky clown shoes!",
      "With dragon fire crackling behind us, we kept our eyes forward and blazed straight to freedom!"
    ]
  },
  {
    id: "vampire",
    index: 6,
    number: 7,
    name: "Vampire Dungeon",
    subtitle: "Count Snackula's Keep",
    focus: "Mastery Challenge — Full Sentences at 40 WPM!",
    wpmRange: "33–40 WPM",
    baseWpm: 33,
    bossWpm: 40,
    tileset: "./assets/tiles/vampire_tiles.png",
    mazeW: 39,
    mazeH: 29,
    monsterCount: 6,
    bgm: "./assets/music/vampire.mp3",
    palette: {
      floor: "#3b2338",
      floorAlt: "#4a2c46",
      wall: "#742a4a",
      wallAlt: "#551e36",
      wallTop: "#b8326a",
      wallStroke: "#1a0b16",
      propPrimary: "#f6e05e",
      propSecondary: "#fc8181",
      trackBg: "#25142b",
      trackStripe: "#381d42",
      trackFloor: "#6b2d48",
      trackCurb: "#431a2d",
      badgeBg: "#c53030"
    },
    monsters: [
      {
        id: "velvet-bat",
        name: "Velvet Bat",
        color: "#553c9a",
        accent: "#fc8181",
        pitch: 560,
        caughtLabel: "FLAP-FLAP!",
        quips: [
          "Squeak! I'm allergic to garlic, so bring me a plain hamburger!",
          "Midnight aerobics! Can you sustain 38 WPM in the dark?",
          "Flap-flap! My purple velvet cape is dry-clean only!",
          "Eek! Did you just step on my shadow?! Race time!",
          "Hanging upside down makes all the letters look funny!",
          "Squeak-squeak! Count Snackula promised me extra berries if I win!",
          "Zooming through the rafters at maximum bat velocity!",
          "Wait! Do you have any strawberry juice boxes in your pack?!",
          "Night-vision goggles ON! Let's see your fingers fly!",
          "Flap! Nobody out-types the fastest bat in the belfry!"
        ],
        defeatQuips: [
          "Squeak-ugh! Back to the rafters! Your fingers are literal lightning!",
          "Aww man! Now Count Snackula won't give me extra strawberries!",
          "Hmph! My velvet cape got all wrinkled for nothing!",
          "No fair! You zoomed right out of my echo-location range!"
        ]
      },
      {
        id: "spooky-butler",
        name: "Spooky Butler",
        color: "#2d3748",
        accent: "#edf2f7",
        pitch: 230,
        caughtLabel: "TEA TIME!",
        quips: [
          "Good evening! The Count insists you stay for midnight pancakes!",
          "Allow me to escort you—at thirty-eight words per minute!",
          "I like hamburgers served on a silver platter with zero garlic!",
          "Pardon me, you forgot your complimentary velvet slippers!",
          "Right this way, please—wait, why are you sprinting?!",
          "My white gloves are spotless and my pace is brisk!",
          "Ding-dong! Midnight cocoa is served in the west wing!",
          "Ahem! Running in the castle corridor is most irregular!",
          "I polished 400 candelabras today and I'm still ready to race!",
          "Very good, then—let our typing duel commence!"
        ],
        defeatQuips: [
          "My word! You escaped before I could even pour the cocoa! Dreadful!",
          "Hmph! Most unsporting speed—my bowtie is completely crooked now!",
          "Aww, biscuits! The Count will be ever so displeased!",
          "Drat! I dropped my silver tray right before the finish arch!"
        ]
      },
      {
        id: "chandelier-ghost",
        name: "Chandelier Ghost",
        color: "#fefcbf",
        accent: "#f6ad55",
        pitch: 450,
        caughtLabel: "DAZZLED!",
        quips: [
          "Sparkle, jingle, boo! Watch out for my glowing crystals!",
          "I float at top speed whenever someone types a semicolon!",
          "I like hamburgers! Especially glowing moonlit cheeseburgers!",
          "Clink-clink! I'm the fanciest ghost in the whole castle!",
          "Ooh, shiny! Let's see how brightly your keyboard sparkles!",
          "Boooo! My candles are lit and I'm zooming down the hall!",
          "Swing-swing! Bet you can't type 39 WPM while I jingle!",
          "Wait up! One of my crystal beads rolled under your shoe!",
          "Dazzle mode engaged! Prepare for a glittering chase!",
          "Hehehe! Even the moonlight can't keep up with me!"
        ],
        defeatQuips: [
          "Dimming my candles in defeat! Ugh, you're way too dazzling!",
          "Aww, crystals! All my prisms jingled out of tune!",
          "Hmph! Fine, I'm floating back up to the ceiling to sulk!",
          "No fair! You didn't even blink at my spookiest sparkle!"
        ]
      }
    ],
    boss: {
      id: "count-snackula",
      name: "Count Snackula",
      sprite: "./assets/sprites/monsters/count-snackula.png",
      color: "#9b2c2c",
      accent: "#1a202c",
      pitch: 170,
      isBoss: true,
      caughtLabel: "MIDNIGHT SNACK!",
      quips: [
        "BWAHAHA! I vant to borrow your keyboard—and I like hamburgers with NO garlic!",
        "Forty words per minute! Outrun Count Snackula to claim the Grand Hall of Fame!",
        "Velcome to my castle! Care for a midnight peanut-butter sandwich?!",
        "My dramatic red cape billows at EXACTLY 40 WPM! RUN!",
        "One! Two! Three! Three silly typos—ah ah ah! Let's race!",
        "I am Count Snackula, Lord of Midnight Cookies and Fast Typing!",
        "BWAHAHA! Put away the garlic bread and show me your finest sentences!",
        "My tiny vampire fangs are chattering with excitement!",
        "No hero has ever out-typed my billowing velvet cape!",
        "The final showdown! Forty words per minute for ultimate glory!"
      ],
      defeatQuips: [
        "NOOO! My dramatic cape is tangled! Curse your lightning-fast fingers!",
        "Bleh! Foiled by a tiny typing champion! I demand a snack break!",
        "Hmph! Fine, take the Grand Hall of Fame! I'm going back to my cozy coffin to pout!",
        "Aww, bats! Even at 40 WPM I couldn't catch you! Unbelievable!"
      ]
    },
    prompts: [
      "Count Snackula refuses to eat garlic bread, yet he still insists on midnight hamburgers!",
      "Under the flickering velvet candelabras, our fearless hero raced toward the moonlit castle gate.",
      "Typing forty clean words per minute requires relaxed shoulders, steady breathing, and crisp focus.",
      "Although the spooky butler offered warm cocoa, we sprinted past the marble staircase without pausing.",
      "Every keystroke echoed through the gothic hall as Count Snackula tripped over his own dramatic cape!",
      "Victory belongs to the brave escape artist who turns accuracy and rhythm into unstoppable speed!",
      "While twelve giggly bats practiced synchronized swooping, our runner vaulted over a velvet ottoman!",
      "Beneath the glowing purple stained-glass window, a polite vampire asked if we had extra cheddar dip.",
      "Even when the grand grandfather clock struck midnight, our fingers never missed a single crisp letter!",
      "Because Count Snackula forgot his sparkly slippers, he slid halfway across the polished ballroom floor.",
      "Racing through the crimson banquet hall, we dodged floating teacups, flying napkins, and silly ghosts!",
      "Whenever a dramatic thunderstorm rumbles outside the tower, calm focus keeps your typing streak alive.",
      "Although the haunted portrait winked suspiciously, our fearless champion dashed straight past the gallery!",
      "Behind the heavy velvet curtains, three tiny bats argued over whether pickles belong on midnight burgers.",
      "With golden light pouring through the gothic exit gates, every clean word brings the Grand Victory closer!",
      "Count Snackula declared himself the fastest typist in Transylvania, yet he still hunts and pecks with two fangs!",
      "Across the shadowy courtyard, silver moonlight illuminated the fastest keyboard escape in castle history.",
      "Even though the spooky chandelier swung overhead, our hero kept eyes up and typed with legendary grace!",
      "Before the phantom organist finished his dramatic chord, we zoomed down the corridor at forty words per minute!",
      "Never underestimate a cheerful hero who combines sharp accuracy, steady posture, and lightning-quick reflexes.",
      "As purple mist swirled around the obsidian pillars, Count Snackula sneezed and blew out every single candle!",
      "From the Nursery playroom all the way to Vampire Dungeon, your fingers have conquered every silly monster!",
      "Hold your rhythm steady through the final bend, because the golden Hall of Fame trophy is right ahead!",
      "With one last triumphant burst of clean keystrokes, we outran the castle's spookiest snack-loving boss!"
    ]
  }
];

export const OPTIONAL_DRAGON_BOSS = {
  id: "bonus-dragon",
  name: "Ember the Bonus Dragon",
  sprite: "./assets/sprites/monsters/chubby-dragon.png",
  color: "#c53030",
  accent: "#f5b82e",
  pitch: 165,
  isBoss: true,
  isOptionalBoss: true,
  starReward: 2,
  caughtLabel: "DRAGON ROAST!",
  quips: [
    "RAWR! You found my secret lair! Outrun me for a BONUS STAR!",
    "Double-star challenge! My tiny wings are warmed up and BLAZING fast!",
    "Sizzle-stomp! Think you can beat a dragon 5 to 10 WPM faster than this world?!",
    "I'm guarding a shiny bonus star AND a plate of flame-grilled hamburgers!",
    "Whoa, a brave challenger wandered off the main path! Let's RACE!",
    "Puff-puff! My turbo marshmallow breath is set to EXTRA SPEEDY!",
    "Optional boss time! No pressure—just pure fiery typing glory!",
    "Hehehe! Most heroes walk right past my cove—let's see what you've got!",
    "My golden scales sparkle at maximum WPM! Ready, set, SPRINT!",
    "Out-type Ember the Bonus Dragon and claim +2 STARS for the Hall of Fame!"
  ],
  defeatQuips: [
    "WHOA! You actually out-typed a bonus dragon! Take both shiny stars!",
    "Puff-puff! My fiery sneakers are smoking—that was LEGENDARY speed!",
    "Aww, toasted marshmallows! You earned that bonus star fair and square!",
    "Hmph! Fine, you're faster than dragon fire! I'm going back for a nap!"
  ]
};

export const LEVEL_MAP = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

export function getLevel(id) {
  return LEVEL_MAP[id] || LEVELS[0];
}
