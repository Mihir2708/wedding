/**
 * siteContent.js — Single source of truth for all wedding content.
 *
 * Sections marked [PLACEHOLDER] need real content from the couple/family.
 * Replace placeholder values before launch; do NOT hardcode these in components.
 */

const siteContent = {
  /* ─────────────────── Meta ─────────────────── */
  meta: {
    title: "Devansh weds Saanvi — Kailash Union",
    description:
      "Together with their families, joyfully invite you to witness the sacred union of Devansh Sharma & Saanvi Deshpande. 18–20 February 2027 · Devprayag Valley, Uttarakhand.",
    ogImage: "/images/raw/himalaya.jpg", // [PLACEHOLDER] replace with custom OG image
  },

  /* ─────────────────── Couple ─────────────────── */
  couple: {
    groom: {
      firstName: "Devansh",
      lastName: "Sharma",
      fullName: "Devansh Sharma",
      familyLabel: "Groom's Family",
      description: "Beloved son of", // [PLACEHOLDER] personalise if needed
      parents: "Shri Rajeshwar Sharma & Smt. Vandana Sharma",
      location: "Jaipur, Rajasthan",
    },
    bride: {
      firstName: "Saanvi",
      lastName: "Deshpande",
      fullName: "Saanvi Deshpande",
      familyLabel: "Bride's Family",
      description: "Beloved daughter of",
      parents: "Shri Milind Deshpande & Smt. Apurna Deshpande",
      location: "Pune, Maharashtra",
    },
  },

  /* ─────────────────── Wedding ─────────────────── */
  wedding: {
    dateDisplay: "Saturday, 20 February 2027",
    dateRange: "18–20 February 2027",
    countdownTarget: "2027-02-18T09:00:00+05:30", // Muhurat start IST
    venueShort: "Devprayag Valley, Uttarakhand",
    sanskritInvocation: "॥ श्री महादेवाय नमः ॥",
    invitationLine:
      "Together with their families, joyfully invite you to witness",
    scrollHint: "Scroll to Begin",
  },

  /* ─────────────────── Blessings / Intro ─────────────────── */
  blessings: {
    sanskritShloka: {
      devanagari:
        "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      english:
        '"O Lord of boundless radiance, remove every obstacle and shower grace upon every step of this sacred journey."',
      attribution: "Invoking the eternal bond of Lord Shiva & Mata Parvati",
    },
    headline: "With Warm Hearts & Family Blessings",
    smokePreamble: "॥ शिव-शक्ति सनातन बंधन ॥",
    subLabel: "The Eternal Grace",
  },

  /* ─────────────────── Events ─────────────────── */
  events: {
    headline: "A Journey of Celebration",
    subline:
      "Three serene winter days of sacred chants, music, marigold warmth, and mountain twilight.",
    sanskritLabel: "॥ शुभ विवाह कार्यक्रम ॥",
    days: [
      { label: "All Ceremonies", value: "all" },
      { label: "Day I · 18 Feb", value: "day1" },
      { label: "Day II · 19 Feb", value: "day2" },
      { label: "Day III · 20 Feb", value: "day3" },
    ],
    ceremonies: [
      {
        id: "swagat",
        numeral: "I",
        day: "day1",
        date: "Thursday, 18 February 2027",
        name: "Swagat & Rudra Abhishek",
        time: "04:30 PM – 06:30 PM",
        venue: "Alaknanda Stone Courtyard",
        description:
          "Traditional mountain welcome with warm kahwa, rose petals, and sacred evening prayers invoking Lord Mahadev's grace.",
        colorName: "Ivory & Antique Gold",
        colorHex: "#f5ede0",
        isHighlighted: false,
      },
      {
        id: "deepotsav",
        numeral: "II",
        day: "day1",
        date: "Thursday, 18 February 2027",
        name: "Deepotsav & Starlight Sangeet",
        time: "07:30 PM onwards",
        venue: "Lantern Terrace Pavilion",
        description:
          "An enchanting twilight evening of live classical fusion, family dances, glowing sky lanterns, and Himalayan feasts.",
        colorName: "Midnight Indigo & Shimmer",
        colorHex: "#1a2d6b",
        isHighlighted: false,
      },
      {
        id: "haldi",
        numeral: "III",
        day: "day2",
        date: "Friday, 19 February 2027",
        name: "Haldi — Sun & Marigold",
        time: "10:00 AM – 12:30 PM",
        venue: "Sunil Cedar Lawn",
        description:
          "Morning laughter beneath sunlit pines, fragrant marigold showers, dhol rhythms, and blessings painted in golden turmeric.",
        colorName: "Saffron & Mustard Yellow",
        colorHex: "#e8970a",
        isHighlighted: false,
      },
      {
        id: "mehendi",
        numeral: "IV",
        day: "day2",
        date: "Friday, 19 February 2027",
        name: "Mehendi & Folk Baithak",
        time: "03:30 PM – 06:00 PM",
        venue: "Alpine Mirror Deck",
        description:
          "Intricate henna artistry beside the mountain lake with live acoustic bansuri, artisanal chai, and sunset photo stories.",
        colorName: "Emerald & Sage Green",
        colorHex: "#2d6b4a",
        isHighlighted: false,
      },
      {
        id: "pheras",
        numeral: "V",
        day: "day3",
        date: "Saturday, 20 February 2027",
        name: "Royal Baraat, Varmala & Pheras",
        time: "04:30 PM Baraat · 06:15 PM Pheras",
        venue: "Kailash Stone Mandap by the Lake",
        description:
          "As twilight kisses the snow peaks, Devansh and Saanvi exchange fragrant varmalas and take the seven eternal vows beside sacred fire.",
        colorName: "Crimson, Ivory & Zari Gold",
        colorHex: "#9b1b30",
        isHighlighted: true,
        highlightLabel: "Shubh Muhurat",
      },
      {
        id: "reception",
        numeral: "VI",
        day: "day3",
        date: "Saturday, 20 February 2027",
        name: "Grand Reception & Feast",
        time: "08:30 PM onwards",
        venue: "Starlight Courtyard",
        description:
          "A warm candlelit celebration welcoming the newlyweds with heartfelt toasts, heirloom melodies, and live Sufi melodies.",
        colorName: "Royal Heritage Formal",
        colorHex: "#c9a84c",
        isHighlighted: false,
      },
    ],
  },

  /* ─────────────────── Story ─────────────────── */
  story: {
    sanskritLabel: "॥ संपर्ते प्रेमास्ति ॥",
    headline: "Two Paths, One Sacred Promise",
    subline:
      "Inspired by the timeless grace of Shiv and Shakti — quiet devotion, laughter, and choosing each other every day.",
    quote:
      '"From a fleeting mountain conversation to forever beneath the stars."',
    image: "/images/raw/lake.jpg", // [PLACEHOLDER] replace with couple garland-exchange photo
    imageAlt:
      "Devansh and Saanvi exchanging flower garlands against a Himalayan backdrop", // [PLACEHOLDER]
  },

  /* ─────────────────── Gallery ─────────────────── */
  gallery: {
    headline: "Moments That Led Here", // [PLACEHOLDER] optional headline
    hint: "Tap any photograph to view closer",
    photos: [
      {
        id: "first-meeting",
        season: "Autumn 2022",
        title: "The First Meeting",
        image: "/images/raw/peaks.jpg", // [PLACEHOLDER] replace with actual couple photo
        alt: "Devansh and Saanvi at their first meeting in the mountains", // [PLACEHOLDER]
        rotation: "-rotate-2",
      },
      {
        id: "sacred-promise",
        season: "Winter 2023",
        title: "The Sacred Promise",
        image: "/images/raw/sunset.jpg", // [PLACEHOLDER] replace with engagement photo
        alt: "The sacred promise — Devansh and Saanvi at their engagement", // [PLACEHOLDER]
        rotation: "rotate-1",
      },
      {
        id: "forever-begins",
        season: "February 2027",
        title: "Our Forever Begins",
        image: "/images/raw/snow.jpg", // [PLACEHOLDER] replace with pre-wedding photo
        alt: "Devansh and Saanvi — the beginning of forever", // [PLACEHOLDER]
        rotation: "-rotate-1",
      },
    ],
  },

  /* ─────────────────── Venue ─────────────────── */
  venue: {
    sanskritLabel: "॥ विवाह स्थल ॥",
    headline: "The Sacred Setting",
    name: "Rudraksh Van Heritage Retreat",
    addressLines: [
      "Kailash Ridge Road, Byasi",
      "Devprayag Valley, Tehri Garhwal",
      "Uttarakhand 249192, India",
    ],
    nearestAirport: "Jolly Grant Airport, Dehradun (52 km · ~1 hr 35 min)",
    nearestStation: "Yog Nagari Rishikesh (28 km · ~55 min)",
    hospitality:
      "Private hilltop shuttles run from Rishikesh & Dehradun on 18 Feb",
    weatherNote: "Crisp Himalayan evenings (8°C–18°C) — bring a warm pashmina",
    googleMapsUrl:
      "https://www.google.com/maps/search/Byasi+Devprayag+Uttarakhand", // [PLACEHOLDER] exact pin URL
    backgroundImage: "/images/raw/annapurna.jpg",
    backgroundAlt: "Himalayan temple landscape at Devprayag Valley",
  },

  /* ─────────────────── Celebration / Dress Code ─────────────────── */
  celebration: {
    sanskritLabel: "॥ दीपोत्सव व परिधान ॥",
    headline: "Evenings of Lanterns & Joy",
    description:
      "Dress in warm heirloom weaves, breathable silks, and layers made for dancing under crisp mountain skies.",
    colors: [
      { name: "Midnight", hex: "#0a0e1a" },
      { name: "Brass Gold", hex: "#c9a84c" },
      { name: "Vermilion", hex: "#c0392b" },
      { name: "Emerald", hex: "#1a6b4a" },
      { name: "Marigold", hex: "#e8970a" },
      { name: "Ivory", hex: "#fdf8f0" },
    ],
    hashtagLabel: "Share your moments with us",
    hashtag: "#DevSaanviKiShadi",
    backgroundImage: "/images/raw/fall1.jpg",
    backgroundAlt: "Marigold garlands and diyas at the wedding celebration",
  },

  /* ─────────────────── RSVP ─────────────────── */
  rsvp: {
    deadline: "25 January 2027",
    headline: "Confirm Your Presence",
    subline:
      "Your presence and blessings are the greatest gift we could wish for.",
    attendanceOptions: ["Joyfully Attending", "Sending Blessings"],
    dietaryOptions: [
      "Pure Vegetarian",
      "Vegetarian with Egg",
      "Non-Vegetarian",
      "Jain",
    ],
    eventCheckboxes: [
      { id: "sangeet", label: "Day I · Sangeet" },
      { id: "haldi-mehendi", label: "Day II · Haldi & Mehendi" },
      { id: "wedding-feast", label: "Day III · Wedding & Feast" },
    ],
    wishesPlaceholder:
      "Share a blessing, song request or arrival detail…",
    contactEmail: "[PLACEHOLDER] — add RSVP receiving email here",
  },

  /* ─────────────────── Closing / Countdown ─────────────────── */
  closing: {
    sanskritLabel: "॥ शुभ मुहूर्त प्रतीक्षा ॥",
    headline: "The Countdown to Forever Begins",
    coupleNames: "Devansh & Saanvi",
    dateRange: "18–20 February 2027",
    venueShort: "Devprayag Valley",
    hashtag: "#DevSaanviKiShadi",
    familyLine: "With love from the Sharma & Deshpande Families",
    backgroundImage: "/images/raw/himalaya.jpg",
    backgroundAlt: "Himalayan panorama at dawn, Devprayag Valley",
  },

  /* ─────────────────── Navigation ─────────────────── */
  nav: {
    logo: "D&S",
    logoSub: "KAILASH UNION",
    links: [
      { label: "Blessings", href: "#blessings" },
      { label: "Events", href: "#events" },
      { label: "Story", href: "#story" },
      { label: "Venue", href: "#venue" },
      { label: "Celebration", href: "#celebration" },
    ],
    rsvpLabel: "RSVP",
    rsvpHref: "#rsvp",
  },
};

export default siteContent;
