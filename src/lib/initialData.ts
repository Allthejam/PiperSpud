import { 
  BookingEvent, 
  Review, 
  SocialPost, 
  ChatMessage, 
  ChatSession,
  QuickResponse,
  NotificationItem, 
  EditableCmsBlock, 
  BagpipeTune,
  SeoPageConfig,
  ForumCategoryItem,
  SocialMediaLinks,
  ServicePackage,
  TravelExpensesConfig,
  MailingContact,
  EmailCampaign,
  AdminUserRecord,
  UserRecord,
  UserPermissions,
  FaqItem,
  GalleryItem,
  PricingConfig,
  AudioConfig,
  PartnerItem,
  AttireItem,
  VideoItem,
  BlogPost,
  UserRole,
  ModuleAccessLevel,
  ModulePermissions
} from '@/types/spud';

export interface AdminModuleMeta {
  id: keyof ModulePermissions;
  tabId: string;
  label: string;
  group: 'Diary & Bookings' | 'Communications & Clients' | 'Content & Media' | 'Highland Services' | 'System, SEO & Security';
  description: string;
}

export const ALL_ADMIN_MODULES: AdminModuleMeta[] = [
  // 1. Diary & Bookings
  { id: 'dashboard', tabId: 'dashboard', label: 'Executive Dashboard', group: 'Diary & Bookings', description: 'Real-time booking revenue, KPI summaries & performance' },
  { id: 'bookings', tabId: 'bookings', label: 'Booking Approvals & Deposits', group: 'Diary & Bookings', description: 'Approve, modify and manage wedding & event bookings and deposits' },
  { id: 'diary', tabId: 'diary', label: 'Interactive Master Diary', group: 'Diary & Bookings', description: 'Live event calendar, date slots & travel scheduling' },
  { id: 'till', tabId: 'till', label: 'Highland Event Till & POS', group: 'Diary & Bookings', description: 'Point-of-Sale mobile till, instant QR charges & PayPal sync' },
  { id: 'crm', tabId: 'crm', label: 'Client CRM & Directory', group: 'Diary & Bookings', description: 'Client contact database, event history & booking sync' },
  { id: 'travelExpenses', tabId: 'travel-expenses', label: 'Travel & Additional Expenses', group: 'Diary & Bookings', description: 'Mileage reimbursement rates, overnight stays & island surcharges' },

  // 2. Communications & Clients
  { id: 'mailingList', tabId: 'mailing-list', label: 'Mailing List & Newsletters', group: 'Communications & Clients', description: 'Broadcast studio, Brevo email campaigns & opt-outs' },
  { id: 'emailTemplates', tabId: 'email-templates', label: 'Brevo Email Templates', group: 'Communications & Clients', description: 'Transactional emails, deposit confirmations & reminders' },
  { id: 'messages', tabId: 'messages', label: 'Live Chat & Message Center', group: 'Communications & Clients', description: 'Client direct messages, quick responses & online status' },
  { id: 'reviews', tabId: 'reviews', label: 'Client Review Moderation', group: 'Communications & Clients', description: 'Customer testimonials, 5-star ratings & Google reviews' },

  // 3. Content & Media
  { id: 'blog', tabId: 'blog', label: "Spud's Blog & Video Studio", group: 'Content & Media', description: 'Highland stories, castle performance recaps & YouTube videos' },
  { id: 'marketing', tabId: 'marketing', label: 'Marketing & Poster Studio', group: 'Content & Media', description: 'Create A4/A5 print posters, Facebook graphics, QR codes & UK/USA campaigns' },
  { id: 'gallery', tabId: 'gallery', label: 'Photo & Event Gallery', group: 'Content & Media', description: 'Upload, tag and organize high-res performance photos' },
  { id: 'tunes', tabId: 'tunes', label: 'Bagpipe Tunes & Jukebox', group: 'Content & Media', description: 'Audio recordings, ceremony tunes & audio sampler' },
  { id: 'videos', tabId: 'videos', label: 'Meet Spud Video Hub', group: 'Content & Media', description: 'Featured performance video playlists & speaking clips' },
  { id: 'cms', tabId: 'cms', label: 'In-Page Visual Pencil CMS', group: 'Content & Media', description: 'Live visual text & image editor for public pages' },

  // 4. Highland Services
  { id: 'services', tabId: 'services', label: 'Services, Pricing & POA Studio', group: 'Highland Services', description: 'Wedding packages, gala performances & pricing models' },
  { id: 'attire', tabId: 'attire', label: 'Tartan & Attire Studio', group: 'Highland Services', description: 'Full No. 1 Dress, Fraser Tartan & kiltwear catalog' },
  { id: 'partners', tabId: 'partners', label: 'Partners & Ecosystem', group: 'Highland Services', description: 'Castle venues, celebrants, kiltmakers & directory links' },
  { id: 'faqs', tabId: 'faqs', label: 'FAQ Knowledgebase', group: 'Highland Services', description: 'Scottish bagpipe Q&As, rich text answers & home display' },
  { id: 'forum', tabId: 'forum', label: 'Community Forum Control', group: 'Highland Services', description: 'Discussion moderation, categories & Highland topics' },

  // 5. System, SEO & Security
  { id: 'seo', tabId: 'seo', label: 'SEO & Meta Studio', group: 'System, SEO & Security', description: 'Meta titles, OpenGraph previews & Google search indexing' },
  { id: 'analytics', tabId: 'analytics', label: 'Google Analytics & Traffic', group: 'System, SEO & Security', description: 'Real-time visitors, pageviews & audience acquisition' },
  { id: 'socialLinks', tabId: 'social-links', label: 'Social Media Links', group: 'System, SEO & Security', description: 'Facebook, Instagram, YouTube & social integrations' },
  { id: 'security', tabId: 'security', label: 'Admin Team & Security Control', group: 'System, SEO & Security', description: 'Firestore users, permissions & team access control' },
  { id: 'notifications', tabId: 'notifications', label: 'Notification Center', group: 'System, SEO & Security', description: 'System alerts, new bookings & audit logs' },
  { id: 'guide', tabId: 'guide', label: "Spud's User Manual & Guide", group: 'System, SEO & Security', description: 'Documentation, workflows & step-by-step instructions' }
];

const allModulesFullEdit: ModulePermissions = ALL_ADMIN_MODULES.reduce((acc, m) => {
  acc[m.id] = 'edit';
  return acc;
}, {} as ModulePermissions);

const editorDefaultModules: ModulePermissions = ALL_ADMIN_MODULES.reduce((acc, m) => {
  if (['blog', 'gallery', 'tunes', 'videos', 'cms', 'attire', 'faqs', 'services'].includes(m.id)) {
    acc[m.id] = 'edit';
  } else if (['security', 'analytics'].includes(m.id)) {
    acc[m.id] = 'none';
  } else {
    acc[m.id] = 'view';
  }
  return acc;
}, {} as ModulePermissions);

export const defaultPermissions: Record<UserRole, UserPermissions> = {
  developer: {
    canManageBookings: true,
    canEditTunes: true,
    canEditCms: true,
    canManageSecurity: true,
    canChat: true,
    modules: { ...allModulesFullEdit }
  },
  owner: {
    canManageBookings: true,
    canEditTunes: true,
    canEditCms: true,
    canManageSecurity: true,
    canChat: true,
    modules: { ...allModulesFullEdit }
  },
  admin: {
    canManageBookings: true,
    canEditTunes: true,
    canEditCms: true,
    canManageSecurity: false,
    canChat: true,
    modules: { ...allModulesFullEdit, security: 'view' }
  },
  editor: {
    canManageBookings: false,
    canEditTunes: true,
    canEditCms: true,
    canManageSecurity: false,
    canChat: false,
    modules: { ...editorDefaultModules }
  }
};

export const initialUsers: UserRecord[] = [
  {
    id: 'user-spud',
    email: 'piperspud@gmail.com',
    name: 'Spud The Piper',
    displayName: 'Spud The Piper',
    role: 'owner',
    isOnline: false,
    status: 'offline',
    addedAt: '2026-09-01T00:00:00.000Z',
    lastActive: '2026-09-27T12:00:00.000Z',
    permissions: defaultPermissions.owner
  }
];

export const initialAdminWhitelist: UserRecord[] = initialUsers;

export const initialBookings: BookingEvent[] = [];

export const initialReviews: Review[] = [
  {
    id: 'rev-5',
    authorName: 'Willem van den Berg (Amsterdam, NL)',
    eventType: 'Highland Bagpipe Experience (Loch Lomond Lodge)',
    rating: 5,
    date: 'September 2026',
    comment: 'Six of us rented a lodge in Scotland and booked Spud for a private Highland Bagpipe Experience. It was by far the highlight of our entire trip! Spud brought practice chanters, taught us how to play the scale, and let us all have a go at the big pipes. Unbelievable fun, huge laughs, and great stories. Truly the cutest piper this side of the Great Wall of China! Bedankt Spud!',
    photoUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    isFeatured: true,
    location: 'Loch Lomond Holiday Rental'
  },
  {
    id: 'rev-1',
    authorName: 'Catriona & Jamie Robertson',
    eventType: 'Wedding at Stirling Castle',
    rating: 5,
    date: 'August 2026',
    comment: 'Spud was the absolute highlight of our wedding! His presence, warmth, and masterful piping brought tears of joy to our guests. From welcoming everyone at the gates to piping us into the reception in full No. 1 dress, he was unforgettable. Worth every single penny!',
    photoUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    isFeatured: true,
    location: 'Stirling Castle, Scotland'
  },
  {
    id: 'rev-2',
    authorName: 'Scottish Wedding Directory',
    eventType: 'Industry Award Citation',
    rating: 5,
    date: 'Annual Awards',
    comment: 'Spud the Piper is one of the wedding industry\'s best known characters. Couples were simply bowled over by his obvious musicianship and highly toned performance skills.',
    photoUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    isFeatured: true,
    location: 'Voted Best Scottish Wedding Entertainer'
  },
  {
    id: 'rev-3',
    authorName: 'Gordon & Aileen Stewart',
    eventType: 'Golden Wedding Anniversary',
    rating: 5,
    date: 'July 2026',
    comment: 'Having Spud play at our 50th Anniversary was magical. His repertoire of traditional Scottish tunes had everyone singing and tapping their feet. A true Scottish gentleman and extraordinary musician.',
    photoUrl: 'https://images.unsplash.com/photo-1544077960-604201fe74bc?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    isFeatured: true,
    location: 'Aberdeen'
  },
  {
    id: 'rev-4',
    authorName: 'The MacLeod Family',
    eventType: 'Memorial Service',
    rating: 5,
    date: 'June 2026',
    comment: 'Spud performed "Flowers of the Forest" and "Going Home" with such heartfelt dignity and grace. It provided the most touching tribute for our grandfather. We cannot thank him enough.',
    photoUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    isFeatured: false,
    location: 'Inverness'
  }
];

export const initialSocialPosts: SocialPost[] = [];

export const initialQuickResponses: QuickResponse[] = [
  {
    id: 'qr-legal-heritage',
    category: 'Tunes',
    title: 'Repertoire, Copyright & Heritage Response',
    text: "Thanks for getting in touch. The tune directory on our website reflects Spud’s active performance repertoire and helps clients choose their music for weddings, events, and memorials.\n\nThe tunes listed are standard, historic staples of the Scottish piping tradition, and our descriptions and historical notes were drafted independently for educational and promotional use. As historical facts, traditional titles, and public domain melodies belong to the wider piping heritage, we are completely within our rights to showcase our services in this way.\n\nFor any contemporary protected compositions performed live, licensing is managed through standard venue PRS/PPL coverage.\n\nWe wish you all the best with your piping engagements."
  },
  {
    id: 'qr-1',
    category: 'Weddings',
    title: 'Wedding Ceremony & Package Details',
    text: "Failte! I'd be delighted to pipe for your wedding ceremony. Standard coverage includes greeting arriving guests, piping the bridal party down the aisle with Highland Cathedral, leading newlyweds down the aisle, photos, and piping into the wedding breakfast."
  },
  {
    id: 'qr-2',
    category: 'Pricing',
    title: 'Availability & Transparent Rates',
    text: "Aye! I have live availability for your date. Typical investment is £480 for full wedding ceremonies or £650 for castle banquets and evening galas. You can place a provisional hold with a £100 PayPal deposit."
  },
  {
    id: 'qr-3',
    category: 'Travel',
    title: 'Highlands & Islands Travel Policy',
    text: "I travel across all of Scotland, the Highlands, Western Isles, Skye, and internationally worldwide. All journeys include up to 50 miles free return travel from Aviemore, with transparent mileage after."
  },
  {
    id: 'qr-4',
    category: 'Attire',
    title: 'Highland Dress & Tartan Options',
    text: "I can perform in Full No. 1 Feather Bonnet dress with ceremonial plaid, Fraser red clan tartan, Black Watch military green/blue, or Modern Highland Tweed. You can preview all tartans in our Attire Selector on site!"
  },
  {
    id: 'qr-5',
    category: 'Tunes',
    title: 'Custom Tune & Organ Duet Advice',
    text: "Aye! I play all classic Highland anthems (Highland Cathedral, Scotland the Brave, Mairi's Wedding, Caledonia, Outlander Theme). For church organ collaborations, I carry an A=440Hz concert chanter to match organ pitch perfectly!"
  },
  {
    id: 'qr-6',
    category: 'Booking',
    title: 'Provisional Hold & PayPal Deposit',
    text: "To secure your date provisionally, I can send you a formal PayPal deposit invoice right now. Once the £100 deposit is received, your date is 100% locked into my master diary."
  },
  {
    id: 'qr-7',
    category: 'General',
    title: 'Direct Phone / WhatsApp Call',
    text: "Feel free to give me a quick ring or WhatsApp directly on 07793 491367 so we can chat through timings and your exact musical vision!"
  }
];

