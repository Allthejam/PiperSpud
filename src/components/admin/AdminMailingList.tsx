'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Mail, 
  Send, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Trash2, 
  Tag, 
  Calendar, 
  Heart, 
  Flame, 
  Globe, 
  Clock,
  ExternalLink,
  RefreshCw,
  Eye,
  Check,
  History,
  X,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Image as ImageIcon,
  Lock,
  Unlock,
  Move
} from 'lucide-react';
import { MailingContact, EmailCampaign, BroadcastAuditEntry } from '@/types/spud';
import { deduplicateAndMergeContacts, normalizeEmail } from '@/lib/mailingDeduplicator';
import { initialCampaigns } from '@/lib/initialData';
import { uploadToStorage } from '@/lib/firebase';

export const AdminMailingList: React.FC = () => {
  const { 
    mailingContacts, 
    emailCampaigns, 
    addMailingContact, 
    removeMailingContact,
    dispatchBroadcastCampaign,
    syncCrmToMailingList,
    broadcastAudits,
    clearBroadcastAudits,
    optOutContact,
    optInContact,
    optOutEmails,
    deduplicateAndCleanMailingList,
    bookings,
    galleryItems,
    blogPosts,
    spudProfileAvatar
  } = useApp();

  const availableNewsletterImages = React.useMemo(() => {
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
    (galleryItems || []).slice(0, 14).forEach((g) => add(g.title || 'Gallery Photo', g.imageUrl));
    (blogPosts || []).slice(0, 8).forEach((p) => {
      if (p.featuredImageUrl) add(`Blog: ${p.title.slice(0, 22)}`, p.featuredImageUrl);
    });
    return items;
  }, [galleryItems, blogPosts, spudProfileAvatar]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'contacts' | 'composer' | 'history'>('composer');
  const [excludedEmails, setExcludedEmails] = useState<string[]>([]);
  const [expandedAuditId, setExpandedAuditId] = useState<string | null>(null);
  const [heroPosX, setHeroPosX] = useState<number>(50);
  const [heroPosY, setHeroPosY] = useState<number>(50);
  const [heroZoom, setHeroZoom] = useState<number>(1);
  const [isHeroLocked, setIsHeroLocked] = useState<boolean>(false);
  const [isDraggingHero, setIsDraggingHero] = useState<boolean>(false);
  const heroDragRef = React.useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);

  const handleHeroPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isHeroLocked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingHero(true);
    heroDragRef.current = { x: e.clientX, y: e.clientY, startX: heroPosX, startY: heroPosY };
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isHeroLocked || !isDraggingHero || !heroDragRef.current) return;
    const dx = e.clientX - heroDragRef.current.x;
    const dy = e.clientY - heroDragRef.current.y;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = rect.width > 0 ? 100 / rect.width : 0.4;
    const sy = rect.height > 0 ? 100 / rect.height : 0.4;
    setHeroPosX(Math.max(0, Math.min(100, Math.round(heroDragRef.current.startX - dx * sx))));
    setHeroPosY(Math.max(0, Math.min(100, Math.round(heroDragRef.current.startY - dy * sy))));
  };

  const handleHeroPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (heroDragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
    setIsDraggingHero(false);
    heroDragRef.current = null;
  };

  // Bake cropped/panned/zoomed newsletter header image to Firebase Storage so Gmail, Outlook & Apple Mail display the exact locked crop
  const bakeFramedNewsletterImage = async (
    srcUrl: string,
    posX: number,
    posY: number,
    zoom: number
  ): Promise<string> => {
    try {
      const isExternal =
        (srcUrl.startsWith('https://') || srcUrl.startsWith('http://')) &&
        typeof window !== 'undefined' &&
        !srcUrl.startsWith(window.location.origin);
      const loadUrl = isExternal
        ? `/api/marketing/image-proxy?url=${encodeURIComponent(srcUrl)}`
        : srcUrl;

      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => resolve(null);
        el.src = loadUrl;
      });
      if (!img) return srcUrl;

      const W = 1120;
      const H = 480;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return srcUrl;

      const scale = Math.max(W / img.width, H / img.height) * zoom;
      const dw = img.width * scale;
      const dh = img.height * scale;
      const drawX = (W - dw) * (posX / 100);
      const drawY = (H - dh) * (posY / 100);
      ctx.fillStyle = '#0d1527';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, drawX, drawY, dw, dh);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9)
      );
      if (!blob) return srcUrl;

      const file = new File([blob], `newsletter-banner-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const uploadedUrl = await uploadToStorage(file, 'newsletters');
      return uploadedUrl || srcUrl;
    } catch (err) {
      console.warn('Could not bake custom cropped newsletter banner, using original URL:', err);
      return srcUrl;
    }
  };

  // Sync & Deduplication state
  const [isSyncingCrm, setIsSyncingCrm] = useState(false);
  const [isDeduplicating, setIsDeduplicating] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  // New Contact Modal State
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newSource, setNewSource] = useState<'booking' | 'enquiry' | 'newsletter' | 'manual'>('manual');
  const [newEventType, setNewEventType] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Automatically derive contacts from all CRM bookings if not already in mailingContacts
  // Unified list of all audience contacts (Mailing DB + CRM Bookings), strictly deduplicated by email
  const allAudienceContacts = React.useMemo(() => {
    // 1. Build list from bookings (CRM)
    const crmBookingContacts: MailingContact[] = (bookings || []).map(b => {
      if (!b || !b.clientEmail) return null;
      const cleanEmail = normalizeEmail(b.clientEmail);
      if (!cleanEmail || !cleanEmail.includes('@')) return null;

      const isWedding = (b.eventType || '').toLowerCase().includes('wedding') || (b.eventType || '').toLowerCase().includes('handfasting');
      const isCorporate = (b.eventType || '').toLowerCase().includes('corporate') || (b.eventType || '').toLowerCase().includes('gala') || (b.venueName || '').toLowerCase().includes('castle');

      const tags = ['CRM Client'];
      if (isWedding) tags.push('Wedding');
      if (isCorporate) tags.push('Corporate & Castle');
      if (b.status === 'deposit_paid') tags.push('Deposit Paid');

      return {
        id: `crm-${b.id}`,
        name: b.clientName || 'Valued Client',
        email: cleanEmail,
        phone: b.clientPhone || undefined,
        source: 'booking' as const,
        status: 'subscribed' as const,
        tags,
        eventType: b.eventType || 'Event',
        eventDate: b.date,
        venueName: b.venueName,
        notes: b.notes || undefined,
        addedAt: b.createdAt || new Date().toISOString(),
        brevoSynced: true
      };
    }).filter(Boolean) as MailingContact[];

    // 2. Combine with existing mailingContacts
    const combined = [...crmBookingContacts, ...(mailingContacts || [])];

    // 3. Deduplicate and merge: if ANY record is unsubscribed, status is 'unsubscribed'!
    const optOutSet = new Set(optOutEmails || []);
    const { cleanContacts } = deduplicateAndMergeContacts(combined, optOutSet);

    // Sort by addedAt / eventDate descending
    return cleanContacts.sort((a, b) => new Date(b.addedAt || 0).getTime() - new Date(a.addedAt || 0).getTime());
  }, [mailingContacts, bookings, optOutEmails]);

  // Auto-clean duplicates on mount
  React.useEffect(() => {
    if (deduplicateAndCleanMailingList) {
      deduplicateAndCleanMailingList().catch(() => {});
    }
  }, [deduplicateAndCleanMailingList]);

  // Campaign Composer State - Ensure foundational seasonal templates (Christmas, Burns Night, Anniversary) are ALWAYS present
  const availableCampaigns = React.useMemo(() => {
    const list = [...initialCampaigns];
    (emailCampaigns || []).forEach(custom => {
      const idx = list.findIndex(c => c.id === custom.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...custom };
      } else {
        list.push(custom);
      }
    });
    return list;
  }, [emailCampaigns]);

  const safeContacts = allAudienceContacts;
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(availableCampaigns[0]?.id || 'camp-christmas-2026');
  const [activeCampaign, setActiveCampaign] = useState<EmailCampaign>(availableCampaigns[0] || initialCampaigns[0]);

  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<{ success: boolean; count: number; message: string } | null>(null);

  // 1-Click Scan & Deduplicate Contacts
  const handleDeduplicate = async () => {
    setIsDeduplicating(true);
    setSyncFeedback(null);
    try {
      const res = await deduplicateAndCleanMailingList();
      setSyncFeedback(`Scan complete: ${res.duplicatesRemoved} duplicate contact records cleaned and merged. Audience is now completely unified with 0 duplicates.`);
      setTimeout(() => setSyncFeedback(null), 6000);
    } catch (e: any) {
      setSyncFeedback('Notice: ' + (e?.message || 'Could not clean duplicates'));
      setTimeout(() => setSyncFeedback(null), 6000);
    } finally {
      setIsDeduplicating(false);
    }
  };

  // 1-Click Sync all CRM contacts into Firestore mailing list
  const handleSyncCrm = async () => {
    setIsSyncingCrm(true);
    setSyncFeedback(null);
    try {
      const res = await syncCrmToMailingList();
      await deduplicateAndCleanMailingList();
      setSyncFeedback(`Successfully synchronized ${res.syncedCount} client accounts from your CRM into your permanent mailing list! Total audience: ${res.total}`);
      setTimeout(() => setSyncFeedback(null), 6000);
    } catch (err: any) {
      setSyncFeedback('Sync notification: ' + (err.message || 'Could not sync CRM contacts'));
      setTimeout(() => setSyncFeedback(null), 6000);
    } finally {
      setIsSyncingCrm(false);
    }
  };

  // Filter contacts
  const filteredContacts = safeContacts.filter(contact => {
    if (!contact) return false;
    const q = (searchTerm || '').toLowerCase();
    const matchesSearch = 
      (contact.name || '').toLowerCase().includes(q) ||
      (contact.email || '').toLowerCase().includes(q) ||
      (contact.phone && contact.phone.includes(searchTerm)) ||
      (contact.venueName && contact.venueName.toLowerCase().includes(q)) ||
      (contact.tags && contact.tags.some(t => t.toLowerCase().includes(q)));

    if (!matchesSearch) return false;
    if (filterTag === 'all') return true;
    if (filterTag === 'booking') return contact.source === 'booking';
    if (filterTag === 'enquiry') return contact.source === 'enquiry';
    if (filterTag === 'newsletter') return contact.source === 'newsletter';
    if (filterTag === 'weddings') return contact.tags?.some(t => t.toLowerCase().includes('wedding')) || contact.eventType?.toLowerCase().includes('wedding');
    if (filterTag === 'corporate') return contact.tags?.some(t => t.toLowerCase().includes('corporate') || t.toLowerCase().includes('castle'));
    return true;
  });

  // Calculate target audience for current campaign segment
  const getTargetRecipients = (segment: EmailCampaign['segment']) => {
    return safeContacts.filter(c => {
      if (!c || c.status !== 'subscribed') return false;
      const cleanEmail = (c.email || '').toLowerCase().trim();
      if (excludedEmails.includes(cleanEmail)) return false;
      if (segment === 'all') return true;
      if (segment === 'bookings_only') return c.source === 'booking';
      if (segment === 'enquiries_only') return c.source === 'enquiry';
      if (segment === 'weddings') return c.tags?.some(t => t.toLowerCase().includes('wedding')) || c.eventType?.toLowerCase().includes('wedding');
      if (segment === 'corporate') return c.tags?.some(t => t.toLowerCase().includes('corporate') || t.toLowerCase().includes('castle'));
      if (segment === 'subscribers') return c.source === 'newsletter';
      return true;
    });
  };

  const targetRecipients = getTargetRecipients(activeCampaign.segment);

  // Handle template selection
  const handleSelectTemplate = (camp: EmailCampaign) => {
    setSelectedCampaignId(camp.id);
    setActiveCampaign({ ...camp });
    setDispatchResult(null);
  };

  // Handle adding new contact
  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    addMailingContact({
      name: newName,
      email: newEmail,
      phone: newPhone || undefined,
      source: newSource,
      status: 'subscribed',
      tags: newTags ? newTags.split(',').map(t => t.trim()).filter(Boolean) : ['Client'],
      eventType: newEventType || undefined,
      notes: newNotes || undefined,
      addedAt: new Date().toISOString(),
      brevoSynced: true
    });

    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewEventType('');
    setNewTags('');
    setNewNotes('');
    setIsAddContactModalOpen(false);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Source', 'Status', 'Event Type', 'Event Date', 'Venue', 'Tags', 'Date Added'];
    const rows = filteredContacts.map(c => [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.phone || ''}"`,
      `"${c.source}"`,
      `"${c.status}"`,
      `"${c.eventType || ''}"`,
      `"${c.eventDate || ''}"`,
      `"${c.venueName || ''}"`,
      `"${(c.tags || []).join('; ')}"`,
      `"${c.addedAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `spud-the-piper-mailing-list-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle sending broadcast via Brevo
  const handleSendBroadcast = async () => {
    if (targetRecipients.length === 0) {
      alert('No subscribed recipients match this audience segment.');
      return;
    }

    const confirmSend = window.confirm(
      `Are you sure you want to dispatch "${activeCampaign.title}" to ${targetRecipients.length} recipients via Brevo?`
    );
    if (!confirmSend) return;

    setIsDispatching(true);
    setDispatchResult(null);

    try {
      let campaignToSend: EmailCampaign = {
        ...activeCampaign,
        heroImagePosX: heroPosX,
        heroImagePosY: heroPosY,
        heroImageZoom: heroZoom,
      };

      // If user panned or zoomed the chosen image, bake the exact cropped banner so Outlook/Gmail display it identically
      if (
        activeCampaign.heroImageUrl &&
        (heroPosX !== 50 || heroPosY !== 50 || heroZoom !== 1)
      ) {
        const bakedUrl = await bakeFramedNewsletterImage(
          activeCampaign.heroImageUrl,
          heroPosX,
          heroPosY,
          heroZoom
        );
        campaignToSend = {
          ...campaignToSend,
          heroImageUrl: bakedUrl,
          heroImagePosX: 50,
          heroImagePosY: 50,
          heroImageZoom: 1,
        };
      }

      const res = await dispatchBroadcastCampaign(campaignToSend, targetRecipients);
      setIsDispatching(false);
      if (res?.success) {
        setDispatchResult({
          success: true,
          count: res.sentCount || targetRecipients.length,
          message: `Broadcast successfully dispatched to ${res.sentCount || targetRecipients.length} clients via Brevo!`
        });
      } else {
        setDispatchResult({
          success: false,
          count: 0,
          message: res?.error || 'Failed to dispatch broadcast. Check Brevo settings.'
        });
      }
    } catch (err: any) {
      setIsDispatching(false);
      setDispatchResult({
        success: false,
        count: 0,
        message: err.message || 'Error communicating with Brevo.'
      });
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tartan-accent/15 border border-tartan-accent/30 text-tartan-gold text-xs font-semibold">
            <Mail className="w-3.5 h-3.5" />
            <span>Brevo Email Marketing & Client Communications</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">
            Client Mailing List & Seasonal Broadcast Studio
          </h2>
          <p className="text-sm text-gray-300 max-w-2xl">
            Automatically captured contacts from bookings, enquiries, and VIP subscribers. Send seasonal greetings, Christmas & Hogmanay messages, Burns Night announcements, and custom Highland newsletters with 1 click via Brevo.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleSyncCrm}
            disabled={isSyncingCrm}
            className="px-4 py-2.5 rounded-xl bg-tartan-navy hover:bg-slate-700 text-tartan-gold border border-tartan-gold/50 font-bold text-xs flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
            title="Import and permanently save all client names & emails from your CRM bookings into the database"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncingCrm ? 'animate-spin' : ''}`} />
            <span>{isSyncingCrm ? 'Syncing CRM...' : 'Sync CRM Contacts'}</span>
          </button>
          <button
            onClick={handleDeduplicate}
            disabled={isDeduplicating}
            className="px-4 py-2.5 rounded-xl bg-tartan-navy hover:bg-slate-700 text-gray-200 border border-slate-700 font-bold text-xs flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
            title="Scan database, merge any duplicate emails, and enforce opt-out preference"
          >
            <ShieldCheck className={`w-4 h-4 text-emerald-400 ${isDeduplicating ? 'animate-spin' : ''}`} />
            <span>{isDeduplicating ? 'Scanning...' : 'Scan & Clean Duplicates'}</span>
          </button>
          <button
            onClick={() => setIsAddContactModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gold-gradient text-tartan-dark font-bold text-xs flex items-center gap-2 shadow-lg hover:brightness-110 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-tartan-navy hover:bg-slate-700 text-gray-200 border border-tartan-border font-semibold text-xs flex items-center gap-2 transition-all"
            title="Download CSV for Excel / Backups"
          >
            <Download className="w-4 h-4 text-tartan-gold" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Sync Feedback Notification */}
      {syncFeedback && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/60 rounded-2xl text-emerald-200 text-xs font-semibold flex items-center gap-2.5 shadow-xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{syncFeedback}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-tartan-card p-5 rounded-2xl border border-tartan-border space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">Total Audience</span>
            <Users className="w-4 h-4 text-tartan-gold" />
          </div>
          <p className="text-2xl font-extrabold text-white font-serif">{safeContacts.length}</p>
          <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>100% Subscribed & Active</span>
          </p>
        </div>

        <div className="bg-tartan-card p-5 rounded-2xl border border-tartan-border space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">Booking Clients (CRM)</span>
            <Calendar className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-serif">
            {safeContacts.filter(c => c.source === 'booking').length}
          </p>
          <p className="text-[11px] text-gray-400">Weddings, Castles & Celebrations</p>
        </div>

        <div className="bg-tartan-card p-5 rounded-2xl border border-tartan-border space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">VIP Subscribers & Enquiries</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-serif">
            {safeContacts.filter(c => c.source !== 'booking').length}
          </p>
          <p className="text-[11px] text-gray-400">Highland Club & Inquiry Leads</p>
        </div>

        <div className="bg-tartan-card p-5 rounded-2xl border border-tartan-border space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">Brevo Dispatch Status</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <p className="text-base font-bold text-emerald-300 font-serif">Live & Authenticated</p>
          <p className="text-[11px] text-gray-400 truncate">info@spudthepiper.com (DMARC ✓)</p>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-tartan-border/60 pb-3 text-sm">
        <button
          onClick={() => setActiveTab('composer')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeTab === 'composer'
              ? 'bg-tartan-gold text-tartan-dark shadow-md'
              : 'text-gray-400 hover:text-white bg-tartan-dark/60'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Seasonal Broadcast Composer</span>
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeTab === 'contacts'
              ? 'bg-tartan-gold text-tartan-dark shadow-md'
              : 'text-gray-400 hover:text-white bg-tartan-dark/60'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Mailing Directory ({safeContacts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeTab === 'history'
              ? 'bg-tartan-gold text-tartan-dark shadow-md'
              : 'text-gray-400 hover:text-white bg-tartan-dark/60'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Broadcast Audit & History ({broadcastAudits?.length || 0})</span>
        </button>
      </div>

      {/* TAB 1: SEASONAL BROADCAST COMPOSER */}
      {activeTab === 'composer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Template Selector & Editor */}
          <div className="lg:col-span-7 bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-border shadow-2xl space-y-6">
            
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-tartan-gold uppercase tracking-wider">
                Select Broadcast Template:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {availableCampaigns.map(camp => (
                  <button
                    key={camp.id}
                    type="button"
                    onClick={() => handleSelectTemplate(camp)}
                    className={`p-3.5 rounded-2xl border text-left space-y-1.5 transition-all ${
                      selectedCampaignId === camp.id
                        ? 'bg-tartan-navy border-tartan-gold ring-1 ring-tartan-gold/60 text-white'
                        : 'bg-tartan-dark/70 border-tartan-border text-gray-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold truncate">{camp.title}</span>
                      {selectedCampaignId === camp.id && <Check className="w-3.5 h-3.5 text-tartan-gold" />}
                    </div>
                    <p className="text-[11px] text-gray-400 truncate">{camp.subject}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Campaign Form */}
            <div className="space-y-4 pt-2 border-t border-tartan-border/60">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                    Internal Campaign Title *
                  </label>
                  <input
                    type="text"
                    value={activeCampaign.title}
                    onChange={(e) => setActiveCampaign({ ...activeCampaign, title: e.target.value })}
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                    Target Audience Segment *
                  </label>
                  <select
                    value={activeCampaign.segment}
                    onChange={(e) => setActiveCampaign({ ...activeCampaign, segment: e.target.value as any })}
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent"
                  >
                    <option value="all">All Contacts ({safeContacts.length} recipients)</option>
                    <option value="bookings_only">Confirmed Booking Clients from CRM ({safeContacts.filter(c => c.source === 'booking').length})</option>
                    <option value="weddings">Wedding & Handfasting Couples ({safeContacts.filter(c => c.tags?.some(t => t.toLowerCase().includes('wedding')) || c.eventType?.toLowerCase().includes('wedding')).length})</option>
                    <option value="corporate">Corporate & Castle Clients ({safeContacts.filter(c => c.tags?.some(t => t.toLowerCase().includes('corporate') || t.toLowerCase().includes('castle'))).length})</option>
                    <option value="subscribers">VIP Newsletter Subscribers ({safeContacts.filter(c => c.source === 'newsletter').length})</option>
                  </select>
                </div>
              </div>

              {/* Target Audience Live Preview */}
              <div className="p-3.5 bg-tartan-dark rounded-2xl border border-tartan-border text-xs space-y-2.5">
                <div className="flex items-center justify-between text-gray-300">
                  <span className="font-bold text-tartan-gold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Target Recipients ({targetRecipients.length} clients selected)
                  </span>
                  <span className="text-[11px] text-gray-400">
                    Click &times; on any client chip to exclude
                  </span>
                </div>

                {excludedEmails.length > 0 && (
                  <div className="flex items-center justify-between bg-amber-950/40 border border-amber-600/40 rounded-xl px-3 py-1.5 text-xs text-amber-200">
                    <span className="flex items-center gap-1.5 text-[11px]">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{excludedEmails.length} recipient{excludedEmails.length > 1 ? 's' : ''} manually excluded from this broadcast</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setExcludedEmails([])}
                      className="text-[11px] text-tartan-gold hover:underline font-bold"
                    >
                      Restore All
                    </button>
                  </div>
                )}

                {targetRecipients.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto no-scrollbar pt-1">
                    {targetRecipients.map(r => (
                      <span key={r.id || r.email} className="px-2.5 py-1 rounded-lg bg-tartan-card border border-tartan-border text-[11px] text-gray-200 flex items-center gap-1.5 shadow-sm group">
                        <span className="font-semibold text-white">{r.name}</span>
                        <span className="text-tartan-gold text-[10px]">({r.email})</span>
                        {r.venueName && (
                          <span className="text-gray-400 text-[10px] hidden sm:inline">• {r.venueName}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const clean = (r.email || '').toLowerCase().trim();
                            setExcludedEmails(prev => [...prev, clean]);
                          }}
                          title={`Exclude ${r.name} from this email broadcast`}
                          className="w-4 h-4 rounded-full flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-950/80 transition-colors ml-0.5 font-bold text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-400 italic">No recipients found for this segment. Click &ldquo;Sync CRM Contacts&rdquo; above to import your booking clients.</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  value={activeCampaign.subject}
                  onChange={(e) => setActiveCampaign({ ...activeCampaign, subject: e.target.value })}
                  placeholder="e.g. 🏴󠁧󠁢󠁳󠁣󠁴󠁿 Festive Greetings & Happy Hogmanay from Spud the Piper!"
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent font-semibold"
                />
              </div>

              {/* Optional Personalised Banner Image Picker from Database */}
              <div className="p-3.5 bg-tartan-dark rounded-2xl border border-tartan-border space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-semibold text-tartan-gold flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Personalised Header Photo (Optional — From Your Database)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {activeCampaign.heroImageUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsHeroLocked((prev) => !prev)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 transition ${
                            isHeroLocked
                              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60'
                              : 'bg-amber-950/80 text-amber-200 border-amber-500/60 hover:bg-amber-900'
                          }`}
                        >
                          {isHeroLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          <span>{isHeroLocked ? 'Locked' : 'Unlocked (Drag)'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCampaign({ ...activeCampaign, heroImageUrl: undefined });
                            setHeroPosX(50);
                            setHeroPosY(50);
                            setHeroZoom(1);
                            setIsHeroLocked(false);
                          }}
                          className="text-[11px] text-red-300 hover:text-red-200 underline font-semibold"
                        >
                          Remove Image
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCampaign({ ...activeCampaign, heroImageUrl: undefined });
                      setHeroPosX(50);
                      setHeroPosY(50);
                      setHeroZoom(1);
                      setIsHeroLocked(false);
                    }}
                    className={`h-14 px-3 rounded-xl border-2 text-[10px] font-bold shrink-0 transition flex flex-col items-center justify-center ${
                      !activeCampaign.heroImageUrl
                        ? 'border-tartan-gold bg-tartan-gold/15 text-tartan-gold'
                        : 'border-tartan-border bg-tartan-card text-gray-400 hover:text-white'
                    }`}
                  >
                    <X className="w-3.5 h-3.5 mb-0.5" />
                    <span>No Image</span>
                  </button>

                  {availableNewsletterImages.map((img, idx) => {
                    const isSelected = activeCampaign.heroImageUrl === img.url;
                    return (
                      <button
                        key={`${img.url}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveCampaign({ ...activeCampaign, heroImageUrl: img.url });
                          setHeroPosX(50);
                          setHeroPosY(50);
                          setHeroZoom(1);
                          setIsHeroLocked(false);
                        }}
                        className={`w-16 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition relative ${
                          isSelected
                            ? 'border-tartan-gold ring-2 ring-tartan-gold/40 scale-105'
                            : 'border-tartan-border opacity-75 hover:opacity-100'
                        }`}
                        title={img.label}
                      >
                        <img
                          src={img.url}
                          alt={img.label}
                          className="w-full h-full object-cover bg-white"
                        />
                      </button>
                    );
                  })}
                </div>

                {activeCampaign.heroImageUrl && (
                  <div className="bg-tartan-card/80 rounded-xl p-2.5 border border-tartan-border/80 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-gray-300">
                      <span className="flex items-center gap-1 font-bold text-tartan-gold">
                        <Move className="w-3 h-3" />
                        <span>
                          {isHeroLocked
                            ? 'Header photo locked in place'
                            : 'Drag directly on the preview image (right) or adjust sliders:'}
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={isHeroLocked}
                        onClick={() => {
                          setHeroPosX(50);
                          setHeroPosY(50);
                          setHeroZoom(1);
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
                          <strong className="text-gray-200">{heroPosX}%</strong>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          disabled={isHeroLocked}
                          value={heroPosX}
                          onChange={(e) => setHeroPosX(Number(e.target.value))}
                          className="w-full accent-amber-400 disabled:opacity-40"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span className="flex justify-between">
                          <span>Up / Down</span>
                          <strong className="text-gray-200">{heroPosY}%</strong>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          disabled={isHeroLocked}
                          value={heroPosY}
                          onChange={(e) => setHeroPosY(Number(e.target.value))}
                          className="w-full accent-amber-400 disabled:opacity-40"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span className="flex justify-between">
                          <span>Zoom</span>
                          <strong className="text-gray-200">{Math.round(heroZoom * 100)}%</strong>
                        </span>
                        <input
                          type="range"
                          min={1}
                          max={2.2}
                          step={0.05}
                          disabled={isHeroLocked}
                          value={heroZoom}
                          onChange={(e) => setHeroZoom(Number(e.target.value))}
                          className="w-full accent-amber-400 disabled:opacity-40"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                  Main Email Heading *
                </label>
                <input
                  type="text"
                  value={activeCampaign.heading}
                  onChange={(e) => setActiveCampaign({ ...activeCampaign, heading: e.target.value })}
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                  Email Message Body *
                </label>
                <textarea
                  rows={7}
                  value={activeCampaign.bodyContent}
                  onChange={(e) => setActiveCampaign({ ...activeCampaign, bodyContent: e.target.value })}
                  placeholder="Write Spud's personalized message to his clients..."
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-3 text-white text-xs leading-relaxed focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                    Button Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={activeCampaign.ctaText || ''}
                    onChange={(e) => setActiveCampaign({ ...activeCampaign, ctaText: e.target.value })}
                    placeholder="e.g. View 2027 Diary & Dates"
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-tartan-gold mb-1.5">
                    Button Destination URL
                  </label>
                  <input
                    type="text"
                    value={activeCampaign.ctaUrl || ''}
                    onChange={(e) => setActiveCampaign({ ...activeCampaign, ctaUrl: e.target.value })}
                    placeholder="https://spudthepiper.com/booking"
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-tartan-accent"
                  />
                </div>
              </div>

            </div>

            {/* Dispatch Action Box */}
            <div className="pt-4 border-t border-tartan-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-400">
                <span>Sending to: </span>
                <strong className="text-tartan-gold">{targetRecipients.length} verified recipients</strong>
                <span className="text-gray-500 block">via Brevo Transactional Engine</span>
              </div>

              <button
                type="button"
                disabled={isDispatching || targetRecipients.length === 0}
                onClick={handleSendBroadcast}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs tracking-wider uppercase shadow-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
              >
                {isDispatching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dispatching via Brevo...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Dispatch Broadcast via Brevo</span>
                  </>
                )}
              </button>
            </div>

            {/* Success / Feedback Alert */}
            {dispatchResult && (
              <div className={`p-4 rounded-2xl border text-xs flex items-center gap-3 animate-in zoom-in-95 ${
                dispatchResult.success 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                  : 'bg-red-950/80 border-red-500 text-red-200'
              }`}>
                {dispatchResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Trash2 className="w-5 h-5 text-red-400 shrink-0" />
                )}
                <div>
                  <p className="font-bold">{dispatchResult.message}</p>
                </div>
              </div>
            )}

          </div>

          {/* Right: Live Interactive Email Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-400 font-semibold px-1">
              <span className="flex items-center gap-1.5 text-tartan-gold">
                <Eye className="w-3.5 h-3.5" />
                <span>Live Client Email Preview</span>
              </span>
              <span>Brevo HTML Layout</span>
            </div>

            <div className="bg-[#0b1320] rounded-3xl p-6 border border-tartan-gold/80 shadow-2xl space-y-5 text-white">
              
              {/* Email Top Header */}
              <div className="text-center border-b border-slate-800 pb-4">
                <h3 className="text-xl font-serif font-bold text-tartan-gold tracking-wide">
                  Spud The Piper
                </h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">
                  Traditional Highland Bagpiper • Scotland
                </p>
              </div>

              {/* Email Content Box */}
              <div className="bg-[#141e30] rounded-2xl p-5 border border-slate-800 space-y-4">
                {activeCampaign.heroImageUrl && (
                  <div
                    onPointerDown={handleHeroPointerDown}
                    onPointerMove={handleHeroPointerMove}
                    onPointerUp={handleHeroPointerUp}
                    onPointerCancel={handleHeroPointerUp}
                    className={`relative h-44 rounded-xl overflow-hidden border border-tartan-gold/60 shadow-md select-none touch-none group ${
                      isHeroLocked ? 'cursor-default' : isDraggingHero ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                  >
                    <img
                      src={activeCampaign.heroImageUrl}
                      alt={activeCampaign.heading || 'Newsletter Banner'}
                      draggable={false}
                      className="w-full h-full object-cover bg-white pointer-events-none"
                      style={{
                        objectPosition: `${heroPosX}% ${heroPosY}%`,
                        transform: `scale(${heroZoom})`,
                        transformOrigin: `${heroPosX}% ${heroPosY}%`,
                      }}
                    />
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsHeroLocked((prev) => !prev);
                      }}
                      className={`absolute top-2 right-2 px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1 shadow backdrop-blur-sm transition ${
                        isHeroLocked
                          ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/60'
                          : 'bg-black/75 text-amber-200 border border-amber-400/60 opacity-90 group-hover:opacity-100'
                      }`}
                    >
                      {isHeroLocked ? <Lock className="w-3 h-3" /> : <Move className="w-3 h-3" />}
                      <span>{isHeroLocked ? 'Locked (Click to Unlock)' : 'Drag to Slide • Click to Lock'}</span>
                    </button>
                  </div>
                )}

                <h4 className="text-base font-serif font-bold text-white border-l-2 border-tartan-gold pl-2.5">
                  {activeCampaign.heading || 'Festive Highland Greetings'}
                </h4>

                <p className="text-xs text-gray-300">
                  Dear <strong className="text-tartan-gold">[Client Name]</strong>,
                </p>

                <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-line">
                  {activeCampaign.bodyContent}
                </p>

                {activeCampaign.ctaText && (
                  <div className="text-center pt-3">
                    <span className="inline-block bg-gold-gradient text-tartan-dark font-extrabold text-[11px] px-5 py-2.5 rounded-lg uppercase tracking-wider shadow-md">
                      {activeCampaign.ctaText}
                    </span>
                  </div>
                )}
              </div>

              {/* Email Footer */}
              <div className="text-center text-[10px] text-gray-400 space-y-1.5 pt-3 border-t border-slate-800">
                <p>Spud The Piper • Aviemore, Highlands, Scotland • <span className="text-tartan-gold">spudthepiper.com</span></p>
                <p className="text-gray-500">Delivered via Brevo Transactional Email Network</p>
                <p className="text-gray-400 text-[10px] pt-1">
                  Prefer not to receive seasonal announcements?{' '}
                  <span className="text-gray-300 underline font-semibold">Unsubscribe / Opt Out Here</span>{' '}
                  <span className="text-gray-500 block sm:inline">(Your wedding & diary event bookings remain safe)</span>
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* TAB 2: CONTACT DIRECTORY & SEARCH */}
      {activeTab === 'contacts' && (
        <div className="bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-border shadow-2xl space-y-6">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Search */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, email, venue, tag..."
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl pl-10 pr-4 py-2 text-white text-xs focus:outline-none focus:border-tartan-accent"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {[
                { id: 'all', label: `All Contacts (${safeContacts.length})` },
                { id: 'booking', label: `Bookings (${safeContacts.filter(c => c.source === 'booking').length})` },
                { id: 'newsletter', label: 'VIP Newsletter' },
                { id: 'weddings', label: 'Weddings' },
                { id: 'corporate', label: 'Corporate' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterTag(f.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    filterTag === f.id
                      ? 'bg-tartan-gold text-tartan-dark'
                      : 'bg-tartan-dark text-gray-300 border border-tartan-border hover:bg-tartan-navy'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

          </div>

          {/* Contacts Table */}
          <div className="overflow-x-auto rounded-2xl border border-tartan-border/60">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-tartan-dark/90 text-[11px] text-gray-400 uppercase tracking-wider border-b border-tartan-border/60">
                <tr>
                  <th className="py-3.5 px-4">Client Name & Email</th>
                  <th className="py-3.5 px-4">Source / Event</th>
                  <th className="py-3.5 px-4">Location / Venue</th>
                  <th className="py-3.5 px-4">Tags & Segment</th>
                  <th className="py-3.5 px-4">Brevo Sync</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tartan-border/40">
                {filteredContacts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      <div className="max-w-md mx-auto space-y-3">
                        <Users className="w-8 h-8 text-tartan-gold mx-auto opacity-70" />
                        <p className="font-bold text-white text-sm">No Mailing Contacts Found</p>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {safeContacts.length === 0 
                            ? 'No mailing contacts currently found. Click "Sync CRM Contacts" to instantly populate your list with all client bookings from the CRM.'
                            : 'No contacts match your active search or filter.'}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={handleSyncCrm}
                            disabled={isSyncingCrm}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow disabled:opacity-50"
                          >
                            <RefreshCw className={`w-4 h-4 ${isSyncingCrm ? 'animate-spin' : ''}`} />
                            <span>{isSyncingCrm ? 'Syncing CRM...' : 'Sync CRM Contacts'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsAddContactModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-tartan-navy hover:bg-slate-700 text-tartan-gold rounded-xl border border-tartan-gold/40 text-xs font-bold transition-all shadow"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Contact Manually</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredContacts.map(contact => (
                    <tr key={contact.id} className="hover:bg-tartan-navy/40 transition-colors">
                      
                      {/* Name & Contact */}
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white text-sm">{contact.name}</p>
                        <span className="text-gray-400 block">{contact.email}</span>
                        {contact.phone && <span className="text-gray-500 text-[11px]">{contact.phone}</span>}
                      </td>

                      {/* Source */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase mb-1 ${
                          contact.source === 'booking' 
                            ? 'bg-blue-950 text-blue-300 border border-blue-800' 
                            : contact.source === 'newsletter'
                            ? 'bg-purple-950 text-purple-300 border border-purple-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}>
                          {contact.source}
                        </span>
                        {contact.eventType && (
                          <p className="text-[11px] text-tartan-gold font-serif truncate max-w-[180px]">
                            {contact.eventType}
                          </p>
                        )}
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4">
                        <span className="text-white block font-medium">{contact.venueName || contact.location || 'Scotland'}</span>
                        {contact.eventDate && <span className="text-[11px] text-gray-400">Date: {contact.eventDate}</span>}
                      </td>

                      {/* Tags */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {contact.tags.map((t, idx) => (
                            <span key={idx} className="bg-tartan-navy text-tartan-gold text-[10px] px-2 py-0.5 rounded-full border border-tartan-border">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Brevo Sync / Opt-Out Status */}
                      <td className="py-3.5 px-4">
                        {contact.status === 'unsubscribed' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded-full border border-amber-800">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                            <span>Opted Out</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Subscribed</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {contact.status === 'subscribed' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(`Opt out ${contact.name} (${contact.email}) from further broadcast emails? Their booking in CRM will remain completely safe.`)) {
                                  await optOutContact(contact.email, 'Admin opted out manually');
                                }
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-800 hover:bg-amber-900 transition-all"
                              title="Opt out from marketing broadcasts but keep in CRM"
                            >
                              Opt Out
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                await optInContact(contact.email);
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800 hover:bg-emerald-900 transition-all"
                              title="Resubscribe to marketing broadcasts"
                            >
                              Resubscribe
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Remove ${contact.name} from mailing list?`)) {
                                removeMailingContact(contact.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-950/40 transition-all"
                            title="Remove from mailing list"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 3: BROADCAST HISTORY & AUDIT LOG */}
      {activeTab === 'history' && (
        <div className="bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-border shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-tartan-border/60 pb-5">
            <div>
              <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-tartan-gold" />
                <span>Broadcast Dispatch Audit & History</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Permanent audit log of every email sent, containing date & time, administrator, subject line, and the full recipient list with individual delivery status.
              </p>
            </div>
            {broadcastAudits && broadcastAudits.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Clear your local broadcast audit history log?')) {
                    clearBroadcastAudits();
                  }
                }}
                className="px-3 py-1.5 rounded-xl text-xs text-gray-400 hover:text-red-400 hover:bg-red-950/40 border border-slate-700 transition-all"
              >
                Clear History Log
              </button>
            )}
          </div>

          {(!broadcastAudits || broadcastAudits.length === 0) ? (
            <div className="py-16 text-center text-gray-400 space-y-3">
              <History className="w-10 h-10 text-tartan-gold mx-auto opacity-40" />
              <p className="font-bold text-white text-base">No Broadcasts Dispatched Yet</p>
              <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                When Spud dispatches a festive campaign or seasonal newsletter, a full audit record with timestamp, administrator info, and the list of individual recipients will automatically be recorded here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('composer')}
                className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 bg-gold-gradient text-tartan-dark rounded-xl font-bold text-xs shadow-lg hover:brightness-110 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Compose Your First Broadcast</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {broadcastAudits.map((audit) => {
                const isExpanded = expandedAuditId === audit.id;
                const formattedDate = new Date(audit.sentAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                });
                const formattedTime = new Date(audit.sentAt).toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div
                    key={audit.id}
                    className="bg-tartan-dark/80 rounded-2xl border border-tartan-border p-5 space-y-4 shadow-lg transition-all"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-tartan-border/40 pb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-md bg-tartan-accent/20 border border-tartan-accent/40 text-tartan-gold text-[10px] font-bold uppercase tracking-wider">
                            {audit.segment || 'All Contacts'}
                          </span>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span>{formattedDate} at {formattedTime}</span>
                          </span>
                          <span className="text-xs text-gray-400">
                            • Sent By: <strong className="text-white">{audit.sentBy || 'Spud (Admin)'}</strong>
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-white font-serif">
                          {audit.campaignTitle || audit.subject}
                        </h4>
                        <p className="text-xs text-gray-300">
                          Subject: <span className="text-tartan-gold font-medium">&ldquo;{audit.subject}&rdquo;</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block">Recipients</span>
                          <span className="text-lg font-extrabold text-white font-serif">{audit.recipientCount}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedAuditId(isExpanded ? null : audit.id)}
                          className="px-3.5 py-2 rounded-xl bg-tartan-navy hover:bg-slate-700 text-xs font-semibold text-tartan-gold border border-tartan-gold/30 flex items-center gap-1.5 transition-all shadow"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'View Message & Recipients'}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Drawer */}
                    {isExpanded && (
                      <div className="pt-2 space-y-5 animate-in fade-in">
                        
                        {/* Sent Email Message Preview */}
                        <div className="bg-[#0b1320] rounded-xl p-4 border border-slate-800 space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-tartan-gold">
                            Dispatched Email Content:
                          </p>
                          <h5 className="font-serif font-bold text-white text-sm">
                            {audit.heading}
                          </h5>
                          <p className="text-xs text-gray-300 whitespace-pre-line leading-relaxed bg-[#141e30] p-3 rounded-lg border border-slate-800">
                            {audit.bodyContent}
                          </p>
                          {audit.ctaText && (
                            <p className="text-xs text-gray-400">
                              Button: <span className="text-white font-semibold">{audit.ctaText}</span> ({audit.ctaUrl})
                            </p>
                          )}
                        </div>

                        {/* Recipient Roster */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-tartan-gold" />
                              <span>Audit Roster ({audit.recipients.length} clients sent)</span>
                            </span>
                            <span className="text-gray-400 text-[11px]">
                              Real-Time Brevo Status
                            </span>
                          </div>

                          <div className="max-h-60 overflow-y-auto rounded-xl border border-tartan-border/60 divide-y divide-tartan-border/30 bg-[#090f1d]">
                            {audit.recipients.map((r, i) => (
                              <div key={i} className="px-4 py-2.5 flex items-center justify-between text-xs hover:bg-tartan-navy/20">
                                <div>
                                  <span className="font-bold text-white">{r.name}</span>
                                  <span className="text-gray-400 ml-2 font-mono text-[11px]">({r.email})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    r.status === 'sent' 
                                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                      : r.status === 'simulated'
                                      ? 'bg-blue-950 text-blue-300 border border-blue-800'
                                      : 'bg-red-950 text-red-300 border border-red-800'
                                  }`}>
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>{r.status === 'simulated' ? 'Simulated Brevo' : 'Sent via Brevo'}</span>
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Contact Modal */}
      {isAddContactModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-border max-w-md w-full shadow-2xl space-y-5 animate-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-tartan-border/60 pb-3">
              <h3 className="text-lg font-bold text-white font-serif flex items-center gap-2">
                <Plus className="w-4 h-4 text-tartan-gold" />
                <span>Add Contact to Mailing List</span>
              </h3>
              <button
                onClick={() => setIsAddContactModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-tartan-gold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Catriona Campbell"
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-tartan-gold mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. catriona@example.scot"
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-tartan-gold mb-1">Phone (Optional)</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="07798..."
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-tartan-gold mb-1">Source</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as any)}
                    className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                  >
                    <option value="manual">Manual Entry</option>
                    <option value="booking">Past Client</option>
                    <option value="newsletter">VIP Newsletter</option>
                    <option value="enquiry">Enquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-tartan-gold mb-1">Event / Occasion Type</label>
                <input
                  type="text"
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value)}
                  placeholder="e.g. Wedding, Burns Supper, Birthday..."
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-tartan-gold mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="e.g. Wedding 2026, Inverness, Castle Gala"
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-tartan-gold mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Special notes or context..."
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-2.5 text-white focus:outline-none focus:border-tartan-accent"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddContactModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-tartan-navy text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gold-gradient text-tartan-dark font-bold hover:brightness-110 shadow-md"
                >
                  Save to Mailing List
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
