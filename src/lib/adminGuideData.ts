import {
  Calendar,
  CreditCard,
  DollarSign,
  Compass,
  Share2,
  Edit3,
  MessageSquare,
  Smartphone,
  ShieldCheck,
  BarChart3,
  Newspaper,
  QrCode,
  Mail,
  Star,
  Camera,
  Search,
  LayoutDashboard,
  Megaphone,
} from 'lucide-react';

export interface GuideSection {
  id: string;
  title: string;
  shortDesc: string;
  icon: any;
  badge: string;
  badgeColor: string;
  targetTab?: string;
  steps: {
    title: string;
    description: string;
    tip?: string;
  }[];
  faq: {
    q: string;
    a: string;
  }[];
}

export const ADMIN_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'bookings',
    title: '📅 1. Booking Inquiries, Approvals & Bespoke Surcharges',
    shortDesc:
      'Reviewing date requests, checking music choices & dress, approving bookings, confirming Outlook/external bookings, and recording manual payments.',
    icon: Calendar,
    badge: 'Core Routine',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    targetTab: 'bookings',
    steps: [
      {
        title: 'Step 1: Client Reserves a Date on the Website',
        description:
          'A couple or corporate client visits your website, picks an open date on the calendar, enters their venue location, chooses their dress tartan, preferred time slot, and favorite tunes, then submits their inquiry. Clients can only pick valid future dates (past dates and same-day dates are locked to prevent mistakes). No upfront charge is taken yet.',
        tip: 'The public website shows booked time slots as "Unavailable" without showing any private client names or personal event details.',
      },
      {
        title: 'Step 2: Review Full Details in the Booking Approval Modal',
        description:
          'Click on "Booking Approvals & Deposits" in the left menu. Click "Open Request & Details" on any card to view the full dossier: Client Contact & Email, Preferred Time Slot (e.g. 13:30 - 16:30), Venue & Distance from Aviemore, Highland Dress Attire, and Requested Bagpipe Tunes (e.g. Highland Cathedral, Scotland the Brave).',
        tip: 'The distance calculator automatically works out road mileage from your Aviemore base (PH22 1UJ).',
      },
      {
        title: 'Step 3: Apply or Waive Travel Surcharges with 1 Click',
        description:
          'Inside the approval window, you will see the calculated travel expenses. You can click "Waive Surcharge" to give free travel to friends or local clients, or "Apply Surcharge" to include it in their quote. The total fee updates automatically in real-time.',
      },
      {
        title: 'Step 4: Double-Check Price & Holiday Rates, Then Send Brevo Approval',
        description:
          'You can type a personalized reply right inside the "Message Client Directly" box and hit "Send Brevo Message". When ready, click "Approve & Send Brevo Invoice". A final double-check popup appears showing the Date, Venue, editable Base Package Fee (£), Deposit (£), and Final Total — plus a bright warning banner if the booking falls on a special holiday (Christmas Eve/Day, Boxing Day, Hogmanay, New Year\'s Day, Burns Night, or St Andrew\'s Day). Tick the double-check box and click "Confirm & Send Invoice".',
        tip: 'Every action (Approval, Decline, Revert, or Price Update) is logged in the Audit Trail with a clear Admin / User / Automatic badge and the exact person who made the change.',
      },
      {
        title: 'Step 5: Confirmed Directly via Outlook / Phone? ("Confirm Externally")',
        description:
          'If you already emailed the client directly from Outlook or confirmed the gig by phone, click the "Confirm Externally (Outlook / Phone)" button right beside Approve Request. This immediately locks the requested date and time slot into your calendar and starts an audit trail. Inside that popup, you can also tick if they have already paid a deposit or full amount, type the exact amount paid, and the system automatically calculates the remaining balance and lets you send them an official invoice or receipt.',
        tip: 'Always log Outlook-confirmed bookings here so your website diary stays accurate and prevents double-bookings!',
      },
      {
        title: 'Step 6: Flexible Payment Options (Online, Phone Card, BACS/Cash, or WhatsApp Link)',
        description:
          'Once approved, the client is sent their payment link. In addition, you have three flexible payment controls right on the booking card: "Pay / Card (Phone)" to take card details over the phone, "Record Manual Deposit" for BACS or cash payments, and "Copy Link" to send the payment link via WhatsApp or text message.',
        tip: 'Any of these payment actions automatically locks the date as Confirmed and issues the official Brevo receipt!',
      },
    ],
    faq: [
      {
        q: 'What if I already confirmed a client via Outlook email?',
        a: 'Use the "Confirm Externally" button on their booking request. It adds their date and time slot straight to your calendar, lets you record any payment already taken (or £0 if unpaid), calculates the outstanding balance, and optionally emails them a receipt or balance invoice.',
      },
      {
        q: 'What if I approved a booking with the wrong price (e.g. a Christmas Day or holiday rate)?',
        a: '1) Open the booking → go to the "Pricing & Surcharges" tab, enter the correct Total Fee & Deposit, and click Save (this updates the live PayPal payment link immediately!). 2) Send a quick polite note via "Message Client Directly" explaining the holiday rate update. 3) Once confirmed, click "Resend Approval Email" to send the updated invoice.',
      },
      {
        q: 'What if I accidentally declined a booking?',
        a: 'Open the "Declined" tab in Booking Approvals & Deposits. Every declined booking has two recovery buttons: "Revert to Pending" (moves it back to Pending Approval) or "Approve & Send Apology Email" (immediately approves it, adds it to Spud\'s calendar, and emails the client a warm apology & confirmation).',
      },
      {
        q: 'What happens if I click "Decline Booking"?',
        a: 'The inquiry is marked declined, the client is politely notified by email, and the slot is kept free for other inquiries.',
      },
      {
        q: 'Where do I see what music the client requested?',
        a: 'Open any booking by clicking "Open Request & Details" — the full list of requested tunes, dress tartan, and preferred time slots are displayed clearly in the dossier.',
      },
    ],
  },
  {
    id: 'payments',
    title: '💳 2. Payment Gateway: Online Deposits, Phone Card Terminal, BACS & Cash',
    shortDesc:
      'Live automated PayPal deposits, taking card payments over the phone, recording offline BACS/cash deposits, 1-click WhatsApp link copying, and the 7-day payment watchdog.',
    icon: CreditCard,
    badge: 'Automations & Cashflow',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    targetTab: 'bookings',
    steps: [
      {
        title: 'Step 1: Automated Client Online Payments (PayPal / Debit / Credit Card)',
        description:
          'When you approve a booking, Brevo automatically emails the client an official invoice containing their private payment link. The client can pay their deposit online in seconds using PayPal, Debit Card, or Credit Card. Once paid, the system automatically marks the booking Confirmed & Locked (green badge), records the transaction in the audit trail, and immediately dispatches the official Brevo Confirmed Receipt with remaining balance details.',
        tip: 'Both the main Bookings list and the detailed dossier show the exact deposit paid, payment method, transaction reference, and remaining balance due.',
      },
      {
        title: 'Step 2: Taking Card Payments Over the Phone ("Pay / Card (Phone)")',
        description:
          'If a client calls you up wanting to pay their deposit with their debit or credit card over the phone, click the blue "Pay / Card (Phone)" button. This opens the secure live payment terminal right inside the Back Office where you can enter their card details. The transaction is processed immediately into your PayPal merchant account and the date is instantly locked.',
        tip: 'Perfect for older clients, wedding planners, or corporate organizers who prefer phone transactions.',
      },
      {
        title: 'Step 3: Recording Manual Deposits ("Record Manual Deposit" for BACS / Cash)',
        description:
          'If a client pays their deposit by direct bank transfer (BACS) into your bank account, pays cash in person, or sends a cheque, click "Record Manual Deposit". You can choose the payment method (BACS, Cash, Phone Card, Cheque), enter the bank reference or statement memo, and click "Confirm Deposit & Lock Date". This updates the diary, recalculates the remaining balance, and optionally sends the client an official Brevo confirmation receipt.',
        tip: 'The Brevo confirmation email dynamically updates to show "Deposit Paid via BACS" or "Deposit Paid via Cash" instead of PayPal.',
      },
      {
        title: 'Step 4: 1-Click WhatsApp & SMS Payment Link ("Copy Link")',
        description:
          'If a client says they did not see their email or you are communicating via WhatsApp or text message, click the "Copy Link" button on their booking card. The client\'s private invoice link (e.g. https://spudthepiper.com/pay?id=...) is copied to your clipboard instantly with a green checkmark confirmation, ready to paste straight into your chat.',
      },
      {
        title: 'Step 5: Remaining Balance Due Date & 7-Day Automated Watchdog',
        description:
          'The remaining balance (e.g. Total £480 - £150 deposit = £330 remaining) is scheduled to be paid by the day before the event. If the balance has not been settled 7 days prior to the gig, the automated diary watchdog sends a polite reminder email to the client, while alerting Spud.',
        tip: 'Spud also receives an automated 1-Day Urgent Briefing email 24 hours before the gig with venue address, client phone number, and timing breakdown so you never miss an event.',
      },
      {
        title: 'Step 6: Mark Remaining Balance Paid for Cash on the Day or Bank Transfer',
        description:
          'When the client settles their remaining balance in cash on the day of the performance or via direct bank transfer, click "Mark Remainder Paid (£...)" on the booking. This flags the gig as "100% Fully Settled", records the audit timestamp, and issues the full final settlement receipt via Brevo.',
      },
    ],
    faq: [
      {
        q: 'What if a client pays by bank transfer (BACS)?',
        a: 'Click "Record Manual Deposit" on the booking card, select "BACS / Direct Bank Transfer", verify the reference or statement note, and click "Confirm Deposit & Lock Date". The booking is immediately confirmed in your diary and the client receives their official Brevo receipt.',
      },
      {
        q: 'Can I take card payments over the phone for clients?',
        a: 'Yes! Click "Pay / Card (Phone)" on any approved booking. You can enter their debit/credit card details into the secure virtual terminal directly.',
      },
      {
        q: 'How do I send a client their payment link via WhatsApp or text?',
        a: 'Click "Copy Link" on the booking card. The full secure payment URL is copied to your clipboard ready to paste into WhatsApp, Messenger, or an SMS.',
      },
      {
        q: 'Can I manually trigger the 7-day or 1-day reminder emails?',
        a: 'Yes! Inside any confirmed booking modal, you will find buttons for "Send 7-Day Balance Reminder" and "Send 1-Day Event Briefing" to dispatch them with 1 click anytime.',
      },
      {
        q: 'What if a client pays the full amount upfront?',
        a: 'If the full amount is settled, the remaining balance immediately shows £0.00 with a green "Fully Settled" badge, and no balance reminder emails will be sent.',
      },
    ],
  },
  {
    id: 'diary',
    title: '🗓️ 3. Private Interactive Diary & Performance Breakdown',
    shortDesc:
      'Keeping your schedule private from the public while managing confirmed vs pending gigs and time slots in the Back Office.',
    icon: Calendar,
    badge: 'Schedule Control',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    targetTab: 'diary',
    steps: [
      {
        title: 'Step 1: Private Back Office Diary vs Public Calendar',
        description:
          'In the Back Office Interactive Diary, you see full event titles, client names, venues, and timings. On the public website calendar, visitors only see booked time slots marked as "Unavailable" — private titles and personal appointments are completely hidden from public view.',
      },
      {
        title: 'Step 2: Clear Monthly Summary (Confirmed vs Pending)',
        description:
          'At the top of the diary, you will see a clear monthly counter: e.g. "2 Event(s) this month — 1 Confirmed, 1 Pending". You can toggle between Month View, List View, or filter by Confirmed vs Pending bookings.',
        tip: 'Confirmed events are highlighted in rich Scottish emerald green, while pending inquiries are shown in amber.',
      },
      {
        title: 'Step 3: Adding Manual Bookings (Phone / WhatsApp / In Person)',
        description:
          'When you take a booking over the phone, click the golden "+ Add Manual Booking" button at the top of the diary. Enter the client\'s name, date, time slot, venue, package, and agreed price to block out the slot immediately.',
      },
      {
        title: 'Step 4: Live Google Calendar & Android Phone Synchronization',
        description:
          'Your Back Office diary is linked live with your Google Calendar (spudthepiper@gmail.com). Personal events and holds on your Google Calendar appear right in your diary grid with a blue 🗓️ badge. Plus, you can copy your Android Feed URL into Google Calendar once, and all confirmed website bookings, venue locations, client contact info, and tartan choices will automatically appear on your Android phone!',
        tip: 'Leave "Block Public Bookings on GCal Events" checked to ensure customers cannot book any dates or times you have marked as busy on your phone calendar.',
      },
    ],
    faq: [
      {
        q: 'Can the public see my private appointment titles on the website?',
        a: 'No! The public calendar only displays the time slot as "Unavailable" so clients know when you are busy without ever seeing personal titles or client names.',
      },
      {
        q: 'How do website bookings appear on my Android phone?',
        a: 'In the Diary, click "Copy Android Feed URL". Open calendar.google.com on any computer or mobile browser, click the "+" next to Other calendars, choose "From URL", and paste the link. All website gigs will now sync permanently into your Android phone calendar with one-tap Google Maps directions!',
      },
      {
        q: 'Can I send an individual booking straight to my Google Calendar?',
        a: 'Yes! When viewing any booking details, click the "Add to Google Calendar" button. It will open Google Calendar with the client name, venue, timings, tartan, and notes pre-filled and ready to save in one tap.',
      },
    ],
  },
  {
    id: 'pricing',
    title: '💰 4. Services, Pricing & "Price on Application" (POA) Studio',
    shortDesc:
      'How to switch between showing fixed prices or keeping prices hidden with bespoke quotes on inquiry.',
    icon: DollarSign,
    badge: 'Pricing Controls',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    targetTab: 'services',
    steps: [
      {
        title: 'Step 1: Open Services, Pricing & POA Studio',
        description:
          'Click on "Services, Pricing & POA Studio" in the left sidebar menu. At the top of the page, you will see the "💰 Public Pricing & Price on Application (POA) Controls" box.',
      },
      {
        title: 'Step 2: Choose Your Display Mode',
        description:
          'Click either:\n• "Hide Public Prices — Show Price on Application (POA)" (Spud\'s Preferred): Hides all rigid £ prices on the homepage and booking calendar. Visitors see "Price on Application" and submit their event details for your tailored quote.\n• "Show Public Fixed Prices & Estimates": Displays package rates (e.g. £480) publicly.',
        tip: 'Your choice syncs to the website instantly in real-time. You can change this anytime with one click.',
      },
      {
        title: 'Step 3: Customize the Public Label & Packages',
        description:
          'You can customize what visitors see — for example "Price on Application", "Bespoke Quote on Request", or "POA" — and edit individual service descriptions, durations, or inclusions.',
      },
    ],
    faq: [
      {
        q: 'How does PayPal work if prices are hidden (POA)?',
        a: 'When a client submits an inquiry, they reserve the date. You review their venue and requirements, enter your bespoke quote, and when you click Approve, the system sends them their PayPal invoice link with your exact agreed price.',
      },
    ],
  },
  {
    id: 'travel',
    title: '🚗 5. Travel Radius, Aviemore Highland Base & Surcharges',
    shortDesc:
      'How the 50-mile Aviemore free travel radius, mileage calculator, and overnight stays work.',
    icon: Compass,
    badge: 'Automated Logistics',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    targetTab: 'travel-expenses',
    steps: [
      {
        title: 'Step 1: Your Home Base is Set in Aviemore',
        description:
          'Your base is configured at Aviemore, Cairngorms (PH22 1UJ). A 50-mile radial zone is completely FREE for travel (covering Inverness, Speyside, Loch Ness, Cairngorms National Park, Pitlochry, Grantown-on-Spey, etc.).',
      },
      {
        title: 'Step 2: Accurate Distance Calculation',
        description:
          'When a client types their venue postcode (e.g. Grantown-on-Spey PH26 3EX is 14 miles from Aviemore, so it falls inside the 50-mile free zone and costs £0.00 travel surcharge). If a venue is in Edinburgh or Glasgow, return mileage above 50 miles is automatically calculated at 65p/mile.',
        tip: 'You can easily waive or override any travel fee directly in the Booking Approval modal.',
      },
      {
        title: 'Step 3: Overnight Stay & Island Ferry Surcharges',
        description:
          'If a venue is over 120 miles away, the calculator automatically adds an overnight accommodation allowance. For Scottish Islands (Skye, Mull, Orkney), ferry logistics are flagged automatically.',
      },
    ],
    faq: [
      {
        q: 'Can I change my mileage rate or free radius?',
        a: 'Yes! Go to the "Travel & Additional Expenses" tab in the sidebar. You can adjust your free radius (e.g. 50 mi), mileage rate (e.g. 65p), or base location, then click "Save Travel Configuration".',
      },
    ],
  },
  {
    id: 'pinterest',
    title: '📌 6. Social Media Links & Pinterest RSS Auto-Publishing Feed',
    shortDesc:
      'Managing your social profiles and connecting your website RSS feed to Pinterest so new photos and gigs auto-pin automatically.',
    icon: Share2,
    badge: 'Social Marketing',
    badgeColor: 'bg-red-500/20 text-red-300 border-red-500/40',
    targetTab: 'social-links',
    steps: [
      {
        title: 'Step 1: Keep Your Social Links Updated',
        description:
          'In "Social Media Links", update your Facebook, Instagram, YouTube, TikTok, LinkedIn, and Trustpilot URLs. Every link updates automatically in the website header, footer, and contact pages.',
      },
      {
        title: 'Step 2: Your Live Website RSS Feed URL',
        description:
          'Your website features an auto-updating RSS 2.0 XML feed generated live at:\nhttps://www.spudthepiper.com/feed.xml\nThis feed includes your latest gallery photos, piper stories, and wedding performance highlights with full Scottish tartan imagery and metadata.',
      },
      {
        title: 'Step 3: Connect Feed to Pinterest Business',
        description:
          '1. Log into your Pinterest Business account.\n2. Go to Settings -> "Auto-publish" (or "Claimed accounts" -> "Auto-publish Pins").\n3. In the "RSS feed URL" box, paste: https://www.spudthepiper.com/feed.xml\n4. Choose which Pinterest board to publish to (e.g. "Scottish Weddings" or "Spud the Piper Highlights") and click Save.',
        tip: 'Pinterest will automatically pull your latest content and publish pins with links back to your website.',
      },
    ],
    faq: [
      {
        q: 'Do I need to update the RSS feed manually?',
        a: 'No! Whenever you add a photo to your gallery or update your services in the Back Office, the RSS feed updates automatically.',
      },
    ],
  },
  {
    id: 'visual-pencil',
    title: '✏️ 7. In-Page Visual Pencil Editing (Live Text & Photos)',
    shortDesc:
      'How to click on any wording or picture directly on the live website to update it without writing code.',
    icon: Edit3,
    badge: 'Visual CMS',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    steps: [
      {
        title: 'Step 1: Open the Public Website',
        description:
          'At the top of your Back Office, click the button that says "View Public Website & Visual Edit" (or open the homepage in your browser).',
      },
      {
        title: 'Step 2: Turn on the Floating Pencil Switch',
        description:
          'In the bottom-right corner of your screen, you will see a golden floating pill that says "✏️ Visual Edit Mode". Click it to turn it ON (it turns bright gold).',
        tip: 'When Visual Edit Mode is active, every headline, paragraph, and photo gets a golden pencil icon ✏️.',
      },
      {
        title: 'Step 3: Click Any Text or Image to Edit',
        description:
          'Click on any headline or text box. A friendly pop-up appears where you can type your new words, upload a new photo, or change links. Click "Save Changes" and the website updates instantly across the world!',
      },
    ],
    faq: [
      {
        q: 'Can visitors see the pencil icons?',
        a: 'No! The pencil icons are only visible to you when you are signed in as Spud the Piper. Public visitors see the clean, beautiful website.',
      },
      {
        q: 'What if I make a mistake?',
        a: 'Every editing pop-up has a "Reset to Default" button that restores the original text with one click.',
      },
    ],
  },
  {
    id: 'chat-crm',
    title: '💬 8. Live Message Center, WhatsApp & Client CRM',
    shortDesc:
      'How to reply to website visitors, check message dates & times, resolve finished chats, and track all client records in your CRM.',
    icon: MessageSquare,
    badge: 'Communication',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    targetTab: 'messages',
    steps: [
      {
        title: 'Step 1: Visitors Start a Chat or Send an Offline Inquiry',
        description:
          'Visitors see the golden chat badge in the bottom-right corner of the website. They can send a live message, submit an offline email inquiry, or click the direct WhatsApp button to message you.',
      },
      {
        title: 'Step 2: Open Message Center in the Back Office',
        description:
          'Click on "Message Center" in the sidebar. Use the tabs (Active, Waiting, Inquiries, Resolved) to filter conversations. Every message clearly displays both the date and time it was sent or received so you always know when an inquiry arrived.',
      },
      {
        title: 'Step 3: Send Instant Replies or Email Replies',
        description:
          'Type your message and hit Enter, click a pre-written Quick Response, or click "Send Direct Email" to reply via Brevo. Your replies are automatically labeled with who sent them (Spud vs Developer).',
        tip: 'Live Chat starts Offline by default whenever you sign in. Click "Go Online" in the Message Center only when you are ready to chat — and it automatically switches back to Offline when you log out or if the Back Office auto-locks after inactivity.',
      },
      {
        title: 'Step 4: Click "Mark Resolved" When Finished',
        description:
          'Once you have answered a visitor or handled their inquiry, click "Mark Resolved". This permanently moves the conversation out of your Active & Waiting queues and into the "Resolved" tab (unless that visitor contacts you again later).',
      },
    ],
    faq: [
      {
        q: 'Where do all my client contacts get saved?',
        a: 'Go to the "Client CRM" tab in the sidebar. Every client who has ever booked, paid via the Till, or inquired is saved in your CRM database with their email, phone number, and event history.',
      },
      {
        q: 'What happens if I mark a chat as Resolved by mistake?',
        a: 'Switch to the "Resolved" filter tab, select the conversation, and click "Reopen Conversation" to bring it right back to Active.',
      },
    ],
  },
  {
    id: 'mobile-app',
    title: '📱 9. Using the Back Office on Your Mobile Phone (PWA)',
    shortDesc:
      'How to install the Spud the Piper App on your iPhone or Android phone for 1-tap diary access on the road.',
    icon: Smartphone,
    badge: 'Mobile First',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    steps: [
      {
        title: 'Step 1: Open the Website on Your Phone Safari or Chrome',
        description:
          'Open the website URL on your mobile phone browser (Safari on iPhone, Chrome on Android).',
      },
      {
        title: 'Step 2: Add to Home Screen (1 Tap Install)',
        description:
          '• On iPhone (Safari): Tap the Share icon (square with arrow pointing up) -> scroll down and tap "Add to Home Screen".\n• On Android (Chrome): Tap the 3 dots menu -> tap "Install App" or "Add to Home screen".',
        tip: 'An official Spud the Piper icon with the Scottish lion will appear on your phone screen just like an app from the App Store!',
      },
      {
        title: 'Step 3: Open and Check Your Diary Anywhere',
        description:
          'Tap the app icon anytime on the road to review upcoming gigs, view venue directions, and check client phone numbers without needing a computer.',
      },
    ],
    faq: [
      {
        q: 'Do I need to sign in every time on my phone?',
        a: 'No! Once you sign in with your Google account or email & password on your phone, you stay signed in automatically.',
      },
    ],
  },
  {
    id: 'security-faq',
    title: '🔒 10. Signing In, Admin Team & Cloud Security',
    shortDesc:
      'How to sign in securely, manage authorized team permissions, and keep your diary safely backed up.',
    icon: ShieldCheck,
    badge: 'Security',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    targetTab: 'security',
    steps: [
      {
        title: 'Step 1: 2-Stage Sign-In (Google / Email + Personal 4-Digit PIN)',
        description:
          'Whenever you open /admin, first sign in with your Google account or email & password, then enter your personal 4-digit Security PIN on the keypad. You can change your 4-digit PIN anytime inside "Admin Team & Security" → "Change My PIN".',
        tip: 'If you step away for 30 minutes, a popup warns you with a 30-second countdown. Click "Stay Logged In" to continue — otherwise you are safely returned to the main website and will need your 4-digit PIN to re-enter.',
      },
      {
        title: 'Step 2: Check Active Logged-In Devices & Remote Sign-Out',
        description:
          'In the "Admin Team & Security" tab, the "Active Logged-In Devices & Remote Sign-Out" panel shows every phone, tablet, or computer currently signed into the Back Office. If you ever leave your phone or laptop somewhere, click "Sign Out" on that device — or click "Sign Out All Other Devices" to kick out every other session immediately.',
        tip: 'Your database is backed by Google Firebase with real-time cloud backup, and shared Quick Passcodes are disabled so every login is tied to an individual account.',
      },
    ],
    faq: [
      {
        q: 'What if I forget my password?',
        a: 'Click "Forgot Password?" on the login screen. Firebase will instantly send a password reset link to your email address.',
      },
    ],
  },
  {
    id: 'analytics-guide',
    title: '📊 11. Website Traffic, Real-Time Radar & Google Analytics',
    shortDesc:
      'How to monitor live active website visitors, top performing pages, visitor geography, and traffic channels on spudthepiper.com.',
    icon: BarChart3,
    badge: 'Live Traffic',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    targetTab: 'analytics',
    steps: [
      {
        title: 'Step 1: Open Website Analytics & Traffic',
        description:
          'Click on "Website Analytics & Traffic" in the Back Office sidebar. At the top of the page, you will see a green pulsing beacon showing how many live visitors are browsing spudthepiper.com right now.',
        tip: 'The real-time radar automatically polls every 30 seconds to keep your live numbers completely up to date.',
      },
      {
        title: 'Step 2: Filter by Date (Today, 7 Days, 30 Days, 90 Days)',
        description:
          'Use the quick filter pills at the top right to switch between Today (last 24 hours), Last 7 Days, Last 30 Days, or Last 90 Days. All graphs, page views, and visitor numbers recalculate instantly.',
      },
      {
        title: 'Step 3: Discover Which Pages Couples & Clients Visit Most',
        description:
          'The "Top Performing Pages" table reveals which parts of your site get the most attention — such as the Homepage (/), the Tartan & Attire Studio (/attire), Wedding Services, Reviews, and Booking Inquiries.',
      },
      {
        title: 'Step 4: Check Where Your Visitors Come From (Geography & Referrals)',
        description:
          'See the exact breakdown of Scottish & UK visitors alongside international tourists planning weddings in Scotland (United States, Canada, Australia, Germany). The "Traffic Channels" section reveals how many arrive from Google Search, direct visits, Facebook, or Trustpilot.',
      },
      {
        title: 'Step 5: 1-Click Launch to Official Google Analytics 4',
        description:
          'Click the golden "Google Analytics" button at the top right of the page to launch straight into your official Google Analytics 4 property (G-1RJRSHLQND) for deep dives whenever you want.',
      },
    ],
    faq: [
      {
        q: 'Is Google Analytics already tracking visitors on my live website?',
        a: 'Yes! Google tag G-1RJRSHLQND is active on every page of spudthepiper.com, tracking visitors, sessions, device types, and page views.',
      },
      {
        q: 'Do I need to do anything to keep the analytics running?',
        a: 'No! Everything runs automatically in the background. The dashboard caches data to load instantly in under 50ms and saves API quotas.',
      },
    ],
  },
  {
    id: 'blog-hub',
    title: "📖 12. Spud's Blog & Video Distribution Hub",
    shortDesc:
      'How to write stories, embed YouTube video vlogs, manage Meet Spud videos, and 1-click share to Facebook so all social traffic lands on spudthepiper.com.',
    icon: Newspaper,
    badge: 'Hub & Spoke Marketing',
    badgeColor: 'bg-red-500/20 text-red-300 border-red-500/40',
    targetTab: 'blog',
    steps: [
      {
        title: 'Step 1: Upload Your Video to YouTube First',
        description:
          'Upload your video clip (e.g. Castle wedding performance, piping workshop, or Highland vlog) to your YouTube channel. Copy the link (from your phone or PC).',
        tip: 'Uploading to YouTube ensures super-fast, HD video playback that works on all devices without slowing down your website.',
      },
      {
        title: 'Step 2: Click "Spud\'s Blog & Video Studio" (or "Meet Spud Video Hub")',
        description:
          'In the left menu, open "Spud\'s Blog & Video Studio" and click "Write New Story" (or open "Meet Spud Video Hub" to add featured YouTube clips directly to the homepage video showcase).',
      },
      {
        title: 'Step 3: Paste YouTube Link & Watch Instant Preview',
        description:
          'Paste your YouTube link into the YouTube Video field. The Back Office automatically extracts the video ID and renders an instant live video preview so you can verify it immediately.',
        tip: 'You can upload your own photo directly from your phone or computer into the secure Google Cloud storage bucket, or leave it blank to automatically use YouTube\'s high-resolution thumbnail!',
      },
      {
        title: 'Step 4: Select Service Category & Event Details',
        description:
          'Choose which service this story belongs to (e.g. Scottish Castle Weddings, Highland Bagpipe Experience, Highland Elopements, Burns Suppers) or enter a custom category. Add the Castle / Venue name, Tartan worn, and key tunes played (e.g. Highland Cathedral).',
      },
      {
        title: 'Step 5: Write the Story & Publish',
        description:
          'Type out the story of the day—the atmosphere, guest reactions, and funny moments. Ensure "Publish to Live Site" is checked and hit "Publish Story". It goes live immediately on spudthepiper.com/blog!',
      },
      {
        title: 'Step 6: 1-Click "Share to Facebook" or Copy Ready-to-Paste Caption',
        description:
          'On your blog card in the Back Office, click "Facebook" to open the Facebook share window with your website link pre-filled, or click "Copy ready-to-paste Facebook Post text with Link" to paste directly into your Facebook app or page.',
        tip: 'When followers click on Facebook, they land directly on spudthepiper.com where they can read your story, watch the video, and click "Check Spud\'s Availability" to book you!',
      },
    ],
    faq: [
      {
        q: 'Why should I post to the website first instead of only on Facebook?',
        a: 'When you post only on Facebook, Facebook keeps the visitors. When you post on spudthepiper.com and share the link to Facebook, every curious follower visits your own website, sees your availability, explores your packages, and submits booking inquiries!',
      },
      {
        q: 'Can I add custom categories that are not on the service list?',
        a: 'Yes! Select "+ Other / Custom Topic Category..." in the category dropdown to enter any topic you want, such as "Spud\'s Video Vlogs", "Behind the Scenes", or "Highland Piping Tips".',
      },
      {
        q: 'Can I draft stories before making them public?',
        a: 'Yes! You can toggle any story between "Published" and "Draft" with one click. Drafts stay safely stored in your Back Office and will not appear on the public website until you are ready.',
      },
    ],
  },
  {
    id: 'till-pos',
    title: '💰 13. Highland Event Till & Mobile POS (In-Person & Phone Payments)',
    shortDesc:
      'How to take instant card payments over the phone, generate contactless QR codes when on tour, collect remaining gig balances, and record cash with automatic receipts.',
    icon: QrCode,
    badge: 'Live Event POS & Phone Terminal',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    targetTab: 'till',
    steps: [
      {
        title: 'Step 1: Open the Handheld Till on Your Mobile Phone or Laptop',
        description:
          'Whenever you are out on tour, performing at a castle wedding, or speaking with a client on the phone, tap "Event Till & Mobile POS" in the Back Office menu. Your device immediately converts into a full Highland Point-of-Sale terminal.',
        tip: 'You can use the Till on your iPhone, iPad, or laptop from anywhere—even backstage between sets!',
      },
      {
        title: 'Step 2: Key In Amount or Select Quick Presets',
        description:
          'Tap any quick preset button (e.g. £50 Highland Pipin\' Experience, £150 Booking Deposit, £25 CD / Album, £10 Tartan Tip) or type in any bespoke amount (e.g. £350 for a remaining wedding balance). You can also link the payment to any existing client booking from the dropdown.',
      },
      {
        title: 'Step 3: Enter Customer Name & Email (Instant CRM Sync & Receipts)',
        description:
          'Type in the customer\'s name and email address. This ensures an official, branded Spud the Piper digital receipt is sent straight to their inbox the moment payment clears, while automatically saving their contact into your Client CRM for future gigs and Christmas piping tours.',
      },
      {
        title: 'Step 4: In-Person Contactless QR Code Payment',
        description:
          'Tap "Generate QR / Payment Link". A high-contrast QR code appears on your screen with a live "Awaiting Customer Payment..." badge. Turn your screen to the customer; they simply aim their iPhone or Android camera at your screen to open their personal checkout page and pay via Apple Pay, Google Pay, PayPal, or Debit/Credit Card.',
        tip: 'No card reader hardware or Bluetooth dongles required! It works with any modern smartphone camera.',
      },
      {
        title: 'Step 5: Taking Payments Over the Phone ("Open Checkout Page")',
        description:
          'If a client is on the phone wanting to pay right now: generate their payment code with their name and email, then click "Open Checkout Page (Take Phone / Card Payment)". This opens the checkout page in a new tab right on your screen. Ask the customer for their 16-digit card number, expiry date, and CVV over the phone, type them into the secure PayPal card terminal, and hit Pay Now!',
        tip: 'The transaction processes directly into your PayPal merchant account. You can also click "Copy Payment Link" to text or WhatsApp the link to the caller so they can tap and pay on their own phone while you stay on the line.',
      },
      {
        title: 'Step 6: Real-Time Audio Chime & Digital Receipts',
        description:
          'The instant the customer\'s card or PayPal clears, your device plays a celebratory Scottish bagpipe audio chime, the screen updates with a green "Payment Confirmed" badge, and the transaction is permanently archived in your Till Order History with full PayPal reference IDs.',
      },
      {
        title: 'Step 7: Cash on the Night Option ("Customer Handed Cash")',
        description:
          'If a guest hands you cash notes at a gig, tap "Customer Handed Cash / External Terminal". The till instantly archives the order as Paid (Cash), updates your till revenue, and dispatches a digital Brevo proof-of-payment receipt to the client\'s email.',
        tip: 'Keeping cash orders in the Till gives you a complete, accurate record of all tour earnings at tax time.',
      },
    ],
    faq: [
      {
        q: 'Can I use the Till to take payments over the phone for clients?',
        a: 'Yes! That is one of its best features. Fill in the client\'s name, email, and amount, generate the code, and click "Open Checkout Page (Take Phone / Card Payment)". This opens the live checkout page in a new tab where you can type in their card details securely while talking with them on the phone.',
      },
      {
        q: 'What if a caller prefers to type their own card details on their own phone?',
        a: 'Click "Copy Payment Link (SMS / WhatsApp)" on the till screen and paste the URL into a text message or WhatsApp to the customer. They can tap the link on their phone and pay instantly while you stay on the call.',
      },
      {
        q: 'Where does the money go when someone pays through the Till?',
        a: 'All card payments, Apple Pay, Google Pay, and PayPal transactions go directly and immediately into your own live PayPal merchant account (piperspud@gmail.com).',
      },
      {
        q: 'Does the customer receive an official receipt?',
        a: 'Yes! Because customer name and email are mandatory on every charge, Brevo automatically emails an official, branded Spud the Piper confirmation receipt with the event description, amount paid, and transaction reference.',
      },
      {
        q: 'What happens if a customer wants to pay the remaining balance of an existing booking?',
        a: 'Select their booking from the "Link to Client Booking (Optional)" dropdown. The till pre-fills their remaining balance, customer name, and email automatically. Once paid, the till marks the order settled and updates the diary.',
      },
    ],
  },
  {
    id: 'mailing-email',
    title: '✉️ 14. Mailing List, Newsletters & Automated Email Templates',
    shortDesc:
      'Sending seasonal newsletters via Brevo and customizing the automated emails clients receive for bookings, deposits, and reminders.',
    icon: Mail,
    badge: 'Email & Marketing',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    targetTab: 'mailing-list',
    steps: [
      {
        title: 'Step 1: Grow & Manage Your Mailing List',
        description:
          'Open "Mailing List & Newsletters" to see all subscribed couples, event planners, and past clients. Duplicates are automatically cleaned, and anyone who clicks Unsubscribe is automatically respected.',
      },
      {
        title: 'Step 2: Send a Seasonal Newsletter Broadcast',
        description:
          'Write your subject line, heading, message body, and optional button link (e.g. "Check Hogmanay & Burns Night Availability"). Click Send Campaign to dispatch branded emails to your list via Brevo.',
        tip: 'Great for announcing open wedding dates, Burns Supper availability, or major award wins!',
      },
      {
        title: 'Step 3: Customize Automated Email Templates',
        description:
          'Open "Email Templates & Automation" to edit the wording used in your automated booking confirmations, deposit invoices, receipts, and 7-day reminders. Use preview mode to check how each email looks before saving.',
      },
    ],
    faq: [
      {
        q: 'Which email address do automated emails send from?',
        a: 'All automated emails and broadcasts send from your authenticated spudthepiper.com domain via Brevo (info@spudthepiper.com) so they land straight in clients\' inboxes.',
      },
    ],
  },
  {
    id: 'reviews-community',
    title: '⭐ 15. Review Moderation, FAQs & Community Forum',
    shortDesc:
      'Approving 5-star wedding testimonials, updating frequently asked questions, and moderating the piping community forum.',
    icon: Star,
    badge: 'Reputation & Q&A',
    badgeColor: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    targetTab: 'reviews',
    steps: [
      {
        title: 'Step 1: Approve & Feature Client Reviews',
        description:
          'Open "Review Moderation" to view newly submitted testimonials. Click Approve to publish a review live on your website, or add new 5-star reviews manually from cards, emails, or Trustpilot.',
      },
      {
        title: 'Step 2: Keep Your FAQ Knowledgebase Up to Date',
        description:
          'Open "FAQ Knowledgebase" to add or edit common questions couples ask (e.g. weather plans, travel radius, tartan options, or ceremony timing). Answering questions up front saves you time on the phone!',
      },
      {
        title: 'Step 3: Moderate the Community Forum',
        description:
          'Open "Forum & Category Control" to manage forum topics, reply to community questions, or remove spam posts in one click.',
      },
    ],
    faq: [
      {
        q: 'Do new reviews appear immediately on the public site?',
        a: 'New visitor reviews stay in moderation until you click Approve, keeping your website completely protected from spam.',
      },
    ],
  },
  {
    id: 'media-attire',
    title: '📸 16. Photo Gallery, Tartan Attire & Partners',
    shortDesc:
      'Uploading wedding & castle photos, showcasing your Highland dress options, and managing venue/wedding partners.',
    icon: Camera,
    badge: 'Showcase & Visuals',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    targetTab: 'gallery',
    steps: [
      {
        title: 'Step 1: Add New Photos to the Gallery',
        description:
          'Open "Photo Gallery Manager" to upload new gig photos, castle portraits, or award moments. Add a short caption and category so visitors can filter by Weddings, Castles, or Highland Events.',
        tip: 'New gallery photos also automatically feed into your Pinterest RSS feed!',
      },
      {
        title: 'Step 2: Manage Tartan & Attire Options',
        description:
          'Open "Tartan & Attire Studio" to update your available kilts, plaids, No.1 Military Dress, or Daywear options that couples can pick from when booking.',
      },
      {
        title: 'Step 3: Showcase Trusted Venues & Partners',
        description:
          'Open "Partners & Ecosystem" to add castles, wedding planners, photographers, or local Highland businesses you work alongside.',
      },
    ],
    faq: [
      {
        q: 'Can I upload photos straight from my phone?',
        a: 'Yes! Open the Back Office on your phone, tap "Photo Gallery Manager", and pick any photo directly from your camera roll.',
      },
    ],
  },
  {
    id: 'seo-studio',
    title: '🔍 17. SEO & Meta Studio (Google Search Visibility)',
    shortDesc:
      'Controlling how every page of spudthepiper.com appears in Google search results and social media previews.',
    icon: Search,
    badge: 'Google Search',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    targetTab: 'seo',
    steps: [
      {
        title: 'Step 1: Select Any Website Page',
        description:
          'Open "SEO & Meta Studio" to see every page of your website (Homepage, About the Pipes, Bagpipe Experience, Tunes Directory, Services, Blog, etc.).',
      },
      {
        title: 'Step 2: Review & Edit Google Titles and Descriptions',
        description:
          'Edit the Page Title, Meta Description, and Keywords for any page. The live Google Search Preview shows exactly how your listing will look when couples search for a Scottish wedding piper.',
      },
      {
        title: 'Step 3: Save Changes to Update Live Metadata',
        description:
          'Click Save to publish your updated SEO tags immediately. Your sitemap.xml and robots.txt automatically stay in sync for Google indexing.',
      },
    ],
    faq: [
      {
        q: 'Do I need to touch SEO every week?',
        a: 'No! All your core pages are already optimized for Google. You only need to open SEO Studio if you want to tweak a headline or add new target keywords.',
      },
    ],
  },
  {
    id: 'dashboard-notifs',
    title: '🏠 18. Executive Dashboard & Notification Center',
    shortDesc:
      'Your daily home screen at a glance: pending bookings, unread chats, upcoming gigs, and real-time system alerts.',
    icon: LayoutDashboard,
    badge: 'Daily Overview',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    targetTab: 'dashboard',
    steps: [
      {
        title: 'Step 1: Check Your Daily Numbers at a Glance',
        description:
          'The Executive Dashboard shows your pending booking inquiries, confirmed upcoming gigs, unread live chat messages, and recent payment activity all in one place.',
      },
      {
        title: 'Step 2: Use Quick Action Tiles',
        description:
          'Click any card or shortcut button on the dashboard to jump straight into Booking Approvals, Event Till, Interactive Diary, or Live Message Center.',
      },
      {
        title: 'Step 3: Review Alerts in Notification Center',
        description:
          'Click the golden Bell icon in the top bar anytime to open the Notification Center. It logs new inquiries, PayPal deposits received, resolved chats, and automated reminders.',
      },
    ],
    faq: [
      {
        q: 'Where should I start each morning?',
        a: 'Open the Executive Dashboard, check if there are any red badges on "Booking Approvals" or "Message Center", and you are completely up to date in 60 seconds!',
      },
    ],
  },
  {
    id: 'marketing-studio',
    title: '📣 19. Marketing & Poster Studio (A4/A5, Facebook & QR Codes)',
    shortDesc:
      'Create print-ready A4/A5 posters and Facebook/Instagram graphics from your live services, gallery, blog, reviews & awards — with tracked QR codes and UK/USA/Worldwide wording.',
    icon: Megaphone,
    badge: 'Print & Social Campaigns',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    targetTab: 'marketing',
    steps: [
      {
        title: 'Step 1: Choose an Event Theme & Target Region (UK, USA or Worldwide)',
        description:
          'Pick from 5 bespoke presets: Scottish Weddings, Burns Nights & Ceilidhs, Funerals & Memorials, Highland Bagpipe Experience, or Corporate & Golf. Toggle between Scotland/UK, USA/Abroad (Americanised wording & +44 phone format), or Worldwide in 1 click.',
      },
      {
        title: 'Step 2: Pick Your Format Size (A4, A5, Facebook or Story)',
        description:
          'Switch live between A4 Poster, A5 Flyer, Facebook Square (1080×1080), Facebook Landscape (1200×630), or Instagram/FB Story (1080×1920).',
      },
      {
        title: 'Step 3: Pull Live Content Straight From Your Database',
        description:
          'Use the dropdowns to auto-fill copy and prices from any Service Package, pull a Blog Story, pick a photo from your Gallery or Award Crests, and attach an approved 5-star client review quote.',
      },
      {
        title: 'Step 4: Set Your Scannable QR Code & Export',
        description:
          'Choose where the QR code sends people (Live Booking Diary, Homepage, Highland Experience, Tunes, or Blog). Click "Download High-Res PNG" for Facebook/WhatsApp, "Print / Save PDF" for crisp A4/A5 printing, and "Copy Caption" for a ready-to-paste social media post.',
        tip: 'Keep "Track QR scans in Google Analytics" ticked so you can see in Website Analytics how many people scanned each poster!',
      },
    ],
    faq: [
      {
        q: 'How do I print an exact A4 or A5 poster?',
        a: 'Select "A4 Poster" or "A5 Flyer" in Format Size, then click "Print / Save PDF". Your browser opens a clean print-ready sheet formatted to exact A4/A5 dimensions — choose Print or "Save as PDF".',
      },
      {
        q: 'Can I make posters for US destination wedding clients?',
        a: 'Yes! Click "🇺🇸 USA / Abroad" under Target Market & Wording to automatically switch to Americanised spelling, international +44 phone format, and destination-wedding messaging.',
      },
    ],
  },
];