export const initialChatSessions: ChatSession[] = [];

export const initialChatMessages: ChatMessage[] = [];

export const initialTunes: BagpipeTune[] = [
  // ── 1. PIPING THE BRIDE / PARTNER UP THE AISLE (PROCESSIONAL) ──
  {
    id: 'tune-1',
    title: 'Highland Cathedral',
    category: 'Wedding',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The definitive, grand Scottish wedding processional. Stately, deeply emotive, and spine-tingling as the bride enters the ceremony.',
    funFact: 'Composed in 1982 by German musicians Uli Roever and Michael Korb as a hymn for the pipes, it has become Scotland\'s most beloved wedding aisle anthem.',
    duration: '2:45',
    isPopular: true,
    showOnHomePage: true,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 554.37, 493.88, 440]
  },
  {
    id: 'tune-5',
    title: 'The Skye Boat Song (Outlander Theme)',
    category: 'Wedding',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Choice / Both',
    description: 'The world-famous romantic melody recounting Bonnie Prince Charlie\'s escape over the sea to Skye, and the iconic title theme to Outlander.',
    funFact: 'Adapted as the Outlander title track, this tune is also famously played by the Doctor on his recorder in Doctor Who (1968)!',
    duration: '2:30',
    isPopular: true,
    showOnHomePage: true,
    audioNotes: [440, 554.37, 440, 783.99, 739.99, 659.25, 587.33, 554.37, 440]
  },
  {
    id: 'tune-6',
    title: 'The Rose of Allendale',
    category: 'Wedding',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Scottish Smallpipes',
    description: 'Soulful, heartfelt romantic folk air. Melodic and emotional, offering a uniquely touching and gentle alternative for walking up the aisle.',
    funFact: 'Originally an 1830s folk song immortalized by The Corries, this romantic ballad sings of the maiden who brings calm in every storm.',
    duration: '2:40',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 659.25, 587.33, 554.37, 493.88, 440]
  },
  {
    id: 'tune-7',
    title: 'She Moved Through the Fair',
    category: 'Wedding',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Scottish Smallpipes',
    description: 'Ancient, delicate Celtic slow air with a mystical, ethereal quality. Ideal for intimate castle chapels, gardens, and lochside elopements.',
    funFact: 'A haunting ancient melody with roots in both Irish and Scottish Gaelic song traditions dating back hundreds of years.',
    duration: '2:50',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 554.37, 493.88, 440]
  },
  {
    id: 'tune-8',
    title: 'Caledonia',
    category: 'Traditional Scottish',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Dougie MacLean\'s legendary Scottish anthem of love, belonging, and homecoming. Resonates deeply with couples and guests worldwide.',
    funFact: 'Dougie MacLean composed the words and melody in under 10 minutes while sitting on a beach in Brittany feeling homesick for Scotland.',
    duration: '3:15',
    isPopular: true,
    audioNotes: [440, 554.37, 587.33, 659.25, 783.99, 659.25, 554.37, 440]
  },
  {
    id: 'tune-9',
    title: 'The Dark Island',
    category: 'Wedding',
    weddingMoment: 'Walking Up the Aisle',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'One of the most evocative and romantic Highland slow airs ever composed, capturing the mystical grandeur of Scotland\'s Western Isles.',
    funFact: 'Composed by pipe major Iain McLachlan for a 1962 BBC Scotland television drama set on South Uist.',
    duration: '2:35',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 493.88, 440]
  },

  // ── 2. NEWLYWEDS RECESSIONAL / DOWN THE AISLE ──
  {
    id: 'tune-10',
    title: 'The Highland Wedding',
    category: 'Wedding',
    weddingMoment: 'Newlyweds Exit / Recessional',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The absolute master march for playing newlyweds out of their ceremony. Stately, triumphant, and celebrated by Grade 1 pipe bands globally.',
    funFact: 'Arranged in 1856 by Queen Victoria\'s personal piper Angus MacKay, it is regarded as the pinnacle of 2/4 competition pipe marches.',
    duration: '2:50',
    isPopular: true,
    audioNotes: [440, 554.37, 587.33, 659.25, 739.99, 659.25, 587.33, 440]
  },
  {
    id: 'tune-11',
    title: 'Mairi\'s Wedding (The Lewis Bridal Song)',
    category: 'Wedding',
    weddingMoment: 'Newlyweds Exit / Recessional',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Joyous, buoyant, and instantly recognizable ("Step we gaily, on we go..."). Gets everyone smiling, clapping, and cheering down the aisle.',
    funFact: 'Written in 1934 to celebrate a friend winning the prestigious National Mòd Gold Medal for Gaelic singing.',
    duration: '2:15',
    isPopular: true,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 554.37, 440]
  },
  {
    id: 'tune-2',
    title: 'Scotland the Brave',
    category: 'Celebration / March',
    weddingMoment: 'Newlyweds Exit / Recessional',
    tempo: 'Rousing Quickstep',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The world\'s most famous rousing patriotic Scottish march. Instantly recognized everywhere, delivering guaranteed cheers as you exit as newlyweds.',
    funFact: 'Scotland the Brave was played as Scotland\'s National Anthem for the 1982, 1986, and 1990 FIFA World Cups!',
    duration: '2:15',
    isPopular: true,
    showOnHomePage: true,
    audioNotes: [440, 440, 493.88, 554.37, 587.33, 554.37, 493.88, 440]
  },
  {
    id: 'tune-12',
    title: 'John Macdonald of Glencoe',
    category: 'Celebration / March',
    weddingMoment: 'Newlyweds Exit / Recessional',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'An upbeat, sparkling competition pipe march composed prior to WWI. A favorite among virtuoso solo pipers for grand celebratory exits.',
    funFact: 'One of Spud\'s personal favorite solo competition pieces that he performed at the World Pipe Band Championships.',
    duration: '2:40',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 659.25, 587.33, 554.37, 493.88, 440]
  },

  // ── 3. SIGNING OF THE WEDDING REGISTER ──
  {
    id: 'tune-13',
    title: 'The Mingulay Boat Song & The Jig Runrig',
    category: 'Wedding',
    weddingMoment: 'Signing the Register',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Choice / Both',
    description: 'A gentle slow air that seamlessly transitions into a sparkling celebratory jig—tailored to the exact length of the register signing.',
    funFact: 'Written in the 1930s to traditional Hebridean Gaelic sea-shanty rhythms and recorded by Scotland\'s famous folk group The Corries.',
    duration: '3:10',
    isPopular: true,
    audioNotes: [440, 493.88, 554.37, 659.25, 783.99, 659.25, 554.37, 440]
  },
  {
    id: 'tune-14',
    title: 'My Love is Like a Red, Red Rose',
    category: 'Wedding',
    weddingMoment: 'Signing the Register',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Scottish Smallpipes',
    description: 'Robert Burns\' timeless romantic masterpiece played as a tender, lyrical slow air while the couple signs the marriage schedule.',
    funFact: 'Robert Burns composed these immortal lyrics in 1794 based on traditional rural songs he collected across Ayrshire and the Highlands.',
    duration: '2:45',
    isPopular: true,
    audioNotes: [440, 554.37, 587.33, 659.25, 554.37, 493.88, 440]
  },
  {
    id: 'tune-15',
    title: 'Wild Mountain Thyme (Will Ye Go Lassie, Go)',
    category: 'Traditional Scottish',
    weddingMoment: 'Signing the Register',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Scottish Smallpipes',
    description: 'Warm, sweet, and comforting Celtic melody celebrated across Scotland. Creates a serene, joyful ambiance during photo signing.',
    funFact: 'Adapted by Francis McPeake in 1957 from the traditional Scottish song "The Braes of Balquhither" by Robert Tannahill.',
    duration: '2:50',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 554.37, 440]
  },

  // ── 4. CONFETTI SHOWER & DRINKS RECEPTION ──
  {
    id: 'tune-16',
    title: 'Heilan Laddie & The Black Bear',
    category: 'Celebration / March',
    weddingMoment: 'Confetti & Drinks',
    tempo: 'Rousing Quickstep',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The ultimate energetic double-set for running the confetti gauntlet! Fast, cheerful, and full of British Army regimental swagger.',
    funFact: 'The Black Bear is officially the fastest regimental march in the British Army, traditionally accompanied by soldiers shouting "Hey!"',
    duration: '2:20',
    isPopular: true,
    audioNotes: [440, 554.37, 659.25, 587.33, 554.37, 493.88, 440]
  },
  {
    id: 'tune-17',
    title: 'The Rakes of Kildare & Cock of the North',
    category: 'Celebration / March',
    weddingMoment: 'Confetti & Drinks',
    tempo: 'Lively Hornpipe / Jig',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'High-octane Scottish & Irish jigs that keep the celebratory energy soaring during the confetti shower, champagne drinks, and photos.',
    funFact: 'Cock of the North was famously piped during the 1897 storming of Dargai Heights by Piper George Findlater VC despite being wounded in both feet!',
    duration: '2:30',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 739.99, 659.25, 440]
  },

  // ── 5. TOP TABLE ENTRANCE & BANQUET ──
  {
    id: 'tune-18',
    title: 'Killiecrankie',
    category: 'Wedding',
    weddingMoment: 'Top Table Entrance',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Strong, rhythmic, driving march based on the 1689 battle tune. The perfect tempo for the whole room to clap in unison as the newlyweds enter.',
    funFact: 'Written after the famous Jacobite victory in the pass of Killiecrankie, Perthshire in 1689.',
    duration: '2:10',
    isPopular: true,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 554.37, 440]
  },
  {
    id: 'tune-19',
    title: 'Campbeltown Loch (Glendaruel Highlanders)',
    category: 'Celebration / March',
    weddingMoment: 'Top Table Entrance',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Famous celebratory 6/8 march played as Spud recites the Traditional Piper\'s Toast and presents the quaich of Scottish single malt whisky.',
    funFact: 'The comedic song words lament: "Campbeltown Loch, I wish ye were whisky! I\'d drink ye dry!"',
    duration: '2:05',
    isPopular: true,
    audioNotes: [440, 554.37, 587.33, 659.25, 587.33, 554.37, 440]
  },
  {
    id: 'tune-20',
    title: 'The Green Hills of Tyrol & The Battles O\'er',
    category: 'Celebration / March',
    weddingMoment: 'Top Table Entrance',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Two of the most beloved and noble 3/4 retreat airs in the bagpipe canon. Stately, rich in harmony, and grand for dining entrances.',
    funFact: 'Adapted for the pipes by Pipe Major John McLellan from Rossini\'s William Tell opera in the 19th century.',
    duration: '3:00',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 659.25, 587.33, 554.37, 493.88, 440]
  },

  // ── 6. GUESTS\' ARRIVAL & WELCOME ──
  {
    id: 'tune-21',
    title: 'Murdo\'s Wedding',
    category: 'Wedding',
    weddingMoment: 'Guests Arrival',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Crisp, cheerful 4/4 pipe march setting a joyful, anticipation-filled tone as guests arrive at the venue, castle gates, or chapel.',
    funFact: 'Composed by Major Gavin Stoddart MBE, who served as Director of Army Bagpipe Music at Edinburgh Castle.',
    duration: '2:15',
    isPopular: true,
    audioNotes: [440, 493.88, 554.37, 587.33, 659.25, 587.33, 554.37, 440]
  },
  {
    id: 'tune-22',
    title: 'Crossing the Minch & The Train Journey North',
    category: 'Celebration / March',
    weddingMoment: 'Guests Arrival',
    tempo: 'Lively Hornpipe / Jig',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'A dazzling pair of traditional hornpipes composed over 50 years ago, showcasing virtuosic fingerwork and setting a celebratory mood.',
    funFact: 'Composed by Pipe Major Donald MacLeod MBE, one of the greatest 20th-century composers of bagpipe music.',
    duration: '2:30',
    isPopular: false,
    audioNotes: [440, 554.37, 659.25, 739.99, 659.25, 554.37, 440]
  },

  // ── 7. MEMORIALS & LAMENTS ──
  {
    id: 'tune-4',
    title: 'Amazing Grace',
    category: 'Lament / Funeral',
    weddingMoment: 'Memorial & Lament',
    tempo: 'Heartfelt Lament',
    instrumentRecommended: 'Choice / Both',
    description: 'Deeply moving, timeless, and reverent. The quintessential soulful hymn for memorial services, memorials, and solemn tributes.',
    funFact: 'The 1972 bagpipe recording by the Royal Scots Dragoon Guards topped the UK singles chart for five consecutive weeks!',
    duration: '3:10',
    isPopular: true,
    audioNotes: [587.33, 783.99, 493.88, 783.99, 493.88, 440, 783.99, 659.25, 587.33]
  },
  {
    id: 'tune-23',
    title: 'Flowers of the Forest',
    category: 'Lament / Funeral',
    weddingMoment: 'Memorial & Lament',
    tempo: 'Heartfelt Lament',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Scotland\'s sacred national lament. Solemn, deeply moving, and performed with dignified reverence for military funerals and memorials.',
    funFact: 'Tradition dictates this sacred tune is played exclusively as a funeral lament and never for casual entertainment or practice.',
    duration: '3:30',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 587.33, 554.37, 493.88, 440]
  },
  {
    id: 'tune-24',
    title: 'Going Home (Dvořák New World Theme)',
    category: 'Lament / Funeral',
    weddingMoment: 'Memorial & Lament',
    tempo: 'Heartfelt Lament',
    instrumentRecommended: 'Choice / Both',
    description: 'Heartbreakingly tender and peaceful melody based on Antonín Dvořák\'s Largo from the New World Symphony.',
    funFact: 'Adapted by Dvořák\'s pupil William Arms Fisher, its gentle descending melody offers deep solace during farewell tributes.',
    duration: '2:55',
    isPopular: false,
    audioNotes: [440, 554.37, 587.33, 659.25, 554.37, 440]
  },

  // ── 8. BURNS SUPPERS, HOGMANAY & CASTLE GALAS ──
  {
    id: 'tune-3',
    title: 'Flower of Scotland',
    category: 'Traditional Scottish',
    weddingMoment: 'Burns & Galas',
    tempo: 'Majestic Slow Air',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The beloved modern national anthem of Scotland celebrating Robert the Bruce\'s victory at Bannockburn. Perfect for galas and banquets.',
    funFact: 'Composed by Roy Williamson of The Corries in the mid-1960s, it is sung passionately by 67,000 fans at Murrayfield Stadium.',
    duration: '3:00',
    isPopular: true,
    audioNotes: [440, 587.33, 587.33, 554.37, 493.88, 440, 392, 440]
  },
  {
    id: 'tune-25',
    title: 'Auld Lang Syne',
    category: 'Burns & Hogmanay',
    weddingMoment: 'Burns & Galas',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'The universal Scottish song of friendship, nostalgia, and celebration. The essential grand finale to every Scottish wedding reception and Hogmanay.',
    funFact: 'Written by Robert Burns in 1788 and recognized by the Guinness World Records as one of the most frequently sung songs in human history.',
    duration: '2:30',
    isPopular: true,
    audioNotes: [440, 554.37, 587.33, 659.25, 783.99, 659.25, 554.37, 440]
  },
  {
    id: 'tune-26',
    title: 'A Man\'s a Man for A\' That',
    category: 'Burns & Hogmanay',
    weddingMoment: 'Burns & Galas',
    tempo: 'Jaunty March',
    instrumentRecommended: 'Great Highland Bagpipes',
    description: 'Robert Burns\' immortal hymn to human dignity, equality, and Scottish pride. The premier tune for piping in the Haggis at Burns Suppers.',
    funFact: 'Chosen to open the reconvened Scottish Parliament in 1999 as a statement of Scottish identity and human equality.',
    duration: '2:15',
    isPopular: false,
    audioNotes: [440, 493.88, 554.37, 659.25, 587.33, 554.37, 440]
  }
];

