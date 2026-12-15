/* Singleton Roosters AFC website mock-up: all the words and numbers live here.
   REAL = taken from the club's current website and the December 2026 posts.
   SAMPLE = made up to show how the site looks in season. Players, scores and ladders are not real. */

window.CLUB = {

  /* ---------- REAL ---------- */
  name: "Singleton Roosters AFC",
  email: "singletonroosters@gmail.com",
  // Contact form. Web3Forms sends each message to the club email. Whoever runs the club Gmail
  // gets a free key at web3forms.com and pastes it here. Empty means mock-up mode (nothing is sent).
  contactFormKey: "",
  phone: "0466 244 757",
  postal: "PO Box 470, Singleton NSW 2330",
  ground: "Rose Point Oval",
  address: "Rose Point Park, Ryan Avenue, Singleton",
  maps: "https://www.google.com/maps/search/?api=1&query=Rose+Point+Park+Ryan+Avenue+Singleton+NSW",
  facebook: "https://www.facebook.com/Singleton-Roosters-AFC-349271455561/",
  instagram: "https://www.instagram.com/singletonroostersafc",
  playhq: {
    seniors: "https://www.playhq.com/afl/org/afl-hunter-central-coast-seniors/b131bd2d",
    juniors: "https://www.playhq.com/afl/org/afl-hunter-central-coast-juniors/81ead13d",
    auskick: "https://www.playhq.com/afl/register/7df599",
    superkick: "https://www.playhq.com/afl/register/0132c6"
  },

  history: [
    "Singleton Australian Football Club was founded in 1982, though footy has been played in Singleton since the late 1800s. The club has always had a strong link with the Lone Pine Army Base, and with the mining and farming families around town.",
    "From 1997 to 2005 the club didn't field a senior side and built up its juniors instead. In 2006 we came back with Reserves and Under 18s in the Black Diamond AFL, and made the finals in our first year. The men won First Division premierships in 2009, 2010, 2012 and 2016. First Division was the grade below the Black Diamond Cup, and in 2011 we had a team in the Cup for the first time since 1996.",
    "Our women's team, the Roosterettes, won the premiership in 2020. Our junior girls won flags in 2020, 2021 and 2022, and in 2027 we're adding an Under 13 Girls team. These days the men and women both play in the Black Diamond Plate on Saturdays.",
    "Singleton is a growing town with plenty of work around it, and we're always after new players, volunteers and families. If you want to be involved, get in touch."
  ],
  premierships: {
    men: ["1985", "2009", "2010", "2012", "2016"],
    women: ["2020"],
    juniors: [
      "1993 Under 13s", "2003 Under 14s", "2005 Under 16s", "2010 Under 12s", "2014 Under 17s", "2015 Under 15s",
      "2016 Under 13s, Under 15s, Under 17s", "2020 Under 13 Youth Girls",
      "2021 Under 11s, Under 13 Youth Girls, Under 15 Youth Girls (minor premiers)",
      "2022 Under 15 Youth Girls", "2024 Under 11s"
    ]
  },
  lifeMembers: [
    ["Dennis Fawell", true], ["Gary Kiker"], ["Michael Dawe"], ["Walter Sebenik", true], ["Michael Galloway"],
    ["Keith Taylor"], ["Mark Oldham"], ["Wayne Orr"], ["Malcolm Draper"], ["Ray Catlin"], ["Barbara Brasington"],
    ["Barry Clinch"], ["Greg Harrod"], ["Karen Harrod"], ["Mark Rohan"], ["Brendan Dullaghan"], ["Gary Smailles"],
    ["Dayna Rohan"], ["Corey Oldham"], ["Peter Childs"], ["Phil Huntington", true], ["Paul Kelly"],
    ["Peter Flockhart"], ["Paul Tapper"], ["Nadene McBride", true]
  ],
  song: [
    "It's a great, great club,", "It's the club we love,", "We're the good old Red and Whites!",
    "The Mighty ROOSTERS, we're called,", "All for one and one for all,", "When we're down, we fight, fight, fight!",
    "We play as a team and we play it clean,", "We're never out of sight!", "Be it wet, be it dry,",
    "We try, try, try,", "We're the good old Red and Whites!"
  ],
  committee: [
    ["President", "Mal Draper"], ["Senior Vice President", "Dave Stefani"], ["Junior Vice President", "Emma Rogers"],
    ["Secretary", "Charli Wyatt"], ["Treasurer", "Mitchell Gaffney"]
  ],
  coaches: [
    ["Senior Men", "Sam Howard", "2026 Finals Player and Men's Plate Team of the Year"],
    ["Roosterettes", "Mal Draper", "With Andy and Cat as assistants"]
  ],

  /* Parents' questions on the Juniors page. DRAFT for the Junior VP to check.
     Answers can include links (#conduct, #contact-juniors). */
  faq: [
    ["Which program is right for my child?",
     "Auskick is for 5 and 6 year olds who are new to footy. Superkick is for 7 to 12 year olds who want to play games but aren't ready for tackling. Junior teams (Under 10s, Under 12s and Under 13 Girls) play tackle footy on Sundays against other clubs. Ages are as at 31 December 2027."],
    ["How much does it cost?",
     "Auskick and Superkick are $100 for 15 sessions. Junior team fees for 2027 will go up when rego opens. In 2026 they were $120. You can use an Active and Creative Kids voucher."],
    ["How do I register?",
     "On PlayHQ, using the buttons at the top of this page. If something goes wrong, <a href=\"#contact-juniors\">send us a message</a>. If your child is moving from another club, ring the club on 0466 244 757."],
    ["When and where is it?",
     "Auskick and Superkick are on Thursdays from 5 to 6pm at Rose Point Oval, from 29 April to 19 August. Junior teams train on Tuesdays and Thursdays at 5pm and play on Sundays. Game times change each week, so check the fixture."],
    ["What do they need?",
     "For Auskick and Superkick, a hat and a water bottle. No boots needed. Junior team players need footy boots and a mouthguard."],
    ["Do I have to stay?",
     "Yes. At Auskick and Superkick parents stay for the whole session, and we'd love you to join in."],
    ["How will I hear what's on?",
     "Auskick and Superkick families get emails from the club. Otherwise follow us on Facebook and Instagram. That's where we post if training's off."],
    ["Is there anything just for girls?",
     "The Under 13 Girls team is new in 2027. Auskick and Superkick will have an all-girls group if we get the numbers."],
    ["Can I help out?",
     "Please do. We need parents to help with coaching, the canteen, goal umpiring and timekeeping. Anyone coaching kids needs a Working With Children Check. <a href=\"#contact-volunteering\">Put your hand up</a>."],
    ["What's expected of parents on game day?",
     "Cheer for both teams, and leave the coaching to the coaches and the umpiring to the umpires. Junior umpires are often kids themselves. Have a read of our <a href=\"#conduct\">code of conduct</a>."]
  ],

  /* About the club. DRAFT for the committee, based on the objectives in the constitution. */
  ethos: {
    intro: "Our constitution says the club is here to promote footy, to teach a fair sense of play and a love of sport, and to help the whole community get fitter.",
    points: [
      ["New players", "You don't need to have played before. If you'd rather not play, we always need coaches and volunteers."],
      ["On the field", "The club song says we play it clean. We respect the umpires and the other team."],
      ["Juniors", "Junior footy should be fun and safe. Girls get the same go as boys."],
      ["Money", "We're a not-for-profit. What comes in from sponsors, fees and the canteen goes back into footy in Singleton."]
    ]
  },

  /* Code of conduct. DRAFT for the committee to approve. */
  conduct: [
    ["Players", [
      "Play by the rules and accept the umpire's decision.",
      "Respect your teammates, the other team, the umpires and the officials. No abuse or sledging.",
      "Turn up to training, or let your coach know if you can't.",
      "Look after the Chook Pen, the ground and the gear."
    ]],
    ["Parents and supporters", [
      "Cheer for effort, from both teams.",
      "Leave the coaching to the coaches and the umpiring to the umpires.",
      "No abuse of anyone, on or off the field. Anyone who does will be asked to leave.",
      "Stay with your child at Auskick and Superkick."
    ]],
    ["Coaches and officials", [
      "Make it fun, and give every kid a fair go on game day.",
      "Hold a current Working With Children Check if you coach or help with juniors.",
      "Teach the rules and safe tackling.",
      "Set a good example on the boundary."
    ]]
  ],

  /* Player sponsorship page. DRAFT: the committee sets the price and what's included.
     Leave price empty to show "Price to come". */
  playerSponsorship: {
    price: "",
    includes: [
      ["Your logo on their page", "Each senior player has a page on this site with their games and goals. Your logo goes on it for the season."],
      ["A thank-you post", "We'll thank you on Facebook and Instagram when the sponsorship starts. Our posts reach about 3,500 followers."],
      ["Their milestone posts", "If your player hits 50, 100 or 200 games, your logo goes on the milestone graphic."],
      ["The sponsors page", "You're listed with our other player sponsors, and your logo goes in the strip at the bottom of every page."]
    ],
    steps: [
      "Pick a player, or tell us and we'll match you with someone who needs a sponsor.",
      "Send us a message with your name, or your business name and logo.",
      "We'll send you an invoice and put your logo up once it's paid."
    ]
  },

  /* Club shop. SAMPLE items and prices until the committee and apparel co-ordinator decide.
     Put the club's online store link (PlayHQ Shop, Square or similar) in url, and every
     button becomes "Buy". While it's empty, buttons open the contact form with the order filled in. */
  shop: {
    url: "",
    items: [
      { name: "Club hoodie", price: "$65", sizes: "Adults S to 3XL, kids 6 to 14", colour: "red" },
      { name: "Club polo", price: "$45", sizes: "Adults S to 3XL", colour: "paper" },
      { name: "Beanie", price: "$25", sizes: "One size", colour: "black" },
      { name: "Kids' training tee", price: "$25", sizes: "Kids 4 to 14", colour: "red" },
      { name: "Footy socks", price: "$15", sizes: "Kids and adults", colour: "black" },
      { name: "Stubby holder", price: "$10", sizes: "One size", colour: "paper" }
    ],
    how: [
      ["Pay", "Online through the club's store, or at the Chook Pen."],
      ["Pick up", "From the Chook Pen at training or on home game days."],
      ["Questions", "Send us a message and pick \"Buying club gear\"."]
    ]
  },

  /* Honour boards. Add a line each year. Best and fairest and games records are still being collected. */
  honours: {
    toCome: ["Best and fairest, men and women, by year", "Junior best and fairest by year", "100 and 200 game players", "Presidents and senior coaches by year"]
  },

  training: [
    ["Men and women", "Tuesdays and Thursdays", "5:45 for 6pm", "Preseason is on now. New players welcome, just come down."],
    ["Auskick and Superkick", "Thursdays", "5 to 6pm", "29 April to 19 August 2027"],
    ["Junior teams", "Tuesdays and Thursdays", "5pm", "From the start of the season"]
  ],

  programs: [
    { key: "men", title: "Senior Men", sub: "Saturdays, Black Diamond Men's Plate", photo: "img/photos/men-ruck.jpg",
      text: "Sam Howard is coaching in 2027 and he's after players, whether you've played for years or never at all.", link: "#/join" },
    { key: "women", title: "Roosterettes", sub: "Saturdays, Black Diamond Women's Plate", photo: "img/photos/women-tackle.jpg",
      text: "Mal Draper coaches the women again in 2027, with Andy and Cat helping. No experience needed.", link: "#/join" },
    { key: "juniors", title: "Junior teams", sub: "Sundays, Under 10s, Under 12s and Under 13 girls", photo: "img/photos/junior-girls.jpg",
      text: "Our junior sides play other Hunter clubs on Sundays. New this year is an Under 13s girls team.", link: "#/juniors" },
    { key: "auskick", title: "Auskick and Superkick", sub: "Thursdays 5 to 6pm, ages 5 to 12", photo: "img/photos/juniors-medals.jpg",
      text: "$100 for 15 sessions. Superkick is new for 7 to 12 year olds: tackle-free, small teams, lots of the ball.", link: "#/juniors" }
  ],

  sponsors: {
    major: [
      { name: "PPK Group", logo: "PPK Group.png", note: "Major sponsor since 2021" },
      { name: "Horse and Jockey Hotel", logo: "Horse and Jockey.jpg", note: "Major sponsor" }
    ],
    club: [
      ["Austindo Consulting Services", "Austindo Consulting Services.jpg"],
      ["Singleton Discount Drug Store", "Singleton Discount Drug Store.jpg"],
      ["The Happy Tooth Singleton", "The Happy Tooth Singleton.jpg"],
      ["Singleton Mazda", "Singleton Mazda.jpg"],
      ["Bowers Heavy Haulage", "Bowers Heavy Haulage.jpg"],
      ["MacPherson Built", "MacPherson Built.png"],
      ["AIM Built", "AIM Built.jpg"],
      ["McDonald's Singleton", "McDonalds Singleton.jpg"],
      ["The Fairways Singleton", "The Fairways Singleton.png"],
      ["Hunter Podiatry Services", "Hunter Podiatry Services.jpg"],
      ["Bailey Hunter Valley", "Bailey Hunter Valley.png"]
    ],
    player: [
      ["Singleton Physiotherapy", "Singleton Physiotherapy.png"],
      ["RedAmp Electrical", "RedAmp Electrical.png"],
      ["The Mutual Bank", "The Mutual Bank.png"],
      ["The Grove Hunter Valley", "The Grove Hunter Valley.png"]
    ]
  },

  /* Things coming up in the off-season. The home page shows the next one that hasn't happened yet. */
  upcoming: [
    { date: "2026-12-17", time: "6 to 6:45pm", title: "Community training", where: "Rose Point Oval",
      text: "Fun games and drills with our men's and women's teams, then a free sausage sizzle. Everyone's welcome.", link: "#news-community-training", label: "Details" },
    { date: "2027-04-29", time: "5 to 6pm", title: "Auskick and Superkick start", where: "Rose Point Oval",
      text: "Rego is open on PlayHQ. It's $100 for 15 sessions.", link: "#juniors", label: "Register" }
  ],

  /* Real posts from December 2026, newest first. photo is the picture, and alt says what's in it for people who can't see it. Leave both out and the crest shows instead. */
  news: [
    { slug: "community-training", date: "2026-12-07", tag: "Community", photo: "img/photos/training-kick.jpg", alt: "A player handling the ball at training",
      title: "Kids, come and train with the Roosters",
      body: [
        "Thursday 17 December at Rose Point Oval, we're running fun games and drills with our men's and women's teams, followed by a free sausage sizzle and a soft drink.",
        "6 to 6:45pm, then the BBQ fires up.",
        "It's open to everyone. Auskick and Superkick kids, junior players, mums, dads and anyone in Singleton who wants a kick. No experience needed."
      ] },
    { slug: "womens-preseason", date: "2026-12-08", tag: "Roosterettes", photo: "img/photos/women-ruck.jpg", alt: "Two players contesting a ruck tap",
      title: "First preseason session for the women",
      body: [
        "First preseason session for the women tonight. We caught them before and after.",
        "Preseason is Tuesdays and Thursdays at Rose Point Oval, 5:45 for 6pm. New players are welcome, just come down."
      ] },
    { slug: "which-program", date: "2026-12-07", tag: "Juniors", photo: "img/photos/junior-girls.jpg", alt: "A coach talking to a junior girls team",
      title: "Footy for every kid in 2027",
      body: [
        "Auskick is for 5 and 6 year olds who are new to footy. They learn to kick and handball through games, and there's no tackling.",
        "Superkick is new this year for 7 to 12 year olds. It's tackle-free with small teams, so every kid gets plenty of the ball. Good for kids who want to play but aren't ready for tackling yet.",
        "Both run Thursdays 5 to 6pm at Rose Point Oval, 29 April to 19 August. It's $100 for 15 sessions, and you can use an Active and Creative Kids voucher.",
        "Our junior teams play on Sundays against other clubs, and we're hoping to have an Under 13s girls team this year too. Rego for those opens soon and we'll post it here."
      ] },
    { slug: "coach-sam", date: "2026-12-05", tag: "Senior Men", photo: "img/photos/men-ruck.jpg", alt: "A ruck contest in a senior men's game",
      title: "Sam Howard to coach the senior men",
      body: [
        "Congratulations Sam!",
        "Sam was the 2026 Singleton Roosters Finals Player and made the HCCAFL Men's Plate Team of the Year. Now he's after players and volunteers for 2027, whether you've been at the club for years or you're new to town. We'll post training dates for the new year soon.",
        "Keen to play or help out? Send us a message or email the club."
      ] },
    { slug: "coach-mal", date: "2026-12-05", tag: "Roosterettes", photo: "img/photos/team-women.jpg", alt: "The Roosterettes team",
      title: "Mal Draper back to coach the Roosterettes",
      body: [
        "Congratulations Mal, and welcome to Andy and Cat, who'll be helping him coach the Roosterettes in 2027.",
        "If you've ever thought about giving footy a go, send us a message. No experience needed, and we'll post training dates for the new year soon."
      ] },
    { slug: "auskick-rego", date: "2026-12-04", tag: "Juniors", photo: "img/photos/juniors-medals.jpg", alt: "A junior team wearing medals, with the rooster mascot",
      title: "Auskick and Superkick rego is open",
      body: [
        "Auskick and Superkick registrations for 2027 are open.",
        "New this year, we're running Superkick for 7 to 12 year olds alongside Auskick. It's tackle-free with small teams, so every kid gets plenty of the ball.",
        "Both run Thursdays 5 to 6pm at Rose Point Oval, from 29 April to 19 August. It's $100 for 15 sessions, and you can use an Active and Creative Kids voucher. Ages are as at 31 December 2027.",
        "No boots needed. Just bring a hat and a water bottle. There'll be an all-girls group if we get the numbers."
      ] },
    { slug: "committee", date: "2026-12-03", tag: "Club",
      title: "Welcome to the 2027 committee",
      body: [
        "Welcome to the 2027 Singleton Roosters committee.",
        "President: Mal Draper. Senior Vice President: Dave Stefani. Junior Vice President: Emma Rogers. Secretary: Charli Wyatt. Treasurer: Mitchell Gaffney.",
        "Thanks to everyone else who put their hand up for the committee, and to everyone who came along tonight. We're looking forward to a successful and productive 2027."
      ] }
  ],

  /* ---------- SAMPLE (made up, to show the in-season view) ---------- */
  sample: {
    today: "2027-05-10",          /* the Monday of Round 6 week */
    comp: { men: "Black Diamond Men's Plate", women: "Black Diamond Women's Plate" },
    grades: {
      women: { label: "Senior Women", short: "Women", day: "Sat", time: "12:00pm" },
      men:   { label: "Senior Men",   short: "Men",   day: "Sat", time: "2:00pm" },
      u12:   { label: "Under 12s",    short: "U12s",  day: "Sun", time: "10:00am", junior: true },
      u10:   { label: "Under 10s",    short: "U10s",  day: "Sun", time: "9:00am",  junior: true },
      u13g:  { label: "Under 13 Girls", short: "U13 Girls", day: "Sun", time: "11:15am", junior: true }
    },
    /* One entry per round. home: true means Rose Point Oval. */
    rounds: [
      { round: 1, date: "2027-04-10", opp: "Cessnock", home: true,
        women: { us: "6.4", them: "2.3", best: "Chloe Hendricks", goals: "Jess Thompson 3, Kayla Bourke 2, Mia Anderson" },
        men:   { us: "9.12", them: "11.8", best: "Matt Brennan", goals: "Josh Keller 4, Tom Wheeler 2, Ben Morrison, Liam Carter, Jake Dawson" } },
      { round: 2, date: "2027-04-17", opp: "Muswellbrook", home: false, ground: "Muswellbrook",
        women: { us: "4.3", them: "5.6", best: "Ella Prescott", goals: "Jess Thompson 2, Hannah Lowe, Kayla Bourke" },
        men:   { us: "12.10", them: "7.6", best: "Josh Keller", goals: "Josh Keller 5, Ryan Doyle 3, Tom Wheeler 2, Cooper Walsh, Jake Dawson" } },
      { round: 3, date: "2027-04-24", opp: "Lake Macquarie", home: true,
        women: { us: "7.5", them: "1.2", best: "Jess Thompson", goals: "Jess Thompson 4, Mia Anderson 2, Kayla Bourke" },
        men:   { us: "10.9", them: "8.7", best: "Liam Carter", goals: "Josh Keller 3, Ryan Doyle 3, Ben Morrison 2, Matt Brennan, Tom Wheeler" } },
      { round: 4, date: "2027-05-01", opp: "Nelson Bay", home: false, ground: "Nelson Bay",
        women: { us: "3.4", them: "3.4", best: "Hannah Lowe", goals: "Kayla Bourke 2, Jess Thompson" },
        men:   { us: "8.6", them: "9.11", best: "Cooper Walsh", goals: "Josh Keller 3, Tom Wheeler 2, Ryan Doyle 2, Jake Dawson" } },
      { round: 5, date: "2027-05-08", opp: "Maitland", home: true,
        women: { us: "5.7", them: "2.1", best: "Mia Anderson", goals: "Jess Thompson 2, Mia Anderson 2, Ella Prescott" },
        men:   { us: "13.8", them: "6.9", best: "Ben Morrison", goals: "Josh Keller 6, Ryan Doyle 3, Ben Morrison 2, Liam Carter, Matt Brennan" } },
      { round: 6, date: "2027-05-15", opp: "Port Stephens", home: true },
      { round: 7, date: "2027-05-22", opp: "Newcastle Uni", home: false, ground: "Newcastle" },
      { round: 8, date: "2027-05-29", opp: "Cessnock", home: false, ground: "Cessnock" }
    ],
    /* Junior games on the Sunday after each round. No scores shown for juniors. */
    juniorOpps: { 1: "Maitland", 2: "Cessnock", 3: "Muswellbrook", 4: "Lake Macquarie", 5: "Port Stephens", 6: "Nelson Bay", 7: "Maitland", 8: "Cessnock" },

    ladders: {
      men: [
        ["Cessnock", 5, 4, 1, 0, 412, 301], ["Port Stephens", 5, 4, 1, 0, 388, 296], ["Singleton", 5, 3, 2, 0, 357, 287],
        ["Nelson Bay", 5, 3, 2, 0, 341, 318], ["Muswellbrook", 5, 2, 3, 0, 300, 352], ["Lake Macquarie", 5, 2, 3, 0, 290, 344],
        ["Maitland", 5, 1, 4, 0, 255, 371], ["Newcastle Uni", 5, 1, 4, 0, 248, 362]
      ],
      women: [
        ["Cessnock", 5, 4, 1, 0, 260, 140], ["Singleton", 5, 3, 1, 1, 173, 94], ["Muswellbrook", 5, 3, 2, 0, 190, 150],
        ["Nelson Bay", 5, 2, 2, 1, 150, 160], ["Port Stephens", 5, 2, 3, 0, 140, 170], ["Newcastle Uni", 5, 2, 3, 0, 100, 140],
        ["Maitland", 5, 2, 3, 0, 120, 180], ["Lake Macquarie", 5, 1, 4, 0, 90, 200]
      ]
    },

    players: [
      { name: "Josh Keller", grade: "men", no: 23, pos: "Full forward", games: 87, sponsor: "RedAmp Electrical",
        facts: ["Footy hero: Lance Franklin", "Pre-game meal: Two sausage rolls", "Best thing about the club: The Thursday night barbecue"] },
      { name: "Matt Brennan", grade: "men", no: 7, pos: "Midfield", games: 142, sponsor: "Singleton Physiotherapy",
        facts: ["Day job: Diesel fitter at the mine", "Played juniors at: Singleton", "Worst haircut at the club: Ryan Doyle's"] },
      { name: "Ryan Doyle", grade: "men", no: 15, pos: "Half forward", games: 34, sponsor: "",
        facts: ["Moved to town: 2025, for work", "Before footy: Played league for Muswellbrook"] },
      { name: "Ben Morrison", grade: "men", no: 3, pos: "Centre half forward", games: 99, sponsor: "The Grove Hunter Valley", milestone: 100,
        facts: ["Next week: Game 100", "Favourite ground: Rose Point, obviously"] },
      { name: "Liam Carter", grade: "men", no: 11, pos: "Ruck", games: 61, sponsor: "",
        facts: ["Height: 197cm", "Hidden talent: Makes a great pavlova"] },
      { name: "Cooper Walsh", grade: "men", no: 19, pos: "Half back", games: 12, sponsor: "",
        facts: ["First season: 2026", "Footy hero: His dad"] },
      { name: "Chloe Hendricks", grade: "women", no: 4, pos: "Midfield", games: 48, sponsor: "The Mutual Bank",
        facts: ["Footy hero: Erin Phillips", "Day job: Nurse at Singleton Hospital", "Best thing about the club: Saturday nights at the Chook Pen"] },
      { name: "Jess Thompson", grade: "women", no: 9, pos: "Forward", games: 41, sponsor: "Singleton Physiotherapy",
        facts: ["Goals this year: Leading the club", "Pre-game song: Anything by Pink"] },
      { name: "Kayla Bourke", grade: "women", no: 12, pos: "Forward pocket", games: 27, sponsor: "",
        facts: ["Before footy: Netball for ten years", "Hidden talent: Can kick on both feet"] },
      { name: "Mia Anderson", grade: "women", no: 2, pos: "Wing", games: 33, sponsor: "",
        facts: ["Day job: Primary school teacher", "Footy hero: Her nan, who never missed a game"] },
      { name: "Ella Prescott", grade: "women", no: 17, pos: "Ruck", games: 19, sponsor: "",
        facts: ["First season: 2025", "Best advice: Just run at the ball"] },
      { name: "Hannah Lowe", grade: "women", no: 6, pos: "Full back", games: 52, sponsor: "",
        facts: ["Premiership: 2020", "Favourite footy memory: The 2020 grand final, still"] }
    ]
  }
};