/**
 * Maps every Back Office tab ID to its exact primary GuideSection ID.
 */
export const TAB_TO_GUIDE_SECTION_MAP: Record<string, string> = {
  dashboard: 'dashboard-notifs',
  notifications: 'dashboard-notifs',
  till: 'till-pos',
  bookings: 'bookings',
  diary: 'diary',
  services: 'pricing',
  'travel-expenses': 'travel',
  messages: 'chat-crm',
  crm: 'chat-crm',
  blog: 'blog-hub',
  videos: 'blog-hub',
  'social-links': 'pinterest',
  analytics: 'analytics-guide',
  security: 'security-faq',
  'mailing-list': 'mailing-email',
  'email-templates': 'mailing-email',
  reviews: 'reviews-community',
  faqs: 'reviews-community',
  forum: 'reviews-community',
  gallery: 'media-attire',
  attire: 'media-attire',
  partners: 'media-attire',
  seo: 'seo-studio',
  marketing: 'marketing-studio',
};

/**
 * Optional related guide sections shown as quick-switch pills inside the contextual How-To drawer.
 */
export const TAB_RELATED_GUIDE_SECTIONS: Record<string, string[]> = {
  bookings: ['bookings', 'payments', 'travel'],
  diary: ['diary', 'bookings', 'mobile-app'],
  till: ['till-pos', 'payments', 'chat-crm'],
  messages: ['chat-crm', 'bookings'],
  crm: ['chat-crm', 'mailing-email'],
  blog: ['blog-hub', 'pinterest', 'seo-studio'],
  videos: ['blog-hub', 'media-attire'],
  dashboard: ['dashboard-notifs', 'bookings', 'till-pos', 'mobile-app'],
  services: ['pricing', 'travel', 'visual-pencil'],
  marketing: ['marketing-studio', 'blog-hub', 'pinterest', 'analytics-guide'],
};

export function getGuideSectionForTab(tabId: string): GuideSection {
  const sectionId = TAB_TO_GUIDE_SECTION_MAP[tabId] || 'bookings';
  return (
    ADMIN_GUIDE_SECTIONS.find((s) => s.id === sectionId) ||
    ADMIN_GUIDE_SECTIONS[0]
  );
}