export const initialNotifications: NotificationItem[] = [];

export const initialCmsBlocks: EditableCmsBlock[] = [
  {
    id: 'navbar-phone-label',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Phone Label',
    content: 'Call/WhatsApp: '
  },
  {
    id: 'navbar-phone-number',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Phone Number',
    content: '07793 491367'
  },
  {
    id: 'navbar-email-label',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Email Label',
    content: 'Email: '
  },
  {
    id: 'navbar-email-address',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Email Address',
    content: 'spud@spudthepiper.co.uk'
  },
  {
    id: 'navbar-top-tagline',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Scottish Tagline',
    content: "🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scotland's Premier Highland Bagpiper"
  },
  {
    id: 'navbar-top-install-btn',
    page: 'all',
    section: 'navbar',
    tag: 'span',
    label: 'Top Bar Install Button',
    content: 'Install App'
  },
  {
    id: 'hero-h1',
    page: 'home',
    section: 'hero',
    tag: 'h1',
    label: 'Hero Main Title',
    content: 'Award-Winning Scottish Highland Bagpiper'
  },
  {
    id: 'hero-sub',
    page: 'home',
    section: 'hero',
    tag: 'p',
    label: 'Hero Subtitle / Credo',
    content: 'Renowned worldwide for stirring wedding ceremonies, solemn memorial laments, castle galas, and VIP celebrations. Over 15 years of exceptional musical craft.'
  },
  {
    id: 'hero-quote',
    page: 'home',
    section: 'hero',
    tag: 'p',
    label: 'Hero Industry Quote',
    content: '"Spud the Piper is one of the wedding industry\'s best known characters. Couples were simply bowled over by his obvious musicianship and highly toned performance skills." — The Scottish Wedding Directory'
  },
  {
    id: 'piper-stars-h2',
    page: 'home',
    section: 'stars',
    tag: 'h2',
    label: 'Piper to the Stars Header',
    content: 'Piper to the Stars & Royalty'
  },
  {
    id: 'piper-stars-desc',
    page: 'home',
    section: 'stars',
    tag: 'p',
    label: 'Celebrity Credibility Text',
    content: 'Trusted by Hollywood icons such as Jamie Lee Curtis, Scottish royalty, dignitaries, and top wedding venues throughout Scotland, the UK, Europe, and America.'
  },
  {
    id: 'livestream-desc',
    page: 'home',
    section: 'livestream',
    tag: 'p',
    label: 'Facebook Live Schedule Text',
    content: 'Every Tuesday & Friday 6:00 PM – 6:30 PM (UK Time). Join thousands of fans worldwide for live tune requests, Highland stories, and Scottish banter!'
  },
  {
    id: 'contact-header-badge',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Contact Header Badge',
    content: 'Get In Touch with Spud'
  },
  {
    id: 'contact-header-title',
    page: 'home',
    section: 'contact',
    tag: 'h2',
    label: 'Contact Header Title',
    content: "Let's Plan Your Unforgettable Bagpipe Performance"
  },
  {
    id: 'contact-header-desc',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Contact Header Description',
    content: 'Have an inquiry or special request? Reach out to Spud directly via phone, WhatsApp, or the contact form below.'
  },
  {
    id: 'contact-quick-title',
    page: 'home',
    section: 'contact',
    tag: 'h3',
    label: 'Quick Contact Title',
    content: 'Quick Contact Channels'
  },
  {
    id: 'contact-phone-label',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Phone Card Label',
    content: 'Direct Phone & WhatsApp'
  },
  {
    id: 'contact-phone-value',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Direct Phone Number',
    content: '07793 491367'
  },
  {
    id: 'contact-phone-note',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Phone Availability Note',
    content: 'Available 7 days • Direct line to Callum (Spud)'
  },
  {
    id: 'contact-email-label',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Email Card Label',
    content: 'Official Email'
  },
  {
    id: 'contact-email-value',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Official Email Address',
    content: 'spud@spudthepiper.co.uk'
  },
  {
    id: 'contact-email-note',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Email Response Note',
    content: 'Brevo verified • Enquiries answered within 24 hrs'
  },
  {
    id: 'contact-areas-label',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Coverage Title',
    content: 'Primary Scotland & Worldwide Coverage'
  },
  {
    id: 'contact-areas-desc',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Service Areas List',
    content: 'Aviemore & Cairngorms • Inverness & Highlands • Edinburgh & Lothians • Glasgow & West • Stirling & Perthshire • Aberdeenshire • Isle of Skye • UK-Wide & International Expeditions'
  },
  {
    id: 'contact-stream-badge',
    page: 'home',
    section: 'livestream',
    tag: 'span',
    label: 'Stream Platform Badge',
    content: 'Facebook Live Stream'
  },
  {
    id: 'contact-stream-schedule',
    page: 'home',
    section: 'livestream',
    tag: 'h4',
    label: 'Live Stream Schedule Heading',
    content: 'Every Tuesday & Friday at 6:00 PM'
  },
  {
    id: 'contact-stream-desc',
    page: 'home',
    section: 'livestream',
    tag: 'p',
    label: 'Live Stream Description',
    content: 'Join Spud online from the comfort of your home for live Highland tune requests, Scottish banter, and piping stories from the Cairngorms.'
  },
  {
    id: 'contact-stream-btn',
    page: 'home',
    section: 'livestream',
    tag: 'span',
    label: 'Live Stream Button Text',
    content: 'Watch Live on Facebook →',
    linkUrl: 'https://www.facebook.com/spudthepiper/'
  },
  {
    id: 'contact-form-title',
    page: 'home',
    section: 'contact',
    tag: 'h3',
    label: 'Contact Form Title',
    content: 'Send an Inquiry to Spud'
  },
  {
    id: 'contact-form-sub',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Contact Form Subtitle',
    content: "Have a question about event availability, custom tune requests, or travel logistics? Send a direct message to Spud's personal inbox."
  },
  {
    id: 'contact-form-name-label',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Form Name Label',
    content: 'Your Full Name *'
  },
  {
    id: 'contact-form-email-label',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Form Email Label',
    content: 'Email Address *'
  },
  {
    id: 'contact-form-phone-label',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Form Phone Label',
    content: 'Phone Number (Optional)'
  },
  {
    id: 'contact-form-msg-label',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Form Message Label',
    content: 'Your Message or Event Details *'
  },
  {
    id: 'contact-form-btn-text',
    page: 'home',
    section: 'contact',
    tag: 'span',
    label: 'Form Submit Button',
    content: 'Send Message to Spud'
  },
  {
    id: 'contact-form-success-title',
    page: 'home',
    section: 'contact',
    tag: 'h3',
    label: 'Success Message Title',
    content: 'Message Sent Successfully!'
  },
  {
    id: 'contact-form-success-desc',
    page: 'home',
    section: 'contact',
    tag: 'p',
    label: 'Success Message Description',
    content: 'Thank you for reaching out. Spud has received your inquiry and will be in touch with you shortly via your preferred contact channel.'
  }
];

