/**
 * siteContent.js: the single source of truth for all wedding content.
 *
 * HOW TO EDIT
 * - Text inside [square brackets] is a placeholder. Replace it, brackets included.
 * - Dates use "YYYY-MM-DD" and times use 24-hour "HH:MM" (Indian time). The site
 *   turns them into Gujarati, e.g. "19:30" becomes "સાંજે ૭:૩૦ વાગ્યે".
 * - Leave a date, time, image or link as null until it is confirmed. The site
 *   then shows a polite "to be announced" line instead of a wrong detail.
 * - Run `npm run check:content` to list the placeholders still to fill in.
 */

const siteContent = {
  /* ─────────── Search engines and link previews ─────────── */
  meta: {
    title: "શુભ લગ્ન નિમંત્રણ",
    description:
      "અમારા આંગણે આવેલા શુભ લગ્નપ્રસંગે આપને સહપરિવાર પધારવા ભાવભર્યું નિમંત્રણ.",
    ogImage: null, // e.g. "/images/share.jpg" (1200×630)
  },

  /* ─────────── Wedding day ─────────── */
  wedding: {
    date: null, // "YYYY-MM-DD"
    time: null, // "HH:MM", the muhurat; the countdown runs to this moment
    dateFallback: "શુભ તારીખ ટૂંક સમયમાં જણાવીશું",
    timeFallback: "સમય ટૂંક સમયમાં જણાવીશું",
  },

  /* ─────────── Bride and groom ─────────── */
  couple: {
    kicker: "નવદંપતી",
    title: "વર અને કન્યા",
    subtitle: "બે પરિવારના સંસ્કાર અને સ્નેહથી ઊછરેલાં બે હૈયાં, હવે એક નવી સફરે.",
    joiner: "અને",
    bride: {
      role: "કન્યા",
      honorific: "ચિ.",
      name: "[કન્યાનું નામ]",
      relation: "સુપુત્રી",
      parents: "શ્રીમતી [માતાનું નામ] અને શ્રી [પિતાનું નામ]",
      hometown: "[કન્યાનું વતન]",
      about: "[કન્યા વિશે બે-ત્રણ વાક્યનો પરિચય અહીં લખો.]",
      photo: null,
      photoAlt: "કન્યાની તસવીર",
    },
    groom: {
      role: "વર",
      honorific: "ચિ.",
      name: "[વરનું નામ]",
      relation: "સુપુત્ર",
      parents: "શ્રીમતી [માતાનું નામ] અને શ્રી [પિતાનું નામ]",
      hometown: "[વરનું વતન]",
      about: "[વર વિશે બે-ત્રણ વાક્યનો પરિચય અહીં લખો.]",
      photo: null,
      photoAlt: "વરની તસવીર",
    },
  },

  /* ─────────── Opening sequence ─────────── */
  opening: {
    loading: "શુભ ઘડીની તૈયારી થઈ રહી છે",
    invocation: "॥ શ્રી ગણેશાય નમઃ ॥",
    line: "રાજમહેલના આંગણે, એક નવી શરૂઆત",
    cta: "લગ્ન આમંત્રણ ખોલો",
    skip: "સીધા આમંત્રણ પર જાઓ",
  },

  /* ─────────── Hero ─────────── */
  hero: {
    invocation: "॥ શ્રી ગણેશાય નમઃ ॥",
    title: "શુભ વિવાહ",
    line: "બે હૈયાં, બે પરિવાર અને એક પવિત્ર બંધન",
    primaryCta: "આમંત્રણ વાંચો",
    secondaryCta: "હાજરી જણાવો",
    scrollHint: "નીચે સરકાવો",
  },

  /* ─────────── Date window ─────────── */
  saveTheDate: {
    kicker: "મંગલ મુહૂર્ત",
    title: "શુભ દિવસ",
  },

  /* ─────────── Invitation card ─────────── */
  invitation: {
    kicker: "મંગલ નિમંત્રણ",
    title: "ભાવભર્યું આમંત્રણ",
    coverTitle: "શુભ લગ્ન",
    openLabel: "કંકોતરી ખોલો",
    closeLabel: "કંકોતરી બંધ કરો",
    greeting: "સ્નેહી સ્વજનશ્રી,",
    paragraphs: [
      "પરમકૃપાળુ પરમાત્માની અસીમ કૃપા અને વડીલોના આશીર્વાદથી અમારા આંગણે શુભ લગ્નનો મંગલ અવસર આવ્યો છે.",
      "આ પાવન પ્રસંગે નવદંપતીને આશીર્વાદ આપવા આપ સહપરિવાર પધારો એવું અમારું હૃદયપૂર્વકનું નિમંત્રણ છે.",
      "આપની હાજરી અમારા આનંદને અનેકગણો વધારશે.",
    ],
    signoffLabel: "નિમંત્રક",
    signoff: "[નિમંત્રક પરિવારનું નામ]",
    // Gold leaf on the second page, rubbed away to show the day and time.
    leaf: {
      title: "શુભ મુહૂર્ત",
      hint: "સોનેરી વરખ પર આંગળી ફેરવો",
      reveal: "વરખ હટાવો",
      welcome: "આપની પ્રતીક્ષામાં",
    },
  },

  /* ─────────── Our story (photo gallery merged in) ─────────── */
  story: {
    kicker: "અમારી વાત",
    title: "પ્રેમથી પરિણય સુધી",
    subtitle: "નાની નાની ક્ષણોમાંથી ગૂંથાયેલી અમારી સફર.",
    previous: "પાછલી તસવીર",
    next: "આગલી તસવીર",
    milestones: [
      {
        id: "meeting",
        period: "[સમયગાળો]",
        title: "પહેલી મુલાકાત",
        text: "[પહેલી મુલાકાતની વાત અહીં લખો.]",
        image: null,
        imageAlt: "પહેલી મુલાકાતની તસવીર",
      },
      {
        id: "friendship",
        period: "[સમયગાળો]",
        title: "મૈત્રીથી પ્રેમ",
        text: "[મૈત્રી ક્યારે પ્રેમ બની તેની વાત અહીં લખો.]",
        image: null,
        imageAlt: "સાથે વિતાવેલી ક્ષણની તસવીર",
      },
      {
        id: "engagement",
        period: "[સમયગાળો]",
        title: "સગાઈ",
        text: "[સગાઈના દિવસની વાત અહીં લખો.]",
        image: null,
        imageAlt: "સગાઈની તસવીર",
      },
      {
        id: "forever",
        period: "[સમયગાળો]",
        title: "સાત જન્મનો સાથ",
        text: "[નવી શરૂઆત વિશેની લાગણી અહીં લખો.]",
        image: null,
        imageAlt: "વર અને કન્યાની સાથેની તસવીર",
      },
    ],
  },

  /* ─────────── Ceremonies ─────────── */
  events: {
    kicker: "માંગલિક પ્રસંગો",
    title: "ઉત્સવની રૂપરેખા",
    subtitle: "દરેક વિધિમાં પરંપરાની સુવાસ અને આપના સાથનો આનંદ.",
    labels: { date: "તારીખ", time: "સમય", venue: "સ્થળ" },
    // `motif` picks the illustration used on the card.
    items: [
      {
        id: "ganesh-sthapana",
        motif: "kalash",
        name: "ગણેશ સ્થાપના",
        description:
          "વિઘ્નહર્તા શ્રી ગણેશજીની સ્થાપના અને પૂજન સાથે શુભ પ્રસંગનો મંગલ આરંભ.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
      {
        id: "mehndi",
        motif: "mehndi",
        name: "મહેંદી",
        description: "હથેળીમાં ખીલતી મહેંદીની ભાત, લગ્નગીતો અને સખીઓનો કલરવ.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
      {
        id: "haldi",
        motif: "marigold",
        name: "હળદી",
        description: "હળદરનો સોનેરી રંગ, પીઠીની સુગંધ અને વડીલોના હેતભર્યા આશિષ.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
      {
        id: "sangeet",
        motif: "dhol",
        name: "સંગીત સંધ્યા",
        description: "ગીત, ગરબા અને નૃત્યના તાલે બંને પરિવારનો આનંદોત્સવ.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
      {
        id: "jaan",
        motif: "toran",
        name: "જાન આગમન",
        description: "ઢોલ અને શરણાઈના સૂર સાથે જાનનું સામૈયું અને ભાવભર્યું સ્વાગત.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
      {
        id: "lagna-vidhi",
        motif: "mandap",
        name: "લગ્નવિધિ",
        description:
          "અગ્નિની સાક્ષીએ હસ્તમેળાપ, મંગળફેરા અને સપ્તપદીના પવિત્ર સંસ્કાર.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
        highlight: "શુભ મુહૂર્ત",
      },
      {
        id: "ashirwad",
        motif: "lotus",
        name: "શુભ આશીર્વાદ",
        description: "નવદંપતીને આશીર્વાદ આપવાનો અવસર અને સહુ સાથે પ્રીતિભોજન.",
        date: null,
        time: null,
        venue: "[સ્થળનું નામ]",
      },
    ],
  },

  /* ─────────── Countdown ─────────── */
  countdown: {
    kicker: "શુભ ઘડીની રાહ",
    title: "મંગલ ઘડી નજીક આવી રહી છે",
    units: { days: "દિવસ", hours: "કલાક", minutes: "મિનિટ", seconds: "સેકન્ડ" },
    // Shown while wedding.date is null, so nobody mistakes the sample for real.
    sample: "આ નમૂનાની ગણતરી છે. લગ્નની તારીખ નક્કી થતાં સાચી ગણતરી શરૂ થશે.",
    finished: "શુભ ઘડી આવી પહોંચી છે",
  },

  /* ─────────── Venue ─────────── */
  venue: {
    kicker: "લગ્નસ્થળ",
    title: "પધારો અમારે આંગણે",
    name: "[લગ્નસ્થળનું નામ]",
    addressLines: ["[સરનામું]", "[શહેર, રાજ્ય અને પિન કોડ]"],
    travelNote: "[રેલવે સ્ટેશન કે વિમાનમથકથી આવવાની માહિતી]",
    mapsUrl: null, // Google Maps share link
    directionsLabel: "રસ્તો જુઓ",
    directionsPending: "નકશાની લિંક ટૂંક સમયમાં ઉમેરીશું",
  },

  /* ─────────── Family and blessings ─────────── */
  family: {
    kicker: "સ્નેહીજનો",
    title: "પરિવારના આશીર્વાદ",
    message:
      "વડીલોના આશિષ અને સ્વજનોના સ્નેહથી જ દરેક શુભ કાર્ય સંપૂર્ણ બને છે. અમારા બંને પરિવાર આપના આગમનની આતુરતાથી રાહ જુએ છે.",
    sides: [
      {
        id: "bride",
        title: "કન્યા પક્ષ",
        members: [
          { relation: "દાદા-દાદી", names: "[દાદા-દાદીનાં નામ]" },
          { relation: "માતા-પિતા", names: "[માતા-પિતાનાં નામ]" },
          { relation: "ભાઈ-બહેન", names: "[ભાઈ-બહેનનાં નામ]" },
        ],
      },
      {
        id: "groom",
        title: "વર પક્ષ",
        members: [
          { relation: "દાદા-દાદી", names: "[દાદા-દાદીનાં નામ]" },
          { relation: "માતા-પિતા", names: "[માતા-પિતાનાં નામ]" },
          { relation: "ભાઈ-બહેન", names: "[ભાઈ-બહેનનાં નામ]" },
        ],
      },
    ],
  },

  /* ─────────── RSVP (sent through WhatsApp) ─────────── */
  rsvp: {
    // Country code + number, digits only, e.g. Indian numbers start with 91.
    // While this is null the form explains that replies are not open yet.
    whatsappNumber: null,
    maxGuests: 10,
    kicker: "આપની હાજરી",
    title: "પધારશો ને?",
    subtitle: "આપના આગમનની જાણ કરશો તો આપનું સ્વાગત વધુ સારી રીતે કરી શકીશું.",
    fields: {
      name: { label: "આપનું નામ", hint: "આપનું પૂરું નામ લખો" },
      guests: {
        label: "કેટલા સભ્યો પધારશે?",
        decrease: "એક સભ્ય ઓછો કરો",
        increase: "એક સભ્ય ઉમેરો",
      },
      attendance: {
        label: "આપ પધારી શકશો?",
        yes: "હા, જરૂર પધારીશું",
        no: "માફ કરશો, નહીં આવી શકીએ",
      },
      message: { label: "શુભેચ્છા સંદેશ (મરજિયાત)", hint: "નવદંપતી માટે બે શબ્દ" },
    },
    submit: "વોટ્સએપ પર જવાબ મોકલો",
    errors: {
      name: "કૃપા કરીને આપનું નામ લખો.",
      attendance: "કૃપા કરીને આપ પધારશો કે નહીં તે જણાવો.",
      guests: "કૃપા કરીને સભ્યોની સંખ્યા પસંદ કરો.",
      notConfigured:
        "જવાબ મોકલવાની સુવિધા હજી શરૂ થઈ નથી. થોડા સમય પછી ફરી પ્રયત્ન કરશો.",
      popupBlocked: "વોટ્સએપ ખૂલી શક્યું નહીં. નીચેની લિંક પર ફરી પ્રયત્ન કરો.",
    },
    // Shown only after WhatsApp has been opened. Sending is still up to the guest.
    opened:
      "વોટ્સએપમાં આપનો સંદેશ તૈયાર છે. ત્યાં મોકલો બટન દબાવશો એટલે આપનો જવાબ અમને મળી જશે.",
    retry: "વોટ્સએપ ફરી ખોલો",
    whatsapp: {
      heading: "લગ્ન આમંત્રણનો જવાબ",
      name: "નામ",
      attendance: "હાજરી",
      guests: "સભ્યોની સંખ્યા",
      message: "શુભેચ્છા સંદેશ",
    },
  },

  /* ─────────── Final blessing ─────────── */
  blessing: {
    kicker: "શુભમ્ ભવતુ",
    title: "આપના આશીર્વાદ એ જ અમારી સાચી ભેટ",
    message:
      "આપના સ્નેહ અને સાથ માટે હૃદયપૂર્વક આભાર. આ મંગલ અવસરે આપને મળવાની અમે આતુરતાથી રાહ જોઈએ છીએ.",
    signoff: "સ્નેહ સહ, બંને પરિવાર",
  },

  /* ─────────── Navigation and controls ─────────── */
  nav: {
    label: "મુખ્ય સૂચિ",
    brand: "શુભ વિવાહ",
    home: "શરૂઆત પર પાછા જાઓ",
    open: "સૂચિ ખોલો",
    close: "સૂચિ બંધ કરો",
    skipToContent: "મુખ્ય લખાણ પર જાઓ",
    links: [
      { label: "આમંત્રણ", href: "#invitation" },
      { label: "પરિવાર", href: "#family" },
      { label: "અમારી વાત", href: "#story" },
      { label: "પ્રસંગો", href: "#events" },
      { label: "સ્થળ", href: "#venue" },
    ],
    cta: { label: "હાજરી જણાવો", href: "#rsvp" },
  },

  music: {
    src: null, // e.g. "/audio/shehnai.mp3"
    play: "સંગીત શરૂ કરો",
    pause: "સંગીત બંધ કરો",
  },
};

export default siteContent;
