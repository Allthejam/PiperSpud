'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Megaphone,
  Download,
  Printer,
  Copy,
  Check,
  QrCode,
  Globe,
  Sparkles,
  Image as ImageIcon,
  Award,
  Star,
  Calendar,
  FileText,
  Layers,
  RefreshCw,
  Share2,
  Loader2,
  RotateCcw,
  Lock,
  Unlock,
  Move,
} from 'lucide-react';

type CampaignPresetId = 'wedding' | 'burns' | 'funeral' | 'experience' | 'corporate';
type RegionMode = 'uk' | 'usa' | 'worldwide';
type ExportFormatId = 'a4' | 'a5' | 'fb_square' | 'fb_landscape' | 'story';
type PriceDisplayMode = 'price' | 'poa' | 'hidden';

interface FormatSpec {
  id: ExportFormatId;
  label: string;
  shortLabel: string;
  dimensionsText: string;
  width: number;
  height: number;
  aspectCss: string;
  printSize: string;
  isLandscape?: boolean;
}

const FORMAT_SPECS: Record<ExportFormatId, FormatSpec> = {
  a4: {
    id: 'a4',
    label: 'A4 Poster (Print)',
    shortLabel: 'A4 Poster',
    dimensionsText: '210 × 297 mm • 1240×1754px',
    width: 1240,
    height: 1754,
    aspectCss: 'aspect-[210/297]',
    printSize: 'A4 portrait',
  },
  a5: {
    id: 'a5',
    label: 'A5 Flyer / Table Card',
    shortLabel: 'A5 Flyer',
    dimensionsText: '148 × 210 mm • 874×1240px',
    width: 874,
    height: 1240,
    aspectCss: 'aspect-[148/210]',
    printSize: 'A5 portrait',
  },
  fb_square: {
    id: 'fb_square',
    label: 'Facebook / Instagram Square',
    shortLabel: 'FB Square',
    dimensionsText: '1080 × 1080 px (1:1)',
    width: 1080,
    height: 1080,
    aspectCss: 'aspect-square',
    printSize: '210mm 210mm',
  },
  fb_landscape: {
    id: 'fb_landscape',
    label: 'Facebook / LinkedIn Post',
    shortLabel: 'FB Landscape',
    dimensionsText: '1200 × 630 px (1.91:1)',
    width: 1200,
    height: 630,
    aspectCss: 'aspect-[1200/630]',
    printSize: 'A4 landscape',
    isLandscape: true,
  },
  story: {
    id: 'story',
    label: 'Instagram / FB Story',
    shortLabel: 'Story / Reel',
    dimensionsText: '1080 × 1920 px (9:16)',
    width: 1080,
    height: 1920,
    aspectCss: 'aspect-[9/16]',
    printSize: 'A4 portrait',
  },
};

interface PresetTheme {
  id: CampaignPresetId;
  label: string;
  emoji: string;
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  accentHex: string;
  accentSoft: string;
  borderHex: string;
  defaultQrPath: string;
  defaultQrLabel: string;
  defaultShowAwards: boolean;
  defaultPriceMode: PriceDisplayMode;
  copy: Record<
    RegionMode,
    {
      eyebrow: string;
      headline: string;
      subheadline: string;
      bullets: [string, string, string];
      promoBanner: string;
      hashtags: string;
    }
  >;
}