export const initialSeoPages: SeoPageConfig[] = [
  {
    pageId: 'home',
    pageName: 'Home Page',
    path: '/',
    title: 'Spud the Piper | Award-Winning Scottish Highland Bagpiper For Hire',
    metaDescription: 'Scotland\'s premier award-winning Highland Bagpiper for weddings, funerals, castle events, corporate banquets & tuition. Check live availability and book online.',
    keywords: ['Spud the Piper', 'Scottish Bagpiper for Hire', 'Wedding Bagpiper Scotland', 'Edinburgh Castle Piper', 'Highland Bagpipe Music', 'Funeral Bagpiper Scotland', 'Glasgow Bagpiper'],
    canonicalUrl: 'https://www.spudthepiper.com',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Award-Winning Scottish Highland Bagpiper',
    schemaType: 'LocalBusiness, MusicGroup'
  },
  {
    pageId: 'about',
    pageName: 'About Spud',
    path: '/about',
    title: 'About Spud the Piper | 15+ Years Highland Craft & Celebrity Piper',
    metaDescription: 'Discover the story behind Spud the Piper - trusted by Hollywood celebrities like Jamie Lee Curtis, Scottish castles, and hundreds of happy couples worldwide.',
    keywords: ['About Spud the Piper', 'Celebrity Bagpiper', 'Scottish Piper Biography', 'Highland Bagpiper Experience', 'Jamie Lee Curtis Piper'],
    canonicalUrl: 'https://www.spudthepiper.com/about',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'The Story of Spud the Piper',
    schemaType: 'AboutPage, Person'
  },
  {
    pageId: 'services',
    pageName: 'Services & Rates',
    path: '/services',
    title: 'Bagpiper Hire Services | Weddings, Funerals, Castle Galas & Tuition',
    metaDescription: 'Explore Spud\'s bespoke piping packages: full wedding day ceremonies, solemn funeral laments, corporate banquets, Burns Suppers, and 1-on-1 bagpipe tuition.',
    keywords: ['Bagpipe Wedding Packages', 'Funeral Piper Scotland', 'Corporate Bagpiper Hire', 'Burns Supper Piper', 'Bagpipe Lessons Scotland'],
    canonicalUrl: 'https://www.spudthepiper.com/services',
    ogImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80',
    h1: 'Highland Bagpiping Services & Packages',
    schemaType: 'Service, OfferCatalog'
  },
  {
    pageId: 'tunes',
    pageName: 'Tunes & Jukebox',
    path: '/tunes',
    title: 'Bagpipe Tunes & Repertoire | Listen Online & Request Custom Songs',
    metaDescription: 'Listen to Highland Cathedral, Scotland the Brave, Flower of Scotland, and Amazing Grace with our authentic bagpipe jukebox and choose custom ceremony tunes.',
    keywords: ['Scottish Bagpipe Tunes', 'Highland Cathedral Bagpipes', 'Scotland the Brave Audio', 'Wedding Bagpipe Music', 'Bagpipe Jukebox'],
    canonicalUrl: 'https://www.spudthepiper.com/tunes',
    ogImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80',
    h1: 'Repertoire & Bagpipe Audio Jukebox',
    schemaType: 'MusicPlaylist, MusicRecording'
  },
  {
    pageId: 'attire',
    pageName: 'Tartan & Attire Studio',
    path: '/attire',
    title: 'Highland Dress & Tartan Studio | Authentic Scottish Bagpiper Attire',
    metaDescription: 'Preview Spud in Full No. 1 Feather Bonnet dress, Fraser Clan Tartan, Black Watch Military, or Modern Day Highland Tweed to match your wedding or gala color scheme.',
    keywords: ['Highland Dress Bagpiper', 'Fraser Tartan Kilt', 'Feather Bonnet Piper', 'Black Watch Bagpiper', 'Highland Tweed Jacket'],
    canonicalUrl: 'https://www.spudthepiper.com/attire',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Highland Dress & Tartan Studio',
    schemaType: 'ItemPage, VisualArtwork'
  },
  {
    pageId: 'booking',
    pageName: 'Live Diary & Booking',
    path: '/booking',
    title: 'Check Live Availability & Book Spud the Piper Online',
    metaDescription: 'View Spud\'s real-time diary calendar, calculate instant quotes for your venue, and submit provisional bookings with instant PayPal deposit confirmation.',
    keywords: ['Book Scottish Bagpiper', 'Bagpiper Availability Diary', 'Bagpipe Hire Quote', 'Edinburgh Wedding Piper Booking', 'Online Piper Calendar'],
    canonicalUrl: 'https://www.spudthepiper.com/booking',
    ogImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
    h1: 'Live Diary & Online Booking System',
    schemaType: 'ReserveAction, Event'
  },
  {
    pageId: 'social',
    pageName: 'Social Community & Live',
    path: '/social',
    title: 'Highland Social Wall & Facebook Live | Spud the Piper Community',
    metaDescription: 'Join thousands of fans on our Highland Social Wall. Share event photos, comment on gigs, and watch Spud\'s Facebook Live streams every Tuesday & Friday.',
    keywords: ['Spud the Piper Facebook Live', 'Scottish Bagpipe Community', 'Highland Social Wall', 'Bagpipe Livestream'],
    canonicalUrl: 'https://www.spudthepiper.com/social',
    ogImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
    h1: 'Highland Social Wall & Livestreams',
    schemaType: 'SocialMediaPosting, BroadcastEvent'
  },
  {
    pageId: 'reviews',
    pageName: '5-Star Reviews & Awards',
    path: '/reviews',
    title: '5-Star Client Reviews & Awards | Spud the Piper Testimonials',
    metaDescription: 'Read verified 5-star reviews from brides, grooms, castle venues, and corporate clients across Scotland. Rated 5.0 / 5.0 for unforgettable Scottish piping.',
    keywords: ['Spud the Piper Reviews', 'Wedding Bagpiper Ratings', 'Scottish Wedding Awards Piper', 'Highland Bagpipe Testimonials'],
    canonicalUrl: 'https://www.spudthepiper.com/reviews',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: '5-Star Reviews & Industry Accolades',
    schemaType: 'Review, AggregateRating'
  },
  {
    pageId: 'partners',
    pageName: 'Our Partners & Apps',
    path: '/partners',
    title: 'Our Trusted Partners & Recommended Scottish Apps | Spud the Piper',
    metaDescription: 'Discover Spud the Piper\'s verified network of Scottish partners, sister ventures (Kilt in a Box, Highland Kilt Hire, My Community Hub, GeoMapping), historic castle wedding venues, and award-winning suppliers.',
    keywords: ['Scottish Wedding Partners', 'Kilt in a Box', 'My Community Hub', 'GeoMapping Scotland', 'Highland Kilt Hire', 'Scottish Castle Wedding Suppliers', 'Recommended Bagpiper Partners'],
    canonicalUrl: 'https://www.spudthepiper.com/partners',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Our Trusted Partners & Recommended Scottish Apps',
    schemaType: 'CollectionPage, ItemList'
  },
  {
    pageId: 'faq',
    pageName: 'FAQ & Pricing Guide',
    path: '/faq',
    title: 'Bagpiper Hire FAQ & Pricing Guide | Spud the Piper',
    metaDescription: 'Get instant answers about bagpiper pricing, travel across the Highlands & Islands, attire choices, ceremony timings, and custom tune requests.',
    keywords: ['How much does a bagpiper cost in Scotland', 'Bagpiper FAQ', 'Wedding Bagpipe Timings', 'Bagpiper Travel Distance Scotland'],
    canonicalUrl: 'https://www.spudthepiper.com/faq',
    ogImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80',
    h1: 'Frequently Asked Questions & Pricing Guide',
    schemaType: 'FAQPage'
  },
  {
    pageId: 'contact',
    pageName: 'Contact & Inquiries',
    path: '/contact',
    title: 'Contact Spud the Piper | Direct Phone, WhatsApp & Email Inquiries',
    metaDescription: 'Get in touch directly with Spud the Piper for fast quotes and bookings. Call or WhatsApp 07793 491367 or send a message via our 24/7 instant chat.',
    keywords: ['Contact Spud the Piper', 'Bagpiper Phone Number', 'Bagpiper WhatsApp Scotland', 'Hire Bagpiper Edinburgh Glasgow'],
    canonicalUrl: 'https://www.spudthepiper.com/contact',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Contact Spud the Piper',
    schemaType: 'ContactPage, LocalBusiness'
  },
  {
    pageId: 'meet-spud',
    pageName: 'Meet Spud (Videos)',
    path: '/meet-spud',
    title: 'Meet Spud The Piper | Video Showcase & Highland Stories',
    metaDescription: 'Watch Spud the Piper introduce his music, Highland bagpipes, and Scottish storytelling. View live performance videos, Burns recitations, and client greetings.',
    keywords: ['Spud the Piper Videos', 'Watch Scottish Bagpiper', 'Meet Spud the Piper', 'Bagpipe Video Showcase', 'Scottish Bagpipes YouTube'],
    canonicalUrl: 'https://www.spudthepiper.com/meet-spud',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Meet Spud The Piper • Video Showcase',
    schemaType: 'VideoGallery, Person'
  },
  {
    pageId: 'tour-groups',
    pageName: 'Tour & Coach Groups',
    path: '/tour-groups',
    title: 'Tour & Coach Group Bagpipe Experiences | Spud the Piper Scotland',
    metaDescription: 'Highland bagpipe welcoming ceremonies, castle arrivals, and traditional Highland Dancers for international coach tours and holiday groups in Scotland.',
    keywords: ['Coach Tour Bagpiper Scotland', 'Tour Group Bagpipe Welcome', 'Highland Dancers Coach Tours', 'Aviemore Inverness Tour Entertainment', 'Scottish Castle Coach Welcome'],
    canonicalUrl: 'https://www.spudthepiper.com/tour-groups',
    ogImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
    h1: 'Highland Bagpipe Welcome for Tour Groups',
    schemaType: 'TouristAttraction, TravelAgency'
  },
  {
    pageId: 'terms',
    pageName: 'Terms & Conditions',
    path: '/terms',
    title: 'Terms & Conditions | Spud the Piper Performance Agreements',
    metaDescription: 'Read the official booking and performance terms, client expectations, and service commitments for Spud the Piper.',
    keywords: ['Bagpiper Terms and Conditions', 'Spud the Piper Performance Agreement'],
    canonicalUrl: 'https://www.spudthepiper.com/terms',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Terms & Conditions of Service',
    schemaType: 'WebPage'
  },
  {
    pageId: 'privacy',
    pageName: 'Privacy Policy',
    path: '/privacy',
    title: 'Privacy Policy | Spud the Piper Data Protection & GDPR',
    metaDescription: 'Learn how Spud the Piper handles and protects your personal booking information, contact details, and payment security.',
    keywords: ['Spud the Piper Privacy Policy', 'GDPR Compliance Scottish Piper'],
    canonicalUrl: 'https://www.spudthepiper.com/privacy',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Privacy Policy & Data Protection',
    schemaType: 'WebPage'
  },
  {
    pageId: 'cookies',
    pageName: 'Cookie Policy',
    path: '/cookies',
    title: 'Cookie Policy | Spud the Piper Website Tracking Preferences',
    metaDescription: 'Understand how cookies, analytics, and session preferences are utilized on the Spud the Piper PWA and website.',
    keywords: ['Cookie Policy', 'Spud the Piper Cookies'],
    canonicalUrl: 'https://www.spudthepiper.com/cookies',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Cookie & Tracking Policy',
    schemaType: 'WebPage'
  },
  {
    pageId: 'booking-policy',
    pageName: 'Booking & Deposit Policy',
    path: '/booking-policy',
    title: 'Booking & Deposit Policy | PayPal Invoicing & Cancellation Terms',
    metaDescription: 'Clear details on provisional holds, PayPal deposit payments, Brevo automated confirmation emails, and date rescheduling guidelines.',
    keywords: ['Bagpipe Deposit Policy', 'PayPal Bagpiper Booking', 'Cancellation Policy Spud the Piper'],
    canonicalUrl: 'https://www.spudthepiper.com/booking-policy',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'Booking, Deposits & Rescheduling Terms',
    schemaType: 'WebPage'
  },
  {
    pageId: 'install',
    pageName: 'How to Install App (PWA)',
    path: '/install',
    title: 'How to Install Spud the Piper App | Mobile & Desktop PWA Guide',
    metaDescription: 'Step-by-step instructions for installing Spud the Piper on iOS Safari, Android Chrome, and Desktop PC/Mac for 1-tap offline sound samples and diary bookings.',
    keywords: ['Install Spud the Piper', 'Spud the Piper App', 'Scottish Bagpiper PWA', 'Download Bagpiper App'],
    canonicalUrl: 'https://www.spudthepiper.com/install',
    ogImage: 'https://www.spudthepiper.com/og-image.png',
    h1: 'How to Install Spud the Piper App',
    schemaType: 'WebPage, SoftwareApplication'
  },
  {
    pageId: 'experience',
    pageName: 'Airbnb Bagpipe Masterclass',
    path: '/experience',
    title: 'Official Airbnb Bagpipe Masterclass | Learn to Play with Spud the Piper',
    metaDescription: 'Book the official 5-star Airbnb Bagpipe Masterclass in Carrbridge, Cairngorms. Learn to blow the Great Highland Bagpipes, try the practice chanter, and pose at the historic 1717 packhorse bridge with Spud the Piper.',
    keywords: ['Airbnb Bagpipe Experience', 'Learn Bagpipes Scotland', 'Bagpipe Masterclass Highlands', 'Carrbridge Bagpipe Experience', 'Scottish Bagpipe Lesson', 'Spud the Piper Airbnb', 'Cairngorms Things to Do'],
    canonicalUrl: 'https://www.spudthepiper.com/experience',
    ogImage: 'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/d4cc11a9-61a6-4af2-90b5-ee568d7775dc.jpeg',
    h1: 'The Ultimate Scottish Bagpipe Experience (Official Airbnb Partner)',
    schemaType: 'Event, EducationalOrganization, TouristAttraction'
  },
  {
    pageId: 'pipes',
    pageName: 'About The Bagpipes',
    path: '/pipes',
    title: 'About the Great Highland Bagpipe | Anatomy, Origins, History & Music Lore',
    metaDescription: 'Discover the Great Highland Bagpipe (Pìob Mhòr): its 4,000-year ancient origins, African Blackwood anatomy, clan battlefield history, and why traditional Scottish bagpipe music belongs to the public domain.',
    keywords: ['Great Highland Bagpipe Anatomy', 'Bagpipe History and Origins', 'Pìob Mhòr', 'Who Invented Bagpipes', 'Bagpipe Chanter and Drones', 'Act of Proscription Instrument of War', 'MacCrimmons of Skye', 'Scottish Pipe Music Public Domain'],
    canonicalUrl: 'https://www.spudthepiper.com/pipes',
    ogImage: 'https://www.spudthepiper.com/og-image.jpg',
    h1: 'About The Great Highland Bagpipe (Pìob Mhòr)',
    schemaType: 'Article, EducationalOrganization'
  },
  {
    pageId: 'studio',
    pageName: 'Virtual Bagpipe Synthesiser Studio',
    path: '/studio',
    title: 'Virtual Bagpipe Synthesiser Studio | Play Scottish Chanter & Compose Online',
    metaDescription: 'Play the Great Highland Bagpipe online! Interactive 9-note Mixolydian chanter, harmonic bass & tenor drones, real-time procedural Scottish tunes generator, and practice chanter synthesizer.',
    keywords: ['Virtual Bagpipes Online', 'Play Bagpipes in Browser', 'Bagpipe Synthesizer', 'Scottish Chanter Simulator', 'Online Practice Chanter', 'Highland Bagpipe Web Audio'],
    canonicalUrl: 'https://www.spudthepiper.com/studio',
    ogImage: 'https://www.spudthepiper.com/og-image.jpg',
    h1: 'Virtual Bagpipe Synthesiser Studio',
    schemaType: 'SoftwareApplication, MusicRecording'
  },
  {
    pageId: 'blog',
    pageName: "Spud's Blog & Real Castle Weddings",
    path: '/blog',
    title: "Spud's Highland Piping Blog | Real Scottish Castle Weddings & Travel Stories",
    metaDescription: 'Behind-the-scenes stories, castle wedding guides, celebrity piping encounters, and Highland travel tips from 25+ years of professional piping across Scotland.',
    keywords: ['Scottish Wedding Piper Blog', 'Castle Wedding Bagpiper Stories', 'Highland Piping Stories', 'Spud the Piper News'],
    canonicalUrl: 'https://www.spudthepiper.com/blog',
    ogImage: 'https://www.spudthepiper.com/og-image.jpg',
    h1: "Spud's Blog & Real Castle Weddings",
    schemaType: 'Blog'
  }
];

