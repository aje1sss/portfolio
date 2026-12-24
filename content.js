/*
  ============================================================
  YOUR WEBSITE'S WORDS AND PICTURES — edit this file only.
  ============================================================
  How to edit:
  - Change any text between the quote marks "like this".
  - To add a picture: put the file in the "images" folder,
    then write its name, e.g.  image: "images/blind-date.jpg"
  - Leave image: "" empty and a coloured placeholder shows instead.
  - To add another item to a list, copy one { ... }, block
    (including the comma after it) and paste it below.
  - Save the file and refresh the page to see changes.
  ============================================================
*/

window.SITE = {
  name: "Angelica Lionny",
  nickname: "Angel",   // shows in "Hi, I'm ..." on the About page
  intro: "I make brands people talk about, then build the systems that keep them running.",
  // the small line under the intro, written like the LinkedIn headline
  introMeta: "ISE & Business (Marketing) DDP @ NUS | Interned at L'Oréal, adidas, Coca-Cola and Shopee | HKU exchange from Jan 2027",
  email: "lionnyangelica@gmail.com",
  linkedin: "https://www.linkedin.com/in/angelica-lionny",
  instagram: "",   // e.g. "https://instagram.com/yourname"
  tiktok: "",      // e.g. "https://tiktok.com/@yourname"
  resume: "resume.pdf",

  /* Kimi, your komodo. Save your drawing in the images folder with the
     name below. Until that file exists, a stand-in drawing is shown. */
  kimi: {
    image: "images/kimi.png",   // your drawing. Also works with .jpg; a white background is fine
    // What Kimi says when someone clicks it (one line each, keep them short)
    lines: [
      "hi! i'm Kimi",
      "angel drew me :)",
      "psst, open the suitcase",
      "komodos can't fly, so we pack",
      "she speaks 4.5 languages!",
      "the TV is for videos"
    ],
    // What little Kimi (bottom corner) says as you scroll into each section
    // What Kimi says when someone breaks the vase or picks Kimi up
    angry: ["HEY! that was my vase", "my favourite vase!!", "you're paying for that", "i'm telling angel"],
    picked: ["put me down!!", "wheee", "i get dizzy..."],
    // Click a language chip in "About" and Kimi says hello in it (match the start of each language name)
    hello: { "English": "hello!", "Bahasa": "halo!", "Mandarin": "你好!", "Malay": "hai!", "Korean": "안녕하세요!" },
    tips: {
      work: "tap one to open it!",
      art: "she designed these!",
      videos: "millions of views, no big deal",
      about: "that's my person",
      contact: "go on, say hi",
      journey: "help me climb!"
    },
    // What Kimi says when you point at something in the room (Kimi also turns to look at it)
    point: {
      tv: "ooh, her videos!",
      journey: "wanna play my game?",
      frame: "that's angel!",
      easel: "she designed those",
      suitcase: "all her campaigns are in here",
      postbox: "write to her!",
      lamp: "click the lamp...",
      night: "goodnight!",
      day: "good morning!"
    },
    // The clock on the wall. {time} becomes the time in Singapore.
    clock: "it's {time} in singapore",
    clockLate: "{time} here... angel's asleep",  // used between midnight and 6am
    // Stroke Kimi with the mouse (or tap on phones) and hearts float up
    pet: ["hehe that tickles", "more pets pls", "best day ever", "you're nice"],
    // When you drop Kimi and she lands on the floor
    landed: ["boing!", "wheee!", "again again!", "safe landing"],
    // Click Kimi lots of times quickly
    dizzy: "woah... so dizzy @_@",
    // Leave the room alone for a bit and Kimi naps. Moving the mouse wakes her up.
    wake: ["huh?! i'm awake!", "i wasn't sleeping...", "oh hi again!"],
    // Turn the music on (or type k-i-m-i on a computer) and Kimi dances
    dance: "♪ kimi kimi kimi ♪"
  },

  /* Kimi's extra fun (the hat rack, snacks, walking, shaking, the postbox letter) */
  fun: {
    // What Kimi says when she puts on each hat from the hat rack
    hats: { beret: "très chic", chef: "yes chef!", grad: "big brain energy", bucket: "festival ready", crown: "main character", off: "no hat today" },
    yum: ["nom nom nom", "yummy!", "more please", "best snack ever"],
    full: "so full... nap time",
    walk: ["coming!", "waddle waddle", "on my way"],
    shake: "whoa! earthquake?!",
    // The letter that opens when you click the postbox in the room
    letterHi: "Dear you,",
    letterText: "Thanks for visiting my room! I'd love to hear from you.",
    letterSign: "Angel (and Kimi)",
    letterGo: "Write back ✉",          // button on the letter: opens the contact page
    letterStay: "Back to the room",     // button on the letter: closes it
    // First visit: a little tip under your name until someone taps something in the room
    roomHint: "tap anything in the room to explore ✨"
  },

  /* Seasons: decorations and a hat for Kimi on these dates (month-day). Change the dates each year if needed.
     Chinese New Year moves every year: 2027 is 6 February. For your birthday, fill in from/to, e.g. "07-14". */
  seasons: [
    { name: "christmas", from: "12-01", to: "12-31", hat: "santa", line: "merry christmas!" },
    { name: "newyear",   from: "01-01", to: "01-03", hat: "party", line: "happy new year!" },
    { name: "cny",       from: "02-04", to: "02-12", hat: "",      line: "gong xi fa cai!" },
    { name: "birthday",  from: "",      to: "",      hat: "party", line: "it's angel's birthday!" }
  ],

  /* Sticker book: one sticker for each fun thing. [id, sticker, name, hint, device] (the id must stay the same).
     device: "phone" = only on phones, "computer" = only on computers, nothing = both. */
  stickerBook: [
    ["pet", "💕", "Pet Kimi", "stroke or tap Kimi"],
    ["dizzy", "😵", "Dizzy Kimi", "click Kimi lots, fast"],
    ["nap", "💤", "Nap time", "leave Kimi alone for a bit"],
    ["dance", "🎵", "Dance party", "turn on the music 🔊"],
    ["walk", "🐾", "Walkies", "tap the floor"],
    ["fed", "🥟", "Snack time", "feed Kimi from the plate", "computer"],
    ["hat", "🎩", "Dress up", "try the hat rack", "computer"],
    ["night", "🌙", "Lights out", "click the lamp"],
    ["stars", "⭐", "Star hunter", "find all 5 hidden stars"],
    ["campaign", "📁", "Story time", "open a campaign"],
    ["game", "🎮", "Gamer", "visit the game console"],
    ["letter", "💌", "Pen pal", "open the postbox"],
    ["shake", "📳", "Earthquake!", "shake your phone in the room", "phone"]
  ],

  /* Hidden stars: 5 little stars are hidden around the site */
  stars: {
    found: "{n} of 5 stars found!",
    again: "you already found this one",
    hints: {
      1: "hint: look around the TV in the room",
      2: "hint: peek at the designs",
      3: "hint: the videos page hides one",
      4: "hint: check the about page",
      5: "hint: scroll to 'say hello'"
    },
    allTitle: "You found all 5 stars!",
    allText: "Kimi is very impressed. Angel notices the small details like this too.",
    reset: "Hide them again"
  },

  /* The choices on the opening screen */
  start: {
    prompt: "How would you like to visit?",
    room: "Explore the room",
    work: "Just show me the work",
    game: "Play the game",
    resume: "Just the resume",
    hello: "Say hello"
  },

  /* Labels under the things in the room (handwritten style) */
  room: {
    suitcase: "campaigns",
    easel: "my designs",
    tv: "videos",
    frame: "about me",
    postbox: "say hi",
    journey: "play",
    intro: "click to unzip"
  },

  /* Stickers on the suitcase (short codes, 3 to 4 letters look best) */
  stickers: ["CBD", "SIN", "HKG", "ICN", "CGK"],

  /* Campaign case studies.
     images: each has a src (the file) and a caption (shown under it). The first three go with "The brief", "What I did" and "What happened"; any more show in a gallery below.
     links:  each one shows as a button with a logo. platform = "tiktok", "instagram", "youtube", "telegram" or "web".
             stat = the number to show (leave "" to show none). */
  work: [
    {
      id: "blind-date",
      title: "Blind Date in CBD",
      client: "AJOOMMA Korean BBQ, with Third Spaces Marketing",
      year: "2025",
      result: "4.4M views on one episode",
      brief: "A Korean BBQ restaurant in Singapore's business district wanted more people to find it online.",
      did: "I produced a blind-date series set around the restaurant for TikTok and Instagram: blindfolded first meetings, \"are you single?\" street interviews, a cliffhanger at the end of every part, and timely hooks like free soju for Lady Gaga ticket holders.",   // add more detail about the idea here
      outcome: "Episodes averaged 100K views and one hit 4.4M, with 140K+ engagements on Instagram. Across the account we added 6M+ views and 3,000+ followers.",
      images: [
        { src: "images/ph-bd-ep1.jpg", caption: "Episode 1 on TikTok: 836K views" },
        { src: "images/ph-bd-fruity.jpg", caption: "The fruity vibes episode: 787K views" },
        { src: "images/ph-bd-ep4.jpg", caption: "Episode 4: 1.3M views" }
      ],   // ph- = phone screenshot, shown in a phone frame
      links: [
        { platform: "tiktok", label: "Episode 1", stat: "836K views", url: "https://www.tiktok.com/@ajoommabbq/video/7520597712018967816" },
        { platform: "instagram", label: "Episode 1", stat: "136K likes", url: "https://www.instagram.com/reel/DLj6CztSgdd/" },
        { platform: "tiktok", label: "Fruity vibes episode", stat: "787K views", url: "https://www.tiktok.com/@ajoommabbq/video/7528391268968320263" },
        { platform: "tiktok", label: "Episode 4", stat: "1.3M views", url: "https://www.tiktok.com/@ajoommabbq/video/7504641129237744903" }
      ]
    },
    {
      id: "crying-stone",
      title: "The Crying Stone",
      client: "NUANSA Cultural Productions, NUS",
      year: "2025",
      result: "120K views on one reel, 850 seats filled",
      brief: "A student theatre show based on an Indonesian folk tale had to sell out a big hall.",
      did: "As Director of Publicity I led a team of 9 across social media, the website, merchandise and event photography.",
      outcome: "Our top reel passed 120K views, and ticket sales sped up once it went out. 850+ people came.",
      images: [
        { src: "images/d-cs-poster.jpg", caption: "The early-bird ticket poster I designed" },
        { src: "images/d-feed-nuansa.jpg", caption: "The Instagram feed I planned for the show" },
        { src: "images/ph-cs-reel.jpg", caption: "A day as a NUANSA dancer, a reel I edited" },
        { src: "images/d-cs-booklet.jpg", caption: "A page from the show booklet" },
        { src: "images/cs-trailer.jpg", caption: "The show trailer on YouTube" }
      ],
      links: [
        { platform: "youtube", label: "Official trailer", stat: "", url: "https://youtu.be/EZ5uTZwiS-Y" },
        { platform: "instagram", label: "A day as a NUANSA dancer (I edited this)", stat: "2.2K likes", url: "https://www.instagram.com/reel/DORKyELgXZp/" }
      ]
    },
    {
      id: "replix",
      title: "Replica Remix",
      client: "L'Oréal Brandstorm 2026, for Maison Margiela",
      year: "2026",
      result: "1st runner-up, Singapore",
      brief: "Brandstorm asked for a new idea for a luxury fragrance brand: Maison Margiela, whose Replica perfumes bottle a memory, like a lazy Sunday morning.",
      did: "The idea was mine: what if you could remix those memories yourself? Replica Remix is a smart device that blends three scent pods into your own fragrance, with an app to share scents with friends over NFC and a marketplace for creators. I did the market research behind it and designed our pitch deck.",
      outcome: "Placed 1st runner-up in Singapore.",
      images: [
        { src: "images/bs-team.jpg", caption: "My team at the Singapore final (I am on the right)" },
        { src: "images/d-bs-product.jpg", caption: "From our finals deck: three scent pods, one device and an app" },
        { src: "images/bs-award.jpg", caption: "Collecting 1st runner-up" },
        { src: "images/d-bs-why.jpg", caption: "From our finals deck: why the idea cuts packaging waste" },
        { src: "images/bs-pitch.jpg", caption: "Pitching Replica Remix on stage" },
        { src: "images/bs-judges.jpg", caption: "Walking the judges through our idea" },
        { src: "images/bs-certs.jpg", caption: "The three of us with our certificates" }
      ],
      links: []   // add the finals deck here once it has a view-only link
    },
    {
      id: "trafigura",
      title: "Trading case, top 16",
      client: "International Trading Case Competition, NTU x Trafigura",
      year: "2026",
      result: "Top 16 teams",
      brief: "Overnight, we became the new bosses of a fuel importer on an island that runs on diesel and jet fuel. The chairman gave us a capital budget and one big choice to defend the next morning: build a private jetty or more storage tanks. Doing nothing wasn't allowed.",
      did: "In a team of four we pulled the business apart: ships stuck queueing behind container vessels, tanks too full to unload, fines for holding too little stock, and the risk of relying on a single supplier. We built the numbers (payback, NPV and what-ifs), picked an option and defended it in 15 minutes to a mock investment committee, with smaller quick wins on top.",   // the case pack is in Downloads > Telegram Desktop
      outcome: "We made the top 16 and presented on day two at the National Gallery Singapore, 5 September 2026.",
      images: [
        { src: "images/tf-team.jpg", caption: "My team of four at the competition" },
        { src: "images/tf-work.jpg", caption: "Working through the case" },
        { src: "images/tf-present.jpg", caption: "Presenting our case" },
        { src: "images/tf-fun.jpg", caption: "My team on the day" }
      ],
      links: []
    },
    {
      id: "group-orders",
      title: "Group orders, three countries",
      client: "My own small business",
      year: "Ongoing",
      result: "1,400+ buyers, fully automated",
      brief: "People wanted products from Indonesia, China and Korea that were hard to buy in Singapore.",
      did: "I turned it into a group-order business: sourcing, shipping and payments, run by a Telegram bot and an order website I built myself.",
      outcome: "More than 1,400 buyers, and every payment matched automatically.",
      images: [
        { src: "images/ph-go-channel.jpg", caption: "The Telegram channel: 1,407 subscribers" },
        { src: "images/ph-go-tracker.jpg", caption: "The order tracker I built, on a phone" },
        { src: "images/go-1.jpg", caption: "The same tracker on a laptop" }
      ],   // add screenshots of the bot here, e.g. "images/go-2.jpg"
      links: [
        { platform: "telegram", label: "leehoney's mart channel", stat: "1,407 subscribers", url: "https://t.me/leehoneysmart" },
        { platform: "web", label: "Order tracker I built", stat: "", url: "https://leehoneysmart-tracker.streamlit.app/" }
      ]
    },
    {
      id: "fastpoke",
      title: "Fastpoke Mart opening",
      client: "Fastpoke Mart",
      year: "2025",
      result: "About 20% more foot traffic at launch",
      brief: "A new shop needed a crowd on opening day.",
      did: "I ran its social media from launch and partnered with a local creator on a joint feature.",
      outcome: "55,000+ minutes watched and 330+ followers in the first 30 days. The creator feature reached 30K+ views.",
      images: [
        { src: "images/ph-fp-howto.jpg", caption: "How to find the shop: 25.6K views" },
        { src: "images/ph-fp-creator.jpg", caption: "Feature with creator @ashleyowq_: 29.9K views" },
        { src: "images/ph-fp-packs.jpg", caption: "Pick-up packs: 10.7K views" }
      ],
      links: [
        { platform: "tiktok", label: "With creator @ashleyowq_", stat: "29.9K views", url: "https://www.tiktok.com/@ashleyowq_/video/7564607743928093973" },
        { platform: "tiktok", label: "POV: money on the floor", stat: "28.5K views", url: "https://www.tiktok.com/@fastpokemart/video/7562002081557630228" },
        { platform: "tiktok", label: "How to get here", stat: "25.6K views", url: "https://www.tiktok.com/@fastpokemart/video/7560269184744131841" },
        { platform: "tiktok", label: "Pick up packs", stat: "10.7K views", url: "https://www.tiktok.com/@fastpokemart/video/7628274285013994773" }
      ]
    }
  ],

  /* Things you designed (the easel). fit: "contain" shows the whole picture instead of filling the frame. */
  art: [
    { title: "Class Leaders Camp '23 shirt", medium: "T-shirt, front and back, Nanyang Junior College", image: "images/d-shirt.jpg", fit: "contain" },
    { title: "The Crying Stone poster", medium: "Early-bird ticket poster, Canva", image: "images/d-cs-poster.jpg" },
    { title: "The Crying Stone feed", medium: "Instagram for @nuansacp, Canva and Procreate", image: "images/d-feed-nuansa.jpg" },
    { title: "@khatulistiwa._ feed", medium: "Instagram feed design", image: "images/d-feed-khatulistiwa.jpg" },
    { title: "@clexified feed", medium: "Instagram feed design", image: "images/d-feed-clexified.jpg" },
    { title: "@fan_tasyland_", medium: "Small business Instagram", image: "images/d-shop-fantasyland.jpg" }
  ],

  /* Videos on the TV: your best hits. platform + stat show as a badge; from = the small line under the title.
     role = one line on what YOU did for this video (check these, I guessed from your notes).
     campaign = the id of the campaign it belongs to, so people can read the full story.
     cover = a still picture from the video (optional). */
  /* Contact page. when = the line under "Say hello". typing = what Kimi types on the laptop, one after another.
     copied = what Kimi says when someone copies your email. */
  contact: {
    when: "Open to internships from late May to mid-August 2027, in fashion, luxury, beauty, entertainment or brand marketing.",
    typing: ["hi angel, loved the blind date series...", "are you free for a chat this week?", "we have a summer internship that fits you!"],
    copied: "copied! now send it :)"
  },
  videosIntro: "Short videos from my campaigns, with what I did on each. Swipe up on the phone for the next one, tap to play it, or open the campaign for the full story.",
  videos: [
    { title: "Ep. 4: \"are you single?\"", role: "The series' biggest episode. I built it around one street question and timed it to Lady Gaga's concert week: show your ticket, get soju on the house.", campaign: "blind-date", from: "AJOOMMA Korean BBQ", platform: "tiktok", stat: "1.3M views", link: "https://www.tiktok.com/@ajoommabbq/video/7504641129237744903", file: "", cover: "images/ph-bd-ep4.jpg" },
    { title: "Ep. 1: the first blind date", role: "Where it all started. Two strangers say yes to a date before they've seen each other. I storyboarded the format, from the blindfolds to the part 2 cliffhanger.", campaign: "blind-date", from: "AJOOMMA Korean BBQ", platform: "tiktok", stat: "836K views", link: "https://www.tiktok.com/@ajoommabbq/video/7520597712018967816", file: "", cover: "images/ph-bd-ep1.jpg" },
    { title: "The \"fruity\" vibe check", role: "Her type? Someone \"fruity\". A blindfolded walk, one question: will he pass, or is he giving plain water? Ending on a cliffhanger kept viewers coming back for part 2.", campaign: "blind-date", from: "AJOOMMA Korean BBQ", platform: "tiktok", stat: "787K views", link: "https://www.tiktok.com/@ajoommabbq/video/7528391268968320263", file: "", cover: "images/ph-bd-fruity.jpg" },
    { title: "Fastpoke Mart x @ashleyowq_", role: "Instead of another ad, I brought in local Pokémon creator @ashleyowq_ to show her own followers around the new shop in its opening week.", campaign: "fastpoke", from: "Fastpoke Mart opening", platform: "tiktok", stat: "29.9K views", link: "https://www.tiktok.com/@ashleyowq_/video/7564607743928093973", file: "", cover: "images/ph-fp-creator.jpg" }
  ],

  /* "My journey": the climbing game. Kimi jumps up, and every big platform is one chapter.
     Chapters go from the bottom (oldest) to the top (newest). To add one, copy a { ... }, block.
     year  = the little flag on the platform
     tag   = the short word written on the platform (keep it under about 12 letters)
     stat  = the number you want people to remember (can be left "") */
  journey: {
    title: "Kimi's climb",
    intro: "Help Kimi climb through my story so far. Every big platform is a new chapter.",
    keys: "Arrow keys to move, Space to jump, M for the menu.",
    touch: "Tap the buttons: the cross moves Kimi, A jumps, B opens the menu.",
    steps: [
      { year: "the start", tag: "Indonesia", title: "Where it starts", org: "Indonesia",
        text: "I grew up in Indonesia, then moved to Singapore for university.", stat: "" },
      { year: "Apr 2024", tag: "SKKU", title: "Korean language programme", org: "Sungkyunkwan University, Seoul",
        text: "A term studying Korean in Seoul, April to July. It came in handy later for Korean brands like AJOOMMA.", stat: "Level 2 Korean" },
      { year: "Aug 2024", tag: "NUS", title: "Double degree", org: "National University of Singapore",
        text: "Industrial & Systems Engineering plus Business Administration in Marketing, so I can read the data and write the campaign.", stat: "Engineering + marketing" },
      { year: "Sep 2024", tag: "NUANSA", title: "Director of Publicity", org: "NUANSA Cultural Productions",
        text: "Led a team of 9 on publicity for The Crying Stone, a show based on Indonesian folklore.", stat: "120K+ views on one reel, 850 in the audience" },
      { year: "Jan 2025", tag: "Third Spaces", title: "Content Strategist", org: "Third Spaces Marketing",
        text: "Ran campaigns for 5 F&B brands and made the Blind Date in CBD series for AJOOMMA Korean BBQ.", stat: "4.4M views on one episode" },
      { year: "May 2025", tag: "Shopee", title: "Regional Affiliate Marketing Solutions Intern", org: "Shopee",
        text: "Checked affiliate performance month by month across 8 markets and wrote competitor reports.", stat: "8 markets" },
      { year: "Jun 2025", tag: "Strategist", title: "General Strategist", org: "Third Spaces Marketing",
        text: "Looked after 24+ F&B accounts, including Genki Sushi, and mentored 6 content strategists.", stat: "15-20% better client ROI" },
      { year: "Jun 2025", tag: "RC4", title: "Vice House Head", org: "Residential College 4, NUS",
        text: "Ran a house committee of 44 people for big residential events.", stat: "44 people" },
      { year: "Aug 2025", tag: "Coca-Cola", title: "EB2B Operations Intern", org: "Coca-Cola Beverages",
        text: "Grew the Coke Buddy ordering app for business customers, using RFM segmentation.", stat: "18% of inactive accounts back, record 65% monthly users" },
      { year: "Oct 2025", tag: "Fastpoke", title: "Digital Marketer", org: "Fastpoke Mart",
        text: "Ran social media from launch day and partnered with a local creator.", stat: "55,000+ minutes watched in 30 days" },
      { year: "side quest", tag: "Group orders", title: "My own group-order business", org: "Indonesia, China and Korea to Singapore",
        text: "Sourcing, shipping and payments, run by a Telegram bot and an order website I built myself.", stat: "1,400+ buyers" },
      { year: "Dec 2025", tag: "Korea Uni", title: "Data analytics in Python", org: "Korea University, Seoul",
        text: "A winter course in data analytics with Python, taken in Seoul.", stat: "Grade: A+" },
      { year: "May 2026", tag: "Brandstorm", title: "L'Oréal Brandstorm", org: "For Maison Margiela",
        text: "Our team designed a smart perfume device that blends your own scent, with an app for sharing scents.", stat: "1st runner-up, Singapore" },
      { year: "May 2026", tag: "adidas", title: "SEA Omnichannel Activation Intern", org: "adidas Singapore",
        text: "Made visual merchandising moodboards for stores and key accounts like JD, Foot Locker and Zalora, and helped plan collaboration launches such as the Jennie collection.", stat: "" },
      { year: "Jul 2026", tag: "L'Oréal", title: "Category Business Development Intern", org: "L'Oréal Singapore",
        text: "Used sell-out data to find gaps in the market, and worked with commercial and marketing teams on trade presentations.", stat: "" },
      { year: "Jul 2026", tag: "NUANSA", title: "External Affairs Project Director", org: "NUANSA Cultural Productions",
        text: "Leading 5 teams: corporate relations, sales and ticketing, creative design, content and media, and technical.", stat: "5 teams" },
      { year: "Sep 2026", tag: "Trafigura", title: "International Trading Case Competition", org: "NTU x Trafigura",
        text: "A trading case competition run by NTU's International Trading Club with Trafigura, in a team of four.", stat: "Top 16" },
      { year: "Jan 2027", tag: "HKU", title: "Exchange semester", org: "The University of Hong Kong",
        text: "A semester in Hong Kong, January to May 2027. Free for a full-time internship right after.", stat: "Free from late May 2027" }
    ],

    // The very top platform
    end: {
      tag: "your team?",
      title: "Next stop: summer 2027",
      text: "I'm looking for a full-time internship from late May to mid-August 2027, in fashion, luxury, beauty, entertainment or brand marketing."
    },
    // Little stars to collect on the way up, one skill each
    skills: ["Content creation", "Social media strategy", "Data analysis (Python)", "Team leadership",
             "Visual merchandising", "Mandarin (HSK 6)", "Korean (learning)", "Building Telegram bots"]
  },

  about: {
    photo: "images/me.jpg",
    text: [
      "I grew up in Indonesia and moved to Singapore for university. I study Industrial & Systems Engineering and Marketing at NUS, so I like a good spreadsheet as much as a good campaign.",
      "I've worked at L'Oréal, adidas, Shopee and Coca-Cola, and made content that reached millions of people. Away from work I design shirts and Instagram feeds, learn Korean and run group orders."
    ],
    places: ["Jakarta", "Singapore", "Seoul", "Hong Kong"],
    languages: ["English", "Bahasa Indonesia", "Mandarin (HSK 6)", "Malay", "Korean (learning)"],
    lookingFor: "Summer 2027 internships in fashion, luxury, beauty, entertainment and brand marketing."
  }
};

/* On phones and tablets, the hints say "tap" instead of "click" (you can keep writing "click" above) */
(function () {
  if (!matchMedia('(pointer: coarse)').matches || !window.SITE) return;
  const swap = v => typeof v === 'string' ? v.replace(/\bclick(s|ed|ing)?\b/g, 'tap$1').replace(/\bClick(s|ed|ing)?\b/g, 'Tap$1')
    : Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v;
  ['kimi', 'fun', 'stickerBook', 'stars'].forEach(k => { if (window.SITE[k]) window.SITE[k] = swap(window.SITE[k]); });
})();