const CAMPAIGN_PRESETS: Record<CampaignPresetId, PresetTheme> = {
  wedding: {
    id: 'wedding',
    label: 'Scottish Weddings',
    emoji: '💒',
    bgFrom: '#0b132b',
    bgVia: '#13203d',
    bgTo: '#090e1c',
    accentHex: '#d4af37',
    accentSoft: 'rgba(212, 175, 55, 0.16)',
    borderHex: '#c5a059',
    defaultQrPath: '/booking',
    defaultQrLabel: 'Scan to Check Wedding Dates',
    defaultShowAwards: true,
    defaultPriceMode: 'poa',
    copy: {
      uk: {
        eyebrow: 'Award-Winning Scottish Highland Bagpiper',
        headline: 'Unforgettable Bagpiping for Your Scottish Wedding',
        subheadline:
          'From castle arrivals and walking down the aisle to piping the newlyweds to the top table — authentic Highland atmosphere across Scotland.',
        bullets: [
          'Winner: Wedding Excellence Award 2026 & Double SWA 2027 Finalist',
          'Full No.1 Highland Dress, Fraser Tartan & Bespoke Tune Selection',
          'Free 50-Mile Travel Radius from Aviemore • Live Online Diary',
        ],
        promoBanner: 'Now Taking 2026 & 2027 Wedding Enquiries',
        hashtags: '#ScottishWedding #HighlandPiper #WeddingPiperScotland #SpudThePiper #ScottishCastleWedding #Aviemore #Highlands',
      },
      usa: {
        eyebrow: 'Authentic Scottish Highland Bagpiper • Destination Weddings',
        headline: 'Bring Authentic Scottish Heritage to Your Dream Wedding',
        subheadline:
          'Planning a destination wedding or elopement in Scotland — or seeking an authentic Highland piper for your US celebration? Experience world-class ceremonial piping.',
        bullets: [
          'Award-Winning Highland Piper (Wedding Excellence Winner 2026)',
          'Castle Weddings, Elopements & Loch-Side Ceremonies Across Scotland',
          'Available for International & North American Destination Bookings',
        ],
        promoBanner: 'Now Booking 2026 & 2027 Destination Weddings — Inquire Today',
        hashtags: '#ScotlandDestinationWedding #ScottishBagpiper #ElopeInScotland #HighlandWedding #ScottishHeritage #SpudThePiper',
      },
      worldwide: {
        eyebrow: 'International Scottish Highland Bagpiper',
        headline: 'World-Class Scottish Bagpiping for Weddings & Celebrations',
        subheadline:
          'Based in the heart of the Scottish Highlands and available worldwide for destination castle weddings, elopements, and ceremonial occasions.',
        bullets: [
          'Multi-Award-Winning Scottish Piper • 25+ Years Experience',
          'Tailored Repertoire Including Highland Cathedral & Traditional Airs',
          'Seamless Online Date Check, Quotes & Worldwide Availability',
        ],
        promoBanner: 'Check Live 2026 & 2027 Availability Worldwide',
        hashtags: '#ScottishPiper #DestinationWeddingScotland #BagpiperForHire #HighlandTradition #SpudThePiper',
      },
    },
  },
  burns: {
    id: 'burns',
    label: 'Burns Nights & Ceilidhs',
    emoji: '🥃',
    bgFrom: '#240b12',
    bgVia: '#38121c',
    bgTo: '#12070a',
    accentHex: '#e5b84b',
    accentSoft: 'rgba(229, 184, 75, 0.16)',
    borderHex: '#d4af37',
    defaultQrPath: '/booking',
    defaultQrLabel: 'Scan to Book Burns Night',
    defaultShowAwards: true,
    defaultPriceMode: 'poa',
    copy: {
      uk: {
        eyebrow: 'Burns Night • Hogmanay • Scottish Ceilidhs',
        headline: 'Pipe In the Haggis in True Highland Style',
        subheadline:
          'Make your Burns Supper, Hogmanay gala, or hotel ceilidh truly unforgettable with rousing marches, traditional reels, and authentic Highland dress.',
        bullets: [
          'Traditional Piping In of the Haggis & Guest Welcome Sets',
          'Hotels, Whisky Distilleries, Golf Clubs & Private Gatherings',
          'Authentic Fraser Tartan & 25+ Years Performing Across Scotland',
        ],
        promoBanner: 'Limited January Burns Night Dates Remaining — Book Early!',
        hashtags: '#BurnsNight #BurnsSupper #AddressToAHaggis #ScottishPiper #HighlandCeilidh #SpudThePiper #Scotland',
      },
      usa: {
        eyebrow: 'Burns Supper • Scottish Heritage Galas • Tartan Day',
        headline: 'Authentic Highland Bagpiping for Burns Nights & Scottish Galas',
        subheadline:
          'Celebrate Robert Burns, Tartan Day, and Scottish clan gatherings with the stirring sound of the Great Highland Bagpipes.',
        bullets: [
          'Traditional Piping In of the Haggis & Robert Burns Classics',
          'Ideal for Clan Societies, Whisky Tastings & Formal Gala Dinners',
          'Authentic Scottish Piper from the Cairngorms — Worldwide Travel',
        ],
        promoBanner: 'Inquire Early for Burns Night & Tartan Day Events',
        hashtags: '#BurnsNight #TartanDay #ScottishHeritage #ClanGathering #Bagpiper #SpudThePiper #WhiskyTasting',
      },
      worldwide: {
        eyebrow: 'Burns Suppers • Clan Gatherings • Ceilidhs',
        headline: 'Stirring Highland Bagpipes for Your Scottish Celebration',
        subheadline:
          'Bring the genuine spirit of the Highlands to your Burns Supper, whisky tasting, or international Scottish festival.',
        bullets: [
          'Piping In the Haggis, Marches, Strathspeys & Reels',
          'Full Ceremonial Highland Dress & Traditional Repertoire',
          'Instant Online Availability Check & Bespoke Quotes',
        ],
        promoBanner: 'Reserve Your Burns Night or Cultural Event Date',
        hashtags: '#BurnsSupper #ScottishCulture #HighlandBagpipes #SpudThePiper',
      },
    },
  },
  funeral: {
    id: 'funeral',
    label: 'Funerals & Memorials',
    emoji: '🕊️',
    bgFrom: '#0f172a',
    bgVia: '#1e293b',
    bgTo: '#0b1120',
    accentHex: '#cbd5e1',
    accentSoft: 'rgba(203, 213, 225, 0.12)',
    borderHex: '#94a3b8',
    defaultQrPath: '/booking',
    defaultQrLabel: 'Scan for Dignified Enquiries',
    defaultShowAwards: false,
    defaultPriceMode: 'hidden',
    copy: {
      uk: {
        eyebrow: 'Dignified & Respectful Ceremonial Piping',
        headline: 'A Moving Highland Tribute for Your Loved One',
        subheadline:
          'Compassionate, experienced bagpiping for funerals, crematoriums, graveside services, and celebrations of life across the Highlands and Scotland.',
        bullets: [
          'Traditional Laments Including Flowers of the Forest & Amazing Grace',
          'Respectful Coordination with Funeral Directors & Families',
          'Immaculate Ceremonial Highland Attire & Quiet Professionalism',
        ],
        promoBanner: 'Priority Short-Notice Availability for Bereaved Families',
        hashtags: '#FuneralPiper #ScottishLament #CeremonialPiper #HighlandTribute #SpudThePiper',
      },
      usa: {
        eyebrow: 'Dignified Ceremonial Bagpiping & Memorial Tributes',
        headline: 'Honouring Loved Ones with Traditional Scottish Laments',
        subheadline:
          'Respectful, heartfelt Highland bagpiping for memorial services, scattering of ashes in Scotland, and family remembrance gatherings.',
        bullets: [
          'Amazing Grace, Going Home, Loch Lomond & Bespoke Family Tunes',
          'Experienced with Scottish Memorial Visits & Scattering Ceremonies',
          'Compassionate Guidance & Direct Family Communication',
        ],
        promoBanner: 'Dedicated Care for Families Travelling to Scotland',
        hashtags: '#MemorialPiper #ScottishLament #AmazingGrace #Bagpiper #SpudThePiper',
      },
      worldwide: {
        eyebrow: 'Ceremonial Bagpiping for Memorials & Tributes',
        headline: 'Respectful Scottish Bagpipe Tributes',
        subheadline:
          'Dignified traditional laments played with care, honour, and sensitivity for funerals, memorials, and remembrance services.',
        bullets: [
          'Traditional Laments & Personal Family Tune Requests',
          'Direct Coordination with Families & Celebrants',
          'Immaculate Highland Dress & Compassionate Service',
        ],
        promoBanner: 'Contact Directly for Immediate Assistance',
        hashtags: '#MemorialTribute #FuneralPiper #ScottishHeritage #SpudThePiper',
      },
    },
  },
  experience: {
    id: 'experience',
    label: 'Highland Bagpipe Experience',
    emoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    bgFrom: '#081c15',
    bgVia: '#123524',
    bgTo: '#06120e',
    accentHex: '#e2b857',
    accentSoft: 'rgba(226, 184, 87, 0.16)',
    borderHex: '#d4af37',
    defaultQrPath: '/experience',
    defaultQrLabel: 'Scan to Book Your Experience',
    defaultShowAwards: true,
    defaultPriceMode: 'price',
    copy: {
      uk: {
        eyebrow: 'As Seen on Airbnb Experiences • Carrbridge, Highlands',
        headline: 'Try Playing the Great Highland Bagpipes with Spud!',
        subheadline:
          'A fun, hands-on 90-minute Scottish piping workshop in the Cairngorms — learn the history, play a real practice chanter, try the full pipes & snap photos at the 1717 Bridge!',
        bullets: [
          'Individual Sanitized Practice Chanters Provided for Every Guest',
          'Hosted at Historic Carrbridge Hotel or Directly at Your Lodge',
          'Perfect for Families, Couples, Tourists & Group Getaways',
        ],
        promoBanner: '5-Star Rated Highland Experience • Book Your Session Online',
        hashtags: '#HighlandExperience #Carrbridge #Aviemore #Cairngorms #VisitScotland #BagpipeWorkshop #SpudThePiper',
      },
      usa: {
        eyebrow: 'Top-Rated Scottish Highlands Experience • Near Inverness & Aviemore',
        headline: 'Bucket-List Scotland: Play the Real Highland Bagpipes!',
        subheadline:
          'Visiting the Scottish Highlands? Spend 90 unforgettable minutes with award-winning piper Spud Fraser — play a Scottish chanter, try the full pipes, and take epic photos on the 1717 bridge!',
        bullets: [
          'Featured on Airbnb Experiences (#7375032) • 5-Star Guest Reviews',
          'Hands-On Chanter Lesson, Clan Lore & Full Bagpipe Photo Shoot',
          'Easy 30-Min Drive from Inverness • Private Lodge Visits Available',
        ],
        promoBanner: 'Make Your Scotland Vacation Unforgettable — Reserve Online!',
        hashtags: '#VisitScotland #ScottishHighlands #ScotlandVacation #AirbnbExperience #Inverness #Cairngorms #SpudThePiper',
      },
      worldwide: {
        eyebrow: 'Hands-On Highland Bagpipe Workshop • Cairngorms, Scotland',
        headline: 'Discover & Play the Great Highland Bagpipes',
        subheadline:
          'An authentic 90-minute cultural experience in the Scottish Highlands with master piper Callum "Spud" Fraser.',
        bullets: [
          'Hands-On Practice Chanter Lesson & Full Bagpipe Try-Out',
          'Rich Highland History, Clan Stories & 1717 Bridge Photos',
          'Available Year-Round for Solo Travellers, Couples & Groups',
        ],
        promoBanner: 'Scan the QR Code to Reserve Your Highland Workshop',
        hashtags: '#VisitScotland #HighlandBagpipes #Cairngorms #ScotlandTravel #SpudThePiper',
      },
    },
  },
  corporate: {
    id: 'corporate',
    label: 'Corporate, Golf & Social',
    emoji: '🥂',
    bgFrom: '#0d1527',
    bgVia: '#182644',
    bgTo: '#090f1d',
    accentHex: '#d4af37',
    accentSoft: 'rgba(212, 175, 55, 0.16)',
    borderHex: '#c5a059',
    defaultQrPath: '/booking',
    defaultQrLabel: 'Scan to Enquire & Check Dates',
    defaultShowAwards: true,
    defaultPriceMode: 'poa',
    copy: {
      uk: {
        eyebrow: 'Corporate Hospitality • Golf Days • Gala Dinners',
        headline: 'Elevate Your Event with Iconic Highland Bagpiping',
        subheadline:
          'Create an unforgettable Scottish welcome for VIP guests, whisky launches, championship golf tournaments, and black-tie gala dinners.',
        bullets: [
          'Red-Carpet Guest Arrivals, Top-Table Entrances & Feature Sets',
          'Trusted by Leading Scottish Castles, 5-Star Hotels & Brands',
          'Fully Insured, Punctual & Tailored to Your Event Schedule',
        ],
        promoBanner: 'Book Award-Winning Highland Hospitality for Your Next Event',
        hashtags: '#CorporateEventsScotland #ScottishHospitality #GolfScotland #GalaDinner #SpudThePiper',
      },
      usa: {
        eyebrow: 'VIP Scottish Hospitality • Golf Tours • Executive Retreats',
        headline: 'Give Your Guests an Iconic Scottish Highland Welcome',
        subheadline:
          'Hosting an executive retreat, Scottish golf tour, or whisky gala? Impress VIP guests with an authentic, award-winning Highland bagpiper.',
        bullets: [
          'VIP Airport, Castle & Championship Golf Course Welcomes',
          'Bespoke Sets for Whisky Tastings, Banquets & Award Ceremonies',
          'Professional, Punctual & Seamless Corporate Invoicing',
        ],
        promoBanner: 'Inquire Online for 2026 & 2027 Corporate & Golf Dates',
        hashtags: '#ScotlandGolfTrip #CorporateEvents #VIPScotland #WhiskyExperience #SpudThePiper',
      },
      worldwide: {
        eyebrow: 'Gala Dinners • Whisky Launches • Social Gatherings',
        headline: 'Authentic Highland Bagpiping for Unforgettable Events',
        subheadline:
          'Add unmistakable Scottish prestige and atmosphere to corporate galas, anniversaries, milestone birthdays, and international gatherings.',
        bullets: [
          'Guest Welcomes, Grand Entrances & Bespoke Performance Sets',
          'Full Highland Dress & 25+ Years of Live Event Experience',
          'Fast Online Availability Check & Direct Booking Support',
        ],
        promoBanner: 'Scan to Check Availability & Request a Quote',
        hashtags: '#ScottishEvent #BagpiperForHire #HighlandHospitality #SpudThePiper',
      },
    },
  },
};