export const initialSeoConfig: SeoPageConfig = initialSeoPages[0];

export const initialForumCategories: ForumCategoryItem[] = [
  {
    id: 'cat-wedding-music',
    topicName: 'Wedding Music & Entrance',
    title: 'Wedding Music, Entrances & Laments',
    description: 'Aisle processional tunes, celebratory confetti recessional marches, church organ duets, solemn laments & bespoke musical requests.',
    iconName: 'Music',
    accentBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    isCustom: false
  },
  {
    id: 'cat-venue-acoustics',
    topicName: 'Venue Acoustics & Castle Lore',
    title: 'Castles, Historic Venues & Acoustics',
    description: 'Castle stone resonance, grand staircase surprises, outdoor Highland grounds, coordinator planning & weather contingencies.',
    iconName: 'Castle',
    accentBadge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    isCustom: false
  },
  {
    id: 'cat-bagpipe-tech',
    topicName: 'Bagpipe Tuning & Tech',
    title: 'Bagpipe Tuning, Pitch & Tuition',
    description: 'Chanter pitch (A=440Hz concert pitch vs 480Hz standard), drone reed setup, moisture control, practice routines & student tuition.',
    iconName: 'Volume2',
    accentBadge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    isCustom: false
  },
  {
    id: 'cat-destination-weddings',
    topicName: 'Destination Weddings',
    title: 'International Travel & Destination Events',
    description: 'Flying with Great Highland Bagpipes, NYC Tartan Week on 5th Ave, European destination weddings, airline luggage & customs.',
    iconName: 'Globe',
    accentBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    isCustom: false
  },
  {
    id: 'cat-general-piping',
    topicName: 'General Piping',
    title: 'Scottish Lore, Tartan Etiquette & Banter',
    description: 'Clan tartans, traditional Highland dress etiquette, Burns Supper addresses, toasts, ceilidh folklore & Scottish banter.',
    iconName: 'MessageSquare',
    accentBadge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    isCustom: false
  }
];

export const initialSocialLinks: SocialMediaLinks = {
  facebook: 'https://www.facebook.com/spudthepiper/',
  twitter: 'https://twitter.com/spudthepiper',
  pinterest: 'https://www.pinterest.com/spudthepiper/',
  instagram: 'https://www.instagram.com/spudthepiper/',
  linkedin: 'https://www.linkedin.com/in/spudthepiper/',
  tiktok: 'https://www.tiktok.com/@spudthepiper',
  trustpilot: 'https://www.trustpilot.com/review/spudthepiper.com',
  hiddenPlatforms: {}
};