export const AdminMarketingStudio: React.FC = () => {
  const {
    services,
    galleryItems,
    blogPosts,
    reviews,
    pricingConfig,
    spudProfileAvatar,
    logUserActivity,
  } = useApp();

  const [presetId, setPresetId] = useState<CampaignPresetId>('wedding');
  const [region, setRegion] = useState<RegionMode>('uk');
  const [formatId, setFormatId] = useState<ExportFormatId>('a4');

  const initialPreset = CAMPAIGN_PRESETS.wedding;
  const [eyebrow, setEyebrow] = useState(initialPreset.copy.uk.eyebrow);
  const [headline, setHeadline] = useState(initialPreset.copy.uk.headline);
  const [subheadline, setSubheadline] = useState(initialPreset.copy.uk.subheadline);
  const [bullet1, setBullet1] = useState(initialPreset.copy.uk.bullets[0]);
  const [bullet2, setBullet2] = useState(initialPreset.copy.uk.bullets[1]);
  const [bullet3, setBullet3] = useState(initialPreset.copy.uk.bullets[2]);
  const [promoBanner, setPromoBanner] = useState(initialPreset.copy.uk.promoBanner);

  const [selectedImageUrl, setSelectedImageUrl] = useState<string>(
    spudProfileAvatar || '/og-image.jpg'
  );
  const [imagePosX, setImagePosX] = useState<number>(50);
  const [imagePosY, setImagePosY] = useState<number>(50);
  const [imageZoom, setImageZoom] = useState<number>(1);
  const [isImageLocked, setIsImageLocked] = useState<boolean>(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; startPosX: number; startPosY: number } | null>(null);
  const [resetKey, setResetKey] = useState<number>(0);

  const [showAwards, setShowAwards] = useState<boolean>(true);
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>(
    pricingConfig?.hidePrices ? 'poa' : 'price'
  );
  const [priceText, setPriceText] = useState<string>('From £350');
  const [selectedReviewId, setSelectedReviewId] = useState<string>('none');

  const [showQrCode, setShowQrCode] = useState<boolean>(true);
  const [qrPath, setQrPath] = useState<string>('/booking');
  const [customQrUrl, setCustomQrUrl] = useState<string>('');
  const [qrLabel, setQrLabel] = useState<string>(initialPreset.defaultQrLabel);
  const [includeUtm, setIncludeUtm] = useState<boolean>(true);

  const [isExportingPng, setIsExportingPng] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedQrUrl, setCopiedQrUrl] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const previewRef = useRef<HTMLDivElement | null>(null);

  const theme = CAMPAIGN_PRESETS[presetId];
  const format = FORMAT_SPECS[formatId];

  // Collect curated + live Firestore images for quick 1-click selection
  const availableImages = useMemo(() => {
    const items: { label: string; url: string }[] = [];
    const seen = new Set<string>();
    const add = (label: string, url?: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      items.push({ label, url });
    };

    if (spudProfileAvatar) add('Spud Profile', spudProfileAvatar);
    add('Main Hero Banner', '/og-image.jpg');
    add('Winner 2026 Crest', '/wedding-excellence-award-winner-2026.jpg');
    add('Confetti 2027 Finalist', '/confetti-wedding-awards-2027-finalist.jpg');
    add('SWA 2027 Finalist', '/scottish-wedding-awards-2027-finalist.jpg');

    (galleryItems || []).slice(0, 12).forEach((g) => add(g.title || 'Gallery Photo', g.imageUrl));
    (blogPosts || []).slice(0, 8).forEach((p) => {
      if (p.featuredImageUrl) add(`Blog: ${p.title.slice(0, 22)}`, p.featuredImageUrl);
    });
    return items;
  }, [galleryItems, blogPosts, spudProfileAvatar]);

  const approvedReviews = useMemo(
    () => (reviews || []).filter((r) => r && r.status === 'approved' && r.rating >= 4),
    [reviews]
  );

  const selectedReview = useMemo(
    () => approvedReviews.find((r) => r.id === selectedReviewId) || null,
    [approvedReviews, selectedReviewId]
  );

  // Build final QR destination URL (with optional UTM campaign tracking for Google Analytics)
  const finalQrUrl = useMemo(() => {
    const base =
      qrPath === 'custom' && customQrUrl.trim()
        ? customQrUrl.trim()
        : `https://www.spudthepiper.com${qrPath === 'custom' ? '/' : qrPath}`;
    if (!includeUtm) return base;
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}utm_source=marketing_studio&utm_medium=${formatId}&utm_campaign=${presetId}_${region}`;
  }, [qrPath, customQrUrl, includeUtm, formatId, presetId, region]);

  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=6&data=${encodeURIComponent(
    finalQrUrl
  )}`;

  const phoneDisplay = region === 'uk' ? '07793 491367' : '+44 7793 491367';
  const websiteDisplay = 'spudthepiper.com';
  const emailDisplay = 'info@spudthepiper.com';

  const effectivePricePill =
    priceMode === 'hidden'
      ? ''
      : priceMode === 'poa'
      ? pricingConfig?.poaLabel || 'Price on Application (POA)'
      : priceText.trim();

  // Apply preset + region text
  const applyPresetAndRegion = (nextPreset: CampaignPresetId, nextRegion: RegionMode) => {
    const p = CAMPAIGN_PRESETS[nextPreset];
    const c = p.copy[nextRegion];
    setPresetId(nextPreset);
    setRegion(nextRegion);
    setEyebrow(c.eyebrow);
    setHeadline(c.headline);
    setSubheadline(c.subheadline);
    setBullet1(c.bullets[0]);
    setBullet2(c.bullets[1]);
    setBullet3(c.bullets[2]);
    setPromoBanner(c.promoBanner);
    setShowAwards(p.defaultShowAwards);
    setPriceMode(p.defaultPriceMode);
    setQrPath(p.defaultQrPath);
    setQrLabel(p.defaultQrLabel);
  };

  // Full Studio Reset — restores everything to untouched default example
  const handleResetStudio = () => {
    const def = CAMPAIGN_PRESETS.wedding;
    setPresetId('wedding');
    setRegion('uk');
    setFormatId('a4');
    setEyebrow(def.copy.uk.eyebrow);
    setHeadline(def.copy.uk.headline);
    setSubheadline(def.copy.uk.subheadline);
    setBullet1(def.copy.uk.bullets[0]);
    setBullet2(def.copy.uk.bullets[1]);
    setBullet3(def.copy.uk.bullets[2]);
    setPromoBanner(def.copy.uk.promoBanner);
    setSelectedImageUrl(spudProfileAvatar || '/og-image.jpg');
    setImagePosX(50);
    setImagePosY(50);
    setImageZoom(1);
    setIsImageLocked(false);
    setShowAwards(true);
    setPriceMode(pricingConfig?.hidePrices ? 'poa' : 'price');
    setPriceText('From £350');
    setSelectedReviewId('none');
    setShowQrCode(true);
    setQrPath('/booking');
    setCustomQrUrl('');
    setQrLabel(def.defaultQrLabel);
    setIncludeUtm(true);
    setResetKey((k) => k + 1);
    setStatusMsg('Studio reset back to default examples!');
    setTimeout(() => setStatusMsg(''), 3500);
  };

  // Interactive Drag-to-Slide Handlers for the Poster Photo Box
  const handlePhotoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isImageLocked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingPhoto(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPosX: imagePosX,
      startPosY: imagePosY,
    };
  };

  const handlePhotoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isImageLocked || !isDraggingPhoto || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const rect = e.currentTarget.getBoundingClientRect();
    const sensitivityX = rect.width > 0 ? 100 / rect.width : 0.4;
    const sensitivityY = rect.height > 0 ? 100 / rect.height : 0.4;
    // Dragging right pulls the left side into view (decreases objectPositionX)
    const nextX = Math.max(0, Math.min(100, Math.round(dragStartRef.current.startPosX - dx * sensitivityX)));
    const nextY = Math.max(0, Math.min(100, Math.round(dragStartRef.current.startPosY - dy * sensitivityY)));
    setImagePosX(nextX);
    setImagePosY(nextY);
  };

  const handlePhotoPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
    setIsDraggingPhoto(false);
    dragStartRef.current = null;
  };

  // Pull live Service Package from Firestore
  const handlePullFromService = (serviceId: string) => {
    const srv = (services || []).find((s) => s.id === serviceId);
    if (!srv) return;
    setHeadline(srv.title);
    setSubheadline(srv.description || srv.fullDescription?.slice(0, 180) || '');
    if (Array.isArray(srv.features) && srv.features.length > 0) {
      if (srv.features[0]) setBullet1(srv.features[0]);
      if (srv.features[1]) setBullet2(srv.features[1]);
      if (srv.features[2]) setBullet3(srv.features[2]);
    }
    if (srv.basePrice) {
      setPriceText(`From £${srv.basePrice}`);
      setPriceMode(pricingConfig?.hidePrices ? 'poa' : 'price');
    }
    if (srv.heroImage) setSelectedImageUrl(srv.heroImage);
    setQrPath(srv.slug ? `/services/${srv.slug}` : '/services');
    setQrLabel(`Scan to View ${srv.title.slice(0, 22)}`);
    setStatusMsg(`Loaded live service "${srv.title}" from your database.`);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  // Pull live Blog Story from Firestore
  const handlePullFromBlog = (postId: string) => {
    const post = (blogPosts || []).find((p) => p.id === postId);
    if (!post) return;
    setEyebrow(`Featured Story • ${post.category || 'Spud The Piper'}`);
    setHeadline(post.title);
    setSubheadline(post.excerpt || post.content?.slice(0, 180) || '');
    if (post.featuredImageUrl) setSelectedImageUrl(post.featuredImageUrl);
    setQrPath(`/blog?story=${encodeURIComponent(post.slug)}`);
    setQrLabel('Scan to Read Full Story');
    setStatusMsg(`Loaded blog story "${post.title}" from your database.`);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  // Generate Ready-to-Paste Social Caption
  const generatedCaption = useMemo(() => {
    const c = theme.copy[region];
    const ctaWord = region === 'uk' ? 'Check live availability & enquire' : 'Check live availability & inquire';
    const parts: string[] = [
      `${theme.emoji} ${headline}`,
      '',
      subheadline,
      '',
      `✓ ${bullet1}`,
      `✓ ${bullet2}`,
      `✓ ${bullet3}`,
    ];
    if (effectivePricePill) {
      parts.push('', `💷 ${effectivePricePill}`);
    }
    if (selectedReview) {
      parts.push('', `⭐⭐⭐⭐⭐ "${selectedReview.comment.slice(0, 140)}${selectedReview.comment.length > 140 ? '…' : ''}" — ${selectedReview.authorName}`);
    }
    if (promoBanner.trim()) {
      parts.push('', `📅 ${promoBanner}`);
    }
    parts.push(
      '',
      `👉 ${ctaWord}: ${finalQrUrl}`,
      `📞 Call / WhatsApp: ${phoneDisplay} | ✉️ ${emailDisplay}`,
      '',
      c.hashtags
    );
    return parts.join('\n');
  }, [
    theme,
    region,
    headline,
    subheadline,
    bullet1,
    bullet2,
    bullet3,
    effectivePricePill,
    selectedReview,
    promoBanner,
    finalQrUrl,
    phoneDisplay,
  ]);

  // Helper to load any local, data:, or remote Firebase/QR image safely onto HTML5 Canvas (zero CORS issues)
  const loadCanvasImage = (src: string): Promise<HTMLImageElement | null> => {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }

      const tryLoad = (urlToLoad: string, fallbackUrl?: string) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (fallbackUrl) {
            tryLoad(fallbackUrl);
          } else {
            resolve(null);
          }
        };
        img.src = urlToLoad;
      };

      const isExternalHttp =
        (src.startsWith('https://') || src.startsWith('http://')) &&
        typeof window !== 'undefined' &&
        !src.startsWith(window.location.origin);

      if (isExternalHttp) {
        const proxied = `/api/marketing/image-proxy?url=${encodeURIComponent(src)}`;
        tryLoad(proxied, src);
      } else {
        tryLoad(src);
      }
    });
  };

  // Word-wrap helper for HTML5 Canvas
  const drawWrappedText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number
  ): number => {
    const words = (text || '').split(/\s+/);
    let line = '';
    let lineCount = 0;
    let curY = y;

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        lineCount++;
        if (lineCount >= maxLines) {
          ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, curY);
          return curY + lineHeight;
        }
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  };

  // High-Resolution PNG Export via HTML5 Canvas
  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      const W = format.width;
      const H = format.height;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Background Gradient
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, theme.bgFrom);
      grad.addColorStop(0.5, theme.bgVia);
      grad.addColorStop(1, theme.bgTo);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle decorative tartan diagonal stripes
      ctx.save();
      ctx.strokeStyle = theme.accentSoft;
      ctx.lineWidth = Math.max(2, Math.round(W * 0.003));
      const step = Math.round(W * 0.065);
      for (let i = -H; i < W + H; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + H * 0.4, H);
        ctx.stroke();
      }
      ctx.restore();

      // Outer Gold/Silver Frame
      const pad = Math.round(Math.min(W, H) * 0.04);
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = Math.max(4, Math.round(W * 0.005));
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

      const [heroImg, qrImg] = await Promise.all([
        loadCanvasImage(selectedImageUrl),
        showQrCode ? loadCanvasImage(qrImageSrc) : Promise.resolve(null),
      ]);

      const innerX = pad + Math.round(W * 0.04);
      const innerW = W - innerX * 2;

      if (format.isLandscape) {
        // LANDSCAPE LAYOUT (Facebook / LinkedIn 1200x630)
        const leftW = Math.round(innerW * 0.62);
        const rightX = innerX + leftW + 30;
        const rightW = innerW - leftW - 30;

        // Brand Header
        ctx.fillStyle = theme.accentHex;
        ctx.font = 'bold 20px Georgia, serif';
        ctx.fillText(`SPUD THE PIPER  •  ${eyebrow.toUpperCase()}`, innerX, pad + 52);

        // Headline
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 42px Georgia, serif';
        let curY = drawWrappedText(ctx, headline, innerX, pad + 105, leftW, 50, 3);

        // Subheadline
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '20px system-ui, -apple-system, sans-serif';
        curY = drawWrappedText(ctx, subheadline, innerX, curY + 12, leftW, 28, 3);

        // Bullets
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
        curY += 16;
        [bullet1, bullet2, bullet3].filter(Boolean).forEach((b) => {
          ctx.fillStyle = theme.accentHex;
          ctx.fillText('★', innerX, curY);
          ctx.fillStyle = '#e2e8f0';
          curY = drawWrappedText(ctx, b, innerX + 26, curY, leftW - 26, 24, 2) + 4;
        });

        // Right side: Hero photo + optional QR box
        if (heroImg) {
          const imgH = showQrCode ? 260 : H - pad * 2 - 90;
          ctx.save();
          ctx.beginPath();
          ctx.rect(rightX, pad + 35, rightW, imgH);
          ctx.clip();
          const scale = Math.max(rightW / heroImg.width, imgH / heroImg.height) * imageZoom;
          const dw = heroImg.width * scale;
          const dh = heroImg.height * scale;
          const drawX = rightX + (rightW - dw) * (imagePosX / 100);
          const drawY = pad + 35 + (imgH - dh) * (imagePosY / 100);
          ctx.drawImage(heroImg, drawX, drawY, dw, dh);
          ctx.restore();
          ctx.strokeStyle = theme.borderHex;
          ctx.lineWidth = 3;
          ctx.strokeRect(rightX, pad + 35, rightW, imgH);
        }

        // QR Code card bottom-right (only if enabled)
        if (showQrCode && qrImg) {
          const qrSize = 148;
          const qrX = rightX + Math.round((rightW - qrSize) / 2);
          const qrY = H - pad - qrSize - 68;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
          ctx.fillStyle = theme.accentHex;
          ctx.font = 'bold 15px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(qrLabel, rightX + rightW / 2, qrY + qrSize + 32);
          ctx.textAlign = 'left';
        }

        // Bottom contact strip
        ctx.fillStyle = theme.accentHex;
        ctx.font = 'bold 19px system-ui, sans-serif';
        ctx.fillText(`📞 ${phoneDisplay}   •   🌐 ${websiteDisplay}   •   ✉️ ${emailDisplay}`, innerX, H - pad - 24);
      } else {
        // PORTRAIT & SQUARE LAYOUTS (A4, A5, Square, Story)
        const scaleF = W / 1080;
        let curY = pad + Math.round(56 * scaleF);

        // Brand Top Bar
        ctx.textAlign = 'center';
        ctx.fillStyle = theme.accentHex;
        ctx.font = `bold ${Math.round(24 * scaleF)}px Georgia, serif`;
        ctx.fillText('SPUD THE PIPER  •  SCOTTISH HIGHLANDS', W / 2, curY);

        curY += Math.round(32 * scaleF);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = `bold ${Math.round(18 * scaleF)}px system-ui, sans-serif`;
        ctx.fillText(eyebrow.toUpperCase(), W / 2, curY);

        // Headline
        curY += Math.round(58 * scaleF);
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round((formatId === 'fb_square' ? 44 : 52) * scaleF)}px Georgia, serif`;
        curY = drawWrappedText(
          ctx,
          headline,
          W / 2,
          curY,
          innerW,
          Math.round((formatId === 'fb_square' ? 52 : 62) * scaleF),
          3
        );

        // Hero Photo
        const photoH = Math.round(
          H * (formatId === 'fb_square' ? 0.22 : formatId === 'story' ? 0.26 : 0.28)
        );
        const photoY = curY + Math.round(14 * scaleF);
        if (heroImg) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(innerX, photoY, innerW, photoH);
          ctx.clip();
          const s = Math.max(innerW / heroImg.width, photoH / heroImg.height) * imageZoom;
          const dw = heroImg.width * s;
          const dh = heroImg.height * s;
          const drawX = innerX + (innerW - dw) * (imagePosX / 100);
          const drawY = photoY + (photoH - dh) * (imagePosY / 100);
          ctx.drawImage(heroImg, drawX, drawY, dw, dh);
          ctx.restore();
          ctx.strokeStyle = theme.borderHex;
          ctx.lineWidth = Math.max(3, Math.round(4 * scaleF));
          ctx.strokeRect(innerX, photoY, innerW, photoH);
        }

        curY = photoY + photoH + Math.round(38 * scaleF);

        // Subheadline
        ctx.fillStyle = '#cbd5e1';
        ctx.font = `${Math.round(22 * scaleF)}px system-ui, -apple-system, sans-serif`;
        curY = drawWrappedText(ctx, subheadline, W / 2, curY, innerW, Math.round(30 * scaleF), 3);

        // Award Strip
        if (showAwards) {
          curY += Math.round(16 * scaleF);
          ctx.fillStyle = theme.accentSoft;
          const stripH = Math.round(44 * scaleF);
          ctx.fillRect(innerX, curY - Math.round(28 * scaleF), innerW, stripH);
          ctx.strokeStyle = theme.borderHex;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(innerX, curY - Math.round(28 * scaleF), innerW, stripH);
          ctx.fillStyle = theme.accentHex;
          ctx.font = `bold ${Math.round(17 * scaleF)}px system-ui, sans-serif`;
          ctx.fillText(
            '🏆 Winner: Wedding Excellence 2026  •  ★ Confetti 2027 & SWA 2027 Finalist',
            W / 2,
            curY
          );
          curY += Math.round(32 * scaleF);
        }

        // Bullets (left-aligned)
        ctx.textAlign = 'left';
        curY += Math.round(18 * scaleF);
        const bulletFontSize = Math.round((formatId === 'fb_square' ? 19 : 22) * scaleF);
        ctx.font = `bold ${bulletFontSize}px system-ui, sans-serif`;
        [bullet1, bullet2, bullet3].filter(Boolean).forEach((b) => {
          ctx.fillStyle = theme.accentHex;
          ctx.fillText('★', innerX, curY);
          ctx.fillStyle = '#f1f5f9';
          curY = drawWrappedText(
            ctx,
            b,
            innerX + Math.round(30 * scaleF),
            curY,
            innerW - Math.round(30 * scaleF),
            Math.round(28 * scaleF),
            2
          ) + Math.round(8 * scaleF);
        });

        // Optional 5-Star Review Quote
        if (selectedReview && formatId !== 'fb_square') {
          curY += Math.round(12 * scaleF);
          ctx.fillStyle = '#fde68a';
          ctx.font = `italic ${Math.round(19 * scaleF)}px Georgia, serif`;
          curY = drawWrappedText(
            ctx,
            `★★★★★ "${selectedReview.comment.slice(0, 130)}…" — ${selectedReview.authorName}`,
            innerX,
            curY,
            innerW,
            Math.round(26 * scaleF),
            2
          );
        }

        // Bottom Footer Box with Price/Promo + Optional QR Code
        const footerH = Math.round(formatId === 'fb_square' ? 168 * scaleF : 220 * scaleF);
        const footerY = H - pad - footerH - Math.round(16 * scaleF);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(innerX, footerY, innerW, footerH);
        ctx.strokeStyle = theme.borderHex;
        ctx.lineWidth = 2;
        ctx.strokeRect(innerX, footerY, innerW, footerH);

        const qrSize = Math.round(footerH - 36 * scaleF);
        const qrX = innerX + innerW - qrSize - Math.round(20 * scaleF);
        const qrY = footerY + Math.round((footerH - qrSize) / 2);

        if (showQrCode && qrImg) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
        }

        const textLeftX = innerX + Math.round(24 * scaleF);
        const textMaxW = showQrCode
          ? qrX - textLeftX - Math.round(24 * scaleF)
          : innerW - Math.round(48 * scaleF);
        let fY = footerY + Math.round(38 * scaleF);

        if (promoBanner.trim()) {
          ctx.fillStyle = theme.accentHex;
          ctx.font = `bold ${Math.round(19 * scaleF)}px system-ui, sans-serif`;
          fY = drawWrappedText(ctx, promoBanner, textLeftX, fY, textMaxW, Math.round(24 * scaleF), 2);
        }

        if (effectivePricePill) {
          ctx.fillStyle = '#34d399';
          ctx.font = `bold ${Math.round(20 * scaleF)}px system-ui, sans-serif`;
          ctx.fillText(effectivePricePill, textLeftX, fY + Math.round(8 * scaleF));
          fY += Math.round(30 * scaleF);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(20 * scaleF)}px system-ui, sans-serif`;
        ctx.fillText(`📞 ${phoneDisplay}`, textLeftX, fY + Math.round(12 * scaleF));

        ctx.fillStyle = '#cbd5e1';
        ctx.font = `${Math.round(17 * scaleF)}px system-ui, sans-serif`;
        ctx.fillText(`🌐 ${websiteDisplay}  •  ${emailDisplay}`, textLeftX, fY + Math.round(38 * scaleF));

        if (showQrCode) {
          ctx.fillStyle = theme.accentHex;
          ctx.font = `bold ${Math.round(14 * scaleF)}px system-ui, sans-serif`;
          ctx.fillText(`→ ${qrLabel}`, textLeftX, footerY + footerH - Math.round(14 * scaleF));
        }
      }

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      a.download = `spud-the-piper-${presetId}-${region}-${formatId}-${stamp}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      logUserActivity(
        'content',
        'Downloaded Marketing Poster PNG',
        `${theme.label} (${format.shortLabel} • ${region.toUpperCase()})`
      );
      setStatusMsg(`Downloaded ${format.shortLabel} PNG (${W}×${H}px)!`);
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      console.error('Poster PNG export error:', err);
      setStatusMsg('Could not export PNG (external image CORS). Try Print / Save as PDF instead!');
    } finally {
      setIsExportingPng(false);
    }
  };

  // Vector-Sharp Print / Save as PDF Window (True Physical Sizing — Only A4 fills full A4 sheet)
  const handlePrintPdf = () => {
    const printWin = window.open('', '_blank', 'width=920,height=1100');
    if (!printWin) {
      alert('Please allow popups for this site to open the Print / Save as PDF view.');
      return;
    }

    const absHeroImg = selectedImageUrl.startsWith('http')
      ? selectedImageUrl
      : `${window.location.origin}${selectedImageUrl}`;

    // Exact physical dimensions in mm (only A4 fills the full A4 page; all others sit centered at true size on A4)
    const physicalSpecs: Record<
      ExportFormatId,
      {
        wMm: number;
        hMm: number;
        padMm: number;
        framePadMm: number;
        h1Pt: number;
        subPt: number;
        bulletPt: number;
        heroMm: number;
        qrMm: number;
        fullPage: boolean;
      }
    > = {
      a4: {
        wMm: 210,
        hMm: 297,
        padMm: 8,
        framePadMm: 8,
        h1Pt: 23,
        subPt: 10.5,
        bulletPt: 10,
        heroMm: 74,
        qrMm: 26,
        fullPage: true,
      },
      a5: {
        wMm: 148,
        hMm: 210,
        padMm: 5.5,
        framePadMm: 5.5,
        h1Pt: 16.5,
        subPt: 8.5,
        bulletPt: 8,
        heroMm: 48,
        qrMm: 20,
        fullPage: false,
      },
      fb_square: {
        wMm: 135,
        hMm: 135,
        padMm: 4.5,
        framePadMm: 4.5,
        h1Pt: 13,
        subPt: 7,
        bulletPt: 7,
        heroMm: 30,
        qrMm: 17,
        fullPage: false,
      },
      fb_landscape: {
        wMm: 190,
        hMm: 100,
        padMm: 4.5,
        framePadMm: 4.5,
        h1Pt: 14,
        subPt: 7.5,
        bulletPt: 7,
        heroMm: 38,
        qrMm: 18,
        fullPage: false,
      },
      story: {
        wMm: 105,
        hMm: 187,
        padMm: 4.5,
        framePadMm: 4.5,
        h1Pt: 14,
        subPt: 7.5,
        bulletPt: 7,
        heroMm: 44,
        qrMm: 17,
        fullPage: false,
      },
    };

    const ps = physicalSpecs[formatId];
    const isLand = Boolean(format.isLandscape);

    const bodyContent = isLand
      ? `
      <div class="land-grid">
        <div class="land-left">
          <div>
            <div class="brand">Spud The Piper • ${eyebrow}</div>
            <h1>${headline}</h1>
            <p class="sub" style="text-align:left;margin-top:4px;">${subheadline}</p>
          </div>
          <ul class="bullets">
            ${[bullet1, bullet2, bullet3].filter(Boolean).map((b) => `<li><span class="star">★</span><span>${b}</span></li>`).join('')}
          </ul>
          <div class="contact" style="color:${theme.accentHex};">📞 ${phoneDisplay} &nbsp;•&nbsp; 🌐 ${websiteDisplay} &nbsp;•&nbsp; ✉️ ${emailDisplay}</div>
        </div>
        <div class="land-right">
          <div class="hero-wrap" style="flex:1 1 0;min-height:18mm;max-height:${showQrCode ? ps.heroMm : ps.hMm - 20}mm;"><img src="${absHeroImg}" alt="Spud The Piper" /></div>
          ${showQrCode ? `<div class="qr-box">
            <img src="${qrImageSrc}" alt="QR Code" />
            <div class="qr-label">${qrLabel}</div>
          </div>` : ''}
        </div>
      </div>`
      : `
      <div class="top">
        <div class="brand">Spud The Piper • Scottish Highlands</div>
        <div class="eyebrow">${eyebrow}</div>
        <h1>${headline}</h1>
      </div>
      <div class="hero-wrap"><img src="${absHeroImg}" alt="Spud The Piper" /></div>
      <p class="sub">${subheadline}</p>
      ${showAwards ? '<div class="awards">🏆 Winner: Wedding Excellence 2026 &nbsp;•&nbsp; ★ Confetti 2027 &amp; SWA 2027 Finalist</div>' : ''}
      <ul class="bullets">
        ${[bullet1, bullet2, bullet3].filter(Boolean).map((b) => `<li><span class="star">★</span><span>${b}</span></li>`).join('')}
      </ul>
      ${selectedReview && formatId !== 'fb_square' ? `<div class="review">★★★★★ "${selectedReview.comment.slice(0, 120)}" — <strong>${selectedReview.authorName}</strong></div>` : ''}
      <div class="footer">
        <div class="footer-info">
          ${promoBanner ? `<div class="promo">${promoBanner}</div>` : ''}
          ${effectivePricePill ? `<div class="price">${effectivePricePill}</div>` : ''}
          <div class="contact">📞 ${phoneDisplay}</div>
          <div class="web">🌐 ${websiteDisplay} &nbsp;•&nbsp; ✉️ ${emailDisplay}</div>
        </div>
        ${showQrCode ? `<div class="qr-box">
          <img src="${qrImageSrc}" alt="QR Code" />
          <div class="qr-label">${qrLabel}</div>
        </div>` : ''}
      </div>`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Spud The Piper — ${theme.label} (${format.shortLabel} • ${ps.wMm}x${ps.hMm}mm)</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body {
      margin: 0;
      padding: 0;
      width: 210mm;
      height: 297mm;
      background: ${ps.fullPage ? theme.bgTo : '#ffffff'};
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
    }
    .size-caption {
      font-size: 9pt;
      color: #64748b;
      margin-bottom: 4mm;
      font-weight: 600;
    }
    .sheet {
      width: ${ps.wMm}mm;
      height: ${ps.hMm}mm;
      background: linear-gradient(145deg, ${theme.bgFrom} 0%, ${theme.bgVia} 50%, ${theme.bgTo} 100%);
      color: #ffffff;
      padding: ${ps.padMm}mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      ${ps.fullPage ? '' : 'outline: 0.4mm dashed #94a3b8;'}
    }
    .frame {
      flex: 1;
      border: 0.7mm solid ${theme.borderHex};
      border-radius: 4mm;
      padding: ${ps.framePadMm}mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.8mm;
      overflow: hidden;
    }
    .top { text-align: center; flex-shrink: 0; }
    .brand { color: ${theme.accentHex}; font-family: Georgia, serif; font-size: ${Math.max(7, ps.subPt * 0.85)}pt; font-weight: 800; letter-spacing: 1.4px; text-transform: uppercase; }
    .eyebrow { color: #e2e8f0; font-size: ${Math.max(6, ps.subPt * 0.72)}pt; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; margin-top: 1mm; }
    h1 { font-family: Georgia, serif; font-size: ${ps.h1Pt}pt; line-height: 1.1; margin: 1.2mm 0 0 0; color: #ffffff; }
    .hero-wrap { width: 100%; flex: 1 1 0; min-height: 18mm; max-height: ${ps.heroMm}mm; border-radius: 3mm; overflow: hidden; border: 0.5mm solid ${theme.borderHex}; }
    .hero-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: ${imagePosX}% ${imagePosY}%; transform: scale(${imageZoom}); transform-origin: ${imagePosX}% ${imagePosY}%; }
    .sub { text-align: center; font-size: ${ps.subPt}pt; line-height: 1.32; color: #cbd5e1; margin: 0; flex-shrink: 0; }
    .awards { background: ${theme.accentSoft}; border: 0.35mm solid ${theme.borderHex}; color: ${theme.accentHex}; text-align: center; font-size: ${Math.max(6, ps.bulletPt * 0.85)}pt; font-weight: 700; padding: 1.2mm 2mm; border-radius: 2mm; flex-shrink: 0; }
    .bullets { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1.1mm; flex-shrink: 0; }
    .bullets li { font-size: ${ps.bulletPt}pt; font-weight: 600; color: #f1f5f9; display: flex; gap: 1.5mm; line-height: 1.25; }
    .bullets li span.star { color: ${theme.accentHex}; }
    .review { background: rgba(255,255,255,0.06); border-left: 0.8mm solid ${theme.accentHex}; padding: 1.5mm 2.5mm; border-radius: 2mm; font-style: italic; font-size: ${Math.max(6, ps.bulletPt * 0.85)}pt; color: #fde68a; flex-shrink: 0; }
    .footer { background: rgba(0,0,0,0.45); border: 0.4mm solid ${theme.borderHex}; border-radius: 3mm; padding: 2.2mm 2.6mm; display: flex; align-items: center; justify-content: space-between; gap: 2.5mm; flex-shrink: 0; }
    .footer-info { flex: 1; min-width: 0; }
    .promo { color: ${theme.accentHex}; font-weight: 800; font-size: ${Math.max(7, ps.bulletPt * 0.92)}pt; margin-bottom: 0.8mm; line-height: 1.18; }
    .price { color: #34d399; font-weight: 800; font-size: ${Math.max(8, ps.bulletPt * 1.05)}pt; margin-bottom: 0.8mm; }
    .contact { font-size: ${Math.max(7, ps.bulletPt * 0.92)}pt; font-weight: 700; color: #ffffff; }
    .web { font-size: ${Math.max(6, ps.bulletPt * 0.8)}pt; color: #cbd5e1; margin-top: 0.5mm; }
    .qr-box { background: #ffffff; padding: 1.4mm; border-radius: 2mm; text-align: center; width: ${ps.qrMm + 3.5}mm; flex-shrink: 0; }
    .qr-box img { width: ${ps.qrMm}mm; height: ${ps.qrMm}mm; display: block; margin: 0 auto; }
    .qr-label { color: #0f172a; font-size: 5pt; font-weight: 800; text-transform: uppercase; margin-top: 0.8mm; line-height: 1.1; }
    .land-grid { display: flex; gap: 4mm; height: 100%; align-items: stretch; }
    .land-left { flex: 1.45; display: flex; flex-direction: column; justify-content: space-between; }
    .land-right { flex: 1; display: flex; flex-direction: column; justify-content: space-between; align-items: center; gap: 2.5mm; }
    @media print {
      .size-caption { display: none; }
    }
  </style>
</head>
<body>
  ${ps.fullPage ? '' : `<div class="size-caption">Actual Print Size: ${format.shortLabel} (${ps.wMm}mm × ${ps.hMm}mm) — centered on A4 sheet</div>`}
  <div class="sheet">
    <div class="frame">
      ${bodyContent}
    </div>
  </div>
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 450); };
  </script>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();

    logUserActivity(
      'content',
      'Opened Print / PDF Marketing Poster',
      `${theme.label} (${format.shortLabel} • ${ps.wMm}x${ps.hMm}mm • ${region.toUpperCase()})`
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Studio Header */}
      <div className="bg-gradient-to-r from-amber-950/60 via-tartan-navy to-tartan-card rounded-3xl p-6 border border-tartan-gold/50 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gold-gradient text-tartan-dark flex items-center justify-center shadow-lg shrink-0">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white font-serif">
                Marketing &amp; Poster Studio
              </h1>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-600/60">
                Live Database Connected
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-300 mt-1">
              Build bespoke A4/A5 print posters &amp; Facebook/Instagram graphics straight from your live services, gallery, blog, reviews &amp; awards — with scannable QR codes and UK/USA/Worldwide wording.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {statusMsg && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs font-bold">
              ✓ {statusMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleResetStudio}
            className="px-4 py-2.5 rounded-xl bg-tartan-dark/90 hover:bg-red-950/70 text-gray-200 hover:text-white border border-tartan-border hover:border-red-500/60 text-xs font-bold flex items-center gap-1.5 transition shadow"
            title="Reset all fields, photo position, and theme back to default examples"
          >
            <RotateCcw className="w-3.5 h-3.5 text-tartan-gold" />
            <span>Reset Studio</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT COLUMN: CAMPAIGN BUILDER CONTROLS (5 cols) ================= */}
        <div className="xl:col-span-5 space-y-5">
          {/* 1. Event Preset & Audience Region */}
          <div className="bg-tartan-card rounded-3xl p-5 border border-tartan-border shadow-xl space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>1. Choose Event Campaign Theme</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-2">
                {(Object.values(CAMPAIGN_PRESETS) as PresetTheme[]).map((p) => {
                  const active = presetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPresetAndRegion(p.id, region)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold text-left border transition flex items-center gap-2 ${
                        active
                          ? 'bg-gold-gradient text-tartan-dark border-tartan-gold shadow-md'
                          : 'bg-tartan-dark/80 text-gray-200 border-tartan-border hover:border-tartan-gold/50'
                      }`}
                    >
                      <span>{p.emoji}</span>
                      <span className="truncate">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Region / Audience Switcher (UK vs USA vs Worldwide) */}
            <div className="space-y-2 pt-2 border-t border-tartan-border/70">
              <label className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>2. Target Market &amp; Wording</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'uk', label: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scotland / UK' },
                    { id: 'usa', label: '🇺🇸 USA / Abroad' },
                    { id: 'worldwide', label: '🌍 Worldwide' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => applyPresetAndRegion(presetId, r.id)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                      region === r.id
                        ? 'bg-tartan-gold/20 text-tartan-gold border-tartan-gold shadow'
                        : 'bg-tartan-dark/80 text-gray-300 border-tartan-border hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Output Format Selector */}
            <div className="space-y-2 pt-2 border-t border-tartan-border/70">
              <label className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>3. Poster / Social Format Size</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.values(FORMAT_SPECS) as FormatSpec[]).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormatId(f.id)}
                    className={`p-2 rounded-xl text-left border transition ${
                      formatId === f.id
                        ? 'bg-amber-950/70 border-tartan-gold text-white shadow'
                        : 'bg-tartan-dark/80 border-tartan-border text-gray-300 hover:text-white'
                    }`}
                  >
                    <p className="text-xs font-bold">{f.shortLabel}</p>
                    <p className="text-[10px] text-gray-400 truncate">{f.dimensionsText}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Pull Live Content From Database */}
          <div className="bg-tartan-card rounded-3xl p-5 border border-tartan-border shadow-xl space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>4. Pull Live Data From Your Website Database</span>
            </h2>

            <div key={resetKey} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1">
                  Auto-Fill From Service Package:
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handlePullFromService(e.target.value);
                  }}
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-gold"
                >
                  <option value="">— Pick a Service ({(services || []).length}) —</option>
                  {(services || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} {s.basePrice ? `(£${s.basePrice})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1">
                  Auto-Fill From Blog Story:
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handlePullFromBlog(e.target.value);
                  }}
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-gold"
                >
                  <option value="">— Pick a Blog Post ({(blogPosts || []).length}) —</option>
                  {(blogPosts || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 5-Star Client Review Picker */}
            <div>
              <label className="block text-[11px] font-bold text-gray-300 mb-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-yellow-400" />
                <span>Include Approved 5-Star Client Review Quote:</span>
              </label>
              <select
                value={selectedReviewId}
                onChange={(e) => setSelectedReviewId(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-gold"
              >
                <option value="none">No Review Quote on Poster</option>
                {approvedReviews.map((r) => (
                  <option key={r.id} value={r.id}>
                    ★★★★★ {r.authorName} — &quot;{r.comment.slice(0, 55)}…&quot;
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Picker Strip */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-tartan-gold" />
                  <span>Choose Poster Photo (Gallery, Blog &amp; Awards):</span>
                </label>

                <button
                  type="button"
                  onClick={() => setIsImageLocked((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 transition ${
                    isImageLocked
                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60'
                      : 'bg-amber-950/80 text-amber-200 border-amber-500/60 hover:bg-amber-900'
                  }`}
                >
                  {isImageLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{isImageLocked ? 'Photo Locked' : 'Unlocked (Drag to Slide)'}</span>
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1.5">
                {availableImages.map((img, idx) => {
                  const selected = selectedImageUrl === img.url;
                  return (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedImageUrl(img.url);
                        setImagePosX(50);
                        setImagePosY(50);
                        setImageZoom(1);
                        setIsImageLocked(false);
                      }}
                      className={`w-16 shrink-0 rounded-xl overflow-hidden border-2 transition ${
                        selected
                          ? 'border-tartan-gold ring-2 ring-tartan-gold/40 scale-105'
                          : 'border-tartan-border opacity-75 hover:opacity-100'
                      }`}
                      title={img.label}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        className="w-16 h-12 object-cover bg-white"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Photo Framing Sliders + Center + Lock */}
              <div className="bg-tartan-dark/80 rounded-2xl p-3 border border-tartan-border/80 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-gray-300">
                  <span className="flex items-center gap-1 font-bold text-tartan-gold">
                    <Move className="w-3 h-3" />
                    <span>
                      {isImageLocked
                        ? 'Photo position locked in place'
                        : 'Drag directly on the poster photo or slide below:'}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={isImageLocked}
                    onClick={() => {
                      setImagePosX(50);
                      setImagePosY(50);
                      setImageZoom(1);
                    }}
                    className="text-[10px] text-gray-400 hover:text-white underline disabled:opacity-40"
                  >
                    Center
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-[10px] text-gray-400">
                  <label className="space-y-0.5">
                    <span className="flex justify-between">
                      <span>Left / Right</span>
                      <strong className="text-gray-200">{imagePosX}%</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      disabled={isImageLocked}
                      value={imagePosX}
                      onChange={(e) => setImagePosX(Number(e.target.value))}
                      className="w-full accent-amber-400 disabled:opacity-40"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="flex justify-between">
                      <span>Up / Down</span>
                      <strong className="text-gray-200">{imagePosY}%</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      disabled={isImageLocked}
                      value={imagePosY}
                      onChange={(e) => setImagePosY(Number(e.target.value))}
                      className="w-full accent-amber-400 disabled:opacity-40"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="flex justify-between">
                      <span>Zoom</span>
                      <strong className="text-gray-200">{Math.round(imageZoom * 100)}%</strong>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      disabled={isImageLocked}
                      value={imageZoom}
                      onChange={(e) => setImageZoom(Number(e.target.value))}
                      className="w-full accent-amber-400 disabled:opacity-40"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Customise Text, Pricing, Awards & QR Code */}
          <div className="bg-tartan-card rounded-3xl p-5 border border-tartan-border shadow-xl space-y-3.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>5. Customise Copy, Pricing &amp; QR Code</span>
            </h2>

            <div>
              <label className="block text-[11px] font-bold text-gray-300 mb-1">Eyebrow / Tagline:</label>
              <input
                type="text"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-gold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-300 mb-1">Main Headline:</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-tartan-gold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-300 mb-1">Subheadline / Description:</label>
              <textarea
                rows={2}
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-300">Key Highlights (3 Bullets):</label>
              <input
                type="text"
                value={bullet1}
                onChange={(e) => setBullet1(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-lg px-3 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={bullet2}
                onChange={(e) => setBullet2(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-lg px-3 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={bullet3}
                onChange={(e) => setBullet3(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-300 mb-1">Promo / Call-To-Action Strip:</label>
              <input
                type="text"
                value={promoBanner}
                onChange={(e) => setPromoBanner(e.target.value)}
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            {/* Pricing & Awards Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1">Price Display:</label>
                <select
                  value={priceMode}
                  onChange={(e) => setPriceMode(e.target.value as PriceDisplayMode)}
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="poa">Show POA ({pricingConfig?.poaLabel || 'Price on Application'})</option>
                  <option value="price">Show Custom Price</option>
                  <option value="hidden">Hide Price Completely</option>
                </select>
                {priceMode === 'price' && (
                  <input
                    type="text"
                    value={priceText}
                    onChange={(e) => setPriceText(e.target.value)}
                    placeholder="e.g. From £350"
                    className="mt-1.5 w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-1.5 text-xs text-emerald-300 font-bold"
                  />
                )}
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-tartan-dark/80 border border-tartan-border cursor-pointer self-end">
                <input
                  type="checkbox"
                  checked={showAwards}
                  onChange={(e) => setShowAwards(e.target.checked)}
                  className="rounded border-tartan-gold text-tartan-gold focus:ring-tartan-gold"
                />
                <div className="text-xs">
                  <span className="font-bold text-white flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-tartan-gold" />
                    Show Award Badges
                  </span>
                  <span className="text-[10px] text-gray-400">Winner 2026 &amp; 2027 Finalist</span>
                </div>
              </label>
            </div>

            {/* Smart QR Code Target */}
            <div className="pt-3 border-t border-tartan-border/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-xs font-extrabold uppercase tracking-wider text-tartan-gold flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>6. Smart Scannable QR Code</span>
                </label>

                <label className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-tartan-dark border border-tartan-border text-[11px] font-bold text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showQrCode}
                    onChange={(e) => setShowQrCode(e.target.checked)}
                    className="rounded border-tartan-gold text-tartan-gold focus:ring-tartan-gold"
                  />
                  <span>Include QR Code on Poster</span>
                </label>
              </div>

              {showQrCode && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={qrPath}
                      onChange={(e) => setQrPath(e.target.value)}
                      className="bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="/booking">📅 Live Booking Diary (/booking)</option>
                      <option value="/">🏠 Website Homepage (/)</option>
                      <option value="/services">🎵 Services &amp; Packages (/services)</option>
                      <option value="/experience">🏴󠁧󠁢󠁳󠁣󠁴󠁿 Highland Bagpipe Experience (/experience)</option>
                      <option value="/tunes">🎶 Bagpipe Tunes Directory (/tunes)</option>
                      <option value="/blog">📰 Spud&apos;s Blog &amp; Stories (/blog)</option>
                      <option value="custom">🔗 Custom Website URL...</option>
                    </select>

                    <input
                      type="text"
                      value={qrLabel}
                      onChange={(e) => setQrLabel(e.target.value)}
                      placeholder="QR Call-to-Action Label"
                      className="bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  {qrPath === 'custom' && (
                    <input
                      type="url"
                      value={customQrUrl}
                      onChange={(e) => setCustomQrUrl(e.target.value)}
                      placeholder="https://www.spudthepiper.com/..."
                      className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3 py-2 text-xs text-white"
                    />
                  )}

                  <label className="flex items-start gap-2 text-[11px] text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeUtm}
                      onChange={(e) => setIncludeUtm(e.target.checked)}
                      className="mt-0.5 rounded border-tartan-border text-tartan-gold"
                    />
                    <span>
                      Track QR scans automatically in <strong>Website Analytics &amp; Traffic</strong> &amp; Google Analytics 4{' '}
                      <span className="text-gray-400">(campaign: <code className="text-tartan-gold">{presetId}_{region}</code>)</span>
                    </span>
                  </label>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: LIVE POSTER PREVIEW, EXPORT & SOCIAL CAPTION (7 cols) ================= */}
        <div className="xl:col-span-7 space-y-5 xl:sticky xl:top-20">
          {/* Export Toolbar */}
          <div className="bg-tartan-card rounded-3xl p-4 sm:p-5 border border-tartan-gold/50 shadow-xl flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-white">
                Live Preview: {format.label}
              </p>
              <p className="text-[11px] text-gray-400">{format.dimensionsText}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isExportingPng}
                onClick={handleDownloadPng}
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition flex items-center gap-1.5 disabled:opacity-60"
              >
                {isExportingPng ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Download High-Res PNG</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="px-4 py-2.5 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 text-emerald-200 border border-emerald-600/60 font-bold text-xs flex items-center gap-1.5 transition shadow"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Print / Save PDF ({format.shortLabel})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(finalQrUrl);
                  setCopiedQrUrl(true);
                  setTimeout(() => setCopiedQrUrl(false), 2500);
                }}
                className="px-3 py-2.5 rounded-xl bg-tartan-navy hover:bg-slate-700 text-gray-200 border border-tartan-border text-xs font-semibold flex items-center gap-1.5 transition"
                title="Copy tracked QR URL"
              >
                {copiedQrUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-tartan-gold" />}
                <span>{copiedQrUrl ? 'Link Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Live Visual Poster Canvas Preview */}
          <div className="bg-black/40 rounded-3xl p-4 sm:p-6 border border-tartan-border flex justify-center overflow-hidden">
            <div
              ref={previewRef}
              className={`w-full ${
                formatId === 'story'
                  ? 'max-w-[360px] p-3'
                  : formatId === 'fb_square'
                  ? 'max-w-[520px] p-3'
                  : formatId === 'fb_landscape'
                  ? 'max-w-full p-4'
                  : 'max-w-[520px] p-4 sm:p-5'
              } ${format.aspectCss} rounded-2xl shadow-2xl overflow-hidden flex flex-col`}
              style={{
                background: `linear-gradient(145deg, ${theme.bgFrom} 0%, ${theme.bgVia} 50%, ${theme.bgTo} 100%)`,
              }}
            >
              <div
                className={`flex-1 rounded-xl flex flex-col justify-between overflow-hidden ${
                  formatId === 'fb_square'
                    ? 'p-3 gap-1.5'
                    : formatId === 'story'
                    ? 'p-3.5 gap-2'
                    : 'p-4 sm:p-5 gap-2.5'
                }`}
                style={{ border: `2px solid ${theme.borderHex}` }}
              >
                {format.isLandscape ? (
                  /* Landscape Live Preview */
                  <div className="grid grid-cols-12 gap-4 h-full items-center">
                    <div className="col-span-7 flex flex-col justify-between h-full space-y-2">
                      <div>
                        <p
                          className="text-[10px] font-extrabold uppercase tracking-widest"
                          style={{ color: theme.accentHex }}
                        >
                          Spud The Piper • {eyebrow}
                        </p>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white font-serif leading-tight mt-1">
                          {headline}
                        </h3>
                        <p className="text-[11px] text-gray-300 leading-snug mt-1.5 line-clamp-3">
                          {subheadline}
                        </p>
                      </div>

                      <ul className="space-y-1 text-[10px] text-gray-200 font-semibold">
                        {[bullet1, bullet2, bullet3].filter(Boolean).map((b, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span style={{ color: theme.accentHex }}>★</span>
                            <span className="line-clamp-1">{b}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="text-[10px] font-bold pt-1" style={{ color: theme.accentHex }}>
                        📞 {phoneDisplay} • 🌐 {websiteDisplay}
                      </div>
                    </div>

                    <div className="col-span-5 flex flex-col items-center justify-between h-full gap-2">
                      <div
                        onPointerDown={handlePhotoPointerDown}
                        onPointerMove={handlePhotoPointerMove}
                        onPointerUp={handlePhotoPointerUp}
                        onPointerCancel={handlePhotoPointerUp}
                        className={`relative w-full h-28 sm:h-32 rounded-xl overflow-hidden select-none touch-none group ${
                          isImageLocked ? 'cursor-default' : isDraggingPhoto ? 'cursor-grabbing' : 'cursor-grab'
                        }`}
                        style={{ border: `1.5px solid ${theme.borderHex}` }}
                      >
                        <img
                          src={selectedImageUrl}
                          alt="Poster Visual"
                          draggable={false}
                          className="w-full h-full object-cover pointer-events-none"
                          style={{
                            objectPosition: `${imagePosX}% ${imagePosY}%`,
                            transform: `scale(${imageZoom})`,
                            transformOrigin: `${imagePosX}% ${imagePosY}%`,
                          }}
                        />
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsImageLocked((prev) => !prev);
                          }}
                          className={`absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg text-[9px] font-extrabold flex items-center gap-1 shadow backdrop-blur-sm transition ${
                            isImageLocked
                              ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/60'
                              : 'bg-black/70 text-amber-200 border border-amber-400/60 opacity-90 group-hover:opacity-100'
                          }`}
                        >
                          {isImageLocked ? <Lock className="w-2.5 h-2.5" /> : <Move className="w-2.5 h-2.5" />}
                          <span>{isImageLocked ? 'Locked' : 'Drag • Lock'}</span>
                        </button>
                      </div>
                      {showQrCode && (
                        <div className="bg-white rounded-xl p-1.5 text-center shadow">
                          <img src={qrImageSrc} alt="QR Code" className="w-16 h-16 sm:w-20 sm:h-20 mx-auto" />
                          <p className="text-[8px] font-extrabold text-slate-900 uppercase mt-0.5 leading-tight max-w-[90px]">
                            {qrLabel}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Portrait / Square / Story Live Preview */
                  <>
                    <div className="text-center space-y-0.5 shrink-0">
                      <p
                        className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.2em] font-serif"
                        style={{ color: theme.accentHex }}
                      >
                        Spud The Piper • Scottish Highlands
                      </p>
                      <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-300 line-clamp-1">
                        {eyebrow}
                      </p>
                      <h3
                        className={`font-extrabold text-white font-serif leading-tight ${
                          formatId === 'fb_square' || formatId === 'story'
                            ? 'text-sm sm:text-base line-clamp-2'
                            : 'text-base sm:text-xl'
                        }`}
                      >
                        {headline}
                      </h3>
                    </div>

                    <div
                      onPointerDown={handlePhotoPointerDown}
                      onPointerMove={handlePhotoPointerMove}
                      onPointerUp={handlePhotoPointerUp}
                      onPointerCancel={handlePhotoPointerUp}
                      className={`relative w-full ${
                        formatId === 'fb_square'
                          ? 'h-24 sm:h-28'
                          : formatId === 'story'
                          ? 'h-32 sm:h-36'
                          : 'h-36 sm:h-48'
                      } rounded-xl overflow-hidden shrink-0 select-none touch-none group ${
                        isImageLocked ? 'cursor-default' : isDraggingPhoto ? 'cursor-grabbing' : 'cursor-grab'
                      }`}
                      style={{ border: `2px solid ${theme.borderHex}` }}
                    >
                      <img
                        src={selectedImageUrl}
                        alt="Poster Visual"
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                        style={{
                          objectPosition: `${imagePosX}% ${imagePosY}%`,
                          transform: `scale(${imageZoom})`,
                          transformOrigin: `${imagePosX}% ${imagePosY}%`,
                        }}
                      />
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsImageLocked((prev) => !prev);
                        }}
                        className={`absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg text-[9px] font-extrabold flex items-center gap-1 shadow backdrop-blur-sm transition ${
                          isImageLocked
                            ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/60'
                            : 'bg-black/75 text-amber-200 border border-amber-400/60 opacity-90 group-hover:opacity-100'
                        }`}
                      >
                        {isImageLocked ? <Lock className="w-2.5 h-2.5" /> : <Move className="w-2.5 h-2.5" />}
                        <span>{isImageLocked ? 'Locked' : 'Drag • Lock'}</span>
                      </button>
                    </div>

                    <p
                      className={`text-gray-200 text-center leading-snug ${
                        formatId === 'fb_square' || formatId === 'story'
                          ? 'text-[10px] line-clamp-2'
                          : 'text-[11px] line-clamp-3'
                      }`}
                    >
                      {subheadline}
                    </p>

                    {showAwards && (
                      <div
                        className={`rounded-lg px-2 text-center font-extrabold shrink-0 ${
                          formatId === 'fb_square' || formatId === 'story'
                            ? 'py-1 text-[8px] sm:text-[9px]'
                            : 'py-1.5 text-[9px] sm:text-[10px]'
                        }`}
                        style={{
                          background: theme.accentSoft,
                          border: `1px solid ${theme.borderHex}`,
                          color: theme.accentHex,
                        }}
                      >
                        🏆 Winner: Wedding Excellence 2026 • ★ Confetti 2027 &amp; SWA 2027 Finalist
                      </div>
                    )}

                    <ul
                      className={`text-gray-100 font-semibold ${
                        formatId === 'fb_square' || formatId === 'story'
                          ? 'space-y-0.5 text-[9px] sm:text-[10px]'
                          : 'space-y-1 text-[10px] sm:text-[11px]'
                      }`}
                    >
                      {[bullet1, bullet2, bullet3].filter(Boolean).map((b, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span style={{ color: theme.accentHex }}>★</span>
                          <span className={formatId === 'fb_square' ? 'line-clamp-1' : 'line-clamp-2'}>{b}</span>
                        </li>
                      ))}
                    </ul>

                    {selectedReview && formatId !== 'fb_square' && (
                      <div
                        className="rounded-lg px-2.5 py-1 text-[9px] sm:text-[10px] italic text-amber-200 bg-white/5 shrink-0"
                        style={{ borderLeft: `3px solid ${theme.accentHex}` }}
                      >
                        ★★★★★ &ldquo;{selectedReview.comment.slice(0, 95)}…&rdquo; —{' '}
                        <strong className="not-italic text-white">{selectedReview.authorName}</strong>
                      </div>
                    )}

                    {/* Bottom Contact + Optional QR Bar */}
                    <div
                      className={`rounded-xl bg-black/45 flex items-center justify-between gap-2.5 shrink-0 ${
                        formatId === 'fb_square' || formatId === 'story' ? 'p-2' : 'p-2.5 sm:p-3'
                      }`}
                      style={{ border: `1.5px solid ${theme.borderHex}` }}
                    >
                      <div className="min-w-0 space-y-0.5">
                        {promoBanner && (
                          <p
                            className="text-[9px] sm:text-[10px] font-extrabold leading-tight line-clamp-2"
                            style={{ color: theme.accentHex }}
                          >
                            {promoBanner}
                          </p>
                        )}
                        {effectivePricePill && (
                          <p className="text-[11px] sm:text-xs font-extrabold text-emerald-400">
                            {effectivePricePill}
                          </p>
                        )}
                        <p className="text-[10px] sm:text-[11px] font-bold text-white">📞 {phoneDisplay}</p>
                        <p className="text-[9px] text-gray-300 truncate">
                          🌐 {websiteDisplay} • {emailDisplay}
                        </p>
                      </div>

                      {showQrCode && (
                        <div className="bg-white rounded-lg p-1 text-center shrink-0 shadow">
                          <img
                            src={qrImageSrc}
                            alt="Scan QR Code"
                            className={`${
                              formatId === 'fb_square' || formatId === 'story'
                                ? 'w-14 h-14'
                                : 'w-16 h-16 sm:w-20 sm:h-20'
                            } mx-auto`}
                          />
                          <p className="text-[7px] font-extrabold text-slate-900 uppercase mt-0.5 leading-tight max-w-[74px]">
                            {qrLabel}
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Ready-to-Paste Facebook / Instagram / LinkedIn Caption */}
          <div className="bg-tartan-card rounded-3xl p-5 border border-tartan-border shadow-xl space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-tartan-gold" />
                <h3 className="text-sm font-bold text-white font-serif">
                  Ready-to-Paste Facebook / Social Media Caption ({region.toUpperCase()})
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(generatedCaption);
                  setCopiedCaption(true);
                  setTimeout(() => setCopiedCaption(false), 2500);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow hover:brightness-110 flex items-center gap-1.5 transition"
              >
                {copiedCaption ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCaption ? 'Copied!' : 'Copy Caption'}</span>
              </button>
            </div>

            <pre className="bg-tartan-dark/90 border border-tartan-border rounded-2xl p-4 text-xs text-gray-200 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">
              {generatedCaption}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