export const initialServices: ServicePackage[] = [
  {
    id: 'srv-weddings',
    slug: 'service-1',
    icon: 'Heart',
    title: 'Scottish Castle & Highland Weddings',
    tagline: 'The complete romantic ceremony & reception musical experience',
    priceEstimate: 'From £320 - £480',
    basePrice: 480,
    depositAmount: 100,
    deposit: '£100 Deposit',
    popularBadge: true,
    badgeText: 'Most Requested',
    heroImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
    description: 'Create spine-tingling wedding memories with the iconic sound of the Highland pipes. Spud welcomes your arriving guests, pipes the bridal party down the aisle, plays during photography, and triumphantly pipes the newlyweds into dinner.',
    fullDescription: 'Nothing evokes the timeless romance of Scotland quite like the stirring resonance of the Highland bagpipe echoing through castle stone walls and scenic lochs. Spud the Piper brings decades of experience, impeccable musicality, and majestic ceremonial presence to your wedding day. Whether you are hosting an intimate elopement on the Isle of Skye or a grand 400-guest celebration at Edinburgh Castle, Spud orchestrates every musical moment with flawless timing.',
    features: [
      'Greeting arriving wedding guests with traditional welcoming tunes',
      'Piping the Bride down the aisle with Highland Cathedral',
      'Lively exit march for the newly married couple',
      'Atmospheric piping during photo sessions & drinks reception',
      'Official pipe-in of the Top Table into the wedding breakfast'
    ],
    itinerary: [
      {
        stepOrTime: '45 Mins Before Ceremony',
        title: 'Guest Arrival & Atmospheric Welcome',
        description: 'Spud stands in full No. 1 Highland dress at the main entrance, creating an unforgettable first impression and building anticipation with classic welcoming airs.'
      },
      {
        stepOrTime: 'Ceremony Start',
        title: 'Bridal Party & Aisle Processional',
        description: 'A spine-tingling rendition of Highland Cathedral or your chosen processional melody as the bride and bridal party make their grand entrance.'
      },
      {
        stepOrTime: 'Signing of the Register',
        title: 'Quiet Background Harmony or Organ Duet',
        description: 'Subtle, melodic piping during the official register signing and vows.'
      },
      {
        stepOrTime: 'Ceremony Recessional',
        title: 'Newlywed Triumphant Exit March',
        description: 'Upbeat, celebratory marches (e.g. Mairi\'s Wedding, Scotland the Brave) as the happy couple walk back down the aisle showered in confetti.'
      },
      {
        stepOrTime: 'Drinks & Photography',
        title: 'Courtyard & Drinks Reception Piping',
        description: 'Lively jigs and reels to entertain guests during champagne and professional photographs.'
      },
      {
        stepOrTime: 'Wedding Breakfast',
        title: 'Top Table Grand Entrance Pipe-In',
        description: 'Spud leads the newlyweds and bridal party into the dining hall to a standing ovation from all their guests.'
      }
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80',
      'https://www.spudthepiper.com/og-image.png'
    ],
    recommendedTunes: [
      'Highland Cathedral',
      'Mairi\'s Wedding',
      'Scotland the Brave',
      'Skye Boat Song',
      'The Rowan Tree'
    ],
    faqs: [
      {
        question: 'Can Spud coordinate with our church organist or string quartet?',
        answer: 'Yes! Spud frequently collaborates with organists and musicians, ensuring concert pitch coordination (A=440Hz / Bb) for harmonic duets.'
      },
      {
        question: 'What if our wedding running times run slightly late?',
        answer: 'Spud is completely flexible and experienced with wedding day logistics. He stays on-site until all scheduled piping duties are perfectly completed.'
      }
    ],
    seoTitle: 'Scottish Wedding Bagpiper Hire | Spud the Piper Castle Weddings',
    seoDescription: 'Hire Scotland\'s premier wedding bagpiper. Full No. 1 Highland dress, aisle processional, photo session piping, and reception grand entrance across Edinburgh, Glasgow & the Highlands.',
    seoKeywords: ['Wedding Bagpiper Scotland', 'Castle Wedding Piper Edinburgh', 'Highland Cathedral Wedding Aisle', 'Hire a Piper for Wedding Scotland']
  },
  {
    id: 'srv-experience',
    slug: 'service-2',
    icon: 'Sparkles',
    title: 'Learn to Play Highland Bagpipes (Airbnb Masterclass)',
    tagline: 'Official Airbnb Experience (#7375032) at historic Carrbridge Hotel with @spudthepiper',
    priceEstimate: 'From £91 / Guest (or £280 Private Group)',
    basePrice: 280,
    depositAmount: 60,
    deposit: '£60 Deposit',
    popularBadge: true,
    badgeText: 'Official Airbnb Partner',
    heroImage: 'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/d4cc11a9-61a6-4af2-90b5-ee568d7775dc.jpeg',
    description: 'The official Highland Bagpipe Experience partnered with Airbnb (#7375032)! Hosted by Callum Fraser (Spud the Piper) at the historic Carrbridge Hotel. Guests learn the history and anatomy of the pipes, practice on traditional chanters, learn breath and bag control, and take unforgettable souvenir photos in full Highland dress on the iconic 1717 Packhorse Bridge.',
    fullDescription: 'Join award-winning Scottish musician Spud the Piper (Callum Fraser) for an interactive, hands-on masterclass in the art of the Great Highland Bagpipe. As seen on Airbnb Experiences (#7375032), this 90-minute workshop takes place at the historic Carrbridge Hotel in the Scottish Highlands (or can travel directly to your holiday lodge). Spud reveals the secrets of the pipes, guides you through finger placement on traditional practice chanters, lets you try blowing the full pipes, and wraps up with an iconic photo shoot on the 1717 packhorse stone bridge.',
    features: [
      'Official Airbnb Experience Contract Partner (#7375032)',
      'Intimate 90-minute hands-on masterclass (max 10 guests)',
      'Deconstruct the Great Highland Bagpipe & understand the mechanics',
      'Learn finger placement & scales on traditional practice chanters',
      'Refine bag control, arm pressure & sustaining notes on full pipes',
      'Souvenir group photo shoot at the historic 1717 Carrbridge Bridge',
      'All instruments, sanitized chanters & gear provided free',
      'Hosted at Carrbridge Hotel (PH23 3AB) or available mobile for private groups'
    ],
    itinerary: [
      {
        stepOrTime: 'Step 1 • 15 Mins',
        title: 'Discover the Life of a Bagpiper',
        description: "Spud introduces professional piping, tracing his career since 1999, stories from high-profile castle weddings (including Madonna's wedding at Skibo Castle), and the bagpipes in Scottish culture."
      },
      {
        stepOrTime: 'Step 2 • 20 Mins',
        title: 'Deconstruct the Instrument',
        description: 'Watch the Great Highland Bagpipe get disassembled piece by piece for an engaging primer on the bag, blowpipe, drones, chanter, and delicate cane reeds.'
      },
      {
        stepOrTime: 'Step 3 • 15 Mins',
        title: 'Take in a Live Demonstration',
        description: 'See Spud play scales on both acoustic and electronic bagpipe models, demonstrating lightning grace notes and the nuance across all nine Scottish notes.'
      },
      {
        stepOrTime: 'Step 4 • 20 Mins',
        title: 'Practice Finger Placement on Chanters',
        description: 'Play the basic Scottish scale yourself on an individual practice chanter woodwind designed specifically for learning and rehearsing.'
      },
      {
        stepOrTime: 'Step 5 • 15 Mins',
        title: 'Refine Your Bag Control',
        description: 'Pick up an inflated bagpipe to practice arm pressure, blowing technique, and how to coordinate breathing to sustain notes.'
      },
      {
        stepOrTime: 'Step 6 • 15 Mins',
        title: 'Snap Pictures with the Bagpipes at the 1717 Bridge',
        description: 'Memorialize your masterclass by posing with the pipes on the famous 1717 Carrbridge Packhorse Bridge with the rushing River Dulnain and Highland scenery behind you.'
      }
    ],
    galleryImages: [
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/d4cc11a9-61a6-4af2-90b5-ee568d7775dc.jpeg',
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/43e4e33f-51ba-48b1-b0f5-aa5e9bd8a014.jpeg',
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/a4018f00-cee3-41ab-b7e6-bdd2f0bc8d6c.jpeg',
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/7f958b11-c2dd-454a-aa79-0c0714b7b39f.jpeg',
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/fcf44259-b36b-4589-99af-670e604f08ce.png',
      'https://a0.muscache.com/im/pictures/Mt/MtTemplate-7375032/original/fc385be9-5647-4333-90c3-0bb86f51fa43.jpeg'
    ],
    recommendedTunes: [
      'Scotland the Brave',
      'The Black Bear',
      'Highland Cathedral',
      'Auld Lang Syne',
      'Flower of Scotland'
    ],
    faqs: [
      {
        question: 'Where can the Highland Bagpipe Experience take place?',
        answer: 'Spud travels anywhere across Scotland directly to your rented holiday lodge, cottage, Airbnb, hotel, private garden, castle grounds, or corporate retreat.'
      },
      {
        question: 'Do we need any musical experience or prior knowledge?',
        answer: 'None whatsoever! Spud breaks down the techniques with warmth, patience, and humor so that complete beginners of all ages have a brilliant time.'
      },
      {
        question: 'Are instruments and chanters provided?',
        answer: 'Yes! Spud brings sanitized practice chanters for your group to use during the session along with his Great Highland Bagpipe.'
      }
    ],
    seoTitle: 'Highland Bagpipe Experience Scotland | Hands-On Workshop with Spud the Piper',
    seoDescription: 'Book an interactive Highland Bagpipe Experience in Scotland. Learn the chanter, have a shot on the big pipes, enjoy private piping, and hear hilarious Scottish stories.',
    seoKeywords: ['Bagpipe Experience Scotland', 'Hands on Bagpipe Lesson', 'Airbnb Bagpipe Workshop Edinburgh', 'Scottish Entertainment for Tour Groups', 'Spud the Piper Masterclass']
  },
  {
    id: 'srv-elopements',
    slug: 'service-3',
    icon: 'Heart',
    title: 'Highland Elopements & Intimate Vows',
    tagline: 'Soul-stirring mountain, lochside & castle cliffside elopement piping',
    priceEstimate: 'From £350',
    basePrice: 350,
    depositAmount: 80,
    deposit: '£80 Deposit',
    popularBadge: true,
    badgeText: 'Romantic Special',
    heroImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80',
    description: 'Looking to elope in the wild Scottish Highlands, Isle of Skye, Glencoe, or atop a cliffside castle ruin? Spud brings unmatched romantic magic, piping the couple down secret glen trails and accompanying their vows with haunting acoustic echoes.',
    fullDescription: 'Scotland is the elopement capital of the world. For couples seeking a deeply intimate, wild ceremony in Glencoe, the Quiraing on the Isle of Skye, Loch Ness, or Dunnottar Castle ruins, Spud the Piper delivers majestic, spine-tingling acoustic romance. Wearing ceremonial Highland dress, Spud will hike to your chosen location, play processional melodies through the mist, pipe during your handfasting or vow exchange, and lead a celebratory dram toast.',
    features: [
      'Travel to wild remote scenic Highland & island elopement spots (Glencoe, Skye, Lochs)',
      'Full ceremonial kilt attire perfectly suited for breathtaking outdoor wedding photos',
      'Processional piping across glen trails & cliff tops',
      'Acoustic background melody for Scottish handfasting and vow exchange',
      'Celebratory quaich / whisky toast piping'
    ],
    itinerary: [
      {
        stepOrTime: 'Pre-Ceremony Hike / Arrival',
        title: 'Scenic Location Setup & Sound Echo Check',
        description: 'Spud arrives at the outdoor glen or castle viewpoint in full kilt dress, tuning drones to harmonize with the mountain wind.'
      },
      {
        stepOrTime: 'Vow Procession',
        title: 'Piping the Couple to the Vow Altar',
        description: 'A magical, atmospheric rendition of Skye Boat Song or Highland Cathedral as you walk through the heather.'
      },
      {
        stepOrTime: 'The Vows & Handfasting',
        title: 'Scottish Handfasting & Ring Exchange',
        description: 'Gentle, romantic piping to accompany traditional Scottish Celtic rituals.'
      },
      {
        stepOrTime: 'Celebration & Quaich Toast',
        title: 'Quaich Toast & Wild Photos',
        description: 'Joyful Scottish jigs as you pop champagne and take iconic photos amidst Scotland\'s dramatic peaks.'
      }
    ],
    recommendedTunes: [
      'Skye Boat Song',
      'Highland Cathedral',
      'My Love is Like a Red, Red Rose',
      'Wild Mountain Thyme',
      'Mairi\'s Wedding'
    ],
    seoTitle: 'Highland Elopement Bagpiper Scotland | Isle of Skye & Glencoe Piper',
    seoDescription: 'Hire an authentic Highland bagpiper for romantic elopements and vow renewals in Glencoe, Isle of Skye, Loch Lomond, and Scottish castle ruins.',
    seoKeywords: ['Highland Elopement Piper', 'Isle of Skye Elopement Bagpipes', 'Glencoe Wedding Piper', 'Scottish Elopement Music']
  },
  {
    id: 'srv-burns',
    slug: 'service-4',
    icon: 'Sparkles',
    title: 'Burns Suppers & Hogmanay Celebrations',
    tagline: 'Rousing Scottish energy, piping in the Haggis & Auld Lang Syne',
    priceEstimate: 'From £450',
    basePrice: 450,
    depositAmount: 100,
    deposit: '£100 Deposit',
    heroImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80',
    description: 'Celebrate the Bard in true Highland style! Spud provides the dramatic musical entrance for the Haggis, traditional reels for the dinner, and high-energy anthems to ring in the New Year.',
    fullDescription: 'From January Burns Suppers to midnight Hogmanay celebrations, Scottish parties require unmatched musical energy. Spud the Piper delivers the quintessential Scottish celebration: piping in the chef and Haggis with full ceremonial pomp, performing entertaining musical interludes between toasts, and bringing the house down with a rousing midnight rendition of Auld Lang Syne.',
    features: [
      'Grand entrance piping in the Haggis with "A Man\'s a Man for A\' That"',
      'Entertaining musical interludes between speeches and toasts',
      'Rousing reels and jigs to get the party dancing',
      'Midnight chimes & stirring rendition of "Auld Lang Syne"'
    ],
    recommendedTunes: [
      'A Man\'s a Man for A\' That',
      'Auld Lang Syne',
      'The Green Hills of Tyrol',
      'Cock o\' the North',
      'The Atholl Highlanders'
    ],
    seoTitle: 'Burns Supper & Hogmanay Bagpiper Hire Scotland | Spud the Piper',
    seoDescription: 'Hire an energetic Scottish bagpiper for Burns Night Suppers, Piping in the Haggis, and Hogmanay New Year celebrations across Scotland and the UK.',
    seoKeywords: ['Burns Night Bagpiper', 'Pipe in the Haggis Piper', 'Hogmanay Bagpiper Hire Scotland', 'Scottish New Year Piper']
  },
  {
    id: 'srv-corporate',
    slug: 'service-5',
    icon: 'Castle',
    title: 'Corporate Banquets & Castle VIP Galas',
    tagline: 'State-level Highland grandeur for international guests & brands',
    priceEstimate: 'From £550',
    basePrice: 550,
    depositAmount: 150,
    deposit: '£150 Deposit',
    heroImage: 'https://www.spudthepiper.com/og-image.png',
    description: 'Impress international delegates, royalty, and VIP clients with authentic Scottish majesty. Spud adds unmistakable grandeur to award galas, product launches, castle dinners, and corporate summits.',
    fullDescription: 'When hosting international VIP delegates, global executives, or state banquets, make a bold Scottish statement. Spud the Piper provides regal musical fanfare, red-carpet welcomes in Full Number 1 Highland Dress, solo concert salutes atop historic battlements, and pipe-ins for dignitaries.',
    features: [
      'VIP red carpet greeting with Full Number 1 Highland Dress',
      'Banquet pipe-in and solo concert performance',
      'Highland salute atop castle ramparts or main stage',
      'Photo opportunities with delegates and guests'
    ],
    recommendedTunes: [
      'Scotland the Brave',
      'Highland Laddie',
      'The Black Bear',
      'Flower of Scotland',
      'Loch Lomond'
    ],
    seoTitle: 'Corporate Event Bagpiper Scotland | Castle Banquets & VIP Galas',
    seoDescription: 'High-impact Scottish entertainment for corporate dinners, award galas, brand launches, and castle VIP receptions with master piper Spud the Piper.',
    seoKeywords: ['Corporate Bagpiper Scotland', 'Castle Banquet Piper', 'VIP Event Bagpiper Edinburgh', 'International Conference Scottish Entertainment']
  },
  {
    id: 'srv-funerals',
    slug: 'service-6',
    icon: 'Flame',
    title: 'Funerals, Memorials & Graveside Laments',
    tagline: 'A respectful, heartfelt tribute to honour your loved one',
    priceEstimate: 'From £220',
    basePrice: 220,
    depositAmount: 50,
    deposit: '£50 Deposit',
    heroImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80',
    description: 'The mournful resonance of the Highland bagpipe provides a deeply moving and dignified farewell. Spud can lead the cortege, play before and after the service, and perform soulful laments at the graveside or crematorium.',
    fullDescription: 'During times of grief, the ancient voice of the Highland bagpipe conveys what words often cannot. Spud the Piper brings the highest degree of compassion, respect, and dignified decorum to funeral and memorial services. From leading the hearse cortege to playing moving laments at the graveside, crematorium chapel, or scattering of ashes, Spud provides a fitting and unforgettable farewell.',
    features: [
      'Solemn greeting as family and mourners arrive at the chapel',
      'Leading the hearse and cortege with respectful ceremony',
      'Soulful rendition of "Flowers of the Forest" or "Going Home"',
      'Graveside final salute with "Amazing Grace"',
      'Discreet, dignified, and compassionate presence throughout'
    ],
    recommendedTunes: [
      'Amazing Grace',
      'Flowers of the Forest',
      'Going Home',
      'The Mist Covered Mountains',
      'Sleep, Dearie, Sleep'
    ],
    seoTitle: 'Funeral Bagpiper Scotland | Respectful Graveside Laments by Spud the Piper',
    seoDescription: 'Compassionate and dignified funeral bagpiper hire in Scotland. Solemn cortege leading, chapel entrance, and graveside laments including Amazing Grace and Flowers of the Forest.',
    seoKeywords: ['Funeral Bagpiper Scotland', 'Graveside Lament Bagpipes', 'Hire Piper for Funeral Edinburgh Glasgow', 'Amazing Grace Bagpipes Funeral']
  },
  {
    id: 'srv-private',
    slug: 'service-7',
    icon: 'Users',
    title: 'Anniversaries, Birthdays & Surprise Gigs',
    tagline: 'Highland surprise performances for milestones and celebrations',
    priceEstimate: 'From £350',
    basePrice: 350,
    depositAmount: 80,
    deposit: '£80 Deposit',
    heroImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
    description: 'Surprise your family or friends with a dramatic entrance from Spud the Piper! Perfect for milestone birthdays (40th, 50th, 60th), golden anniversaries, graduations, and private garden ceilidhs.',
    fullDescription: 'Make your loved one\'s special day unforgettable! Spud arrives unannounced, striking up hearty Scottish anthems that will stun and delight the guest of honor. Ideal for milestone birthdays, wedding anniversaries, family reunions, and retirement parties.',
    features: [
      'Unannounced surprise dramatic bagpipe entrance',
      'Happy Birthday in Highland bagpipe harmony',
      'Special tune requests and personal dedication',
      'Photos with the guest of honor in full Scottish kilt regalia'
    ],
    recommendedTunes: [
      'Happy Birthday Highland Style',
      'Scotland the Brave',
      'Mari\'s Wedding',
      'Auld Lang Syne'
    ],
    seoTitle: 'Surprise Bagpiper for Birthdays & Anniversaries | Spud the Piper',
    seoDescription: 'Hire Spud the Piper for surprise milestone birthdays, wedding anniversaries, graduations, and private parties across Scotland.',
    seoKeywords: ['Surprise Bagpiper Hire', 'Birthday Bagpiper Scotland', 'Anniversary Piper Edinburgh Glasgow', 'Surprise Scottish Piper']
  }
];

export const initialTravelConfig: TravelExpensesConfig = {
  baseLocationName: 'Spud\'s Highland Home Base (Aviemore, Cairngorms)',
  publicBaseDisplay: 'Aviemore, Highlands',
  exactAddressPrivate: '16 Lodge Lane High Burnside, Aviemore, PH22 1UJ United Kingdom (Confidential)',
  basePostcode: 'PH22 1UJ',
  baseLatitude: 57.1955,
  baseLongitude: -3.8350,
  freeRadiusMiles: 50,
  costPerMileAboveFree: 0.65,
  chargeType: 'return',
  overnightThresholdMiles: 120,
  overnightFee: 120,
  enableOvernightStay: true,
  customZones: [],
  maxBookingRadiusMiles: 250,
  islandFerrySurcharge: 85,
  overseasEnquiryOnly: true,
  customTravelNotes: 'Standard 50-mile free travel radius radiating from Aviemore includes Inverness, Speyside, Loch Ness, Cairngorms National Park, Pitlochry, and surrounding Highland glens. Fair mileage reimbursement applied for extended travel across Scotland. Bespoke long-distance & overseas expeditions welcome.'
};

export const initialPricingConfig: PricingConfig = {
  hidePrices: true, // Default to true as requested by Spud to display Price on Application
  poaLabel: 'Price on Application',
  poaDescription: 'Bespoke quote calculated upon inquiry based on your date, venue location & requirements.'
};

export const initialAudioConfig: AudioConfig = {
  audioPlaybackEnabled: false, // Default FALSE: master kill switch active until Spud records his original tracks
  reasonNotice: "Spud is currently in the studio recording his official Highland bagpipe repertoire. Audio previews will return soon!"
};

export const initialMailingContacts: MailingContact[] = [];

export const initialCampaigns: EmailCampaign[] = [
  {
    id: 'camp-christmas-2026',
    title: '🎄 Merry Christmas & Hogmanay Scottish Blessings',
    subject: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Festive Greetings & Happy Hogmanay from Spud the Piper!',
    heading: 'Merry Christmas & A Guid New Year from the Highlands!',
    bodyContent: 'As another fantastic year of Highland gatherings, castle weddings, and ceilidhs comes to a close, I wanted to take a moment to personally thank you for your wonderful support throughout 2026.\n\nWhether we celebrated your special wedding day, toasted the haggis, or shared a hearty dram over the bagpipes, it has been an absolute honor performing for you.\n\nWishing you and your loved ones a joyful Festive Season and a Guid New Year when it comes! Auld Lang Syne from the Cairngorms!',
    ctaText: 'View 2027 Diary & Reserve Early Dates',
    ctaUrl: 'https://spudthepiper.com/booking',
    segment: 'all',
    status: 'draft',
    templateType: 'christmas'
  },
  {
    id: 'camp-burns-2027',
    title: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Burns Night & January Haggis Season',
    subject: 'Addressing the Haggis: Burns Night Dates & Ceilidh Piping with Spud',
    heading: 'Fair fa\' your honest, sonsie face — Burns Season is Here!',
    bodyContent: 'January is fast approaching, bringing the great Scottish tradition of Rabbie Burns Suppers across the country.\n\nSpud is currently finalizing January performance schedules for haggis piping, formal toasts, and evening ceilidh bagpipe sets across the Highlands and Central Belt.\n\nIf you are organizing a Burns Supper for your company, hotel, or private gathering, secure your date now while slots remain open.',
    ctaText: 'Book Spud for Burns Night',
    ctaUrl: 'https://spudthepiper.com/booking?service=burns',
    segment: 'corporate',
    status: 'draft',
    templateType: 'burns_night'
  },
  {
    id: 'camp-anniversary-wishes',
    title: '💍 Wedding Anniversary & Highland Memories',
    subject: 'Happy Anniversary from Spud the Piper! 🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    heading: 'Celebrating Your Special Anniversary!',
    bodyContent: 'Happy Anniversary from everyone in the Highlands! It was an absolute privilege to pipe for your wedding ceremony and march you into your banquet as newly-weds.\n\nHere’s wishing you many more years filled with love, laughter, and great Scottish music!',
    ctaText: 'Share Your Anniversary Photo with Spud',
    ctaUrl: 'https://spudthepiper.com/social',
    segment: 'weddings',
    status: 'draft',
    templateType: 'anniversary'
  }
];

export const initialFaqs: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do bookings and deposits work with Spud?',
    answer: `You can check open dates and submit a provisional booking request on our interactive calendar. Spud will review the details in his diary and approve it promptly.

Once approved, here is how the booking is completed:
• You will receive an official Brevo confirmation email containing your itemised invoice.
• A secure PayPal link will be provided to settle your initial deposit (£50 – £150 depending on event scale).
• As soon as the deposit is processed via PayPal, your event date is 100% locked in Spud's live master diary.`,
    category: 'Booking & Payments',
    showOnHome: true,
    order: 1
  },
  {
    id: 'faq-2',
    question: 'How far does Spud travel?',
    answer: `Spud is based in Scotland and regularly performs across the entire country:
• Edinburgh, Glasgow, Stirling, and Perthshire
• Inverness, Aberdeen, Loch Ness, and the Scottish Highlands
• The Scottish Borders and the Western Isles (Skye, Mull, Harris, and Lewis)

Spud also frequently travels across the wider UK, Europe, the United States, and worldwide for destination weddings, VIP banquets, and corporate galas.`,
    category: 'Travel & Locations',
    showOnHome: true,
    order: 2
  },
  {
    id: 'faq-3',
    question: 'Can I choose what tartan or uniform Spud wears?',
    answer: `Yes, absolutely! Spud offers several authentic Scottish Highland dress styles to match your event theme:
• Full Ceremonial Number 1 Military Dress: Feather bonnet, ceremonial military jacket, cross-belt, and full plaid
• Fraser Tartan: Classic vibrant red clan tartan worn by Calum Fraser
• Black Watch Government Tartan: Traditional navy and forest green regimental tartan
• Modern Highland Day Tweed: Relaxed tweed jacket with coordinated muted kilt tones

You can select your preferred dress code directly on the booking form or discuss custom accessories during consultation.`,
    category: 'Attire & Dress Code',
    showOnHome: true,
    order: 3
  },
  {
    id: 'faq-4',
    question: 'Can I request specific bagpipe tunes for my wedding or event?',
    answer: `Yes! Spud has an extensive musical repertoire suited for ceremonies, marches, and upbeat celebrations:
• Traditional Wedding Processionals: Highland Cathedral, Scotland the Brave, Mairi's Wedding
• Solemn Laments & Hymns: Amazing Grace, Flowers of the Forest, Going Home, Hector the Hero
• Upbeat Marches & Jigs: The Black Bear, Cock of the North, Campbeltown Loch, Steam Train to Mallaig

If you have a special or contemporary song request, let Spud know during your booking enquiry and he will gladly arrange it for your performance.`,
    category: 'Music & Repertoire',
    showOnHome: true,
    order: 4
  },
  {
    id: 'faq-5',
    question: 'What happens if it rains or there is bad Scottish weather?',
    answer: `Highland bagpipes and professional Scottish pipers are well-accustomed to Scottish weather!

Spud can comfortably perform outdoors in light rain or misty Highland conditions. Should severe weather or heavy downpours occur, he will seamlessly transition to sheltered positions such as:
• Covered castle porticos and grand archways
• Indoor ceremony halls and church foyers
• Drinks reception marquees and banquet entrances`,
    category: 'Event Logistics',
    showOnHome: true,
    order: 5
  },
  {
    id: 'faq-6',
    question: 'What is the "Highland Bagpipe Experience" and where can it take place?',
    answer: `The Highland Bagpipe Experience is an interactive, hands-on workshop led personally by Spud the Piper.

What the experience includes:
• Practice chanters for every guest to learn the Scottish scale and basic bagpipe fingering
• A hands-on opportunity for each participant to play the Great Highland Bagpipe
• An intimate private concert featuring traditional Highland airs and Scottish storytelling
• Memorable photo opportunities alongside Spud in full ceremonial kilt regalia

Ideal for overseas tour groups, corporate incentive days, family gatherings, and holidaymakers staying at lodges or castles across Scotland.`,
    category: 'Highland Experience',
    showOnHome: true,
    order: 6
  },
  {
    id: 'faq-7',
    question: 'When is the remaining balance due after the deposit?',
    answer: `The remaining balance after the initial deposit is due prior to the event date or can be settled on the day of the performance.

Available settlement methods:
• Direct bank transfer (BACS)
• Credit or Debit card
• Cash on the day of the event`,
    category: 'Booking & Payments',
    showOnHome: true,
    order: 7
  }
];

export const initialGallery: GalleryItem[] = [];

export const initialPartners: PartnerItem[] = [
  {
    id: 'partner-kilt-box',
    name: 'Kilt in a Box (KiltCraft)',
    tagline: 'Traditional 8-Yard Kilt Making Kits & Interactive Masterclass',
    category: 'Highland Attire & Kilts',
    description: 'Your interactive, step-by-step masterclass and complete kits for making a professional 8-yard traditional Scottish kilt. Authentic heavy-weight Scottish wool tartan, bespoke tailoring tools, canvas, lining, and high-definition video lessons.',
    websiteUrl: 'https://kiltinabox.com',
    location: 'Scotland / Worldwide Delivery',
    badge: 'Official Sister Venture',
    specialPerk: 'Complete 8-yard bespoke kiltmaking kits & step-by-step masterclass',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Kiltmaking', 'Scottish Tartan', 'DIY Kilt Kit', 'Highland Dress']
  },
  {
    id: 'partner-community-hub',
    name: 'My Community Hub',
    tagline: 'Your Local Scottish Community & Business Network App',
    category: 'Scottish Community & Apps',
    description: 'The hyperlocal Scottish community platform connecting local residents, independent businesses, Highland event organizers, and civic groups in real-time. Discover local wedding vendors, services, and live community broadcasts.',
    websiteUrl: 'https://my-community-hub.co.uk',
    location: 'Highlands & Across Scotland',
    badge: 'Verified App Partner',
    specialPerk: 'Free local community listings and wedding supplier network access',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Community App', 'Scottish Business', 'Local Events', 'Highland Hub']
  },
  {
    id: 'partner-geomapping',
    name: 'GeoMapping Systems',
    tagline: 'Professional GPS Land Mapping & Scottish Estate Auditing',
    category: 'Estate & Geospatial Tech',
    description: 'Surveyor-grade GPS measurement and mapping for Scottish estates, historic castle grounds, farms, and rural properties. Precision boundary audit engine differentiating total perimeter ownership from productive land.',
    websiteUrl: 'https://www.gps-mapping.allthejam.co.uk',
    location: 'Highlands, Scotland',
    badge: 'Geospatial Partner',
    specialPerk: 'High-precision GPS land & estate boundary mapping',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['GPS Mapping', 'Estate Management', 'Land Surveying', 'Castle Grounds']
  },
  {
    id: 'partner-kilt-hire',
    name: 'Highland Kilt Hire Portal',
    tagline: 'Automated QR-Code Inventory & Highland Formal Wear Rental',
    category: 'Highland Attire & Kilts',
    description: 'Complete formal Highland wear and traditional kilt rental platform for wedding parties, banquets, and Scottish gatherings. QR-code wardrobe tracking, express fitting schedules, and complete No. 1 / Prince Charlie jacket packages.',
    websiteUrl: 'https://kilthire.allthejam.co.uk',
    location: 'Aviemore, Inverness & Central Scotland',
    badge: 'Wedding Kilt Hire',
    specialPerk: 'Groom & bridal party group fitting coordination with express collection',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Kilt Hire', 'Highland Formal Wear', 'Wedding Kilts', 'Prince Charlie']
  },
  {
    id: 'partner-driveswift',
    name: 'DriveSwift AI',
    tagline: 'AI-Powered Platform for Driving Instructors & Pupils',
    category: 'Scottish Community & Apps',
    description: 'All-in-one platform for modern driving instructors and learner drivers across Scotland. Real-time pupil progress tracking, interactive lesson planning, automated payments, and smart scheduling.',
    websiteUrl: 'https://driveswift.allthejam.co.uk',
    location: 'Scotland & UK Nationwide',
    badge: 'EdTech App',
    specialPerk: 'Smart lesson tracking and digital pupil progress portal',
    isFeatured: false,
    reciprocalBacklink: true,
    tags: ['Mobility App', 'Driving Instructor Tech', 'Progress Tracker']
  },
  {
    id: 'partner-stirling-castle',
    name: 'Historic Scottish Castle Venues',
    tagline: 'Iconic Castle Wedding & Event Venues Across Scotland',
    category: 'Castles & Historic Venues',
    description: 'From the dramatic battlements of Stirling Castle and Edinburgh Castle to the romantic lochside ruins of Eilean Donan and Blair Castle in Highland Perthshire. Spud regularly performs across these historic strongholds.',
    websiteUrl: 'https://www.historicenvironment.scot',
    location: 'Highlands, Stirling, Edinburgh & Perthshire',
    badge: 'Premier Venue Partner',
    specialPerk: 'Acoustic pipe-in coordination across historic castle drawbridges & courtyards',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Castle Weddings', 'Historic Venues', 'Stirling Castle', 'Eilean Donan']
  },
  {
    id: 'partner-humanist-celebrants',
    name: 'Humanist Society Scotland',
    tagline: 'Legal Scottish Wedding Celebrants & Personalized Ceremonies',
    category: 'Wedding Suppliers & Film',
    description: 'Official humanist celebrants providing warm, deeply personal, and legally binding outdoor and castle wedding ceremonies, quaich toasts, and traditional Scottish handfasting rituals.',
    websiteUrl: 'https://www.humanism.scot',
    location: 'All Scottish Regions',
    badge: 'Trusted Celebrants',
    specialPerk: 'Seamless coordination for processional bagpipe entrance & handfasting tunes',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Celebrants', 'Humanist Weddings', 'Handfasting', 'Quaich Toast']
  },
  {
    id: 'partner-highland-photography',
    name: 'Scottish Highland Wedding Photography & Cinema',
    tagline: 'Dramatic Elopement & Castle Wedding Visual Storytelling',
    category: 'Wedding Suppliers & Film',
    description: 'Award-winning Scottish wedding photographers and cinematic filmmakers capturing the wild romance of Highland elopements, Isle of Skye mountain backdrops, and castle ballroom ceilidhs.',
    websiteUrl: 'https://www.scottishweddingdirectory.co.uk',
    location: 'Highlands, Skye, Glencoe & Edinburgh',
    badge: 'Visual Arts Partner',
    specialPerk: 'Coordinated photo stops with Spud in Full No. 1 Highland Dress',
    isFeatured: true,
    reciprocalBacklink: true,
    tags: ['Wedding Photography', 'Elopement Film', 'Isle of Skye', 'Glencoe Photos']
  }
];

export const initialAttires: AttireItem[] = [
  {
    id: 'no1',
    name: 'Full No. 1 Dress (Feather Bonnet & Plaid)',
    title: 'Full Ceremonial Number 1 Military Dress',
    tagline: 'The ultimate royal and castle spectacle',
    description: 'Feather bonnet, cross-belt with silver crest, full shoulder plaid, horsehair sporran, doublet tunic, spats, and dirk. Maximum visual majesty.',
    colorScheme: ['#991B1B', '#1E3A8A', '#D4AF37', '#000000'],
    bestFor: 'Castle Weddings, Cathedral Ceremonies & VIP State Galas',
    imageUrl: '/og-image.png',
    order: 1
  },
  {
    id: 'fraser-tartan',
    name: 'Fraser Tartan (Traditional Clan Red)',
    title: 'Fraser Highland Dress',
    tagline: 'The iconic traditional Fraser clan red tartan',
    description: 'Bright, bold red clan tartan worn by Calum Fraser, paired with Prince Charlie black formal jacket, silver thistle buttons, and dress sporran.',
    colorScheme: ['#DC2626', '#1D4ED8', '#F59E0B', '#15803D'],
    bestFor: 'Traditional Weddings, Burns Suppers & Hogmanay',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
    order: 2
  },
  {
    id: 'black-watch',
    name: 'Black Watch Tartan (Military Green/Blue)',
    title: 'Black Watch Government Tartan',
    tagline: 'Subtle, distinguished military elegance',
    description: 'Deep navy, forest green and black woven tartan. Understated and distinguished with formal Prince Charlie or Argyle jacket.',
    colorScheme: ['#064E3B', '#1E3A8A', '#0F172A'],
    bestFor: 'Formal Evening Dinners, Memorials & Autumn/Winter Weddings',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80',
    order: 3
  },
  {
    id: 'modern-tweed',
    name: 'Modern Day Highland Tweed Jacket',
    title: 'Contemporary Highland Day Tweed',
    tagline: 'Modern Scottish chic for rustic and outdoor weddings',
    description: 'Tailored Scottish wool tweed jacket and waistcoat with antler or horn buttons. Relaxed yet deeply stylish Scottish heritage aesthetic.',
    colorScheme: ['#78716C', '#334155', '#D97706'],
    bestFor: 'Barn & Woodland Weddings, Daytime Receptions & Outdoor Venues',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
    order: 4
  },
  {
    id: 'isle-of-skye',
    name: 'Isle of Skye Tartan (Purple/Heather/Green)',
    title: 'Isle of Skye Misty Tartan',
    tagline: 'Inspired by the purple heather & sea mists',
    description: 'Muted purple, heather, sage green and slate blue tones reminiscent of the Cuillin mountains and Western Isles.',
    colorScheme: ['#6B21A8', '#047857', '#64748B'],
    bestFor: 'Romantic Highland Weddings, Destination Elopements & Celtic Themes',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
    order: 5
  }
];

export const initialVideos: VideoItem[] = [
  {
    id: 'vid-spud-intro',
    title: 'Introducing Spud The Piper • Scottish Bagpiper',
    youtubeUrl: 'https://youtu.be/38zXOmwZVBA',
    youtubeId: '38zXOmwZVBA',
    description: 'Listen to Spud the Piper introduce himself, his background, his passion for the Great Highland Bagpipe, and what makes a performance truly unforgettable.',
    category: 'Introductions & Speaking',
    isFeatured: true,
    order: 1,
    addedAt: '2026-10-11T12:00:00.000Z'
  }
];

export const initialBlogPosts: BlogPost[] = [
  {
    id: 'post-eilean-donan-castle-wedding',
    slug: 'eilean-donan-castle-scottish-wedding',
    title: 'A Misty Castle Ceremony: Piping at Eilean Donan Castle',
    subtitle: 'Soulful bagpipes echoing across Loch Duich for a breathtaking Scottish castle wedding',
    excerpt: 'Watch the video from our magical wedding day at Eilean Donan Castle, welcoming guests across the stone bridge and piping Highland Cathedral as the bride stepped into the historic courtyard.',
    content: `There is no place on Earth quite like Eilean Donan Castle when the morning mist begins to lift over Loch Duich.

I arrived two hours before ceremony time in my Full Ceremonial Number 1 Military Dress—feather bonnet, full plaid, and silver buckles polished to a shine. The wind was gentle, just enough to catch the plaid, and the acoustic resonance off the ancient thirteenth-century stone ramparts was pure magic.

As the guests made their way across the iconic arched stone bridge, I stood at the castle gatehouse playing "The Skye Boat Song" and welcoming friends and family who had traveled from all over Scotland and North America.

When the ceremony commenced, the acoustic chanter notes of "Highland Cathedral" rang out across the courtyard as the bride entered. You could hear a pin drop between the drone harmonies.

Following the vows and a celebratory quaich toast, we launched straight into "Mairi's Wedding" as the newlyweds exited through a storm of confetti. Moments like this remind me why I have spent over 40 years playing the pipes. Check out the video clip above for a taste of the day!`,
    category: 'Scottish Castle & Highland Weddings',
    isCustomCategory: false,
    youtubeUrl: 'https://youtu.be/38zXOmwZVBA',
    youtubeId: '38zXOmwZVBA',
    featuredImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&auto=format&fit=crop&q=80',
    venueName: 'Eilean Donan Castle',
    venueLocation: 'Dornie, Kyle of Lochalsh, Scottish Highlands',
    tartanChoice: 'Full No. 1 Dress (Feather Bonnet & Plaid)',
    tunesPlayed: ['Highland Cathedral', 'Mairi\'s Wedding', 'Scotland the Brave'],
    author: 'Spud The Piper',
    publishDate: '2026-10-15',
    isPublished: true,
    isFeatured: true,
    readTimeMinutes: 4,
    views: 0,
    likes: 0,
    tags: ['Castle Wedding', 'Highland Bagpipe', 'Eilean Donan', 'Highland Cathedral', 'Full Number 1 Dress'],
    createdAt: '2026-10-15T11:00:00.000Z'
  },
  {
    id: 'post-highland-bagpipe-experience-loch-lomond',
    slug: 'highland-bagpipe-experience-loch-lomond',
    title: 'Teaching Chanters & Laughs at Loch Lomond Holiday Lodge',
    subtitle: 'How a group of visiting friends from Amsterdam mastered the Scottish scale in under an hour',
    excerpt: 'A hilarious and unforgettable hands-on Highland Bagpipe Experience on the shores of Loch Lomond. Practice chanters, laughter, and letting everyone have a go at the big pipes!',
    content: `Last week I drove out to a stunning private lodge overlooking Loch Lomond for one of my favorite bookings: The Ultimate Highland Bagpipe Experience.

A group of six friends visiting Scotland had booked a 90-minute workshop to kick off their Highland road trip. When I walked in with my kilt and a bundle of sanitised practice chanters, the curiosity in the room was electric!

We started with a quick rundown of how the bag, blowpipe, and drones function together—it's essentially a lungs-and-bellows engine that hasn't changed fundamentally in hundreds of years. Within 20 minutes, every single one of them was playing the basic Scottish scale and attempting "Scotland the Brave"!

Then came the grand finale: "Have a Shot on the Big Pipes". Holding up the full bagpipes, squeezing the bag under the arm, and trying to keep three drone reeds vibrating all at once produced tears of laughter. We finished with a private mini-concert by the wood-burning stove and souvenir photos in the feather bonnet.

If you are renting a holiday cottage or lodge in Scotland, there is no better way to spend an afternoon!`,
    category: 'The Ultimate Highland Bagpipe Experience',
    isCustomCategory: false,
    youtubeUrl: 'https://youtu.be/38zXOmwZVBA',
    youtubeId: '38zXOmwZVBA',
    featuredImageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
    venueName: 'Loch Lomond Holiday Lodges',
    venueLocation: 'Loch Lomond, Argyll',
    tartanChoice: 'Modern Day Highland Tweed Jacket',
    tunesPlayed: ['The Skye Boat Song', 'Scotland the Brave', 'Flower of Scotland'],
    author: 'Spud The Piper',
    publishDate: '2026-10-10',
    isPublished: true,
    isFeatured: false,
    readTimeMinutes: 3,
    views: 0,
    likes: 0,
    tags: ['Bagpipe Experience', 'Loch Lomond', 'Practice Chanter', 'Scottish Workshop', 'Holiday Lodge Entertainment'],
    createdAt: '2026-10-10T14:30:00.000Z'
  },
  {
    id: 'post-glencoe-mountain-elopement',
    slug: 'glencoe-mountain-intimate-elopement',
    title: 'Wild Mountain Romance: An Intimate Handfasting in Glencoe',
    subtitle: 'Pure acoustic drone echoes amidst the towering peaks of the Three Sisters',
    excerpt: 'Hiking into the heart of Glencoe with Highland bagpipes for a romantic two-person handfasting ceremony amidst the Scottish heather and mist.',
    content: `Glencoe has a soul that cannot be captured in words—it has to be heard.

For Sarah and Callum's elopement, we hiked 15 minutes up into the heather beneath the towering buttresses of the Three Sisters. They had traveled from Canada to exchange their private vows with just their celebrant, their photographer, and myself.

As the couple stood on the rocky outcrop overlooking the valley, I struck up the pipes from 50 yards away with Dougie MacLean's "Caledonia". The sound bounced off the granite peaks, creating a natural cathedral of sound.

During the Celtic handfasting cord ritual, I transitioned gently into "The Skye Boat Song". After they sealed their vows with a dram of 12-year-old single malt from their silver quaich, we celebrated with upbeat Scottish jigs as the evening golden hour bathed the mountains in amber light.

An unforgettable privilege to be the sole musical witness to such a private milestone.`,
    category: 'Highland Elopements & Intimate Vows',
    isCustomCategory: false,
    youtubeUrl: 'https://youtu.be/38zXOmwZVBA',
    youtubeId: '38zXOmwZVBA',
    featuredImageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
    venueName: 'The Three Sisters, Glencoe',
    venueLocation: 'Glencoe Valley, Scottish Highlands',
    tartanChoice: 'Black Watch Tartan (Military Green/Blue)',
    tunesPlayed: ['The Skye Boat Song (Outlander Theme)', 'Caledonia', 'Wild Mountain Thyme'],
    author: 'Spud The Piper',
    publishDate: '2026-10-04',
    isPublished: true,
    isFeatured: false,
    readTimeMinutes: 3,
    views: 0,
    likes: 0,
    tags: ['Glencoe Elopement', 'Highland Elopement', 'Handfasting', 'Outlander Theme', 'Black Watch Tartan'],
    createdAt: '2026-10-04T09:15:00.000Z'
  },
  {
    id: 'post-burns-supper-hopetoun-house',
    slug: 'piping-in-the-haggis-hopetoun-house',
    title: 'Piping in the Great Chieftain o\' the Puddin-Race!',
    subtitle: 'The pomp, poetry, and midnight roar of a classic Scottish Burns Night',
    excerpt: 'Leading the ceremonial chef and Haggis into the grand ballroom at Hopetoun House, followed by rousing reels and Auld Lang Syne.',
    content: `There is no Scottish tradition quite as raucous, theatrical, and heartwarming as a proper Burns Supper.

At Hopetoun House just outside Edinburgh, 180 guests had gathered under the chandeliers. When the double doors swung open, I stepped forward in the Fraser Tartan playing "A Man's a Man for A' That", leading the head chef as he carried the silver platter bearing the steaming Haggis high above his head.

The room erupted into rhythmic clapping. We circled the banquet tables twice before delivering the Haggis to the podium for the famous "Address to a Haggis", punctuated by the dramatic plunge of the dirk!

Later in the evening, after the toasts to the lassies and laddies, I brought the pipes back for a high-energy medley of reels and strathspeys that had everyone on their feet. We finished with everyone joining hands in the circle for a spine-tingling "Auld Lang Syne". Slàinte mhath!`,
    category: 'Burns Suppers & Hogmanay Celebrations',
    isCustomCategory: false,
    youtubeUrl: 'https://youtu.be/38zXOmwZVBA',
    youtubeId: '38zXOmwZVBA',
    featuredImageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
    venueName: 'Hopetoun House Ballroom',
    venueLocation: 'South Queensferry, Edinburgh',
    tartanChoice: 'Fraser Tartan (Traditional Clan Red)',
    tunesPlayed: ['A Man\'s a Man for A\' That', 'Auld Lang Syne', 'The Atholl Highlanders'],
    author: 'Spud The Piper',
    publishDate: '2026-09-28',
    isPublished: true,
    isFeatured: false,
    readTimeMinutes: 4,
    views: 0,
    likes: 0,
    tags: ['Burns Night', 'Address to the Haggis', 'Hopetoun House', 'Fraser Tartan', 'Auld Lang Syne'],
    createdAt: '2026-09-28T18:00:00.000Z'
  }
];

export const initialTillPresets = [
  { name: 'Wedding Balance Settlement', price: 250.00, category: 'Weddings' },
  { name: 'Ceilidh Piping Extension (1 Hour)', price: 150.00, category: 'Performances' },
  { name: 'Drinks Reception Performance', price: 200.00, category: 'Performances' },
  { name: 'Highland Castle Performance Fee', price: 350.00, category: 'Performances' },
  { name: 'Direct Piper Tip & Gratuity', price: 20.00, category: 'Gratuity' },
  { name: 'Generous Piper Tip & Gratuity', price: 50.00, category: 'Gratuity' },
  { name: 'Spud the Piper CD / Keepsake', price: 15.00, category: 'Merchandise' },
];









