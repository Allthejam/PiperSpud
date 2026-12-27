'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  BookingEvent, 
  BookingAuditEntry,
  BookingMessage,
  Review, 
  SocialPost, 
  ChatMessage, 
  ChatSession,
  QuickResponse,
  NotificationItem, 
  EditableCmsBlock, 
  BagpipeTune,
  SeoPageConfig,
  BookingStatus,
  ForumCategoryItem,
  SocialMediaLinks,
  ServicePackage,
  TravelExpensesConfig,
  MailingContact,
  EmailCampaign,
  AdminUserRecord,
  UserRecord,
  UserPermissions,
  AdminDeviceSession,
  UserActivityLogEntry,
  FaqItem,
  GalleryItem,
  PricingConfig,
  AudioConfig,
  PartnerItem,
  AttireItem,
  VideoItem,
  BlogPost,
  BroadcastAuditEntry,
  BroadcastRecipientAudit,
  GoogleCalendarEvent,
  UserRole,
  ModuleAccessLevel,
  ModulePermissions
} from '@/types/spud';
import { 
  initialBookings, 
  initialReviews, 
  initialSocialPosts, 
  initialChatMessages, 
  initialChatSessions,
  initialQuickResponses,
  initialNotifications, 
  initialCmsBlocks, 
  initialTunes, 
  initialSeoConfig, 
  initialSeoPages, 
  initialForumCategories, 
  initialSocialLinks,
  initialServices,
  initialTravelConfig,
  initialMailingContacts,
  initialCampaigns,
  initialAdminWhitelist,
  initialUsers,
  defaultPermissions,
  ALL_ADMIN_MODULES,
  AdminModuleMeta,
  initialFaqs,
  initialGallery,
  initialPricingConfig,
  initialAudioConfig,
  initialPartners,
  initialAttires,
  initialVideos,
  initialBlogPosts
} from '@/lib/initialData';
import { bagpipeSynth } from '@/lib/bagpipeSynth';
import { db, auth } from '@/lib/firebase';
import { deduplicateAndMergeContacts, normalizeEmail } from '@/lib/mailingDeduplicator';
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc, increment, query, where, getDocs, arrayUnion } from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged, 
  sendPasswordResetEmail,
  User 
} from 'firebase/auth';

interface AppContextType {
  isMounted: boolean;
  // Authentication & Admin (Live Firebase Auth + Google + Users Collection & Permissions)
  isAdminLoggedIn: boolean;
  firebaseUser: User | null;
  users: UserRecord[];
  currentUserRecord?: UserRecord | null;
  currentUserRole?: UserRole;
  isOwnerOrDev: boolean;
  canViewModule: (moduleIdOrTab: string) => boolean;
  canEditModule: (moduleIdOrTab: string) => boolean;
  getUserModuleAccess: (moduleIdOrTab: string) => ModuleAccessLevel;
  adminWhitelist: AdminUserRecord[];
  addUser: (email: string, name?: string, role?: UserRole, permissions?: Partial<UserPermissions>, avatarUrl?: string) => Promise<boolean>;
  updateUser: (id: string, updates: Partial<UserRecord>) => Promise<boolean>;
  updateUserPermissions: (id: string, permissions: Partial<UserPermissions>) => Promise<boolean>;
  syncAllUsersToFirestore: () => Promise<{ success: boolean; count: number; error?: string }>;
  toggleUserOnlineStatus: (id: string, isOnline: boolean) => Promise<void>;
  removeUser: (idOrEmail: string) => Promise<boolean>;
  addAuthorizedAdmin: (email: string, name?: string, role?: UserRole) => Promise<boolean>;
  removeAuthorizedAdmin: (idOrEmail: string) => Promise<boolean>;
  isEmailAuthorized: (email: string) => boolean;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (pass: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  currentDeviceId: string;
  revokeDeviceSession: (userId: string, deviceId: string) => Promise<void>;
  revokeAllOtherDevices: () => Promise<number>;
  logUserActivity: (
    category: UserActivityLogEntry['category'],
    action: string,
    summary?: string,
    overrideEmail?: string
  ) => void;
  isPinUnlocked: boolean;
  hasSecurityPinSet: boolean;
  setUserSecurityPin: (newPin: string) => Promise<{ success: boolean; error?: string }>;
  verifyUserSecurityPin: (pin: string) => Promise<boolean>;
  resetUserSecurityPin: (userId: string) => Promise<void>;
  lockBackOfficePin: (options?: { redirectHome?: boolean; reason?: string }) => void;

  // Services Management
  services: ServicePackage[];
  createService: (service: Omit<ServicePackage, 'id'>) => Promise<void>;
  updateService: (id: string, updates: Partial<ServicePackage>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  getServiceBySlug: (slug: string) => ServicePackage | undefined;

  // Visual In-Page CMS Mode
  isVisualEditMode: boolean;
  toggleVisualEditMode: () => void;
  cmsBlocks: EditableCmsBlock[];
  editingBlock: EditableCmsBlock | null;
  setEditingBlock: (block: EditableCmsBlock | null) => void;
  updateCmsBlock: (
    id: string, 
    content: string, 
    altText?: string, 
    imageUrl?: string, 
    tag?: EditableCmsBlock['tag'],
    linkUrl?: string,
    buttonColor?: string,
    imageFit?: EditableCmsBlock['imageFit'],
    imagePositionX?: number,
    imagePositionY?: number,
    imageScale?: number
  ) => void;
  getCmsContent: (id: string, defaultVal: string) => string;

  // Bookings & Diary
  bookings: BookingEvent[];
  createBooking: (newBooking: Omit<BookingEvent, 'id' | 'createdAt' | 'status' | 'brevoEmailSent'>) => BookingEvent;
  updateBooking: (id: string, updates: Partial<BookingEvent>) => Promise<void>;
  addBookingAudit: (id: string, action: string, actor?: string, details?: string, type?: BookingAuditEntry['type'], source?: BookingAuditEntry['source']) => Promise<void>;
  sendBookingMessage: (id: string, msg: { body: string; subject?: string; channel?: 'email' | 'chat'; senderName?: string }) => Promise<{ success: boolean; error?: string }>;
  approveBooking: (id: string, customOptions?: { note?: string; updates?: Partial<BookingEvent> }) => void;
  resendApprovalEmail: (idOrBooking: string | BookingEvent) => Promise<{ success: boolean; error?: string; sendCount?: number }>;
  rejectBooking: (id: string, reason?: string, sendEmail?: boolean) => void;
  revertDeclinedBooking: (id: string) => Promise<void>;
  reinstateAndApproveBooking: (
    id: string,
    options?: { sendApologyEmail?: boolean; includePaymentLink?: boolean; customNote?: string }
  ) => Promise<{ success: boolean; emailSent: boolean }>;
  markDepositPaid: (id: string, paypalOrderId?: string, options?: { method?: string; notes?: string; depositAmount?: number; sendEmail?: boolean }) => Promise<void>;
  markRemainingBalancePaid: (id: string, options?: { transactionId?: string; method?: string; notes?: string }) => Promise<void>;
  sendSevenDayReminder: (id: string) => Promise<{ success: boolean; error?: string }>;
  sendOneDayReminder: (id: string) => Promise<{ success: boolean; error?: string }>;
  deleteBooking: (id: string) => void;

  // Google Calendar Live Sync & Automation
  googleCalendarEvents: GoogleCalendarEvent[];
  isGoogleCalendarLoading: boolean;
  lastGoogleCalendarSync: string | null;
  googleCalendarError: string | null;
  syncGoogleCalendar: (force?: boolean) => Promise<void>;
  isGoogleCalendarBlockEnabled: boolean;
  setIsGoogleCalendarBlockEnabled: (enabled: boolean) => void;
  googleCalendarUrl: string;
  setGoogleCalendarUrl: (url: string) => void;

  // Travel Radius & Expenses Configuration
  travelConfig: TravelExpensesConfig;
  updateTravelConfig: (newConfig: Partial<TravelExpensesConfig>) => Promise<void>;

  // Public Pricing & Price on Application (POA) Configuration
  pricingConfig: PricingConfig;
  updatePricingConfig: (newConfig: Partial<PricingConfig>) => Promise<void>;

  // Reviews
  reviews: Review[];
  submitReview: (review: Omit<Review, 'id' | 'date' | 'status' | 'isFeatured'>) => void;
  approveReview: (id: string) => void;
  rejectReview: (id: string) => void;
  toggleFeatureReview: (id: string) => void;
  updateReview: (id: string, updates: Partial<Review>) => Promise<void>;
  respondToReview: (id: string, responseText: string) => Promise<void>;
  responseToReview?: (id: string, responseText: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  // Social Community & Forum
  socialPosts: SocialPost[];
  createSocialPost: (postData: {
    postType?: 'feed' | 'forum';
    title?: string;
    authorName?: string;
    authorRole?: SocialPost['authorRole'];
    authorAvatar?: string;
    content: string;
    imageUrl?: string;
    eventLocation?: string;
    region?: string;
    category?: SocialPost['category'];
    forumTopic?: string;
    tunePlayed?: string;
    tags?: string[];
  }) => void;
  likeSocialPost: (id: string) => void;
  addCommentToPost: (postId: string, commentText: string, authorName?: string, authorRole?: string, authorAvatar?: string) => void;
  togglePinPost?: (id: string) => void;
  deleteSocialPost?: (id: string) => void;
  forumCategories: ForumCategoryItem[];
  createForumCategory: (category: Omit<ForumCategoryItem, 'id' | 'createdAt'>) => void;
  deleteForumCategory: (id: string) => void;
  editForumCategory: (id: string, updated: Partial<ForumCategoryItem>) => void;
  socialLinks: SocialMediaLinks;
  updateSocialLinks: (links: Partial<SocialMediaLinks>) => void;

  // Live Chat & Message Center
  isSpudOnline: boolean;
  toggleSpudOnline: () => void;
  setSpudOnline: (online: boolean) => void;
  quickResponses: QuickResponse[];
  addQuickResponse: (qr: Omit<QuickResponse, 'id'>) => void;
  updateQuickResponse: (id: string, qr: Partial<QuickResponse>) => void;
  deleteQuickResponse: (id: string) => void;
  chatSessions: ChatSession[];
  activeChatSessionId: string;
  setActiveChatSessionId: (id: string) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (
    text: string, 
    sender?: 'client' | 'spud' | 'system' | 'developer' | 'admin', 
    sessionId?: string, 
    visitorName?: string, 
    visitorEmail?: string, 
    visitorPhone?: string,
    customSenderName?: string
  ) => void;
  submitOfflineInquiry: (inquiry: {
    name: string;
    email: string;
    phone?: string;
    eventDate?: string;
    eventType?: string;
    question: string;
  }) => void;
  markChatAsRead: (sessionId?: string) => void;
  markSessionResolved: (sessionId: string) => void;
  reopenSession: (sessionId: string) => void;
  deleteChatSession: (sessionId: string) => void;
  clearAllChatHistory: () => void;
  waitingChatSessionsCount: number;
  unreadChatCount: number;

  // Audio Bagpipe Player & Tune Manager
  audioPlaybackEnabled: boolean;
  setAudioPlaybackEnabled: (enabled: boolean) => Promise<void>;
  currentPlayingTune: string | null;
  playTune: (titleOrId: string) => void;
  playSampleTune: () => void;
  stopTune: () => void;
  tunesList: BagpipeTune[];
  addTune: (tune: Omit<BagpipeTune, 'id'>) => void;
  updateTune: (id: string, updated: Partial<BagpipeTune>) => void;
  deleteTune: (id: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotifCount: number;
  markNotifAsRead: (id: string) => void;
  clearAllNotifs: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (item: Omit<NotificationItem, 'id' | 'timestamp' | 'isRead'>) => void;
  testDeviceNotificationAlert: () => void;
  requestNotificationPermission: () => Promise<boolean>;

  // Multi-Page SEO & Structured Data Studio
  seoPages: SeoPageConfig[];
  seoConfig: SeoPageConfig;
  getSeoForPage: (pageIdOrPath: string) => SeoPageConfig;
  updatePageSeo: (pageId: string, newConfig: Partial<SeoPageConfig>) => Promise<void>;
  updateSeoConfig: (newConfig: Partial<SeoPageConfig>) => Promise<void>;
  activeSeoDrawerPageId: string | null;
  openSeoDrawer: (pageId?: string) => void;
  closeSeoDrawer: () => void;

  // FAQs Knowledgebase
  faqs: FaqItem[];
  addFaq: (faq: Omit<FaqItem, 'id'>) => Promise<void>;
  updateFaq: (id: string, updates: Partial<FaqItem>) => Promise<void>;
  deleteFaq: (id: string) => Promise<void>;
  reorderFaqs: (newOrderedList: FaqItem[]) => Promise<void>;
  restoreDefaultFaqs: () => Promise<void>;

  // Spud Official Profile Picture
  spudProfileAvatar: string;
  updateSpudProfileAvatar: (avatarUrl: string) => Promise<void>;

  // Public & Admin Photo Gallery
  galleryItems: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'createdAt'>) => Promise<void>;
  updateGalleryItem: (id: string, updates: Partial<GalleryItem>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  likeGalleryItem: (id: string, delta?: number) => Promise<void>;

  // Scottish Partners & Ecosystem
  partners: PartnerItem[];
  addPartner: (partner: Omit<PartnerItem, 'id'> | PartnerItem) => Promise<void>;
  updatePartner: (id: string, updates: Partial<PartnerItem>) => Promise<void>;
  deletePartner: (id: string) => Promise<void>;
  reorderPartners: (newOrderedList: PartnerItem[]) => Promise<void>;

  // Highland Attire & Tartan Studio
  attires: AttireItem[];
  selectedAttireId: string;
  setSelectedAttireId: (id: string) => void;
  addAttire: (attire: Omit<AttireItem, 'id'> | AttireItem) => Promise<string>;
  updateAttire: (id: string, updates: Partial<AttireItem>) => Promise<boolean>;
  deleteAttire: (id: string) => Promise<boolean>;
  reorderAttires: (newOrderedList: AttireItem[]) => Promise<void>;

  // Spud Video Showcase
  videos: VideoItem[];
  addVideo: (video: Omit<VideoItem, 'id'> | VideoItem) => Promise<string>;
  updateVideo: (id: string, updates: Partial<VideoItem>) => Promise<boolean>;
  deleteVideo: (id: string) => Promise<boolean>;
  reorderVideos: (newOrderedList: VideoItem[]) => Promise<void>;

  // Spud's Blog & Video Distribution Hub
  blogPosts: BlogPost[];
  addBlogPost: (post: Omit<BlogPost, 'id' | 'createdAt'> | BlogPost) => Promise<string>;
  updateBlogPost: (id: string, updates: Partial<BlogPost>) => Promise<boolean>;
  deleteBlogPost: (id: string) => Promise<boolean>;
  togglePublishBlogPost: (id: string) => Promise<boolean>;
  likeBlogPost: (id: string, delta?: number) => Promise<void>;
  recordBlogPostView?: (id: string) => Promise<void>;

  // Cloud Database Sync
  isSyncingFirestore: boolean;
  syncAllToFirestore: () => Promise<{ success: boolean; count: number; error?: string }>;

  // Interactive Modals
  activeBrevoEmail: {
    isOpen: boolean;
    recipientName: string;
    recipientEmail: string;
    booking: BookingEvent | null;
    paypalLink: string;
  } | null;
  openBrevoPreview: (booking: BookingEvent) => void;
  closeBrevoPreview: () => void;

  activePayPalModal: {
    isOpen: boolean;
    booking: BookingEvent | null;
  } | null;
  openPayPalModal: (booking: BookingEvent) => void;
  closePayPalModal: () => void;

  // Mailing List & Seasonal Campaign Studio
  mailingContacts: MailingContact[];
  emailCampaigns: EmailCampaign[];
  addMailingContact: (contact: Omit<MailingContact, 'id'>) => MailingContact;
  removeMailingContact: (id: string) => void;
  updateMailingContact: (id: string, updated: Partial<MailingContact>) => void;
  saveEmailCampaign: (campaign: EmailCampaign) => void;
  dispatchBroadcastCampaign: (campaign: EmailCampaign, recipients: MailingContact[]) => Promise<{ success: boolean; sentCount?: number; error?: string }>;
  syncCrmToMailingList: () => Promise<{ syncedCount: number; total: number }>;
  broadcastAudits: BroadcastAuditEntry[];
  clearBroadcastAudits: () => Promise<void>;
  optOutContact: (email: string, reason?: string) => Promise<boolean>;
  optInContact: (email: string) => Promise<boolean>;
  optOutEmails: string[];
  deduplicateAndCleanMailingList: () => Promise<{ before: number; after: number; duplicatesRemoved: number }>;
  // Live Stream Visibility & Control
  showLiveStream: boolean;
  toggleLiveStream: () => void;
  setShowLiveStream: (show: boolean) => void;
  // Offline Showcase Mode & Sync Queue
  isOffline: boolean;
  isOfflineShowcaseMode: boolean;
  toggleOfflineShowcaseMode: (force?: boolean) => void;
  offlineQueueCount: number;
  syncOfflineQueue: () => Promise<{ synced: number; failed: number }>;
  isSyncingOfflineQueue: boolean;
  offlineLastSyncedAt: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'spud_the_piper_';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMounted, setIsMounted] = useState<boolean>(false);

  // Admin & Visual Edit state (Firebase Auth + Fallback)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isLegacyAdminLoggedIn, setIsLegacyAdminLoggedIn] = useState<boolean>(false);
  const [isVisualEditMode, setIsVisualEditMode] = useState<boolean>(false);
  const [cmsBlocks, setCmsBlocks] = useState<EditableCmsBlock[]>(initialCmsBlocks);
  const [editingBlock, setEditingBlock] = useState<EditableCmsBlock | null>(null);

  // Require live Firebase Authentication (Google or Email/Password) — no shared passcode bypass
  const isAdminLoggedIn = !!firebaseUser;

  // Unique per-browser Device ID for Active Device Tracking & Remote Sign-Out
  const [currentDeviceId, setCurrentDeviceId] = useState<string>('');
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storageKey = `${LOCAL_STORAGE_PREFIX}device_id`;
      let devId = localStorage.getItem(storageKey);
      if (!devId) {
        devId = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(storageKey, devId);
      }
      setCurrentDeviceId(devId);
    } catch (e) {}
  }, []);

  const parseClientDeviceInfo = useCallback(() => {
    if (typeof navigator === 'undefined') {
      return { deviceLabel: 'Unknown Device', deviceType: 'desktop' as const, browser: 'Browser', os: 'Unknown OS' };
    }
    const ua = navigator.userAgent || '';
    let os = 'Unknown OS';
    let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';

    if (/iPhone/i.test(ua)) {
      os = 'iPhone (iOS)';
      deviceType = 'mobile';
    } else if (/iPad/i.test(ua)) {
      os = 'iPad (iPadOS)';
      deviceType = 'tablet';
    } else if (/Android/i.test(ua)) {
      os = /Mobile/i.test(ua) ? 'Android Phone' : 'Android Tablet';
      deviceType = /Mobile/i.test(ua) ? 'mobile' : 'tablet';
    } else if (/Windows/i.test(ua)) {
      os = 'Windows PC';
      deviceType = 'desktop';
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      os = 'Mac';
      deviceType = 'desktop';
    } else if (/Linux/i.test(ua)) {
      os = 'Linux';
      deviceType = 'desktop';
    }

    let browser = 'Browser';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';

    return {
      deviceLabel: `${os} • ${browser}`,
      deviceType,
      browser,
      os,
    };
  }, []);

  // Users & Admin Security state (Synced with Firestore 'users' collection)
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);
  const adminWhitelist = users;

  // Listen to Firebase Live Auth state
  const usersRef = React.useRef(users);
  usersRef.current = users;

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user && user.email) {
          const cleanEmail = user.email.toLowerCase().trim();
          const currentUsers = usersRef.current || [];
          const isAllowed = 
            cleanEmail === 'piperspud@gmail.com' || 
            currentUsers.some(u => u && u.email && u.email.trim().toLowerCase() === cleanEmail);

          if (isAllowed) {
            setFirebaseUser(user);
            setIsLegacyAdminLoggedIn(true);

            // Upsert Real User Profile & Live Online Presence to Firestore 'users' collection
            if (db) {
              const existingUser = currentUsers.find(u => u && u.email && u.email.toLowerCase().trim() === cleanEmail);
              const canonicalDocId = `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
              const userDocId = existingUser?.id || canonicalDocId;
              const userRecord: UserRecord = {
                id: userDocId,
                uid: user.uid,
                email: cleanEmail,
                name: user.displayName || existingUser?.name || cleanEmail.split('@')[0],
                displayName: user.displayName || existingUser?.displayName || cleanEmail.split('@')[0],
                avatarUrl: user.photoURL || existingUser?.avatarUrl || undefined,
                role: (cleanEmail === 'piperspud@gmail.com' || existingUser?.role === 'owner') ? 'owner' : (existingUser?.role || 'admin'),
                // Live chat stays OFFLINE by default on login — only goes Online when manually toggled by Spud
                isOnline: false,
                status: 'offline',
                lastActive: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                addedAt: existingUser?.addedAt || new Date().toISOString(),
                permissions: existingUser?.permissions || (cleanEmail === 'piperspud@gmail.com' ? defaultPermissions.owner : defaultPermissions.admin)
              };

              try {
                await setDoc(doc(db, 'users', userDocId), JSON.parse(JSON.stringify(userRecord)), { merge: true });
                // Do NOT auto-set live chat Online on login — Spud must manually click "Go Online"
              } catch (e) {
                console.warn('Could not sync user profile to Firestore:', e);
              }
            }
          } else {
            // If unauthorized Google/Email user tried to session persist
            try {
              if (auth) await signOut(auth);
            } catch (e) {}
            setFirebaseUser(null);
            setIsLegacyAdminLoggedIn(false);
            if (typeof window !== 'undefined') localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}admin`);
          }
        } else if (!user) {
          setFirebaseUser(null);
        }
      } catch (e) {
        console.warn('onAuthStateChanged error:', e);
      }
    });
    return () => unsubscribe();
  }, []);

  // Presence heartbeat & auto-offline on window/tab close for logged-in admin
  useEffect(() => {
    const firestore = db;
    if (!isAdminLoggedIn || !firebaseUser?.email || !firestore) return;

    const userEmail = firebaseUser.email.toLowerCase().trim();
    const existing = (usersRef.current || []).find(u => u && u.email && u.email.toLowerCase() === userEmail);
    const userDocId = existing?.id || `user_${userEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

    // Periodic heartbeat every 2 minutes to keep lastActive fresh
    const heartbeatInterval = setInterval(() => {
      try {
        setDoc(doc(firestore, 'users', userDocId), {
          lastActive: new Date().toISOString(),
          isOnline: true
        }, { merge: true }).catch(() => {});
      } catch (e) {}
    }, 2 * 60 * 1000);

    const handleBeforeUnload = () => {
      try {
        const others = (usersRef.current || []).filter(u => u && u.isOnline && u.id !== userDocId);
        if (others.length === 0 || userEmail === 'piperspud@gmail.com') {
          setDoc(doc(firestore, 'settings', 'chat_status'), {
            isSpudOnline: false,
            updatedAt: new Date().toISOString(),
            offlineReason: 'Admin closed browser tab'
          }, { merge: true }).catch(() => {});
        }
        setDoc(doc(firestore, 'users', userDocId), {
          isOnline: false,
          status: 'offline',
          lastActive: new Date().toISOString()
        }, { merge: true }).catch(() => {});
      } catch (e) {}
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(heartbeatInterval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isAdminLoggedIn, firebaseUser]);

  // Core entities
  const [services, setServices] = useState<ServicePackage[]>(initialServices);
  const [bookings, setBookings] = useState<BookingEvent[]>(initialBookings);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(initialSocialPosts);
  const [forumCategories, setForumCategories] = useState<ForumCategoryItem[]>(initialForumCategories);
  const [socialLinks, setSocialLinks] = useState<SocialMediaLinks>(initialSocialLinks);
  
  // Live Chat & Message Center state (Online/Offline status synced with Firestore 'users' and 'settings/chat_status')
  const [isSpudOnline, setIsSpudOnlineState] = useState<boolean>(false);
  const [quickResponses, setQuickResponses] = useState<QuickResponse[]>(initialQuickResponses);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(initialChatSessions);
  const [activeChatSessionId, setActiveChatSessionId] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(initialChatMessages);

  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [seoPages, setSeoPages] = useState<SeoPageConfig[]>(initialSeoPages);
  const [seoConfig, setSeoConfig] = useState<SeoPageConfig>(initialSeoConfig);
  const [activeSeoDrawerPageId, setActiveSeoDrawerPageId] = useState<string | null>(null);
  const [travelConfig, setTravelConfig] = useState<TravelExpensesConfig>(initialTravelConfig);
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(initialPricingConfig);
  const [audioPlaybackEnabled, setAudioPlaybackEnabledState] = useState<boolean>(initialAudioConfig.audioPlaybackEnabled);
  const [mailingContacts, setMailingContacts] = useState<MailingContact[]>(initialMailingContacts);
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaign[]>(initialCampaigns);
  const [broadcastAudits, setBroadcastAudits] = useState<BroadcastAuditEntry[]>([]);
  const [optOutEmails, setOptOutEmails] = useState<string[]>([]);
  const optOutEmailsRef = React.useRef<Set<string>>(new Set());
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(initialGallery);
  const [partners, setPartners] = useState<PartnerItem[]>(initialPartners);
  const [attires, setAttires] = useState<AttireItem[]>(initialAttires);
  const [selectedAttireId, setSelectedAttireIdState] = useState<string>('no1');
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(initialBlogPosts);
  const [spudProfileAvatar, setSpudProfileAvatarState] = useState<string>('/og-image.jpg');
  const [showLiveStream, setShowLiveStreamState] = useState<boolean>(true);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState<boolean>(false);

  // Offline Showcase Mode & Sync Queue State
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isOfflineShowcaseMode, setIsOfflineShowcaseMode] = useState<boolean>(false);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);
  const [isSyncingOfflineQueue, setIsSyncingOfflineQueue] = useState<boolean>(false);
  const [offlineLastSyncedAt, setOfflineLastSyncedAt] = useState<string | null>(null);

  // Google Calendar Live Sync & Automation State
  const [googleCalendarEvents, setGoogleCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [isGoogleCalendarLoading, setIsGoogleCalendarLoading] = useState<boolean>(false);
  const [lastGoogleCalendarSync, setLastGoogleCalendarSync] = useState<string | null>(null);
  const [googleCalendarError, setGoogleCalendarError] = useState<string | null>(null);
  const [isGoogleCalendarBlockEnabled, setIsGoogleCalendarBlockEnabledState] = useState<boolean>(true);
  const [googleCalendarUrl, setGoogleCalendarUrlState] = useState<string>(
    'https://calendar.google.com/calendar/ical/spudthepiper%40gmail.com/private-d12902d26d5cf53b5af20caad08f7f2d/basic.ics'
  );

  // Audio player state & Tunes
  const [tunesList, setTunesList] = useState<BagpipeTune[]>(initialTunes);
  const [currentPlayingTune, setCurrentPlayingTune] = useState<string | null>(null);
  const audioPlayerRef = React.useRef<HTMLAudioElement | null>(null);

  // Modal states
  const [activeBrevoEmail, setActiveBrevoEmail] = useState<{
    isOpen: boolean;
    recipientName: string;
    recipientEmail: string;
    booking: BookingEvent | null;
    paypalLink: string;
  } | null>(null);

  const [activePayPalModal, setActivePayPalModal] = useState<{
    isOpen: boolean;
    booking: BookingEvent | null;
  } | null>(null);

  // Load persisted state from localStorage on client mount & listen for online/offline
  useEffect(() => {
    setIsMounted(true);

    const handleOnline = () => {
      setIsOffline(false);
      // Auto-flush pending offline queue
      setTimeout(() => {
        syncOfflineQueue().catch(() => {});
      }, 1000);
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    if (typeof window !== 'undefined') {
      setIsOffline(!window.navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      try {
        const savedOverride = localStorage.getItem('spud_offline_showcase_override');
        if (savedOverride === 'true') {
          setIsOfflineShowcaseMode(true);
        }
        const pendingRaw = localStorage.getItem('spud_the_piper_offline_pending_queue');
        if (pendingRaw) {
          const queue = JSON.parse(pendingRaw);
          setOfflineQueueCount(Array.isArray(queue) ? queue.length : 0);
        }
      } catch (e) {}
    }

    try {
      // Clear any deprecated legacy passcode session flag so users always sign in with their own credentials
      if (localStorage.getItem(`${LOCAL_STORAGE_PREFIX}admin`)) {
        localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}admin`);
      }

      const savedAvatar = localStorage.getItem('spud_piper_app_v2_spud_avatar');
      if (savedAvatar) setSpudProfileAvatarState(savedAvatar);

      const savedServices = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}services`);
      if (savedServices) {
        try {
          const parsed: ServicePackage[] = JSON.parse(savedServices);
          if (parsed && parsed.length > 0) {
            const initialIds = new Set(initialServices.map(s => s.id));
            const userCreated = parsed.filter(s => !initialIds.has(s.id));
            const merged = initialServices.map(initS => {
              const userVer = parsed.find(p => p.id === initS.id);
              if (!userVer) return initS;
              return {
                ...initS,
                ...userVer,
                basePrice: userVer.basePrice ?? initS.basePrice,
                depositAmount: userVer.depositAmount ?? initS.depositAmount ?? 80,
                deposit: userVer.deposit || (userVer.depositAmount ? `£${userVer.depositAmount} Deposit` : initS.deposit),
                priceEstimate: userVer.priceEstimate || initS.priceEstimate,
                slug: userVer.slug || initS.slug
              };
            });
            setServices([...merged, ...userCreated]);
          } else {
            setServices(initialServices);
          }
        } catch (e) {
          setServices(initialServices);
        }
      } else {
        setServices(initialServices);
      }

      const savedBookings = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}bookings`);
      if (savedBookings) {
        try {
          const parsedBookings: BookingEvent[] = JSON.parse(savedBookings);
          if (Array.isArray(parsedBookings)) {
            const mockBookingIds = new Set(['spud-bk-101', 'spud-bk-102', 'spud-bk-103', 'spud-bk-104', 'spud-bk-105']);
            const clean = parsedBookings.filter(b => !mockBookingIds.has(b.id));
            setBookings(clean);
          }
        } catch (e) {}
      }

      const savedGCalEvents = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}gcal_events`);
      if (savedGCalEvents) {
        try {
          const parsed = JSON.parse(savedGCalEvents);
          if (Array.isArray(parsed)) setGoogleCalendarEvents(parsed);
        } catch (e) {}
      }
      const savedGCalSync = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}gcal_last_sync`);
      if (savedGCalSync) setLastGoogleCalendarSync(savedGCalSync);
      const savedGCalBlock = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}gcal_block_enabled`);
      if (savedGCalBlock !== null) setIsGoogleCalendarBlockEnabledState(savedGCalBlock === 'true');
      const savedGCalUrl = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}gcal_url`);
      if (savedGCalUrl) setGoogleCalendarUrlState(savedGCalUrl);

      let deletedReviewIds = new Set<string>();
      if (typeof window !== 'undefined') {
        try {
          const storedDeleted = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`);
          if (storedDeleted) {
            deletedReviewIds = new Set(JSON.parse(storedDeleted));
          }
        } catch (e) {}
      }

      const savedReviews = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}reviews`);
      if (savedReviews !== null) {
        try {
          const parsedReviews: Review[] = JSON.parse(savedReviews);
          if (Array.isArray(parsedReviews)) {
            // Keep existing reviews, strictly filtering out any deleted IDs (no resurrection)
            const clean = parsedReviews.filter(r => r && r.id && !deletedReviewIds.has(r.id));
            setReviews(clean);
          } else {
            setReviews([]);
          }
        } catch (e) {
          setReviews([]);
        }
      } else {
        // First visit on a fresh browser: initialize once with starter reviews, minus any deleted IDs
        const initialClean = initialReviews.filter(r => !deletedReviewIds.has(r.id));
        setReviews(initialClean);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(initialClean));
          } catch (e) {}
        }
      }

      const savedPosts = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}social`);
      if (savedPosts) {
        try {
          const parsed: SocialPost[] = JSON.parse(savedPosts);
          const demoIds = new Set(['feed-exp-1', 'feed-1', 'feed-2', 'feed-3', 'feed-4', 'feed-5', 'feed-6', 'forum-1', 'forum-2', 'forum-3', 'forum-4', 'post-1', 'post-2', 'post-3', 'post-4', 'post-5', 'post-6', 'post-7', 'post-8']);
          const clean = Array.isArray(parsed) 
            ? parsed.filter((p: SocialPost) => !demoIds.has(p.id)).map((p: SocialPost) => {
                if (!p.createdAt) {
                  const match = p.id.match(/\d{12,}/);
                  if (match) {
                    const ms = parseInt(match[0], 10);
                    if (!isNaN(ms) && ms > 1600000000000) {
                      return { ...p, createdAt: new Date(ms).toISOString() };
                    }
                  }
                }
                return p;
              })
            : [];
          setSocialPosts(clean);
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}social`, JSON.stringify(clean));
        } catch (e) {
          setSocialPosts([]);
        }
      } else {
        setSocialPosts([]);
      }

      const savedCats = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}forum_categories`);
      if (savedCats) {
        try {
          const parsedCats: ForumCategoryItem[] = JSON.parse(savedCats);
          const initialTopicNames = new Set(initialForumCategories.map(c => c.topicName));
          const userCreatedCats = parsedCats.filter(c => !initialTopicNames.has(c.topicName));
          setForumCategories([...initialForumCategories, ...userCreatedCats]);
        } catch (e) {
          setForumCategories(initialForumCategories);
        }
      } else {
        setForumCategories(initialForumCategories);
      }

      const savedSocialLinks = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}social_links`);
      if (savedSocialLinks) {
        try {
          setSocialLinks(JSON.parse(savedSocialLinks));
        } catch (e) {}
      }

      const savedTunes = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}tunes`);
      if (savedTunes) {
        try {
          const parsedTunes: BagpipeTune[] = JSON.parse(savedTunes);
          if (Array.isArray(parsedTunes) && parsedTunes.length > 0) {
            const validParsed = parsedTunes.filter(Boolean);
            const initialMap = new Map(initialTunes.map(t => [t.id, t]));
            const initialTitleMap = new Map(initialTunes.map(t => [(t.title || '').toLowerCase(), t]));
            
            // Merge initial tunes with any user overrides while preserving full rich fields and audioUrl
            const mergedInitial = initialTunes.map(initTune => {
              const initTitle = (initTune.title || '').toLowerCase();
              const userVer = validParsed.find(p => p && (p.id === initTune.id || ((p.title || '').toLowerCase() === initTitle)));
              if (userVer) {
                return {
                  ...initTune,
                  ...userVer,
                  description: (userVer.description && userVer.description.trim().length > 0) ? userVer.description : initTune.description,
                  funFact: (userVer.funFact && userVer.funFact.trim().length > 0) ? userVer.funFact : initTune.funFact,
                  weddingMoment: userVer.weddingMoment || initTune.weddingMoment,
                  tempo: userVer.tempo || initTune.tempo,
                  instrumentRecommended: userVer.instrumentRecommended || initTune.instrumentRecommended,
                  duration: userVer.duration || initTune.duration,
                  showOnHomePage: userVer.showOnHomePage !== undefined ? userVer.showOnHomePage : initTune.showOnHomePage,
                  audioUrl: (userVer.audioUrl && userVer.audioUrl.trim().length > 0 && !userVer.audioUrl.includes('scottishbagpipers.com')) ? userVer.audioUrl : undefined
                };
              }
              return initTune;
            });

            // Keep any brand new tunes added by user
            const customTunes = validParsed
              .filter(p => p && !initialMap.has(p.id) && !initialTitleMap.has((p.title || '').toLowerCase()))
              .map(c => ({
                ...c,
                audioUrl: (c.audioUrl && !c.audioUrl.includes('scottishbagpipers.com')) ? c.audioUrl : undefined
              }));
            setTunesList([...mergedInitial, ...customTunes]);
          } else {
            setTunesList(initialTunes);
          }
        } catch (e) {
          setTunesList(initialTunes);
        }
      } else {
        setTunesList(initialTunes);
      }

      const savedAudioEnabled = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}audio_playback_enabled`);
      if (savedAudioEnabled !== null) {
        setAudioPlaybackEnabledState(savedAudioEnabled === 'true');
      } else {
        setAudioPlaybackEnabledState(false);
      }

      const savedSpudOnline = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}spud_online`);
      if (savedSpudOnline !== null) {
        setIsSpudOnlineState(savedSpudOnline === 'true');
      }

      const savedQuickResponses = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}quick_responses`);
      if (savedQuickResponses) {
        try {
          const parsedQr: QuickResponse[] = JSON.parse(savedQuickResponses);
          if (Array.isArray(parsedQr) && parsedQr.length > 0) {
            const initialIds = new Set(initialQuickResponses.map(q => q.id));
            const userAdded = parsedQr.filter(q => !initialIds.has(q.id));
            const merged = initialQuickResponses.map(initQ => {
              const u = parsedQr.find(p => p.id === initQ.id);
              return u || initQ;
            });
            setQuickResponses([...merged, ...userAdded]);
          }
        } catch (e) {}
      }

      const savedChatSessions = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`);
      if (savedChatSessions) {
        try {
          const parsedSessions: ChatSession[] = JSON.parse(savedChatSessions);
          if (Array.isArray(parsedSessions)) {
            const mockSessionIds = new Set(['session-demo', 'session-calum', 'session-inquiry-1', 'session-lord-campbell']);
            const realUserSessions = parsedSessions.filter(s => !mockSessionIds.has(s.id));
            setChatSessions(realUserSessions);
            if (realUserSessions.length > 0) {
              setActiveChatSessionId(realUserSessions[0].id);
            }
          }
        } catch (e) {}
      }

      const savedChat = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}chat`);
      if (savedChat) {
        try {
          const parsedMessages: ChatMessage[] = JSON.parse(savedChat);
          if (Array.isArray(parsedMessages)) {
            const mockMessageIds = new Set(['msg-1', 'msg-2', 'msg-3', 'msg-c-1', 'msg-inq-1', 'msg-campbell-1', 'msg-campbell-2', 'msg-campbell-3']);
            const mockSessionIds = new Set(['session-demo', 'session-calum', 'session-inquiry-1', 'session-lord-campbell']);
            const realUserMsgs = parsedMessages.filter(m => !mockMessageIds.has(m.id) && (!m.sessionId || !mockSessionIds.has(m.sessionId)));
            setChatMessages(realUserMsgs);
          }
        } catch (e) {}
      }

      const savedNotifs = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}notifs`);
      if (savedNotifs) {
        try {
          const parsedNotifs: NotificationItem[] = JSON.parse(savedNotifs);
          if (Array.isArray(parsedNotifs)) {
            const mockIds = new Set(['notif-1', 'notif-2', 'notif-3']);
            const clean = parsedNotifs.filter(n => 
              n && n.id && !mockIds.has(n.id) && 
              !(n.title && (n.title.includes('Spud is Now ONLINE') || n.title.includes('Spud is Now OFFLINE') || n.title.includes('Live Chat Status') || n.title.includes('ONLINE') || n.title.includes('OFFLINE')))
            );
            setNotifications(clean);
          }
        } catch (e) {}
      }

      const savedCms = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}cms`);
      if (savedCms) {
        try {
          const parsed = JSON.parse(savedCms);
          if (Array.isArray(parsed) && parsed.length > 0) setCmsBlocks(parsed);
        } catch (e) {}
      }

      const savedSeoPages = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}seo_pages`);
      if (savedSeoPages) {
        try {
          const parsed = JSON.parse(savedSeoPages);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const merged = [...parsed];
            initialSeoPages.forEach(initPage => {
              if (!merged.some(p => p.pageId === initPage.pageId)) {
                merged.push(initPage);
              }
            });
            setSeoPages(merged);
          }
        } catch (e) {}
      }

      const savedSeo = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}seo`);
      if (savedSeo) {
        try {
          const parsed = JSON.parse(savedSeo);
          if (parsed && typeof parsed === 'object') setSeoConfig(parsed);
        } catch (e) {}
      }

      const savedTravel = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}travel_config`);
      if (savedTravel) {
        try {
          const parsed = JSON.parse(savedTravel);
          if (parsed && typeof parsed === 'object') {
            setTravelConfig({ ...initialTravelConfig, ...parsed });
          }
        } catch (e) {
          setTravelConfig(initialTravelConfig);
        }
      }

      const savedPricing = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}pricing_config`);
      if (savedPricing) {
        try {
          const parsedPricing = JSON.parse(savedPricing);
          if (parsedPricing && typeof parsedPricing === 'object') {
            setPricingConfig({ ...initialPricingConfig, ...parsedPricing });
          }
        } catch (e) {
          setPricingConfig(initialPricingConfig);
        }
      }

      const savedMailing = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`);
      if (savedMailing) {
        try {
          const parsedMailing: MailingContact[] = JSON.parse(savedMailing);
          if (Array.isArray(parsedMailing)) {
            const mockContactIds = new Set(['mc-1', 'mc-2', 'mc-3', 'mc-4', 'mc-5', 'mc-6']);
            const clean = parsedMailing.filter(m => !mockContactIds.has(m.id));
            setMailingContacts(clean);
          }
        } catch (e) {}
      }

      const savedCampaigns = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}campaigns`);
      if (savedCampaigns) {
        try {
          const parsedCamp: EmailCampaign[] = JSON.parse(savedCampaigns);
          if (Array.isArray(parsedCamp)) {
            const merged = [...initialCampaigns];
            parsedCamp.forEach(p => {
              const idx = merged.findIndex(c => c.id === p.id);
              if (idx >= 0) {
                merged[idx] = { ...merged[idx], ...p };
              } else {
                merged.push(p);
              }
            });
            setEmailCampaigns(merged);
          }
        } catch (e) {}
      }

      const savedAudits = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}broadcast_audits`);
      if (savedAudits) {
        try {
          const parsedAudits: BroadcastAuditEntry[] = JSON.parse(savedAudits);
          if (Array.isArray(parsedAudits)) setBroadcastAudits(parsedAudits);
        } catch (e) {}
      }

      const savedFaqs = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}faqs`);
      if (savedFaqs) {
        try {
          const parsedFaqs: FaqItem[] = JSON.parse(savedFaqs);
          if (Array.isArray(parsedFaqs) && parsedFaqs.length > 0) {
            const merged = [...initialFaqs];
            parsedFaqs.forEach(p => {
              const idx = merged.findIndex(f => f.id === p.id);
              if (idx >= 0) {
                const defaultFaq = initialFaqs[idx];
                const hasFormatting = p.answer && (p.answer.includes('\n') || p.answer.includes('•') || p.answer.includes('- '));
                merged[idx] = {
                  ...defaultFaq,
                  ...p,
                  answer: hasFormatting ? p.answer : defaultFaq.answer
                };
              } else {
                merged.push(p);
              }
            });
            merged.sort((a, b) => (a.order || 0) - (b.order || 0));
            setFaqs(merged);
          }
        } catch (e) {}
      }

      const savedGallery = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}gallery`);
      if (savedGallery) {
        try {
          const parsedGallery: GalleryItem[] = JSON.parse(savedGallery);
          if (Array.isArray(parsedGallery)) {
            setGalleryItems(parsedGallery);
          }
        } catch (e) {
          setGalleryItems([]);
        }
      }

      const savedPartners = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}partners`);
      if (savedPartners) {
        try {
          const parsedPartners: PartnerItem[] = JSON.parse(savedPartners);
          if (Array.isArray(parsedPartners) && parsedPartners.length > 0) {
            setPartners(parsedPartners);
          }
        } catch (e) {}
      }

      const savedAttires = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}attires`);
      if (savedAttires) {
        try {
          const parsedAttires: AttireItem[] = JSON.parse(savedAttires);
          if (Array.isArray(parsedAttires) && parsedAttires.length > 0) {
            setAttires(parsedAttires);
          }
        } catch (e) {}
      }

      const savedSelectedAttire = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}selected_attire_id`);
      if (savedSelectedAttire) {
        setSelectedAttireIdState(savedSelectedAttire);
      }

      const savedVideos = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}videos`);
      if (savedVideos) {
        try {
          const parsedVideos: VideoItem[] = JSON.parse(savedVideos);
          if (Array.isArray(parsedVideos) && parsedVideos.length > 0) {
            const initialMap = new Map(initialVideos.map(v => [v.id, v]));
            const merged = parsedVideos.map(p => {
              const init = initialMap.get(p.id);
              return init ? { ...init, ...p } : p;
            });
            initialVideos.forEach(init => {
              if (!merged.some(m => m.id === init.id)) merged.push(init);
            });
            setVideos(merged);
          }
        } catch (e) {}
      }

      let deletedBlogIds = new Set<string>();
      if (typeof window !== 'undefined') {
        try {
          const storedDeleted = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`);
          if (storedDeleted) {
            deletedBlogIds = new Set(JSON.parse(storedDeleted));
          }
        } catch (e) {}
      }

      const savedBlogPosts = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}blog_posts`);
      if (savedBlogPosts !== null) {
        try {
          const parsedBlog: BlogPost[] = JSON.parse(savedBlogPosts);
          if (Array.isArray(parsedBlog)) {
            // Keep existing posts, strictly filtering out any deleted IDs (NO auto-resurrection)
            const clean = parsedBlog.filter(p => p && p.id && !deletedBlogIds.has(p.id));
            setBlogPosts(clean);
          } else {
            setBlogPosts([]);
          }
        } catch (e) {
          setBlogPosts([]);
        }
      } else {
        // First visit on a fresh browser: initialize once with starter blog posts minus any deleted IDs
        const initialClean = initialBlogPosts.filter(p => !deletedBlogIds.has(p.id));
        setBlogPosts(initialClean);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(initialClean));
          } catch (e) {}
        }
      }

      const savedStream = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}show_livestream`);
      if (savedStream !== null) {
        setShowLiveStreamState(savedStream === 'true');
      }

      const savedUsers = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}users`);
      if (savedUsers) {
        try {
          const parsedUsers: UserRecord[] = JSON.parse(savedUsers);
          if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
            setUsers(parsedUsers);
          }
        } catch (e) {}
      } else {
        const savedWhitelist = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`);
        if (savedWhitelist) {
          try {
            const parsedWhitelist = JSON.parse(savedWhitelist);
            if (Array.isArray(parsedWhitelist) && parsedWhitelist.length > 0) {
              const converted: UserRecord[] = parsedWhitelist.map((w: any) => ({
                id: w.id || `user-${Date.now()}`,
                email: w.email || '',
                name: w.name || w.email?.split('@')[0] || 'Admin',
                displayName: w.displayName || w.name || w.email?.split('@')[0] || 'Admin',
                role: w.role || 'admin',
                isOnline: w.isOnline || false,
                status: w.status || 'offline',
                addedAt: w.addedAt || new Date().toISOString(),
                lastActive: w.lastActive || new Date().toISOString(),
                permissions: w.permissions || (defaultPermissions[w.role as 'owner' | 'admin' | 'editor'] || defaultPermissions.admin)
              }));
              setUsers(converted);
            }
          } catch (e) {}
        }
      }
    } catch (err) {
      console.warn('Could not load saved state from localStorage:', err);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  // Realtime Cloud Firestore sync listeners with automatic fallback
  useEffect(() => {
    if (!db) return;

    let unsubReviews = () => {};
    let unsubServices = () => {};
    let unsubSocial = () => {};
    let unsubForum = () => {};
    let unsubSocialLinks = () => {};
    let unsubCms = () => {};
    let unsubSeo = () => {};
    let unsubTunes = () => {};
    let unsubTravel = () => {};
    let unsubPricing = () => {};
    let unsubAudio = () => {};
    let unsubChatStatus = () => {};
    let unsubChatSessions = () => {};
    let unsubChatMessages = () => {};
    let unsubOptOuts = () => {};
    let unsubFaqs = () => {};
    let unsubGallery = () => {};
    let unsubPartners = () => {};
    let unsubAttires = () => {};
    let unsubVideos = () => {};
    let unsubBlogPosts = () => {};
    let unsubSpudProfile = () => {};
    let unsubDeletedRecords = () => {};

    try {
      // Real-time Firestore listener for global deleted records tombstones (e.g. deleted reviews, deleted blog posts)
      unsubDeletedRecords = onSnapshot(doc(db, 'settings', 'deleted_records'), (snap) => {
        if (snap.exists()) {
          const data = snap.data();

          // 1. Synchronize Deleted Reviews
          const remoteDeletedReviews: string[] = data?.deletedReviewIds || [];
          if (Array.isArray(remoteDeletedReviews) && remoteDeletedReviews.length > 0) {
            let localDeleted = new Set<string>();
            if (typeof window !== 'undefined') {
              try {
                const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`);
                if (stored) localDeleted = new Set(JSON.parse(stored));
                remoteDeletedReviews.forEach(id => localDeleted.add(id));
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`, JSON.stringify(Array.from(localDeleted)));
              } catch (e) {}
            }
            const delSet = new Set(remoteDeletedReviews);
            setReviews(prev => {
              const filtered = prev.filter(r => r && r.id && !delSet.has(r.id));
              if (filtered.length !== prev.length && typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(filtered));
                } catch (e) {}
              }
              return filtered;
            });
          }

          // 2. Synchronize Deleted Blog Posts
          const remoteDeletedBlog: string[] = data?.deletedBlogPostIds || [];
          if (Array.isArray(remoteDeletedBlog) && remoteDeletedBlog.length > 0) {
            let localDeletedBlog = new Set<string>();
            if (typeof window !== 'undefined') {
              try {
                const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`);
                if (stored) localDeletedBlog = new Set(JSON.parse(stored));
                remoteDeletedBlog.forEach(id => localDeletedBlog.add(id));
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`, JSON.stringify(Array.from(localDeletedBlog)));
              } catch (e) {}
            }
            const delBlogSet = new Set(remoteDeletedBlog);
            setBlogPosts(prev => {
              const filtered = prev.filter(p => p && p.id && !delBlogSet.has(p.id));
              if (filtered.length !== prev.length && typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(filtered));
                } catch (e) {}
              }
              return filtered;
            });
          }
        }
      }, (err) => console.log('Firestore deleted_records listener:', err.message));

      // Real-time Firestore listener for global chat_status setting
      unsubChatStatus = onSnapshot(doc(db, 'settings', 'chat_status'), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && typeof data.isSpudOnline === 'boolean') {
            setIsSpudOnlineState(data.isSpudOnline);
            if (typeof window !== 'undefined') {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, data.isSpudOnline ? 'true' : 'false');
            }
          }
        }
      }, (err) => console.log('Firestore chat_status listener:', err.message));

      // Real-time Firestore listener for Spud's profile avatar setting
      unsubSpudProfile = onSnapshot(doc(db, 'settings', 'spud_profile'), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.avatarUrl) {
            setSpudProfileAvatarState(data.avatarUrl);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_avatar`, data.avatarUrl);
              } catch (e) {}
            }
          }
        }
      }, (err) => console.log('Firestore spud_profile listener:', err.message));

      unsubServices = onSnapshot(collection(db, 'services'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteServices: ServicePackage[] = [];
          snapshot.forEach((d) => remoteServices.push(d.data() as ServicePackage));
          if (remoteServices.length > 0) {
            // Guarantee all 7 foundational services always exist, never get lost, and retain valid defaults
            const initialIds = new Set(initialServices.map(s => s.id));
            const userCustom = remoteServices.filter(r => !initialIds.has(r.id));
            const merged = initialServices.map(initS => {
              const remote = remoteServices.find(r => r.id === initS.id);
              if (!remote) return initS;
              return {
                ...initS,
                ...remote,
                basePrice: remote.basePrice ?? initS.basePrice,
                depositAmount: remote.depositAmount ?? initS.depositAmount ?? 80,
                deposit: remote.deposit || (remote.depositAmount ? `£${remote.depositAmount} Deposit` : initS.deposit),
                priceEstimate: remote.priceEstimate || initS.priceEstimate,
                slug: remote.slug || initS.slug
              };
            });
            setServices([...merged, ...userCustom]);
          }
        }
      }, (err) => console.log('Firestore services listener:', err.message));

      unsubReviews = onSnapshot(collection(db, 'reviews'), (snapshot) => {
        let currentDeleted = new Set<string>();
        if (typeof window !== 'undefined') {
          try {
            const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`);
            if (stored) currentDeleted = new Set(JSON.parse(stored));
          } catch (e) {}
        }

        const remoteReviews: Review[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Review;
          if (data && (data.id || d.id) && !currentDeleted.has(data.id || d.id)) {
            remoteReviews.push({ ...data, id: data.id || d.id });
          }
        });

        if (remoteReviews.length > 0) {
          setReviews(remoteReviews);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(remoteReviews));
            } catch (e) {}
          }
        } else if (snapshot.empty && !snapshot.metadata.hasPendingWrites) {
          setReviews([]);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify([]));
            } catch (e) {}
          }
        }
      }, (err) => console.log('Firestore reviews listener:', err.message));

      unsubSocial = onSnapshot(collection(db, 'social_posts'), (snapshot) => {
        if (!snapshot.empty) {
          let likedSet = new Set<string>();
          if (typeof window !== 'undefined') {
            try {
              const stored = localStorage.getItem('spud_liked_social_posts');
              if (stored) likedSet = new Set(JSON.parse(stored));
            } catch (e) {}
          }

          const remotePosts: SocialPost[] = [];
          const demoIds = new Set(['feed-exp-1', 'feed-1', 'feed-2', 'feed-3', 'feed-4', 'feed-5', 'feed-6', 'forum-1', 'forum-2', 'forum-3', 'forum-4', 'post-1', 'post-2', 'post-3', 'post-4', 'post-5', 'post-6', 'post-7', 'post-8']);
          snapshot.forEach((d) => {
            const data = d.data() as SocialPost;
            if (data && !demoIds.has(data.id)) {
              let normalizedCreatedAt = data.createdAt;
              if (!normalizedCreatedAt) {
                const match = data.id.match(/\d{12,}/);
                if (match) {
                  const ms = parseInt(match[0], 10);
                  if (!isNaN(ms) && ms > 1600000000000) {
                    normalizedCreatedAt = new Date(ms).toISOString();
                  }
                }
              }

              remotePosts.push({
                ...data,
                createdAt: normalizedCreatedAt,
                likes: typeof data.likes === 'number' ? Math.max(0, data.likes) : 0,
                likedByMe: likedSet.has(data.id)
              });
            }
          });
          setSocialPosts(remotePosts);
        } else {
          setSocialPosts([]);
        }
      }, (err) => console.log('Firestore social_posts listener:', err.message));

      unsubForum = onSnapshot(collection(db, 'forum_categories'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteCats: ForumCategoryItem[] = [];
          snapshot.forEach((d) => remoteCats.push(d.data() as ForumCategoryItem));
          if (remoteCats.length > 0) {
            setForumCategories(remoteCats);
          }
        }
      }, (err) => console.log('Firestore forum_categories listener:', err.message));

      unsubSocialLinks = onSnapshot(doc(db, 'settings', 'social_links'), (snap) => {
        if (snap.exists()) {
          setSocialLinks(snap.data() as SocialMediaLinks);
        }
      }, (err) => console.log('Firestore social_links listener:', err.message));

      unsubCms = onSnapshot(collection(db, 'cms_blocks'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteCms: EditableCmsBlock[] = [];
          snapshot.forEach((d) => remoteCms.push(d.data() as EditableCmsBlock));
          if (remoteCms.length > 0) {
            setCmsBlocks(remoteCms);
          }
        }
      }, (err) => console.log('Firestore cms_blocks listener:', err.message));

      unsubSeo = onSnapshot(collection(db, 'seo_pages'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteSeo: SeoPageConfig[] = [];
          snapshot.forEach((d) => remoteSeo.push(d.data() as SeoPageConfig));
          if (remoteSeo.length > 0) {
            setSeoPages(prev => {
              const merged = [...prev];
              remoteSeo.forEach(r => {
                const idx = merged.findIndex(p => p.pageId === r.pageId);
                if (idx >= 0) merged[idx] = r;
                else merged.push(r);
              });
              const homeSeo = merged.find(p => p.pageId === 'home');
              if (homeSeo) setSeoConfig(homeSeo);
              return merged;
            });
          }
        }
      }, (err) => console.log('Firestore seo_pages listener:', err.message));

      unsubTunes = onSnapshot(collection(db, 'bagpipe_tunes'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteTunes: BagpipeTune[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as BagpipeTune;
            if (data) remoteTunes.push(data);
          });
          if (remoteTunes.length > 0) {
            setTunesList(prev => {
              const currentList = prev && prev.length > 0 ? prev : initialTunes;
              const merged = [...currentList];
              remoteTunes.forEach(r => {
                if (!r) return;
                const rTitle = (r.title || '').toLowerCase();
                const idx = merged.findIndex(t => t && (t.id === r.id || ((t.title || '').toLowerCase() === rTitle)));
                const initT = initialTunes.find(it => it && (it.id === r.id || ((it.title || '').toLowerCase() === rTitle)));
                if (idx >= 0) {
                  const p = merged[idx] || {};
                  merged[idx] = {
                    ...initT,
                    ...p,
                    ...r,
                    title: r.title || p.title || initT?.title || '',
                    category: r.category || p.category || initT?.category || 'Wedding',
                    weddingMoment: r.weddingMoment || p.weddingMoment || initT?.weddingMoment,
                    instrumentRecommended: r.instrumentRecommended || p.instrumentRecommended || initT?.instrumentRecommended,
                    tempo: r.tempo || p.tempo || initT?.tempo,
                    duration: r.duration || p.duration || initT?.duration || '2:30',
                    description: (r.description && r.description.trim().length > 0) ? r.description : (p.description || initT?.description || ''),
                    funFact: (r.funFact && r.funFact.trim().length > 0) ? r.funFact : (p.funFact || initT?.funFact || ''),
                    audioUrl: (r.audioUrl && r.audioUrl.trim().length > 0 && !r.audioUrl.includes('scottishbagpipers.com')) 
                      ? r.audioUrl 
                      : (p.audioUrl && !p.audioUrl.includes('scottishbagpipers.com') ? p.audioUrl : undefined),
                    showOnHomePage: r.showOnHomePage !== undefined ? r.showOnHomePage : (p.showOnHomePage !== undefined ? p.showOnHomePage : initT?.showOnHomePage),
                  };
                } else {
                  merged.push(r);
                }
              });
              return merged;
            });
          }
        }
      }, (err) => console.log('Firestore bagpipe_tunes listener:', err.message));

      unsubTravel = onSnapshot(doc(db, 'settings', 'travel_config'), (snap) => {
        if (snap.exists()) {
          const remote = snap.data() as TravelExpensesConfig;
          if (remote) {
            setTravelConfig({ ...initialTravelConfig, ...remote });
          }
        }
      }, (err) => console.log('Firestore travel_config listener:', err.message));

      unsubPricing = onSnapshot(doc(db, 'settings', 'pricing_config'), (snap) => {
        if (snap.exists()) {
          const remote = snap.data() as PricingConfig;
          if (remote) {
            setPricingConfig({ ...initialPricingConfig, ...remote });
            if (typeof window !== 'undefined') {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}pricing_config`, JSON.stringify({ ...initialPricingConfig, ...remote }));
            }
          }
        }
      }, (err) => console.log('Firestore pricing_config listener:', err.message));

      unsubAudio = onSnapshot(doc(db, 'settings', 'audio_config'), (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          if (remote && typeof remote.audioPlaybackEnabled === 'boolean') {
            setAudioPlaybackEnabledState(remote.audioPlaybackEnabled);
            if (!remote.audioPlaybackEnabled) {
              if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
                audioPlayerRef.current.currentTime = 0;
              }
              if (bagpipeSynth) bagpipeSynth.stop();
              setCurrentPlayingTune(null);
            }
          }
        }
      }, (err) => console.log('Firestore audio_config listener:', err.message));


      // Real-time Firestore listener for opt_outs collection
      unsubOptOuts = onSnapshot(collection(db, 'opt_outs'), (snapshot) => {
        if (!snapshot.empty) {
          const list: string[] = [];
          snapshot.forEach(d => {
            const data = d.data();
            const email = (data.email || d.id || '').trim().toLowerCase();
            if (data.status === 'unsubscribed' && email) {
              list.push(email);
            }
          });
          setOptOutEmails(list);
          optOutEmailsRef.current = new Set(list);
          // Immediately enforce opt-out on any matching contacts in state
          setMailingContacts(prev => {
            const { cleanContacts } = deduplicateAndMergeContacts(prev, new Set(list));
            return cleanContacts;
          });
        } else {
          setOptOutEmails([]);
          optOutEmailsRef.current = new Set();
        }
      }, (err) => console.log('Firestore opt_outs listener:', err.message));


      // Real-time Firestore listener for faqs (merging with initialFaqs to protect defaults)
      unsubFaqs = onSnapshot(collection(db, 'faqs'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteFaqs: FaqItem[] = [];
          snapshot.forEach((d) => remoteFaqs.push({ ...(d.data() as FaqItem), id: d.id }));
          setFaqs(prev => {
            const baseList = prev && prev.length > 0 ? prev : initialFaqs;
            const merged = [...baseList];
            remoteFaqs.forEach(r => {
              const idx = merged.findIndex(f => f.id === r.id);
              const defaultFaq = initialFaqs.find(f => f.id === r.id);
              const hasFormatting = r.answer && (r.answer.includes('\n') || r.answer.includes('•') || r.answer.includes('- '));
              const enriched = defaultFaq && !hasFormatting ? { ...r, answer: defaultFaq.answer } : r;
              if (idx >= 0) {
                merged[idx] = { ...merged[idx], ...enriched };
              } else {
                merged.push(enriched);
              }
            });
            initialFaqs.forEach(init => {
              if (!merged.some(m => m.id === init.id)) merged.push(init);
            });
            merged.sort((a, b) => (a.order || 0) - (b.order || 0));
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(merged));
              } catch (e) {}
            }
            return merged;
          });
        }
      }, (err) => console.log('Firestore faqs listener:', err.message));

      // Real-time Firestore listener for gallery
      unsubGallery = onSnapshot(collection(db, 'gallery'), (snapshot) => {
        const remoteGallery: GalleryItem[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as GalleryItem;
          if (data && (data.id || d.id)) {
            remoteGallery.push({ ...data, id: data.id || d.id });
          }
        });
        remoteGallery.sort((a, b) => new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime());
        setGalleryItems(remoteGallery);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gallery`, JSON.stringify(remoteGallery));
          } catch (e) {}
        }
      }, (err) => console.log('Firestore gallery listener:', err.message));

      // Real-time Firestore listener for partners
      unsubPartners = onSnapshot(collection(db, 'partners'), (snapshot) => {
        if (!snapshot.empty) {
          const remotePartners: PartnerItem[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as PartnerItem;
            if (data && (data.id || d.id)) {
              remotePartners.push({ ...data, id: data.id || d.id });
            }
          });
          if (remotePartners.length > 0) {
            setPartners(remotePartners);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}partners`, JSON.stringify(remotePartners));
              } catch (e) {}
            }
          }
        }
      }, (err) => console.log('Firestore partners listener:', err.message));

      // Real-time Firestore listener for attires (Tartan & Highland Attire Studio)
      unsubAttires = onSnapshot(collection(db, 'attires'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteAttires: AttireItem[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as AttireItem;
            if (data && (data.id || d.id)) {
              remoteAttires.push({ ...data, id: data.id || d.id });
            }
          });
          if (remoteAttires.length > 0) {
            remoteAttires.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
            setAttires(remoteAttires);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}attires`, JSON.stringify(remoteAttires));
              } catch (e) {}
            }
          }
        }
      }, (err) => console.log('Firestore attires listener:', err.message));

      // Real-time Firestore listener for videos (Meet Spud The Piper YouTube showcase)
      unsubVideos = onSnapshot(collection(db, 'videos'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteVideos: VideoItem[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as VideoItem;
            if (data && (data.id || d.id)) {
              remoteVideos.push({ ...data, id: data.id || d.id });
            }
          });
          if (remoteVideos.length > 0) {
            setVideos(prev => {
              const currentList = prev && prev.length > 0 ? prev : initialVideos;
              const merged = [...currentList];
              remoteVideos.forEach(r => {
                const idx = merged.findIndex(v => v.id === r.id);
                if (idx >= 0) {
                  merged[idx] = { ...merged[idx], ...r };
                } else {
                  merged.push(r);
                }
              });
              merged.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
              if (typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_PREFIX}videos`, JSON.stringify(merged));
                } catch (e) {}
              }
              return merged;
            });
          }
        }
      }, (err) => console.log('Firestore videos listener:', err.message));

      // Real-time Firestore listener for blog_posts (Spud's Highland Blog & Video Stories)
      unsubBlogPosts = onSnapshot(collection(db, 'blog_posts'), (snapshot) => {
        let currentDeleted = new Set<string>();
        if (typeof window !== 'undefined') {
          try {
            const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`);
            if (stored) currentDeleted = new Set(JSON.parse(stored));
          } catch (e) {}
        }

        const remotePosts: BlogPost[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as BlogPost;
          const id = data?.id || d.id;
          if (data && id && !currentDeleted.has(id)) {
            remotePosts.push({ ...data, id });
          }
        });

        remotePosts.sort((a, b) => new Date(b.publishDate || b.createdAt || 0).getTime() - new Date(a.publishDate || a.createdAt || 0).getTime());

        if (remotePosts.length > 0) {
          setBlogPosts(() => {
            // Include non-deleted starter posts only if they haven't been seeded to Firestore and weren't deleted
            const startersRemaining = initialBlogPosts.filter(init => 
              !currentDeleted.has(init.id) && !remotePosts.some(r => r.id === init.id)
            );
            const combined = [...remotePosts, ...startersRemaining];
            combined.sort((a, b) => new Date(b.publishDate || b.createdAt || 0).getTime() - new Date(a.publishDate || a.createdAt || 0).getTime());
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(combined));
              } catch (e) {}
            }
            return combined;
          });
        } else if (snapshot.empty && !snapshot.metadata.hasPendingWrites) {
          const startersRemaining = initialBlogPosts.filter(init => !currentDeleted.has(init.id));
          setBlogPosts(startersRemaining);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(startersRemaining));
            } catch (e) {}
          }
        }
      }, (err) => console.log('Firestore blog_posts listener:', err.message));

      // Real-time Firestore listener for chat_sessions
      unsubChatSessions = onSnapshot(collection(db, 'chat_sessions'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteSessions: ChatSession[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as Partial<ChatSession> | undefined;
            const docId = data?.id || d.id;
            if (docId) {
              remoteSessions.push({
                id: docId,
                visitorName: data?.visitorName || '',
                visitorEmail: data?.visitorEmail,
                visitorPhone: data?.visitorPhone,
                lastMessage: data?.lastMessage || '',
                lastTimestamp: data?.lastTimestamp || '',
                unreadCount: typeof data?.unreadCount === 'number' ? data.unreadCount : 0,
                isWaitingForSpud: Boolean(data?.isWaitingForSpud),
                status: data?.status || 'active',
                activePage: data?.activePage || 'Website Live Chat',
                ipOrLocation: data?.ipOrLocation || 'Online Session',
                device: data?.device || 'Online Visitor',
                createdAt: data?.createdAt || '',
              });
            }
          });
          const mockSessionIds = new Set(['session-demo', 'session-calum', 'session-inquiry-1', 'session-lord-campbell']);
          const cleanSessions = remoteSessions.filter(s => s && s.id && !mockSessionIds.has(s.id));
          cleanSessions.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          
          if (cleanSessions.length > 0) {
            setChatSessions(cleanSessions);
            setActiveChatSessionId(prev => {
              if (prev && cleanSessions.some(s => s.id === prev)) return prev;
              const firstActive = cleanSessions.find(s => s.status !== 'resolved');
              return (firstActive || cleanSessions[0]).id;
            });
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`, JSON.stringify(cleanSessions));
              } catch (e) {}
            }
          }
        }
      }, (err) => console.log('Firestore chat_sessions listener:', err.message));

      // Real-time Firestore listener for chat_messages
      unsubChatMessages = onSnapshot(collection(db, 'chat_messages'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteMsgs: ChatMessage[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as ChatMessage;
            if (data && data.id) remoteMsgs.push({ ...data, id: data.id || d.id });
          });
          const mockMsgIds = new Set(['msg-1', 'msg-2', 'msg-3', 'msg-c-1', 'msg-inq-1', 'msg-campbell-1', 'msg-campbell-2', 'msg-campbell-3']);
          const cleanMsgs = remoteMsgs.filter(m => m && m.id && !mockMsgIds.has(m.id));
          
          cleanMsgs.sort((a, b) => {
            const timeA = a.id?.startsWith('msg-') ? parseInt(a.id.split('-')[1]) || 0 : 0;
            const timeB = b.id?.startsWith('msg-') ? parseInt(b.id.split('-')[1]) || 0 : 0;
            return timeA - timeB;
          });

          if (cleanMsgs.length > 0) {
            setChatMessages(cleanMsgs);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(cleanMsgs));
              } catch (e) {}
            }
          }
        }
      }, (err) => console.log('Firestore chat_messages listener:', err.message));
    } catch (e) {
      console.warn('Firebase Firestore initialization:', e);
    }

    return () => {
      unsubReviews();
      unsubServices();
      unsubSocial();
      unsubForum();
      unsubSocialLinks();
      unsubCms();
      unsubSeo();
      unsubTunes();
      unsubTravel();
      unsubPricing();
      unsubAudio();
      unsubChatStatus();
      unsubChatSessions();
      unsubChatMessages();
      unsubOptOuts();
      unsubFaqs();
      unsubGallery();
      unsubPartners();
      unsubAttires();
      unsubVideos();
      unsubBlogPosts();
      unsubSpudProfile();
      unsubDeletedRecords();
    };
  }, []);

  // Authenticated-only Cloud Firestore sync listeners (Users, Bookings, Notifications, Mailing, Campaigns, Audits)
  useEffect(() => {
    if (!db || !firebaseUser) return;

    let unsubUsers = () => {};
    let unsubBookings = () => {};
    let unsubNotifications = () => {};
    let unsubMailing = () => {};
    let unsubCampaigns = () => {};
    let unsubAudits = () => {};

    try {
      // Real-time Firestore listener for 'users' collection
      unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteUsers: UserRecord[] = [];
          const usersToBackfill: UserRecord[] = [];

          snapshot.forEach((d) => {
            const data = d.data() as UserRecord;
            // Only accept valid accounts with an email address (ignoring corrupt/empty mockups)
            if (data && data.email && data.email.includes('@')) {
              const role: UserRole = (data.email.toLowerCase() === 'piperspud@gmail.com' || data.role === 'owner') 
                ? 'owner' 
                : (data.role || 'admin');
              const roleDefaults = defaultPermissions[role] || defaultPermissions.admin;

              // Check if all 23 modules are present in permissions
              const existingModules = (data.permissions?.modules || {}) as ModulePermissions;
              const isMissingModules = !data.permissions?.modules || Object.keys(existingModules).length < ALL_ADMIN_MODULES.length;

              const fullModules: ModulePermissions = ALL_ADMIN_MODULES.reduce((acc: ModulePermissions, m: AdminModuleMeta) => {
                acc[m.id] = existingModules[m.id] || roleDefaults.modules?.[m.id] || (role === 'owner' || role === 'developer' ? 'edit' : 'view');
                return acc;
              }, {} as ModulePermissions);

              const userRecord: UserRecord = {
                ...data,
                id: data.id || d.id,
                role,
                permissions: {
                  ...roleDefaults,
                  ...(data.permissions || {}),
                  modules: fullModules
                }
              };

              remoteUsers.push(userRecord);

              if (isMissingModules) {
                usersToBackfill.push(userRecord);
              }
            }
          });

          if (remoteUsers.length > 0) {
            // Deduplicate users by normalized email so duplicate docs for the same person are merged and cleaned up
            const byEmail = new Map<string, UserRecord[]>();
            remoteUsers.forEach((u) => {
              const key = u.email.toLowerCase().trim();
              const arr = byEmail.get(key) || [];
              arr.push(u);
              byEmail.set(key, arr);
            });

            const dedupedUsers: UserRecord[] = [];
            const duplicateDocIdsToDelete: string[] = [];
            const mergedWinnersToSave: UserRecord[] = [];

            byEmail.forEach((group, emailKey) => {
              if (group.length === 1) {
                dedupedUsers.push(group[0]);
                return;
              }

              const canonicalId = `user_${emailKey.replace(/[^a-zA-Z0-9]/g, '_')}`;
              // Sort: canonical ID first, then most recently active
              const sorted = [...group].sort((a, b) => {
                if (a.id === canonicalId && b.id !== canonicalId) return -1;
                if (b.id === canonicalId && a.id !== canonicalId) return 1;
                return new Date(b.lastActive || b.lastLogin || 0).getTime() - new Date(a.lastActive || a.lastLogin || 0).getTime();
              });

              const winner = { ...sorted[0] };
              // Merge activeDevices, revokedDeviceIds, latest lastActive, avatarUrl, and online status from all duplicates
              const mergedDevicesMap = new Map<string, AdminDeviceSession>();
              const mergedRevoked = new Set<string>();
              const mergedActivityMap = new Map<string, UserActivityLogEntry>();

              sorted.forEach((dup) => {
                if (dup.isOnline) {
                  winner.isOnline = true;
                  winner.status = 'online';
                }
                if (dup.lastActive && (!winner.lastActive || new Date(dup.lastActive).getTime() > new Date(winner.lastActive).getTime())) {
                  winner.lastActive = dup.lastActive;
                }
                if (!winner.avatarUrl && dup.avatarUrl) {
                  winner.avatarUrl = dup.avatarUrl;
                }
                if (!winner.securityPinHash && dup.securityPinHash) {
                  winner.securityPinHash = dup.securityPinHash;
                  winner.securityPinUpdatedAt = dup.securityPinUpdatedAt;
                }
                (dup.activeDevices || []).forEach((dev) => {
                  if (!dev?.deviceId) return;
                  const existingDev = mergedDevicesMap.get(dev.deviceId);
                  if (!existingDev || new Date(dev.lastActiveAt || 0).getTime() > new Date(existingDev.lastActiveAt || 0).getTime()) {
                    mergedDevicesMap.set(dev.deviceId, dev);
                  }
                });
                (dup.revokedDeviceIds || []).forEach((rid) => mergedRevoked.add(rid));
                (dup.activityLog || []).forEach((entry) => {
                  if (entry?.id) mergedActivityMap.set(entry.id, entry);
                });
              });

              winner.activeDevices = Array.from(mergedDevicesMap.values());
              if (mergedRevoked.size > 0) {
                winner.revokedDeviceIds = Array.from(mergedRevoked);
              }
              if (mergedActivityMap.size > 0) {
                const cutoffMs = Date.now() - 28 * 24 * 60 * 60 * 1000;
                winner.activityLog = Array.from(mergedActivityMap.values())
                  .filter((e) => {
                    const ts = new Date(e.timestamp || 0).getTime();
                    return Number.isFinite(ts) && ts >= cutoffMs;
                  })
                  .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
                  .slice(0, 200);
              }

              dedupedUsers.push(winner);
              mergedWinnersToSave.push(winner);

              sorted.slice(1).forEach((dup) => {
                if (dup.id && dup.id !== winner.id) {
                  duplicateDocIdsToDelete.push(dup.id);
                }
              });
            });

            setUsers(dedupedUsers);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(dedupedUsers));
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(dedupedUsers));
              } catch (e) {}
            }

            // Persist merged winners & remove duplicate user docs from Firestore automatically
            if (db && (mergedWinnersToSave.length > 0 || duplicateDocIdsToDelete.length > 0)) {
              const firestore = db;
              mergedWinnersToSave.forEach((w) => {
                setDoc(doc(firestore, 'users', w.id), JSON.parse(JSON.stringify(w)), { merge: true })
                  .catch((err) => console.warn('Error saving merged canonical user:', err));
              });
              duplicateDocIdsToDelete.forEach((dupId) => {
                deleteDoc(doc(firestore, 'users', dupId))
                  .catch((err) => console.warn('Error removing duplicate user doc:', dupId, err));
              });
            }

            // Immediately backfill any users missing module permissions directly in Firestore
            if (usersToBackfill.length > 0 && db) {
              const firestore = db;
              const dupSet = new Set(duplicateDocIdsToDelete);
              usersToBackfill.forEach((u) => {
                if (u && u.id && !dupSet.has(u.id)) {
                  setDoc(doc(firestore, 'users', u.id), JSON.parse(JSON.stringify(u)), { merge: true })
                    .catch((err) => console.warn('Error backfilling user modules to Firestore:', err));
                }
              });
            }

            // Sync Spud's avatar only — live chat online/offline status is controlled strictly by manual toggle & settings/chat_status
            const spudRemote = remoteUsers.find(u => u && (((u.email || '').toLowerCase() === 'piperspud@gmail.com') || u.role === 'owner'));
            if (spudRemote?.avatarUrl) {
              setSpudProfileAvatarState(spudRemote.avatarUrl);
              if (typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_avatar`, spudRemote.avatarUrl);
                } catch (e) {}
              }
            }
          }
        }
      }, (err) => console.log('Firestore users listener:', err.message));

      // Real-time Firestore listener for bookings
      unsubBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteBookings: BookingEvent[] = [];
          snapshot.forEach((d) => remoteBookings.push(d.data() as BookingEvent));
          const mockIds = new Set(['spud-bk-101', 'spud-bk-102', 'spud-bk-103', 'spud-bk-104', 'spud-bk-105']);
          const clean = remoteBookings.filter(b => !mockIds.has(b.id));
          clean.sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());
          setBookings(clean);
        } else {
          setBookings([]);
        }
      }, (err) => console.log('Firestore bookings listener:', err.message));

      // Real-time Firestore listener for live notifications
      unsubNotifications = onSnapshot(collection(db, 'notifications'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteNotifs: NotificationItem[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as NotificationItem;
            if (data) remoteNotifs.push({ ...data, id: data.id || d.id });
          });
          if (remoteNotifs.length > 0) {
            const mockIds = new Set(['notif-1', 'notif-2', 'notif-3']);
            const cleanNotifs = remoteNotifs.filter(n => 
              n && n.id && !mockIds.has(n.id) && 
              !(n.title && (n.title.includes('Spud is Now ONLINE') || n.title.includes('Spud is Now OFFLINE') || n.title.includes('Live Chat Status') || n.title.includes('ONLINE') || n.title.includes('OFFLINE')))
            );
            cleanNotifs.sort((a, b) => {
              const timeA = a.id?.startsWith('notif-') ? parseInt(a.id.split('-')[1]) || 0 : 0;
              const timeB = b.id?.startsWith('notif-') ? parseInt(b.id.split('-')[1]) || 0 : 0;
              return timeB - timeA;
            });
            setNotifications(cleanNotifs);
          }
        } else {
          setNotifications([]);
        }
      }, (err) => console.log('Firestore notifications listener:', err.message));

      // Real-time Firestore listener for mailing_contacts with automatic deduplication
      unsubMailing = onSnapshot(collection(db, 'mailing_contacts'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteContacts: MailingContact[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as MailingContact;
            if (data) remoteContacts.push({ ...data, id: data.id || d.id });
          });
          const mockIds = new Set(['mc-1', 'mc-2', 'mc-3', 'mc-4', 'mc-5', 'mc-6']);
          const rawClean = remoteContacts.filter(m => m && m.id && !mockIds.has(m.id));
          const { cleanContacts } = deduplicateAndMergeContacts(rawClean, optOutEmailsRef.current);
          cleanContacts.sort((a, b) => new Date(b.addedAt || 0).getTime() - new Date(a.addedAt || 0).getTime());
          setMailingContacts(cleanContacts);
        } else {
          setMailingContacts([]);
        }
      }, (err) => console.log('Firestore mailing_contacts listener:', err.message));

      // Real-time Firestore listener for email_campaigns
      unsubCampaigns = onSnapshot(collection(db, 'email_campaigns'), (snapshot) => {
        const merged = [...initialCampaigns];
        if (!snapshot.empty) {
          const remoteCampaigns: EmailCampaign[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as EmailCampaign;
            if (data) remoteCampaigns.push({ ...data, id: data.id || d.id });
          });
          remoteCampaigns.forEach(remote => {
            const idx = merged.findIndex(c => c.id === remote.id);
            if (idx >= 0) {
              merged[idx] = { ...merged[idx], ...remote };
            } else {
              merged.push(remote);
            }
          });
        }
        setEmailCampaigns(merged);

        const firestore = db;
        if (firestore) {
          initialCampaigns.forEach(camp => {
            setDoc(doc(firestore, 'email_campaigns', camp.id), camp, { merge: true }).catch(e => console.warn(e));
          });
        }
      }, (err) => console.log('Firestore email_campaigns listener:', err.message));

      // Real-time Firestore listener for broadcast_audits
      unsubAudits = onSnapshot(collection(db, 'broadcast_audits'), (snapshot) => {
        if (!snapshot.empty) {
          const remoteAudits: BroadcastAuditEntry[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as BroadcastAuditEntry;
            if (data) remoteAudits.push({ ...data, id: data.id || d.id });
          });
          remoteAudits.sort((a, b) => new Date(b.sentAt || 0).getTime() - new Date(a.sentAt || 0).getTime());
          setBroadcastAudits(remoteAudits);
        } else {
          setBroadcastAudits([]);
        }
      }, (err) => console.log('Firestore broadcast_audits listener:', err.message));
    } catch (e) {
      console.warn('Authenticated Firestore listeners initialization:', e);
    }

    return () => {
      unsubUsers();
      unsubBookings();
      unsubNotifications();
      unsubMailing();
      unsubCampaigns();
      unsubAudits();
    };
  }, [firebaseUser]);

  // Offline Action Queue Manager
  const queueOfflineAction = (colName: string, docId: string, data: any, action: 'set' | 'delete' = 'set') => {
    if (typeof window === 'undefined') return;
    try {
      const existingRaw = localStorage.getItem('spud_the_piper_offline_pending_queue');
      const queue = existingRaw ? JSON.parse(existingRaw) : [];
      const existingIdx = queue.findIndex((item: any) => item.colName === colName && item.docId === docId);
      const queueEntry = {
        colName,
        docId,
        data,
        action,
        queuedAt: new Date().toISOString()
      };

      if (existingIdx >= 0) {
        queue[existingIdx] = queueEntry;
      } else {
        queue.push(queueEntry);
      }
      localStorage.setItem('spud_the_piper_offline_pending_queue', JSON.stringify(queue));
      setOfflineQueueCount(queue.length);
    } catch (e) {
      console.warn('Could not queue offline action:', e);
    }
  };

  const toggleOfflineShowcaseMode = (force?: boolean) => {
    setIsOfflineShowcaseMode(prev => {
      const next = force !== undefined ? force : !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('spud_offline_showcase_override', next ? 'true' : 'false');
      }
      return next;
    });
  };

  const syncOfflineQueue = async (): Promise<{ synced: number; failed: number }> => {
    if (typeof window === 'undefined' || !db || isSyncingOfflineQueue) {
      return { synced: 0, failed: 0 };
    }

    const existingRaw = localStorage.getItem('spud_the_piper_offline_pending_queue');
    if (!existingRaw) return { synced: 0, failed: 0 };

    let queue: any[] = [];
    try {
      queue = JSON.parse(existingRaw);
    } catch (e) {
      return { synced: 0, failed: 0 };
    }

    if (!Array.isArray(queue) || queue.length === 0) {
      setOfflineQueueCount(0);
      return { synced: 0, failed: 0 };
    }

    setIsSyncingOfflineQueue(true);
    let synced = 0;
    let failed = 0;
    const remaining: any[] = [];

    for (const item of queue) {
      try {
        if (item.action === 'delete') {
          await deleteDoc(doc(db, item.colName, item.docId));
        } else {
          await setDoc(doc(db, item.colName, item.docId), item.data, { merge: true });
        }
        synced++;
      } catch (err) {
        failed++;
        remaining.push(item);
      }
    }

    localStorage.setItem('spud_the_piper_offline_pending_queue', JSON.stringify(remaining));
    setOfflineQueueCount(remaining.length);
    setIsSyncingOfflineQueue(false);
    setOfflineLastSyncedAt(new Date().toISOString());

    if (synced > 0) {
      addNotification({
        type: 'system',
        title: 'Offline Sync Complete',
        message: `Successfully synchronized ${synced} queued item${synced > 1 ? 's' : ''} to Highland Cloud.`
      });
    }

    return { synced, failed };
  };

  // Helper function to sync a document to Cloud Firestore with automatic offline queueing
  const syncToFirestore = async (colName: string, docId: string, data: any) => {
    const cleanData = JSON.parse(JSON.stringify(data));

    if (typeof window !== 'undefined' && (!window.navigator.onLine || isOffline)) {
      console.log(`[Offline Showcase] Queued ${colName}/${docId} for cloud sync`);
      queueOfflineAction(colName, docId, cleanData, 'set');
      return;
    }

    if (!db) {
      console.warn(`[Firestore] Sync skipped (database instance not ready) for ${colName}/${docId}`);
      queueOfflineAction(colName, docId, cleanData, 'set');
      return;
    }
    try {
      await setDoc(doc(db, colName, docId), cleanData, { merge: true });
      console.log(`[Firestore SUCCESS] Synced ${colName}/${docId}`);
    } catch (err: any) {
      console.error(`[Firestore ERROR] Write failed for ${colName}/${docId}, queueing offline:`, err?.message || err);
      queueOfflineAction(colName, docId, cleanData, 'set');
    }
  };

  const deleteFromFirestore = async (colName: string, docId: string) => {
    if (typeof window !== 'undefined' && (!window.navigator.onLine || isOffline)) {
      queueOfflineAction(colName, docId, null, 'delete');
      return;
    }

    if (!db) {
      queueOfflineAction(colName, docId, null, 'delete');
      return;
    }
    try {
      await deleteDoc(doc(db, colName, docId));
      console.log(`[Firestore SUCCESS] Deleted ${colName}/${docId}`);
    } catch (err: any) {
      console.error(`[Firestore ERROR] Delete failed for ${colName}/${docId}, queueing offline:`, err?.message || err);
      queueOfflineAction(colName, docId, null, 'delete');
    }
  };

  // Live Notification Dispatcher & Management (Firestore Synced)
  const addNotification = async (item: Omit<NotificationItem, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotif: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    
    // 1. Audio Chime Ping (Synthesized Multi-Tone Web Audio API)
    if (bagpipeSynth) {
      try {
        bagpipeSynth.playAlertSound();
      } catch (e) {
        console.warn('Notification audio alert error:', e);
      }
    }

    // 2. Mobile Device Haptic Vibration Ping
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      try {
        navigator.vibrate([250, 100, 250, 100, 300]);
      } catch (e) {}
    }

    // 3. Browser & Desktop Push Notification (if permission is granted)
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`Spud the Piper: ${item.title}`, {
          body: item.message,
          icon: '/apple-touch-icon.png',
          badge: '/favicon.ico',
          tag: newNotif.id
        });
      } catch (e) {
        console.warn('Browser desktop notification error:', e);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const currentSaved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}notifs`);
        const parsed = currentSaved ? JSON.parse(currentSaved) : [];
        const updated = [newNotif, ...(Array.isArray(parsed) ? parsed : [])];
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}notifs`, JSON.stringify(updated));
      } catch (e) {}
    }
    if (db) {
      await setDoc(doc(db, 'notifications', newNotif.id), newNotif).catch(e => console.warn(e));
    }
  };

  const requestNotificationPermission = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    try {
      const perm = await Notification.requestPermission();
      return perm === 'granted';
    } catch (e) {
      return false;
    }
  };

  const testDeviceNotificationAlert = () => {
    if (bagpipeSynth) {
      bagpipeSynth.playAlertSound();
    }
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      try {
        navigator.vibrate([250, 100, 250, 100, 300]);
      } catch (e) {}
    }
    addNotification({
      type: 'system',
      title: '🔔 Test Notification & Audio Ping',
      message: 'Your browser audio chime and mobile vibration ping are working perfectly!',
      actionUrl: '/admin'
    });
  };

  const markNotifAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    if (db) {
      await setDoc(doc(db, 'notifications', id), { isRead: true }, { merge: true }).catch(e => console.warn(e));
    }
  };

  const clearAllNotifs = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    if (db) {
      for (const n of notifications) {
        if (!n.isRead) {
          setDoc(doc(db, 'notifications', n.id), { isRead: true }, { merge: true }).catch(e => console.warn(e));
        }
      }
    }
  };

  const deleteNotification = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (typeof window !== 'undefined') {
      try {
        const updated = notifications.filter(n => n.id !== id);
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}notifs`, JSON.stringify(updated));
      } catch (e) {}
    }
    if (db) {
      await deleteDoc(doc(db, 'notifications', id)).catch(e => console.warn(e));
    }
  };

  // Sync state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}social_links`, JSON.stringify(socialLinks));
    } catch (e) {}
  }, [socialLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}forum_categories`, JSON.stringify(forumCategories));
    } catch (e) {}
  }, [forumCategories]);

  // Sync state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}bookings`, JSON.stringify(bookings));
    } catch (e) {}
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(reviews));
    } catch (e) {}
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}social`, JSON.stringify(socialPosts));
    } catch (e) {}
  }, [socialPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(chatMessages));
    } catch (e) {}
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}notifs`, JSON.stringify(notifications));
    } catch (e) {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}cms`, JSON.stringify(cmsBlocks));
    } catch (e) {}
  }, [cmsBlocks]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}seo_pages`, JSON.stringify(seoPages));
      // Keep home synced to seoConfig
      const homeSeo = seoPages.find(p => p.pageId === 'home');
      if (homeSeo) setSeoConfig(homeSeo);
    } catch (e) {}
  }, [seoPages]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}seo`, JSON.stringify(seoConfig));
    } catch (e) {}
  }, [seoConfig]);

  // Users, Whitelist & Security Handlers (Firestore 'users' collection)
  const isEmailAuthorized = (emailToCheck: string): boolean => {
    if (!emailToCheck) return false;
    const clean = emailToCheck.trim().toLowerCase();
    // Default authorized primary owner
    if (clean === 'piperspud@gmail.com') return true;
    return (users || []).some(u => u && u.email && u.email.trim().toLowerCase() === clean);
  };

  const addUser = async (
    emailToAdd: string, 
    name?: string, 
    role: UserRole = 'admin',
    permissions?: Partial<UserPermissions>,
    avatarUrl?: string
  ): Promise<boolean> => {
    const cleanEmail = (emailToAdd || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) return false;

    const existing = (users || []).find(a => a && a.email && a.email.toLowerCase() === cleanEmail);
    const roleBasePerms = defaultPermissions[role] || defaultPermissions.admin;
    const userPerms: UserPermissions = {
      ...roleBasePerms,
      ...(permissions || {}),
      modules: {
        ...(roleBasePerms.modules || {}),
        ...(permissions?.modules || {})
      }
    };

    const id = existing ? existing.id : `user-${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const newUser: UserRecord = {
      id,
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
      displayName: name || cleanEmail.split('@')[0],
      role,
      avatarUrl: avatarUrl?.trim() || existing?.avatarUrl || undefined,
      isOnline: existing ? existing.isOnline : false,
      status: existing ? existing.status : 'offline',
      addedAt: existing ? existing.addedAt : new Date().toISOString(),
      lastActive: new Date().toISOString(),
      permissions: userPerms
    };

    const updated = existing ? (users || []).map(u => u.id === id ? newUser : u) : [...(users || []), newUser];
    setUsers(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(updated));
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(updated));
    }
    if (db) {
      try {
        await setDoc(doc(db, 'users', id), JSON.parse(JSON.stringify(newUser)), { merge: true });
        await setDoc(doc(db, 'settings', 'admin_whitelist'), { admins: JSON.parse(JSON.stringify(updated)) }, { merge: true });
      } catch (e) {
        console.error('Firestore user save error:', e);
      }
    }
    addNotification({
      type: 'system',
      title: 'Admin Access Granted',
      message: `Granted Back Office access to ${cleanEmail} (${role}).`,
      actionUrl: '/admin'
    });
    return true;
  };

  const updateUser = async (id: string, updates: Partial<UserRecord>): Promise<boolean> => {
    let targetUser: UserRecord | null = null;
    const updated = (users || []).map(u => {
      if (u.id === id) {
        targetUser = { ...u, ...updates, lastActive: new Date().toISOString() };
        return targetUser;
      }
      return u;
    });
    setUsers(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(updated));
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(updated));
    }
    if (db && targetUser) {
      try {
        await setDoc(doc(db, 'users', id), JSON.parse(JSON.stringify(targetUser)), { merge: true });
        await setDoc(doc(db, 'settings', 'admin_whitelist'), { admins: JSON.parse(JSON.stringify(updated)) }, { merge: true });

        const isOwnerOrSpud = (targetUser as UserRecord).role === 'owner' || (targetUser as UserRecord).email?.toLowerCase() === 'piperspud@gmail.com';
        if (updates.avatarUrl && isOwnerOrSpud) {
          setSpudProfileAvatarState(updates.avatarUrl);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_avatar`, updates.avatarUrl);
            } catch (e) {}
          }
          await setDoc(doc(db, 'settings', 'spud_profile'), {
            avatarUrl: updates.avatarUrl,
            updatedAt: new Date().toISOString()
          }, { merge: true }).catch(e => console.warn(e));
        }
        if (updates.isOnline !== undefined) {
          const anyOnlineRemaining = updated.some(u => u && u.isOnline);
          if (!anyOnlineRemaining) {
            setIsSpudOnlineState(false);
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, 'false');
              } catch (e) {}
            }
            await setDoc(doc(db, 'settings', 'chat_status'), { isSpudOnline: false, updatedAt: new Date().toISOString() }, { merge: true });
          } else {
            const isOwnerOrSpud = (targetUser as UserRecord).role === 'owner' || (targetUser as UserRecord).email?.toLowerCase() === 'piperspud@gmail.com';
            if (isOwnerOrSpud) {
              setIsSpudOnlineState(updates.isOnline);
              if (typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, updates.isOnline ? 'true' : 'false');
                } catch (e) {}
              }
              await setDoc(doc(db, 'settings', 'chat_status'), { isSpudOnline: updates.isOnline, updatedAt: new Date().toISOString() }, { merge: true });
            }
          }
        }
      } catch (e) {
        console.error('Firestore updateUser error:', e);
      }
    }
    return true;
  };

  const updateUserPermissions = async (id: string, permissions: Partial<UserPermissions>): Promise<boolean> => {
    const target = (users || []).find(u => u && u.id === id);
    if (!target) return false;

    const role: UserRole = target.role || 'admin';
    const roleDefaults = defaultPermissions[role] || defaultPermissions.admin;
    const baseModules = (target.permissions?.modules || roleDefaults.modules || {}) as ModulePermissions;

    const fullModules: ModulePermissions = ALL_ADMIN_MODULES.reduce((acc: ModulePermissions, m: AdminModuleMeta) => {
      const explicit = permissions.modules?.[m.id];
      if (explicit !== undefined) {
        acc[m.id] = explicit;
      } else {
        acc[m.id] = baseModules[m.id] || roleDefaults.modules?.[m.id] || (role === 'owner' || role === 'developer' ? 'edit' : 'view');
      }
      return acc;
    }, {} as ModulePermissions);

    const newPerms: UserPermissions = { 
      ...roleDefaults,
      ...target.permissions, 
      ...permissions,
      modules: fullModules
    };
    return await updateUser(id, { permissions: newPerms });
  };

  const syncAllUsersToFirestore = async (): Promise<{ success: boolean; count: number; error?: string }> => {
    if (!db) return { success: false, count: 0, error: 'Database is not initialized.' };
    try {
      const firestore = db;
      const currentUsers = (users && users.length > 0) ? users : initialUsers;
      let count = 0;
      const updatedList: UserRecord[] = [];

      for (const u of currentUsers) {
        if (!u || !u.email) continue;
        const role: UserRole = (u.email.toLowerCase() === 'piperspud@gmail.com' || u.role === 'owner') ? 'owner' : (u.role || 'admin');
        const roleDefaults = defaultPermissions[role] || defaultPermissions.admin;

        const baseModules = (u.permissions?.modules || roleDefaults.modules || {}) as ModulePermissions;
        const fullModules: ModulePermissions = ALL_ADMIN_MODULES.reduce((acc: ModulePermissions, m: AdminModuleMeta) => {
          acc[m.id] = baseModules[m.id] || roleDefaults.modules?.[m.id] || (role === 'owner' || role === 'developer' ? 'edit' : 'view');
          return acc;
        }, {} as ModulePermissions);

        const cleanUser: UserRecord = {
          ...u,
          id: u.id || `user-${u.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`,
          role,
          lastActive: new Date().toISOString(),
          permissions: {
            ...roleDefaults,
            ...(u.permissions || {}),
            modules: fullModules
          }
        };

        const payload = JSON.parse(JSON.stringify(cleanUser));
        await setDoc(doc(firestore, 'users', cleanUser.id), payload, { merge: true });
        updatedList.push(cleanUser);
        count++;
      }

      await setDoc(doc(firestore, 'settings', 'admin_whitelist'), { admins: JSON.parse(JSON.stringify(updatedList)) }, { merge: true });
      setUsers(updatedList);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(updatedList));
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(updatedList));
      }

      return { success: true, count };
    } catch (err: any) {
      console.error('syncAllUsersToFirestore error:', err);
      return { success: false, count: 0, error: err?.message || String(err) };
    }
  };

  const toggleUserOnlineStatus = async (id: string, isOnline: boolean): Promise<void> => {
    await updateUser(id, { isOnline, status: isOnline ? 'online' : 'offline' });
  };

  const removeUser = async (idOrEmail: string): Promise<boolean> => {
    const clean = (idOrEmail || '').trim().toLowerCase();
    const target = (users || []).find(a => a && (a.id === idOrEmail || (a.email && a.email.toLowerCase() === clean)));
    if (target && target.email && target.email.toLowerCase() === 'piperspud@gmail.com' && target.role === 'owner') {
      return false; // Cannot delete primary owner
    }

    const updated = (users || []).filter(a => a && a.id !== idOrEmail && (!a.email || a.email.toLowerCase() !== clean));
    setUsers(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(updated));
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(updated));
    }
    if (db) {
      try {
        if (target?.id) {
          await deleteDoc(doc(db, 'users', target.id));
        }
        await setDoc(doc(db, 'settings', 'admin_whitelist'), { admins: updated }, { merge: true });
      } catch (e) {
        console.warn('Firestore user remove warning:', e);
      }
    }
    addNotification({
      type: 'system',
      title: 'Admin Access Revoked',
      message: `Revoked Back Office access for ${target?.email || idOrEmail}.`,
      actionUrl: '/admin'
    });
    return true;
  };

  const addAuthorizedAdmin = async (
    emailToAdd: string, 
    name?: string, 
    role: UserRole = 'admin'
  ): Promise<boolean> => {
    return await addUser(emailToAdd, name, role);
  };

  const removeAuthorizedAdmin = async (idOrEmail: string): Promise<boolean> => {
    return await removeUser(idOrEmail);
  };

  // User identity, role & permissions resolution
  const currentUserRecord: UserRecord | null = useMemo(() => {
    if (!firebaseUser?.email) return null;
    const email = firebaseUser.email.trim().toLowerCase();
    const found = (users || []).find(u => u && u.email && u.email.trim().toLowerCase() === email);
    if (found) return found;
    if (email === 'piperspud@gmail.com') {
      return {
        id: 'user-spud',
        email: 'piperspud@gmail.com',
        name: 'Spud The Piper',
        displayName: 'Spud The Piper',
        role: 'owner',
        isOnline: true,
        status: 'online',
        addedAt: new Date().toISOString(),
        permissions: defaultPermissions.owner
      };
    }
    return null;
  }, [firebaseUser, users]);

  const currentUserRole: UserRole = useMemo(() => {
    if (!firebaseUser?.email) {
      return isLegacyAdminLoggedIn ? 'owner' : 'editor';
    }
    const email = firebaseUser.email.trim().toLowerCase();
    if (email === 'piperspud@gmail.com') return 'owner';
    return currentUserRecord?.role || 'editor';
  }, [firebaseUser, isLegacyAdminLoggedIn, currentUserRecord]);

  const isOwnerOrDev: boolean = useMemo(() => {
    if (!firebaseUser?.email && isLegacyAdminLoggedIn) return true;
    if (firebaseUser?.email?.trim().toLowerCase() === 'piperspud@gmail.com') return true;
    return currentUserRole === 'owner' || currentUserRole === 'developer';
  }, [firebaseUser, isLegacyAdminLoggedIn, currentUserRole]);

  // Canonical key mapping for modules and tabs
  const getModuleCanonicalKey = useCallback((moduleIdOrTab: string): keyof ModulePermissions => {
    const map: Record<string, keyof ModulePermissions> = {
      'dashboard': 'dashboard',
      'bookings': 'bookings',
      'diary': 'diary',
      'till': 'till',
      'crm': 'crm',
      'mailing-list': 'mailingList',
      'mailingList': 'mailingList',
      'email-templates': 'emailTemplates',
      'emailTemplates': 'emailTemplates',
      'messages': 'messages',
      'chat': 'messages',
      'faqs': 'faqs',
      'forum': 'forum',
      'blog': 'blog',
      'gallery': 'gallery',
      'services': 'services',
      'attire': 'attire',
      'videos': 'videos',
      'partners': 'partners',
      'reviews': 'reviews',
      'travel-expenses': 'travelExpenses',
      'travelExpenses': 'travelExpenses',
      'tunes': 'tunes',
      'cms': 'cms',
      'seo': 'seo',
      'analytics': 'analytics',
      'social-links': 'socialLinks',
      'socialLinks': 'socialLinks',
      'security': 'security',
      'notifications': 'notifications',
      'marketing': 'marketing',
      'guide': 'guide'
    };
    return map[moduleIdOrTab] || (moduleIdOrTab as keyof ModulePermissions);
  }, []);

  const getUserModuleAccess = useCallback((moduleIdOrTab: string): ModuleAccessLevel => {
    if (isOwnerOrDev) return 'edit';
    const key = getModuleCanonicalKey(moduleIdOrTab);
    
    // Check user explicit module permissions
    if (currentUserRecord?.permissions?.modules && currentUserRecord.permissions.modules[key] !== undefined) {
      return currentUserRecord.permissions.modules[key] as ModuleAccessLevel;
    }
    
    // Fallback to role defaults
    const role = currentUserRole;
    if (role === 'owner' || role === 'developer') return 'edit';
    const roleDefaults = defaultPermissions[role]?.modules;
    if (roleDefaults && roleDefaults[key] !== undefined) {
      return roleDefaults[key] as ModuleAccessLevel;
    }
    
    // Backwards compatibility with legacy boolean flags
    if (key === 'bookings' || key === 'diary' || key === 'crm') {
      return currentUserRecord?.permissions?.canManageBookings ? 'edit' : 'view';
    }
    if (key === 'tunes') {
      return currentUserRecord?.permissions?.canEditTunes ? 'edit' : 'view';
    }
    if (key === 'cms') {
      return currentUserRecord?.permissions?.canEditCms ? 'edit' : 'view';
    }
    if (key === 'messages') {
      return currentUserRecord?.permissions?.canChat ? 'edit' : 'view';
    }
    if (key === 'security') {
      return currentUserRecord?.permissions?.canManageSecurity ? 'edit' : 'none';
    }
    
    return 'view'; // default safe fallback
  }, [isOwnerOrDev, currentUserRecord, currentUserRole, getModuleCanonicalKey]);

  const canViewModule = useCallback((moduleIdOrTab: string): boolean => {
    if (isOwnerOrDev) return true;
    const access = getUserModuleAccess(moduleIdOrTab);
    return access === 'view' || access === 'edit';
  }, [isOwnerOrDev, getUserModuleAccess]);

  const canEditModule = useCallback((moduleIdOrTab: string): boolean => {
    if (isOwnerOrDev) return true;
    const access = getUserModuleAccess(moduleIdOrTab);
    return access === 'edit';
  }, [isOwnerOrDev, getUserModuleAccess]);

  // Auth functions (Live Firebase Auth + Google + Email/Password + Passcode fallback)
  const loginWithEmail = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!auth) {
      if (pass.toLowerCase() === 'spud123' || pass.toLowerCase() === 'admin') {
        setIsLegacyAdminLoggedIn(true);
        if (typeof window !== 'undefined') localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin`, 'true');
        return { success: true };
      }
      return { success: false, error: 'Firebase Auth is not configured in this environment.' };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      const userEmail = cred.user.email?.toLowerCase();
      
      // Whitelist check
      if (userEmail && !isEmailAuthorized(userEmail) && userEmail !== 'piperspud@gmail.com') {
        if (auth) await signOut(auth);
        setFirebaseUser(null);
        setIsLegacyAdminLoggedIn(false);
        if (typeof window !== 'undefined') localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}admin`);
        return { 
          success: false, 
          error: `Access Denied: ${userEmail} is not on the authorized admin list. Please contact Spud to grant access.` 
        };
      }

      setFirebaseUser(cred.user);
      setIsLegacyAdminLoggedIn(true);
      if (typeof window !== 'undefined') localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin`, 'true');
      logUserActivity('auth', 'Signed In (Email & Password)', `Logged in via Email (${userEmail || cred.user.email})`, userEmail || cred.user.email || undefined);
      return { success: true };
    } catch (err: any) {
      let msg = 'Invalid credentials or login error.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password. Please check your credentials.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Access temporarily disabled due to many failed attempts. Try again later or reset password.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, error: msg };
    }
  };

  const registerWithEmail = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!auth) return { success: false, error: 'Firebase Auth is not configured in this environment.' };
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      // Auto-whitelist if registered via admin
      await addAuthorizedAdmin(cleanEmail, cleanEmail.split('@')[0], 'admin');
      setFirebaseUser(cred.user);
      setIsLegacyAdminLoggedIn(true);
      if (typeof window !== 'undefined') localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin`, 'true');
      logUserActivity('auth', 'Registered Account', `Registered via Email (${cleanEmail})`, cleanEmail);
      return { success: true };
    } catch (err: any) {
      let msg = 'Registration failed.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already registered. Please sign in instead.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, error: msg };
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    if (!auth) return { success: false, error: 'Firebase Auth is not configured in this environment.' };
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const userEmail = cred.user.email?.toLowerCase();

      // Check if user is in whitelist
      if (userEmail && !isEmailAuthorized(userEmail) && userEmail !== 'piperspud@gmail.com') {
        if (auth) await signOut(auth);
        setFirebaseUser(null);
        setIsLegacyAdminLoggedIn(false);
        if (typeof window !== 'undefined') localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}admin`);
        return { 
          success: false, 
          error: `Access Denied: ${userEmail} is not on the authorized admin list. Please contact Spud to grant access.` 
        };
      }

      setFirebaseUser(cred.user);
      setIsLegacyAdminLoggedIn(true);
      if (typeof window !== 'undefined') localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin`, 'true');
      logUserActivity('auth', 'Signed In (Google)', `Logged in via Google (${userEmail || cred.user.email})`, userEmail || cred.user.email || undefined);
      return { success: true };
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Google sign-in popup was closed.' };
      }
      if (err.code === 'auth/unauthorized-domain') {
        return { 
          success: false, 
          error: 'Firebase (auth/unauthorized-domain): This domain/host is not in your Firebase Authorized Domains list. In Firebase Console > Authentication > Settings > Authorized Domains, add your domain (e.g., localhost, 127.0.0.1, or your live domain). You can also sign in using your Admin Email & Password.' 
        };
      }
      return { success: false, error: err.message || 'Google sign-in failed.' };
    }
  };

  const sendPasswordReset = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!auth) return { success: false, error: 'Firebase Auth is not configured in this environment.' };
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { success: true };
    } catch (err: any) {
      let msg = 'Failed to send password reset email.';
      if (err.code === 'auth/user-not-found') {
        msg = 'No user found with this email address.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please provide a valid email address.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, error: msg };
    }
  };

  // Keep per-user security audit logs clean & lightweight: auto-prune entries older than 28 days (max 200)
  const AUDIT_RETENTION_DAYS = 28;
  const pruneActivityLog = useCallback((entries?: UserActivityLogEntry[]): UserActivityLogEntry[] => {
    if (!Array.isArray(entries) || entries.length === 0) return [];
    const cutoffMs = Date.now() - AUDIT_RETENTION_DAYS * 24 * 60 * 60 * 1000;
    return entries
      .filter((e) => {
        if (!e || !e.timestamp) return false;
        const ts = new Date(e.timestamp).getTime();
        return Number.isFinite(ts) && ts >= cutoffMs;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 200);
  }, []);

  // Silent Security Activity Logger (no notifications — purely for per-user Security Audit)
  const logUserActivity = useCallback(
    (
      category: UserActivityLogEntry['category'],
      action: string,
      summary?: string,
      overrideEmail?: string
    ) => {
      const cleanEmail = (overrideEmail || firebaseUser?.email || '').toLowerCase().trim();
      if (!cleanEmail) return;

      const deviceInfo = parseClientDeviceInfo();
      const entry: UserActivityLogEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        category,
        action,
        ...(summary ? { summary } : {}),
        device: deviceInfo.deviceLabel,
      };

      const matchedUser = (usersRef.current || []).find(
        (u) => u && u.email && u.email.toLowerCase().trim() === cleanEmail
      );
      const targetId = matchedUser?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const nextLog = pruneActivityLog([entry, ...(matchedUser?.activityLog || [])]);

      setUsers((prev) =>
        prev.map((u) =>
          u && (u.id === targetId || (u.email || '').toLowerCase().trim() === cleanEmail)
            ? { ...u, activityLog: nextLog }
            : u
        )
      );

      if (db) {
        setDoc(
          doc(db, 'users', targetId),
          { activityLog: JSON.parse(JSON.stringify(nextLog)) },
          { merge: true }
        ).catch((err) => console.warn('Silent user activity log warning:', err));
      }
    },
    [firebaseUser?.email, parseClientDeviceInfo, pruneActivityLog]
  );

  // ================= 2-STAGE SECURITY: 4-DIGIT PERSONAL PIN =================
  const [isPinUnlocked, setIsPinUnlocked] = useState<boolean>(false);

  const hashSecurityPin = useCallback(async (email: string, pin: string): Promise<string> => {
    const cleanEmail = email.toLowerCase().trim();
    const payload = `spud-pin-v1:${cleanEmail}:${pin.trim()}`;
    try {
      if (typeof window !== 'undefined' && window.crypto?.subtle) {
        const encoded = new TextEncoder().encode(payload);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
        return Array.from(new Uint8Array(hashBuffer))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (e) {}
    // Fallback deterministic hash for non-HTTPS LAN dev environments
    let h = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fb-${(h >>> 0).toString(16)}`;
  }, []);

  // Restore session PIN unlock state only for the currently signed-in email
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cleanEmail = (firebaseUser?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      setIsPinUnlocked(false);
      return;
    }
    try {
      const unlockedFor = sessionStorage.getItem(`${LOCAL_STORAGE_PREFIX}pin_unlocked_for`);
      setIsPinUnlocked(unlockedFor === cleanEmail);
    } catch (e) {
      setIsPinUnlocked(false);
    }
  }, [firebaseUser?.email]);

  const hasSecurityPinSet = Boolean(
    currentUserRecord?.securityPinHash && currentUserRecord.securityPinHash.trim().length > 0
  );

  const setUserSecurityPin = async (newPin: string): Promise<{ success: boolean; error?: string }> => {
    const cleanPin = newPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      return { success: false, error: 'PIN must be exactly 4 digits (0-9).' };
    }
    const cleanEmail = (firebaseUser?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      return { success: false, error: 'You must be signed in to set a security PIN.' };
    }

    const pinHash = await hashSecurityPin(cleanEmail, cleanPin);
    const nowIso = new Date().toISOString();
    const matchedUser = (usersRef.current || []).find(
      (u) => u && u.email && u.email.toLowerCase().trim() === cleanEmail
    );
    const targetId = matchedUser?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const wasAlreadySet = Boolean(matchedUser?.securityPinHash);

    setUsers((prev) =>
      prev.map((u) =>
        u && (u.id === targetId || (u.email || '').toLowerCase().trim() === cleanEmail)
          ? { ...u, securityPinHash: pinHash, securityPinUpdatedAt: nowIso }
          : u
      )
    );

    if (db) {
      await setDoc(
        doc(db, 'users', targetId),
        { securityPinHash: pinHash, securityPinUpdatedAt: nowIso },
        { merge: true }
      ).catch((err) => console.warn('Could not save security PIN hash to Firestore:', err));
    }

    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(`${LOCAL_STORAGE_PREFIX}pin_unlocked_for`, cleanEmail);
      } catch (e) {}
    }
    setIsPinUnlocked(true);
    logUserActivity(
      'security',
      wasAlreadySet ? 'Changed 4-Digit Security PIN' : 'Set 4-Digit Security PIN',
      `Personal 4-digit PIN ${wasAlreadySet ? 'updated' : 'created'} for ${cleanEmail}`
    );
    return { success: true };
  };

  const verifyUserSecurityPin = async (pin: string): Promise<boolean> => {
    const cleanPin = pin.trim();
    const cleanEmail = (firebaseUser?.email || '').toLowerCase().trim();
    if (!cleanEmail || !/^\d{4}$/.test(cleanPin)) return false;

    const matchedUser = (usersRef.current || []).find(
      (u) => u && u.email && u.email.toLowerCase().trim() === cleanEmail
    );
    const storedHash = matchedUser?.securityPinHash;
    if (!storedHash) return false;

    const candidateHash = await hashSecurityPin(cleanEmail, cleanPin);
    const isValid = candidateHash === storedHash;

    if (isValid) {
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(`${LOCAL_STORAGE_PREFIX}pin_unlocked_for`, cleanEmail);
        } catch (e) {}
      }
      setIsPinUnlocked(true);
      logUserActivity('auth', 'Unlocked Back Office (4-Digit PIN)', `Stage 2 PIN verified for ${cleanEmail}`);
      return true;
    } else {
      logUserActivity('security', 'Failed 4-Digit PIN Attempt', `Incorrect PIN entered on ${cleanEmail}`);
      return false;
    }
  };

  const resetUserSecurityPin = async (userId: string) => {
    const targetUser = (users || []).find((u) => u && u.id === userId);
    if (!targetUser) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, securityPinHash: '', securityPinUpdatedAt: '' } : u
      )
    );

    if (db) {
      await setDoc(
        doc(db, 'users', userId),
        { securityPinHash: '', securityPinUpdatedAt: '' },
        { merge: true }
      ).catch((err) => console.warn('Could not reset security PIN in Firestore:', err));
    }

    logUserActivity(
      'security',
      'Reset User 4-Digit Security PIN',
      `Cleared PIN for ${targetUser.displayName || targetUser.email} (will be prompted to set a new PIN next login)`
    );
  };

  const lockBackOfficePin = useCallback(
    async (options?: { redirectHome?: boolean; reason?: string }) => {
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.removeItem(`${LOCAL_STORAGE_PREFIX}pin_unlocked_for`);
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, 'false');
        } catch (e) {}
      }
      setIsPinUnlocked(false);
      // Automatically switch Live Chat back to Offline on inactivity or manual lock
      setIsSpudOnlineState(false);

      if (db) {
        try {
          const nowIso = new Date().toISOString();
          await setDoc(
            doc(db, 'settings', 'chat_status'),
            {
              isSpudOnline: false,
              updatedAt: nowIso,
              offlineReason:
                options?.reason === 'inactivity'
                  ? 'Auto-switched offline due to inactivity'
                  : 'Back Office locked',
            },
            { merge: true }
          );
          const spudUser = (usersRef.current || []).find(
            (u) => u && (((u.email || '').toLowerCase().trim() === 'piperspud@gmail.com') || u.role === 'owner')
          );
          const spudDocId = spudUser?.id || 'user_piperspud_gmail_com';
          await setDoc(
            doc(db, 'users', spudDocId),
            { isOnline: false, status: 'offline', lastActive: nowIso },
            { merge: true }
          );
        } catch (e) {
          console.warn('Could not set chat_status offline on lock:', e);
        }
      }

      logUserActivity(
        'auth',
        options?.reason === 'inactivity' ? 'Auto-Locked Back Office (Inactivity)' : 'Locked Back Office (PIN)',
        options?.reason === 'inactivity'
          ? 'No activity detected after 30s countdown — Live Chat switched Offline & redirected to main website'
          : 'Manually locked Back Office PIN screen & switched Live Chat Offline'
      );
      if (options?.redirectHome && typeof window !== 'undefined') {
        window.location.href = '/';
      }
    },
    [logUserActivity]
  );

  const loginAdmin = async (_pass: string): Promise<boolean> => {
    // Shared quick passcode login has been disabled for security & individual audit trail accountability.
    return false;
  };

  const revokeDeviceSession = async (userId: string, deviceId: string) => {
    const targetUser = (users || []).find((u) => u && u.id === userId);
    if (!targetUser) return;

    const updatedActiveDevices = (targetUser.activeDevices || []).filter(
      (d) => d && d.deviceId !== deviceId
    );
    const existingRevoked = Array.isArray(targetUser.revokedDeviceIds) ? targetUser.revokedDeviceIds : [];
    const updatedRevoked = Array.from(new Set([...existingRevoked, deviceId])).slice(-25);

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, activeDevices: updatedActiveDevices, revokedDeviceIds: updatedRevoked }
          : u
      )
    );

    if (db) {
      await setDoc(
        doc(db, 'users', userId),
        {
          activeDevices: updatedActiveDevices,
          revokedDeviceIds: updatedRevoked,
          ...(updatedActiveDevices.length === 0 ? { isOnline: false, status: 'offline' } : {}),
        },
        { merge: true }
      ).catch((e) => console.warn('Could not revoke device session in Firestore:', e));
    }

    addNotification({
      type: 'system',
      title: 'Device Session Signed Out',
      message: `Remote sign-out sent to device (${deviceId}) for ${targetUser.displayName || targetUser.email}.`,
      actionUrl: '/admin'
    });
    logUserActivity('security', 'Remotely Signed Out Device', `${targetUser.displayName || targetUser.email} (${deviceId})`);
  };

  const revokeAllOtherDevices = async (): Promise<number> => {
    let revokedCount = 0;
    const allUsers = users || [];

    for (const u of allUsers) {
      if (!u || !u.id) continue;
      const devices = u.activeDevices || [];
      const toRevoke = devices.filter((d) => d && d.deviceId && d.deviceId !== currentDeviceId);
      if (toRevoke.length === 0) continue;

      const remaining = devices.filter((d) => d && d.deviceId === currentDeviceId);
      const existingRevoked = Array.isArray(u.revokedDeviceIds) ? u.revokedDeviceIds : [];
      const updatedRevoked = Array.from(
        new Set([...existingRevoked, ...toRevoke.map((d) => d.deviceId)])
      ).slice(-40);

      revokedCount += toRevoke.length;

      setUsers((prev) =>
        prev.map((item) =>
          item.id === u.id
            ? { ...item, activeDevices: remaining, revokedDeviceIds: updatedRevoked }
            : item
        )
      );

      if (db) {
        await setDoc(
          doc(db, 'users', u.id),
          {
            activeDevices: remaining,
            revokedDeviceIds: updatedRevoked,
            ...(remaining.length === 0 ? { isOnline: false, status: 'offline' } : {}),
          },
          { merge: true }
        ).catch((e) => console.warn('Could not revoke devices for user:', u.id, e));
      }
    }

    if (revokedCount > 0) {
      addNotification({
        type: 'system',
        title: 'All Other Devices Signed Out',
        message: `Remotely signed out ${revokedCount} other active device session(s).`,
        actionUrl: '/admin'
      });
    }

    return revokedCount;
  };

  // Register & heartbeat current device session in Firestore + auto-logout if remotely revoked
  useEffect(() => {
    if (!firebaseUser?.email || !currentDeviceId || !db) return;

    const cleanEmail = firebaseUser.email.toLowerCase().trim();
    const matchedUser = (usersRef.current || []).find(
      (u) => u && u.email && u.email.toLowerCase().trim() === cleanEmail
    );

    // If this device was remotely revoked by an admin, sign out immediately!
    if (matchedUser?.revokedDeviceIds?.includes(currentDeviceId)) {
      if (auth) {
        signOut(auth).catch(() => {});
      }
      setFirebaseUser(null);
      setIsLegacyAdminLoggedIn(false);
      setIsVisualEditMode(false);
      return;
    }

    const targetId = matchedUser?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const deviceInfo = parseClientDeviceInfo();

    const registerDeviceHeartbeat = async () => {
      if (!db || !firebaseUser?.email) return;
      const latestUser = (usersRef.current || []).find((u) => u && u.id === targetId);
      if (latestUser?.revokedDeviceIds?.includes(currentDeviceId)) return;

      const nowIso = new Date().toISOString();
      const existingDevices = latestUser?.activeDevices || [];
      const existingEntry = existingDevices.find((d) => d && d.deviceId === currentDeviceId);

      const updatedEntry: AdminDeviceSession = {
        deviceId: currentDeviceId,
        deviceLabel: deviceInfo.deviceLabel,
        deviceType: deviceInfo.deviceType,
        browser: deviceInfo.browser,
        os: deviceInfo.os,
        userEmail: cleanEmail,
        userName: firebaseUser.displayName || latestUser?.displayName || latestUser?.name || cleanEmail,
        signedInAt: existingEntry?.signedInAt || nowIso,
        lastActiveAt: nowIso,
      };

      const nextDevices = [
        updatedEntry,
        ...existingDevices.filter((d) => d && d.deviceId !== currentDeviceId),
      ].slice(0, 15);

      try {
        await setDoc(
          doc(db, 'users', targetId),
          {
            activeDevices: nextDevices,
            lastActive: nowIso,
          },
          { merge: true }
        );
      } catch (e) {
        console.warn('Device session heartbeat warning:', e);
      }
    };

    registerDeviceHeartbeat();
    const interval = window.setInterval(registerDeviceHeartbeat, 3 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [firebaseUser?.email, currentDeviceId, parseClientDeviceInfo]);

  // Real-time watcher: kick out immediately if currentDeviceId appears in revokedDeviceIds
  useEffect(() => {
    if (!firebaseUser?.email || !currentDeviceId) return;
    const cleanEmail = firebaseUser.email.toLowerCase().trim();
    const matchedUser = (users || []).find(
      (u) => u && u.email && u.email.toLowerCase().trim() === cleanEmail
    );
    if (matchedUser?.revokedDeviceIds?.includes(currentDeviceId)) {
      if (auth) {
        signOut(auth).catch(() => {});
      }
      setFirebaseUser(null);
      setIsLegacyAdminLoggedIn(false);
      setIsVisualEditMode(false);
      if (typeof window !== 'undefined') {
        try {
          const freshDevId = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}device_id`, freshDevId);
          setCurrentDeviceId(freshDevId);
        } catch (e) {}
        alert('This device was remotely signed out from Admin Team & Security.');
      }
    }
  }, [users, firebaseUser?.email, currentDeviceId]);

  const logoutAdmin = async () => {
    try {
      const cleanEmail = firebaseUser?.email ? firebaseUser.email.toLowerCase().trim() : '';
      const existingUser = (users || []).find(u => u && u.email && u.email.toLowerCase() === cleanEmail);
      const targetId = existingUser?.id || (cleanEmail ? `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}` : '');

      if (targetId && db) {
        try {
          const remainingDevices = (existingUser?.activeDevices || []).filter(
            (d) => d && d.deviceId !== currentDeviceId
          );
          const deviceInfo = parseClientDeviceInfo();
          const logoutEntry: UserActivityLogEntry = {
            id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toISOString(),
            category: 'auth',
            action: 'Signed Out',
            summary: `Signed out from ${deviceInfo.deviceLabel}`,
            device: deviceInfo.deviceLabel,
          };
          const nextLog = pruneActivityLog([logoutEntry, ...(existingUser?.activityLog || [])]);
          await setDoc(doc(db, 'users', targetId), {
            isOnline: remainingDevices.length > 0,
            status: remainingDevices.length > 0 ? 'online' : 'offline',
            lastActive: new Date().toISOString(),
            activeDevices: remainingDevices,
            activityLog: JSON.parse(JSON.stringify(nextLog))
          }, { merge: true });
        } catch (e) {
          console.warn('Could not set user offline in Firestore on logout:', e);
        }
      }

      // Check whether any other admin or owner is currently online
      const otherOnlineUsers = (users || []).filter(u => {
        if (!u || !u.isOnline) return false;
        if (targetId && u.id === targetId) return false;
        if (cleanEmail && u.email && u.email.toLowerCase().trim() === cleanEmail) return false;
        return true;
      });

      // If nobody else is logged in/online, or if primary owner/spud logs out, switch chat status to offline
      if (otherOnlineUsers.length === 0 || cleanEmail === 'piperspud@gmail.com') {
        setIsSpudOnlineState(false);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, 'false');
          } catch (e) {}
        }
        if (db) {
          try {
            await setDoc(doc(db, 'settings', 'chat_status'), { 
              isSpudOnline: false, 
              updatedAt: new Date().toISOString(),
              offlineReason: 'All admins logged out'
            }, { merge: true });
          } catch (e) {
            console.warn('Could not set chat_status offline in Firestore on logout:', e);
          }
        }
      }

      if (auth && firebaseUser) {
        try {
          await signOut(auth);
        } catch (e) {
          console.warn('Sign out warning:', e);
        }
      }
    } finally {
      setFirebaseUser(null);
      setIsLegacyAdminLoggedIn(false);
      setIsPinUnlocked(false);
      setIsVisualEditMode(false);
      setActiveSeoDrawerPageId(null);
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}admin`);
          sessionStorage.removeItem(`${LOCAL_STORAGE_PREFIX}pin_unlocked_for`);
        } catch (e) {}
      }
    }
  };

  const toggleVisualEditMode = () => {
    if (!isAdminLoggedIn) return;
    setIsVisualEditMode(prev => !prev);
  };

  const updateCmsBlock = (
    id: string, 
    content: string, 
    altText?: string, 
    imageUrl?: string, 
    tag?: EditableCmsBlock['tag'],
    linkUrl?: string,
    buttonColor?: string,
    imageFit?: EditableCmsBlock['imageFit'],
    imagePositionX?: number,
    imagePositionY?: number,
    imageScale?: number
  ) => {
    let updatedBlock: EditableCmsBlock | null = null;
    setCmsBlocks(prev => {
      const exists = prev.find(b => b.id === id);
      if (exists) {
        return prev.map(b => {
          if (b.id === id) {
            updatedBlock = { 
              ...b, 
              content, 
              altText: altText !== undefined ? altText : b.altText, 
              imageUrl: imageUrl !== undefined ? imageUrl : b.imageUrl, 
              tag: tag || b.tag,
              linkUrl: linkUrl !== undefined ? linkUrl : b.linkUrl,
              buttonColor: buttonColor !== undefined ? buttonColor : b.buttonColor,
              imageFit: imageFit !== undefined ? imageFit : b.imageFit,
              imagePositionX: imagePositionX !== undefined ? imagePositionX : b.imagePositionX,
              imagePositionY: imagePositionY !== undefined ? imagePositionY : b.imagePositionY,
              imageScale: imageScale !== undefined ? imageScale : b.imageScale,
              lastUpdated: new Date().toISOString() 
            };
            return updatedBlock;
          }
          return b;
        });
      } else {
        updatedBlock = {
          id,
          page: 'home',
          section: 'custom',
          tag: tag || 'p',
          label: id,
          content,
          altText,
          imageUrl,
          linkUrl,
          buttonColor,
          imageFit: imageFit || 'cover',
          imagePositionX: imagePositionX !== undefined ? imagePositionX : 50,
          imagePositionY: imagePositionY !== undefined ? imagePositionY : 50,
          imageScale: imageScale !== undefined ? imageScale : 1.0,
          lastUpdated: new Date().toISOString()
        };
        return [...prev, updatedBlock];
      }
    });

    if (updatedBlock) {
      syncToFirestore('cms_blocks', id, updatedBlock);

      // Automatically sync attire record if attire photo or dress-name was edited via CMS
      if (id.startsWith('tartan-') && (id.endsWith('-dress-name') || id.endsWith('-photo')) && content) {
        const attireId = id.replace('tartan-', '').replace('-dress-name', '').replace('-photo', '');
        if (attireId) {
          updateAttire(attireId, { name: content.trim() });
        }
      }
    }
  };

  const getCmsContent = (id: string, defaultVal: string): string => {
    const block = Array.isArray(cmsBlocks) ? cmsBlocks.find(b => b && b.id === id) : undefined;
    return (block && block.content !== undefined) ? block.content : defaultVal;
  };

  // Service Management Handlers
  const createService = async (serviceData: Omit<ServicePackage, 'id'>) => {
    const newService: ServicePackage = {
      ...serviceData,
      id: `srv-${Date.now()}`,
      isCustom: true,
      createdAt: new Date().toISOString()
    };
    const updated = [newService, ...services];
    setServices(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}services`, JSON.stringify(updated));
    }
    if (db) {
      try {
        await setDoc(doc(db, 'services', newService.id), newService);
      } catch (e) {
        console.warn('Firestore createService warning:', e);
      }
    }
    logUserActivity('pricing', 'Created Service Package', `${newService.title}${newService.basePrice !== undefined ? ` (£${newService.basePrice})` : ''}`);
    addNotification({
      type: 'system',
      title: 'New Service Created',
      message: `Package "${newService.title}" has been published.`,
      actionUrl: `/services/${newService.slug}`
    });
  };

  const updateService = async (id: string, updates: Partial<ServicePackage>) => {
    const updated = services.map(s => s.id === id ? { ...s, ...updates } : s);
    setServices(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}services`, JSON.stringify(updated));
    }
    if (db) {
      try {
        const target = updated.find(s => s.id === id);
        if (target) {
          await setDoc(doc(db, 'services', id), target, { merge: true });
        }
      } catch (e) {
        console.warn('Firestore updateService warning:', e);
      }
    }
    const updatedSrv = updated.find(s => s.id === id);
    logUserActivity('pricing', 'Updated Service / Price', `${updatedSrv?.title || id}${updates.basePrice !== undefined ? ` (£${updates.basePrice})` : ''}`);
    addNotification({
      type: 'system',
      title: 'Service Updated',
      message: `Package details updated successfully.`,
      actionUrl: '/admin'
    });
  };

  const deleteService = async (id: string) => {
    const updated = services.filter(s => s.id !== id);
    setServices(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}services`, JSON.stringify(updated));
    }
    if (db) {
      try {
        await deleteDoc(doc(db, 'services', id));
      } catch (e) {
        console.warn('Firestore deleteService warning:', e);
      }
    }
    logUserActivity('pricing', 'Deleted Service Package', `Service #${id}`);
    addNotification({
      type: 'system',
      title: 'Service Removed',
      message: `Service package has been deleted.`,
      actionUrl: '/admin'
    });
  };

  const getServiceBySlug = (slug: string): ServicePackage | undefined => {
    return services.find(s => s.slug === slug || s.id === slug);
  };

  // Booking handlers
  const createBooking = (newBookingData: Omit<BookingEvent, 'id' | 'createdAt' | 'status' | 'brevoEmailSent'>) => {
    const id = `spud-bk-${Date.now().toString().slice(-4)}`;
    const nowIso = new Date().toISOString();
    
    const initialAudit: BookingAuditEntry = {
      id: `audit-${Date.now()}-0`,
      timestamp: nowIso,
      action: 'Provisional Booking Requested',
      actor: `${newBookingData.clientName} (Website Booking Form)`,
      source: 'user',
      details: `${newBookingData.eventType} on ${newBookingData.date} at ${newBookingData.venueName} (${newBookingData.timeSlot}). Requested Tunes: ${(newBookingData.specialTunes || []).join(', ') || 'Standard Selection'}. Preferred contact: ${newBookingData.preferredContactMethod || 'Email'}.`,
      type: 'system'
    };

    const isNonBooking = newBookingData.entryType && newBookingData.entryType !== 'booking';
    const initialStatus: BookingStatus = isNonBooking ? 'deposit_paid' : 'pending';

    const newBooking: BookingEvent = {
      ...newBookingData,
      id,
      entryType: newBookingData.entryType || 'booking',
      status: initialStatus,
      createdAt: nowIso,
      brevoEmailSent: false,
      brevoEmailHistory: [],
      auditTrail: [initialAudit],
      messages: [],
      travelWaived: false,
      customSurcharge: 0,
      discountAmount: 0,
      basePackagePrice: newBookingData.estimatedPrice - (newBookingData.travelExpense || 0)
    };

    setBookings(prev => [newBooking, ...prev]);
    syncToFirestore('bookings', id, newBooking);

    // Dispatch background Brevo email notification
    try {
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'booking_created',
            booking: newBooking
          })
        }).catch(err => console.warn('Background Brevo notify error:', err));
      }
    } catch (e) {
      console.warn(e);
    }

    // Trigger notification for Spud
    addNotification({
      type: 'booking_request',
      title: 'New Provisional Booking Request',
      message: `${newBooking.clientName} requested ${newBooking.eventType} on ${newBooking.date} at ${newBooking.venueName}.`,
      actionUrl: '/admin/bookings',
      relatedId: id
    });

    return newBooking;
  };

  const updateBooking = async (id: string, updates: Partial<BookingEvent>) => {
    let targetBooking: BookingEvent | null = null;
    setBookings(prev => {
      return prev.map(b => {
        if (b.id === id) {
          targetBooking = { ...b, ...updates };
          return targetBooking;
        }
        return b;
      });
    });
    if (targetBooking) {
      await syncToFirestore('bookings', id, targetBooking);
      const bkRef = targetBooking as BookingEvent;
      logUserActivity(
        'booking',
        updates.estimatedPrice !== undefined || updates.basePackagePrice !== undefined
          ? 'Updated Booking Price / Details'
          : 'Updated Booking',
        `${bkRef.clientName} (${bkRef.date})${updates.estimatedPrice !== undefined ? ` — £${updates.estimatedPrice}` : ''}`
      );
    }
  };

  const getCurrentAdminAuditActor = (): string => {
    const roleLabel =
      currentUserRole === 'developer'
        ? 'Developer / Admin'
        : currentUserRole === 'owner'
        ? 'Owner / Admin'
        : currentUserRole === 'editor'
        ? 'Editor / Admin'
        : 'Admin';
    const rawName = (firebaseUser?.displayName || firebaseUser?.email || '').trim();
    if (rawName) {
      return `${rawName} (${roleLabel})`;
    }
    return `Spud The Piper (${roleLabel})`;
  };

  const addBookingAudit = async (
    id: string, 
    action: string, 
    actor?: string, 
    details?: string, 
    type: BookingAuditEntry['type'] = 'system',
    source: BookingAuditEntry['source'] = 'admin'
  ) => {
    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      actor: actor || getCurrentAdminAuditActor(),
      source,
      details,
      type
    };

    let targetBooking: BookingEvent | null = null;
    setBookings(prev => {
      return prev.map(b => {
        if (b.id === id) {
          const currentAudit = b.auditTrail || [];
          targetBooking = {
            ...b,
            auditTrail: [auditEntry, ...currentAudit]
          };
          return targetBooking;
        }
        return b;
      });
    });

    if (targetBooking) {
      await syncToFirestore('bookings', id, targetBooking);
    }
  };

  const sendBookingMessage = async (
    id: string, 
    msg: { body: string; subject?: string; channel?: 'email' | 'chat'; senderName?: string }
  ): Promise<{ success: boolean; error?: string }> => {
    const bk = bookings.find(b => b.id === id);
    if (!bk) return { success: false, error: 'Booking not found' };

    const newMsg: BookingMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      sender: 'spud',
      senderName: msg.senderName || 'Spud The Piper',
      channel: msg.channel || 'email',
      subject: msg.subject || `Message regarding your ${bk.eventType} booking with Spud the Piper`,
      body: msg.body,
      status: 'sent'
    };

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: `Email Message Sent to ${bk.clientName}`,
      actor: getCurrentAdminAuditActor(),
      source: 'admin',
      details: `Subject: "${newMsg.subject}" • Body preview: "${msg.body.slice(0, 100)}${msg.body.length > 100 ? '...' : ''}"`,
      type: 'message_sent'
    };

    let updatedBooking: BookingEvent | null = null;
    setBookings(prev => {
      return prev.map(b => {
        if (b.id === id) {
          const currentMsgs = b.messages || [];
          const currentAudit = b.auditTrail || [];
          updatedBooking = {
            ...b,
            messages: [...currentMsgs, newMsg],
            auditTrail: [auditEntry, ...currentAudit]
          };
          return updatedBooking;
        }
        return b;
      });
    });

    if (updatedBooking) {
      await syncToFirestore('bookings', id, updatedBooking);
      logUserActivity('messages', 'Sent Booking Email to Client', `${bk.clientName} (${bk.date})`);
    }

    // Send actual transactional email via Brevo
    try {
      if (typeof window !== 'undefined') {
        await fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'inquiry_reply',
            to: bk.clientEmail,
            name: bk.clientName,
            subject: newMsg.subject,
            replyMessage: msg.body,
            eventType: bk.eventType,
            eventDate: bk.date
          })
        });
      }
      return { success: true };
    } catch (e: any) {
      console.error('Error dispatching message via Brevo:', e);
      return { success: true };
    }
  };

  const approveBooking = async (id: string, customOptions?: { note?: string; updates?: Partial<BookingEvent> }) => {
    const paypalLink = `https://spudthepiper.com/pay?id=${id}`;
    const rawBk = (bookings || []).find(b => b.id === id);
    if (!rawBk) return;
    const existingBk = customOptions?.updates ? { ...rawBk, ...customOptions.updates } : rawBk;

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: 'Booking Request Approved',
      actor: getCurrentAdminAuditActor(),
      source: 'admin',
      details: `Approved date ${existingBk.date || ''}. Official Brevo invoice & PayPal deposit link (£${existingBk.depositAmount || 100}) dispatched to client.${customOptions?.note ? ` Admin Note: "${customOptions.note}"` : ''}`,
      type: 'status_change'
    };

    const history = existingBk.brevoEmailHistory || [];
    const currentAudit = existingBk.auditTrail || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      status: 'approved' as BookingStatus,
      approvedAt: new Date().toISOString(),
      brevoEmailSent: true,
      auditTrail: [auditEntry, ...currentAudit],
      brevoEmailHistory: [
        ...history,
        {
          type: 'Booking Approved & PayPal Deposit Link (via Brevo)',
          sentAt: new Date().toISOString(),
          status: 'delivered',
          paypalLink
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Approved Booking', `${existingBk.clientName} (${existingBk.date}) — £${existingBk.estimatedPrice || 0}`);

    // Dispatch live transactional email via Brevo
    try {
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'booking_approved',
            booking: updatedBooking,
            paypalLink,
            replyMessage: customOptions?.note
          })
        }).catch(err => console.warn('Live Brevo dispatch warning:', err));
      }
    } catch (e) {
      console.warn(e);
    }

    setActiveBrevoEmail({
      isOpen: true,
      recipientName: updatedBooking.clientName,
      recipientEmail: updatedBooking.clientEmail,
      booking: updatedBooking,
      paypalLink
    });

    addNotification({
      type: 'booking_request',
      title: 'Booking Approved & Brevo Email Sent',
      message: `Brevo email sent to ${updatedBooking.clientName} with £${updatedBooking.depositAmount} PayPal deposit payment link.`,
      actionUrl: '/admin/bookings',
      relatedId: id
    });
  };

  const resendApprovalEmail = async (idOrBooking: string | BookingEvent): Promise<{ success: boolean; error?: string; sendCount?: number }> => {
    const id = typeof idOrBooking === 'string' ? idOrBooking : idOrBooking.id;
    const existingBk = (bookings || []).find(b => b.id === id) || (typeof idOrBooking !== 'string' ? idOrBooking : activeBrevoEmail?.booking);
    if (!existingBk) {
      console.error('[resendApprovalEmail] No booking found for id:', id);
      return { success: false, error: 'Booking record not found in system' };
    }

    const nowIso = new Date().toISOString();
    const formattedNow = new Date().toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const paypalLink = `https://spudthepiper.com/pay?id=${existingBk.id}`;
    const previousHistory = existingBk.brevoEmailHistory || [];
    
    // Calculate send count: initial approval is #1, each subsequent resend is #2, #3, etc.
    const previousApprovalSends = previousHistory.filter(h => 
      h.type.toLowerCase().includes('approv') || h.type.toLowerCase().includes('deposit link')
    ).length;
    const sendCount = Math.max(2, previousApprovalSends + 1);

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: nowIso,
      action: `Brevo Approval Email Resent (Send #${sendCount})`,
      actor: getCurrentAdminAuditActor(),
      source: 'admin',
      details: `Second / additional approval email (Send #${sendCount}) time-stamped and dispatched to ${existingBk.clientName} (${existingBk.clientEmail}) with £${existingBk.depositAmount || 100} PayPal deposit link and admin copy on ${formattedNow}.`,
      type: 'message_sent'
    };

    const currentAudit = existingBk.auditTrail || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      brevoEmailSent: true,
      auditTrail: [auditEntry, ...currentAudit],
      brevoEmailHistory: [
        ...previousHistory,
        {
          type: `Booking Approval Resent (Send #${sendCount})`,
          sentAt: nowIso,
          status: 'delivered',
          paypalLink
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Resent Approval Email', `${existingBk.clientName} (${existingBk.date}) — Send #${sendCount}`);

    // Keep activeBrevoEmail preview in sync if currently open
    setActiveBrevoEmail(prev => {
      if (prev && prev.booking?.id === id) {
        return {
          ...prev,
          booking: updatedBooking,
          paypalLink
        };
      }
      return prev;
    });

    // Dispatch live transactional email via Brevo
    try {
      if (typeof window !== 'undefined') {
        const res = await fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'booking_approved',
            booking: updatedBooking,
            paypalLink,
            replyMessage: `[Resend #${sendCount}] Official booking approval & PayPal deposit reminder.`
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          console.warn('Brevo resend response error:', errData);
        }
      }
    } catch (e: any) {
      console.warn('Error during Brevo resend dispatch:', e);
      return { success: false, error: e?.message || 'Network error during resend' };
    }

    addNotification({
      type: 'booking_request',
      title: `Brevo Approval Resent (Send #${sendCount})`,
      message: `Successfully resent official booking approval & deposit link to ${existingBk.clientName} on ${formattedNow}.`,
      actionUrl: '/admin/bookings',
      relatedId: id
    });

    return { success: true, sendCount };
  };

  const rejectBooking = async (id: string, reason?: string, sendEmail: boolean = false) => {
    const existingBk = (bookings || []).find(b => b.id === id);
    if (!existingBk) return;

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: 'Booking Request Declined',
      actor: getCurrentAdminAuditActor(),
      source: 'admin',
      details: reason ? `Reason: "${reason}"` : 'Declined availability in diary.',
      type: 'status_change'
    };

    const currentAudit = existingBk.auditTrail || [];
    const updatedBooking: BookingEvent = { 
      ...existingBk, 
      status: 'cancelled' as BookingStatus,
      declineReason: reason || existingBk.declineReason,
      auditTrail: [auditEntry, ...currentAudit]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Declined Booking', `${existingBk.clientName} (${existingBk.date})${reason ? ` — "${reason}"` : ''}`);

    if (sendEmail && reason) {
      try {
        if (typeof window !== 'undefined') {
          fetch('/api/brevo/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'inquiry_reply',
              to: existingBk.clientEmail,
              name: existingBk.clientName,
              subject: `Update regarding your ${existingBk.eventType} booking request on ${existingBk.date}`,
              replyMessage: `Thank you for inquiring with Spud the Piper for your event on ${existingBk.date}. Unfortunately, Callum is unable to accept this booking request due to: ${reason}.\n\nWe wish you all the very best with your celebration!`,
              eventType: existingBk.eventType,
              eventDate: existingBk.date
            })
          }).catch(err => console.warn('Brevo decline email warning:', err));
        }
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const revertDeclinedBooking = async (id: string) => {
    const existingBk = (bookings || []).find(b => b.id === id);
    if (!existingBk) return;

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: 'Declined Request Reverted to Pending',
      actor: getCurrentAdminAuditActor(),
      source: 'admin',
      details: 'Accidental decline reversed — booking returned to Pending Approval queue.',
      type: 'status_change'
    };

    const currentAudit = existingBk.auditTrail || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      status: 'pending' as BookingStatus,
      declineReason: undefined,
      auditTrail: [auditEntry, ...currentAudit]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, JSON.parse(JSON.stringify(updatedBooking)));
    logUserActivity('booking', 'Reverted Declined Booking to Pending', `${existingBk.clientName} (${existingBk.date})`);

    addNotification({
      type: 'booking_request',
      title: 'Declined Booking Reverted to Pending',
      message: `${existingBk.clientName} (${existingBk.date}) has been moved back to Pending Approval.`,
      actionUrl: '/admin/bookings'
    });
  };

  const reinstateAndApproveBooking = async (
    id: string,
    options?: { sendApologyEmail?: boolean; includePaymentLink?: boolean; customNote?: string }
  ): Promise<{ success: boolean; emailSent: boolean }> => {
    const existingBk = (bookings || []).find(b => b.id === id);
    if (!existingBk) return { success: false, emailSent: false };

    const sendApologyEmail = options?.sendApologyEmail !== false;
    const includePaymentLink = Boolean(options?.includePaymentLink);
    const customNote = (options?.customNote || '').trim();

    const nowIso = new Date().toISOString();
    const auditEntries: BookingAuditEntry[] = [
      {
        id: `audit-${Date.now()}`,
        timestamp: nowIso,
        action: 'Reinstated & Approved (Accidental Decline Corrected)',
        actor: getCurrentAdminAuditActor(),
        source: 'admin',
        details: sendApologyEmail
          ? `Booking reinstated, approved, added to calendar, and apology/confirmation email dispatched to ${existingBk.clientEmail}.${customNote ? ` Note: "${customNote}"` : ''}`
          : `Booking reinstated, approved, and added to calendar (no email sent).`,
        type: 'status_change'
      }
    ];

    const currentAudit = existingBk.auditTrail || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      status: 'approved' as BookingStatus,
      declineReason: undefined,
      brevoEmailSent: sendApologyEmail ? true : existingBk.brevoEmailSent,
      auditTrail: [...auditEntries, ...currentAudit]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, JSON.parse(JSON.stringify(updatedBooking)));
    logUserActivity('booking', 'Reinstated & Approved Declined Booking', `${existingBk.clientName} (${existingBk.date})`);

    let emailSent = false;
    if (sendApologyEmail && existingBk.clientEmail && typeof window !== 'undefined') {
      try {
        const origin = window.location.origin || 'https://spudthepiper.com';
        const paymentUrl = includePaymentLink ? `${origin}/pay?id=${encodeURIComponent(existingBk.id)}` : undefined;
        const res = await fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'booking_reinstated_apology',
            booking: updatedBooking,
            paypalLink: paymentUrl,
            replyMessage: customNote || undefined,
          })
        });
        emailSent = res.ok;
      } catch (err) {
        console.warn('Brevo apology & reinstatement email warning:', err);
      }
    }

    addNotification({
      type: 'booking_request',
      title: 'Booking Reinstated & Approved',
      message: sendApologyEmail
        ? `${existingBk.clientName} (${existingBk.date}) is now approved, added to the calendar, and sent an apology & confirmation email.`
        : `${existingBk.clientName} (${existingBk.date}) is now approved and added to the calendar.`,
      actionUrl: '/admin/bookings'
    });

    return { success: true, emailSent };
  };

  const markDepositPaid = async (
    id: string, 
    paypalOrderId: string = `TX-${Date.now().toString().slice(-6)}`,
    options?: { method?: string; notes?: string; depositAmount?: number; sendEmail?: boolean }
  ) => {
    const existingBk = bookings.find(b => b.id === id);
    if (!existingBk) return;

    const nowIso = new Date().toISOString();
    const depositAmt = options?.depositAmount ?? (existingBk.depositAmount || 100);
    const totalEst = existingBk.estimatedPrice || depositAmt;
    const remainingBal = Math.max(0, totalEst - depositAmt);
    const method = options?.method || 'PayPal';
    
    // Compute day before event as balance due date
    let balanceDueDate = '';
    if (existingBk?.date) {
      try {
        const d = new Date(existingBk.date);
        d.setDate(d.getDate() - 1);
        balanceDueDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      } catch (e) {}
    }

    const paidDateFormatted = new Date(nowIso).toLocaleString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    const isManual = method !== 'PayPal';
    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: nowIso,
      action: isManual ? `Manual Deposit Recorded (${method}) & Locked` : 'PayPal Deposit Confirmed & Locked',
      actor: isManual ? 'Spud The Piper (Admin)' : 'PayPal Gateway / Admin Confirmation',
      details: `Deposit of £${depositAmt}.00 paid via ${method} on ${paidDateFormatted}. Ref: #${paypalOrderId}.${options?.notes ? ` Notes: "${options.notes}"` : ''} Remaining Balance: £${remainingBal}.00 (Due 1 day prior to event: ${balanceDueDate || 'Day before'}). Event date officially LOCKED in diary.`,
      type: 'status_change'
    };

    const history = existingBk?.brevoEmailHistory || [];
    const currentAudit = existingBk?.auditTrail || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      status: 'deposit_paid' as BookingStatus,
      depositPaidAt: nowIso,
      depositAmountPaid: depositAmt,
      depositPaymentMethod: method,
      paypalOrderId,
      remainingBalance: remainingBal,
      remainingBalancePaid: remainingBal === 0,
      balanceDueDate,
      auditTrail: [auditEntry, ...currentAudit],
      brevoEmailHistory: [
        ...history,
        {
          type: isManual ? `Manual Deposit (${method}) Confirmed & Official Receipt (via Brevo)` : 'Deposit Confirmed & Official Receipt (via Brevo)',
          sentAt: nowIso,
          status: 'delivered'
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Recorded Deposit Paid', `${existingBk.clientName} (${existingBk.date}) — £${depositAmt} via ${method}`);

    // Dispatch live deposit confirmation email to client via Brevo with payment link for remainder (unless explicitly opted out)
    if (options?.sendEmail !== false) {
      try {
        if (typeof window !== 'undefined') {
          fetch('/api/brevo/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'deposit_received',
              booking: updatedBooking
            })
          }).catch(err => console.warn('Brevo receipt dispatch warning:', err));
        }
      } catch (e) {
        console.warn(e);
      }
    }

    addNotification({
      type: 'deposit_paid',
      title: `${method} Deposit Paid: £${depositAmt}.00`,
      message: `${existingBk.clientName} paid £${depositAmt} deposit via ${method} on ${paidDateFormatted}. Remaining balance: £${remainingBal}.00. Booking is CONFIRMED!`,
      actionUrl: '/admin/bookings',
      relatedId: id
    });
  };

  const markRemainingBalancePaid = async (
    id: string, 
    options?: { transactionId?: string; method?: string; notes?: string }
  ) => {
    const existingBk = (bookings || []).find(b => b.id === id);
    if (!existingBk) return;

    const nowIso = new Date().toISOString();
    const remainingAmt = existingBk.remainingBalance !== undefined 
      ? existingBk.remainingBalance 
      : Math.max(0, existingBk.estimatedPrice - existingBk.depositAmount);
    const txId = options?.transactionId || `BAL-TX-${Date.now().toString().slice(-6)}`;
    const method = options?.method || 'PayPal';

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: nowIso,
      action: 'Remaining Balance Paid in Full',
      actor: 'Spud The Piper (Admin)',
      details: `Remaining balance of £${remainingAmt}.00 marked as PAID via ${method}. Transaction Ref: #${txId}.${options?.notes ? ` Notes: "${options.notes}"` : ''} Booking is 100% fully settled.`,
      type: 'status_change'
    };

    const currentAudit = existingBk.auditTrail || [];
    const history = existingBk.brevoEmailHistory || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      remainingBalance: 0,
      remainingBalancePaid: true,
      remainingBalancePaidAt: nowIso,
      remainingBalancePaymentMethod: method,
      remainingBalanceTransactionId: txId,
      auditTrail: [auditEntry, ...currentAudit],
      brevoEmailHistory: [
        ...history,
        {
          type: 'Full Balance Settlement Receipt (via Brevo)',
          sentAt: nowIso,
          status: 'delivered'
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Marked Remaining Balance Paid', `${existingBk.clientName} (${existingBk.date}) — £${remainingAmt} via ${method}`);

    // Dispatch full settlement receipt email to client via Brevo
    try {
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'balance_paid_receipt',
            booking: updatedBooking
          })
        }).catch(err => console.warn('Brevo balance receipt dispatch error:', err));
      }
    } catch (e) {
      console.warn(e);
    }

    addNotification({
      type: 'system',
      title: 'Remaining Balance Settled',
      message: `${existingBk.clientName} balance of £${remainingAmt}.00 settled in full for event on ${existingBk.date}.`,
      actionUrl: '/admin/bookings',
      relatedId: id
    });
  };

  const sendSevenDayReminder = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const existingBk = bookings.find(b => b.id === id);
    if (!existingBk) return { success: false, error: 'Booking not found' };

    const nowIso = new Date().toISOString();
    const remainingAmt = existingBk.remainingBalance !== undefined 
      ? existingBk.remainingBalance 
      : Math.max(0, existingBk.estimatedPrice - existingBk.depositAmount);

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: nowIso,
      action: '7-Day Event & Balance Reminder Dispatched',
      actor: 'System Reminder Engine / Spud The Piper',
      details: `7-Day reminder dispatched to client (${existingBk.clientEmail}) with PayPal balance link (£${remainingAmt}.00) & gig notification email sent to Spud.`,
      type: 'message_sent'
    };

    const currentAudit = existingBk.auditTrail || [];
    const history = existingBk.brevoEmailHistory || [];
    const updatedBooking: BookingEvent = {
      ...existingBk,
      sevenDayReminderSent: true,
      sevenDayReminderSentAt: nowIso,
      spudSevenDayAlertSent: true,
      spudSevenDayAlertSentAt: nowIso,
      auditTrail: [auditEntry, ...currentAudit],
      brevoEmailHistory: [
        ...history,
        {
          type: '7-Day Client Balance Reminder (via Brevo)',
          sentAt: nowIso,
          status: 'delivered'
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking : b));
    await syncToFirestore('bookings', id, updatedBooking);
    logUserActivity('booking', 'Sent 7-Day Balance Reminder', `${existingBk.clientName} (${existingBk.date})`);

    // Dispatch Brevo email to client if balance is unpaid
    if (!existingBk.remainingBalancePaid && remainingAmt > 0) {
      try {
        if (typeof window !== 'undefined') {
          fetch('/api/brevo/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'client_balance_reminder_7day',
              booking: updatedBooking
            })
          }).catch(err => console.warn('Brevo 7-day client reminder error:', err));
        }
      } catch (e) {}
    }

    // Dispatch 7-day alert to Spud
    try {
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'admin_event_reminder_7day',
            booking: updatedBooking
          })
        }).catch(err => console.warn('Brevo 7-day spud alert error:', err));
      }
    } catch (e) {}

    addNotification({
      type: 'gig_reminder',
      title: `⏰ 7-Day Event Alert: ${existingBk.clientName}`,
      message: `Event on ${existingBk.date} at ${existingBk.venueName} is in 7 days! Balance status: ${existingBk.remainingBalancePaid ? 'Paid' : `£${remainingAmt} Outstanding`}.`,
      actionUrl: '/admin/diary',
      relatedId: id
    });

    return { success: true };
  };

  const sendOneDayReminder = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const existingBk = (bookings || []).find(b => b.id === id);
    if (!existingBk) return { success: false, error: 'Booking not found' };

    const nowIso = new Date().toISOString();
    const remainingAmt = existingBk.remainingBalance !== undefined 
      ? existingBk.remainingBalance 
      : Math.max(0, existingBk.estimatedPrice - existingBk.depositAmount);

    const auditEntry: BookingAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: nowIso,
      action: '1-Day Final Gig Alert & Briefing Dispatched',
      actor: 'System Reminder Engine / Spud The Piper',
      details: `Urgent day-before briefing email sent to Spud for tomorrow's performance at ${existingBk.venueName}.${!existingBk.remainingBalancePaid ? ` Final balance notice sent to client (£${remainingAmt}.00).` : ''}`,
      type: 'message_sent'
    };

    const currentAudit1 = existingBk.auditTrail || [];
    const history1 = existingBk.brevoEmailHistory || [];
    const updatedBooking1: BookingEvent = {
      ...existingBk,
      oneDayReminderSent: true,
      oneDayReminderSentAt: nowIso,
      spudOneDayAlertSent: true,
      spudOneDayAlertSentAt: nowIso,
      auditTrail: [auditEntry, ...currentAudit1],
      brevoEmailHistory: [
        ...history1,
        {
          type: '1-Day Gig Briefing & Reminder (via Brevo)',
          sentAt: nowIso,
          status: 'delivered'
        }
      ]
    };

    setBookings(prev => prev.map(b => b.id === id ? updatedBooking1 : b));
    await syncToFirestore('bookings', id, updatedBooking1);

    // Dispatch urgent 1-day alert to Spud
    try {
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'admin_event_reminder_1day',
            booking: updatedBooking1
          })
        }).catch(err => console.warn('Brevo 1-day spud alert error:', err));
      }
    } catch (e) {}

    // Dispatch final balance notice to client if unpaid
    if (!existingBk.remainingBalancePaid && remainingAmt > 0) {
      try {
        if (typeof window !== 'undefined') {
          fetch('/api/brevo/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'client_balance_reminder_1day',
              booking: updatedBooking1
            })
          }).catch(err => console.warn('Brevo 1-day client reminder error:', err));
        }
      } catch (e) {}
    }

    addNotification({
      type: 'gig_reminder',
      title: `🚨 GIG TOMORROW: ${existingBk.clientName}`,
      message: `Performance tomorrow at ${existingBk.venueName} (${existingBk.timeSlot}) in ${existingBk.tartanChoice}.`,
      actionUrl: '/admin/diary',
      relatedId: id
    });

    return { success: true };
  };

  // Automated Watchdog Effect for 7-Day & 1-Day Reminders
  useEffect(() => {
    if (!bookings || bookings.length === 0) return;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    bookings.forEach(bk => {
      if (bk.status !== 'deposit_paid' || !bk.date) return;

      const eventDate = new Date(bk.date);
      const todayDate = new Date(todayStr);
      const diffTime = eventDate.getTime() - todayDate.getTime();
      const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // 7-day reminder check (for events between 2 and 7 days away)
      if (daysUntil <= 7 && daysUntil >= 2 && !bk.sevenDayReminderSent && !bk.remainingBalancePaid) {
        sendSevenDayReminder(bk.id).catch(err => console.warn('Auto 7-day reminder error:', err));
      }

      // 1-day (tomorrow/day before) reminder check (for events 1 day away or today)
      if (daysUntil <= 1 && daysUntil >= 0 && !bk.oneDayReminderSent) {
        sendOneDayReminder(bk.id).catch(err => console.warn('Auto 1-day reminder error:', err));
      }
    });
  }, [bookings.length]);

  const deleteBooking = async (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
    await deleteFromFirestore('bookings', id);
    logUserActivity('booking', 'Deleted Booking', `Booking #${id}`);
  };

  // Google Calendar Live Sync handlers
  const syncGoogleCalendar = useCallback(async (force = false) => {
    setIsGoogleCalendarLoading(true);
    setGoogleCalendarError(null);
    try {
      const queryParam = force ? '?refresh=true' : '';
      const res = await fetch(`/api/calendar/google-events${queryParam}`);
      if (!res.ok) {
        throw new Error(`Google Calendar sync returned status ${res.status}`);
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.events)) {
        setGoogleCalendarEvents(data.events);
        const syncTime = data.syncedAt || new Date().toISOString();
        setLastGoogleCalendarSync(syncTime);
        if (typeof window !== 'undefined') {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gcal_events`, JSON.stringify(data.events));
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gcal_last_sync`, syncTime);
        }
      } else {
        throw new Error(data.error || 'Failed to parse Google Calendar data');
      }
    } catch (err: any) {
      console.warn('[Google Calendar Sync Error]:', err.message);
      setGoogleCalendarError(err.message || 'Error connecting to Google Calendar');
    } finally {
      setIsGoogleCalendarLoading(false);
    }
  }, []);

  const setIsGoogleCalendarBlockEnabled = useCallback((enabled: boolean) => {
    setIsGoogleCalendarBlockEnabledState(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gcal_block_enabled`, String(enabled));
    }
  }, []);

  const setGoogleCalendarUrl = useCallback((newUrl: string) => {
    setGoogleCalendarUrlState(newUrl);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gcal_url`, newUrl);
    }
  }, []);

  // Auto-sync Google Calendar once upon mount if online
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.onLine) {
      syncGoogleCalendar(false).catch(() => {});
    }
  }, [syncGoogleCalendar]);

  // Review handlers
  const submitReview = async (reviewData: Omit<Review, 'id' | 'date' | 'status' | 'isFeatured'>) => {
    const newRev: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      status: 'pending', // Requires Spud's approval in back office
      isFeatured: false
    };
    setReviews(prev => [newRev, ...prev]);
    await syncToFirestore('reviews', newRev.id, newRev);

    addNotification({
      type: 'new_review',
      title: 'New Client Review Submitted',
      message: `${newRev.authorName} left a ${newRev.rating}-star review for moderation.`,
      actionUrl: '/admin/reviews',
      relatedId: newRev.id
    });
  };

  const approveReview = async (id: string) => {
    let targetRev: Review | null = null;
    setReviews(prev => {
      return prev.map(r => {
        if (r.id === id) {
          targetRev = { ...r, status: 'approved' as const };
          return targetRev;
        }
        return r;
      });
    });
    if (targetRev) {
      await syncToFirestore('reviews', id, targetRev);
    }
  };

  const rejectReview = async (id: string) => {
    let targetRev: Review | null = null;
    setReviews(prev => {
      return prev.map(r => {
        if (r.id === id) {
          targetRev = { ...r, status: 'rejected' as const };
          return targetRev;
        }
        return r;
      });
    });
    if (targetRev) {
      await syncToFirestore('reviews', id, targetRev);
    }
  };

  const toggleFeatureReview = async (id: string) => {
    let targetRev: Review | null = null;
    setReviews(prev => {
      return prev.map(r => {
        if (r.id === id) {
          targetRev = { ...r, isFeatured: !r.isFeatured };
          return targetRev;
        }
        return r;
      });
    });
    if (targetRev) {
      await syncToFirestore('reviews', id, targetRev);
    }
  };

  const updateReview = async (id: string, updates: Partial<Review>) => {
    let targetRev: Review | null = null;
    setReviews(prev => {
      const updated = prev.map(r => {
        if (r.id === id) {
          targetRev = { ...r, ...updates };
          return targetRev;
        }
        return r;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });
    if (targetRev) {
      await syncToFirestore('reviews', id, targetRev);
    }
    addNotification({
      type: 'system',
      title: 'Review Updated',
      message: 'Testimonial details and photo were updated successfully.',
      actionUrl: '/admin/reviews'
    });
  };

  const respondToReview = async (id: string, responseText: string) => {
    const trimmed = responseText.trim();
    const updates: Partial<Review> = {
      spudResponse: trimmed || undefined,
      spudResponseDate: trimmed 
        ? new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
        : undefined
    };
    await updateReview(id, updates);
    if (trimmed) {
      addNotification({
        type: 'system',
        title: 'Spud Response Published',
        message: 'Your official response to the review is live on the website.',
        actionUrl: '/admin/reviews'
      });
    }
  };

  const deleteReview = async (id: string) => {
    // 1. Record ID in local deleted tombstone set so initialReviews never resurrects it
    let deletedSet = new Set<string>();
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`);
        if (stored) deletedSet = new Set(JSON.parse(stored));
        deletedSet.add(id);
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}deleted_reviews`, JSON.stringify(Array.from(deletedSet)));
      } catch (e) {}
    }

    // 2. Remove from active state and persist to localStorage
    setReviews(prev => {
      const updated = prev.filter(r => r.id !== id);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}reviews`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    // 3. Delete document from Firestore
    await deleteFromFirestore('reviews', id);

    // 4. Save tombstone to Firestore settings/deleted_records so ALL devices sync
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'deleted_records'), {
          deletedReviewIds: arrayUnion(id),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore deleted_records sync note:', e);
      }
    }
  };

  // Social handlers
  const createSocialPost = async (postData: {
    postType?: 'feed' | 'forum';
    title?: string;
    authorName?: string;
    authorRole?: SocialPost['authorRole'];
    authorAvatar?: string;
    content: string;
    imageUrl?: string;
    eventLocation?: string;
    region?: string;
    category?: SocialPost['category'];
    forumTopic?: SocialPost['forumTopic'];
    tunePlayed?: string;
    tags?: string[];
  }) => {
    const isSpud = isAdminLoggedIn || postData.authorRole === 'Spud the Piper';
    const nowIso = new Date().toISOString();
    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      postType: postData.postType || 'feed',
      title: postData.title || (postData.content.length > 60 ? postData.content.slice(0, 60) + '...' : 'Piping Update'),
      authorName: postData.authorName || (isSpud ? 'Spud the Piper' : 'Highland Friend'),
      authorRole: isSpud ? 'Spud the Piper' : (postData.authorRole || 'Guest'),
      authorAvatar: postData.authorAvatar || (isSpud ? spudProfileAvatar : undefined),
      content: postData.content,
      imageUrl: postData.imageUrl,
      eventLocation: postData.eventLocation,
      region: postData.region,
      category: postData.category || 'Weddings',
      forumTopic: postData.forumTopic || 'General Piping',
      tunePlayed: postData.tunePlayed,
      tags: postData.tags || (postData.eventLocation ? [`#${postData.eventLocation.split(',')[0].replace(/[^a-zA-Z0-9]/g, '')}`, '#SpudThePiper'] : ['#SpudThePiper', '#HighlandPipes']),
      likes: 0,
      comments: [],
      timestamp: nowIso,
      createdAt: nowIso
    };
    setSocialPosts(prev => [newPost, ...prev]);
    await syncToFirestore('social_posts', newPost.id, newPost);

    addNotification({
      type: 'new_review',
      title: postData.postType === 'forum' ? 'New Forum Question Asked' : 'New Social Feed Post',
      message: `${newPost.authorName} shared a post: "${newPost.title || newPost.content.slice(0, 40)}"`,
      actionUrl: '/social',
      relatedId: newPost.id
    });
  };

  const likeSocialPost = async (id: string, customDelta?: number) => {
    let likedSet = new Set<string>();
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('spud_liked_social_posts');
        if (stored) likedSet = new Set(JSON.parse(stored));
      } catch (e) {}
    }

    const currentlyLiked = likedSet.has(id);
    const delta = customDelta !== undefined ? customDelta : (currentlyLiked ? -1 : 1);
    const nextLiked = customDelta !== undefined ? customDelta > 0 : !currentlyLiked;

    if (nextLiked) {
      likedSet.add(id);
    } else {
      likedSet.delete(id);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('spud_liked_social_posts', JSON.stringify(Array.from(likedSet)));
      } catch (e) {}
    }

    let updatedPost: SocialPost | null = null;
    setSocialPosts(prev => {
      const updated = (prev || []).map(post => {
        if (post.id === id) {
          const currentLikes = typeof post.likes === 'number' ? post.likes : 0;
          const nextLikes = Math.max(0, currentLikes + delta);
          updatedPost = {
            ...post,
            likes: nextLikes,
            likedByMe: nextLiked
          };
          return updatedPost;
        }
        return post;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}social`, JSON.stringify(updated));
      }
      return updated;
    });

    // Sync to Cloud Firestore database in real-time
    if (db) {
      try {
        const postRef = doc(db, 'social_posts', id);
        await updateDoc(postRef, {
          likes: increment(delta)
        });
        console.log(`[Firestore SUCCESS] Incremented likes on social_posts/${id} by ${delta}`);
      } catch (err: any) {
        console.warn(`[Firestore Info] updateDoc fallback to setDoc merge for social_posts/${id}:`, err?.message);
        if (updatedPost) {
          const { likedByMe, ...postData } = updatedPost as any;
          await syncToFirestore('social_posts', id, postData);
        }
      }
    }
  };

  const addCommentToPost = async (
    postId: string, 
    content: string, 
    authorName: string = 'Highland Friend', 
    authorRole: string = 'Guest',
    authorAvatar?: string
  ) => {
    let updatedPost: SocialPost | null = null;
    const isSpud = isAdminLoggedIn || authorRole === 'Spud the Piper';
    const finalAvatar = authorAvatar || (isSpud ? (spudProfileAvatar || '/og-image.jpg') : undefined);

    setSocialPosts(prev => prev.map(post => {
      if (post.id === postId) {
        updatedPost = {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `c-${Date.now()}`,
              authorName: isSpud ? 'Spud the Piper' : authorName,
              authorRole: isSpud ? 'Spud the Piper' : authorRole,
              authorAvatar: finalAvatar,
              content,
              createdAt: new Date().toISOString()
            }
          ]
        };
        return updatedPost;
      }
      return post;
    }));
    if (updatedPost) {
      await syncToFirestore('social_posts', postId, updatedPost);
    }
  };

  const togglePinPost = async (id: string) => {
    let updatedPost: SocialPost | null = null;
    setSocialPosts(prev => prev.map(p => {
      if (p.id === id) {
        updatedPost = { ...p, isPinned: !p.isPinned };
        return updatedPost;
      }
      return p;
    }));
    if (updatedPost) {
      await syncToFirestore('social_posts', id, updatedPost);
    }
  };

  const deleteSocialPost = async (id: string) => {
    setSocialPosts(prev => prev.filter(p => p.id !== id));
    await deleteFromFirestore('social_posts', id);
  };

  // Forum Category Management (Controlled by Spud from Back Office)
  const createForumCategory = async (catData: Omit<ForumCategoryItem, 'id' | 'createdAt'>) => {
    const newCat: ForumCategoryItem = {
      id: `cat-${Date.now()}`,
      topicName: catData.topicName.trim(),
      title: catData.title.trim(),
      description: catData.description.trim(),
      iconName: catData.iconName || 'MessageSquare',
      accentBadge: catData.accentBadge || 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      isCustom: true,
      createdAt: new Date().toISOString()
    };
    setForumCategories(prev => [...prev, newCat]);
    await syncToFirestore('forum_categories', newCat.id, newCat);

    addNotification({
      type: 'new_review',
      title: 'New Forum Category Created',
      message: `New category created: "${newCat.title}"`,
      actionUrl: '/social'
    });
  };

  const deleteForumCategory = async (id: string) => {
    setForumCategories(prev => prev.filter(c => c.id !== id));
    await deleteFromFirestore('forum_categories', id);
  };

  const editForumCategory = async (id: string, updated: Partial<ForumCategoryItem>) => {
    let fullUpdated: ForumCategoryItem | null = null;
    setForumCategories(prev => prev.map(c => {
      if (c.id === id) {
        fullUpdated = { ...c, ...updated };
        return fullUpdated;
      }
      return c;
    }));
    if (fullUpdated) {
      await syncToFirestore('forum_categories', id, fullUpdated);
    }
  };

  // Social Links Management (Controlled by Spud from Back Office)
  const updateSocialLinks = async (newLinks: Partial<SocialMediaLinks>) => {
    let full: SocialMediaLinks | null = null;
    setSocialLinks(prev => {
      full = { ...prev, ...newLinks };
      return full;
    });
    if (full) {
      await syncToFirestore('settings', 'social_links', full);
    }
    addNotification({
      type: 'system',
      title: 'Social Links Updated',
      message: 'Footer and public social media links were updated successfully.',
      actionUrl: '/admin'
    });
  };

  // Live Chat & Message Center Handlers
  const setSpudOnline = (online: boolean) => {
    setIsSpudOnlineState(online);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_online`, online ? 'true' : 'false');
      } catch (e) {}
    }
    
    // Update active Spud / Owner user state safely
    setUsers(prev => {
      const currentList = Array.isArray(prev) ? prev : [];
      const updated = currentList.map(u => {
        if (!u) return u;
        const uEmail = (u.email || '').toLowerCase();
        if (uEmail === 'piperspud@gmail.com' || u.role === 'owner') {
          return { ...u, isOnline: online, status: (online ? 'online' : 'offline') as 'online' | 'offline', lastActive: new Date().toISOString() };
        }
        return u;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}users`, JSON.stringify(updated));
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}admin_whitelist`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    if (db) {
      try {
        // 1. Sync global chat status setting
        setDoc(doc(db, 'settings', 'chat_status'), { isSpudOnline: online, updatedAt: new Date().toISOString() }, { merge: true }).catch(e => console.warn(e));
        
        // 2. Sync to Spud's user doc in 'users' collection
        const currentUsers = Array.isArray(users) ? users : [];
        const spudUser = currentUsers.find(u => u && (((u.email || '').toLowerCase().trim() === 'piperspud@gmail.com') || u.role === 'owner')) || currentUsers[0];
        const spudDocId = spudUser?.id || 'user_piperspud_gmail_com';
        setDoc(doc(db, 'users', spudDocId), { 
          isOnline: online, 
          status: online ? 'online' : 'offline', 
          lastActive: new Date().toISOString() 
        }, { merge: true }).catch(e => console.warn(e));
      } catch (e) {
        console.warn('Firestore setSpudOnline error:', e);
      }
    }
    logUserActivity(
      'messages',
      online ? 'Manually Set Live Chat Online' : 'Manually Set Live Chat Offline',
      online ? 'Spud manually switched Live Chat to Online' : 'Spud manually switched Live Chat to Offline'
    );
    // Note: Online/offline notifications intentionally omitted per user request
  };

  const toggleSpudOnline = () => {
    setSpudOnline(!isSpudOnline);
  };

  const addQuickResponse = (qrData: Omit<QuickResponse, 'id'>) => {
    const newQr: QuickResponse = {
      ...qrData,
      id: `qr-${Date.now()}`
    };
    const updated = [...quickResponses, newQr];
    setQuickResponses(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}quick_responses`, JSON.stringify(updated));
    }
    if (db) {
      setDoc(doc(db, 'quick_responses', newQr.id), newQr).catch(e => console.warn(e));
    }
    addNotification({
      type: 'system',
      title: 'Quick Response Added',
      message: `Canned response "${newQr.title}" saved.`,
      actionUrl: '/admin/messages'
    });
  };

  const updateQuickResponse = (id: string, updates: Partial<QuickResponse>) => {
    const updated = quickResponses.map(q => q.id === id ? { ...q, ...updates } : q);
    setQuickResponses(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}quick_responses`, JSON.stringify(updated));
    }
    if (db) {
      const target = updated.find(q => q.id === id);
      if (target) {
        setDoc(doc(db, 'quick_responses', id), target, { merge: true }).catch(e => console.warn(e));
      }
    }
  };

  const deleteQuickResponse = (id: string) => {
    const updated = quickResponses.filter(q => q.id !== id);
    setQuickResponses(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}quick_responses`, JSON.stringify(updated));
    }
    if (db) {
      deleteDoc(doc(db, 'quick_responses', id)).catch(e => console.warn(e));
    }
  };

  const sendChatMessage = (
    text: string, 
    sender: 'client' | 'spud' | 'system' | 'developer' | 'admin' = 'client',
    targetSessionId?: string,
    visitorName: string = 'Website Visitor',
    visitorEmail?: string,
    visitorPhone?: string,
    customSenderName?: string
  ) => {
    let currentSessionId = targetSessionId || activeChatSessionId;
    if (!currentSessionId) {
      if (typeof window !== 'undefined') {
        let storedId = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}visitor_session_id`);
        if (!storedId) {
          storedId = `session-visitor-${Date.now()}`;
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}visitor_session_id`, storedId);
        }
        currentSessionId = storedId;
      } else {
        currentSessionId = `session-visitor-${Date.now()}`;
      }
    }

    const isStaff = sender === 'spud' || sender === 'developer' || sender === 'admin';

    // Resolve sender display name
    let resolvedSenderName = customSenderName;
    if (!resolvedSenderName) {
      if (sender === 'developer') {
        const rawName = currentUserRecord?.displayName || currentUserRecord?.name || firebaseUser?.displayName || 'Allan';
        resolvedSenderName = rawName.toLowerCase().includes('developer') ? rawName : `${rawName} (Developer)`;
      } else if (sender === 'spud') {
        resolvedSenderName = 'Spud the Piper';
      } else if (sender === 'admin') {
        const rawName = currentUserRecord?.displayName || currentUserRecord?.name || firebaseUser?.displayName || 'Support Admin';
        resolvedSenderName = `${rawName} (Admin)`;
      } else if (sender === 'system') {
        resolvedSenderName = 'Spud Automated';
      } else {
        resolvedSenderName = visitorName || 'Website Visitor';
      }
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullTimestamp = `${formattedDate}, ${formattedTime}`;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender,
      senderName: resolvedSenderName,
      text,
      timestamp: fullTimestamp,
      createdAt: now.toISOString(),
      isRead: isStaff,
      sessionId: currentSessionId,
      visitorEmail,
      visitorPhone
    };

    const updatedMessages = [...chatMessages, newMsg];
    setChatMessages(updatedMessages);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(updatedMessages));
      } catch (e) {}
    }

    // Update or create corresponding session
    let sessionToSave: ChatSession | null = null;
    setChatSessions(prev => {
      // Find matching session by ID, or if client provided email, match by email
      const existing = prev.find(s => 
        s.id === currentSessionId || 
        (sender === 'client' && visitorEmail && s.visitorEmail && s.visitorEmail.trim().toLowerCase() === visitorEmail.trim().toLowerCase())
      );

      if (existing) {
        const actualSessionId = existing.id;
        newMsg.sessionId = actualSessionId;
        const updated = prev.map(s => {
          if (s.id === actualSessionId) {
            sessionToSave = {
              ...s,
              lastMessage: text,
              lastTimestamp: fullTimestamp,
              // Client messages re-activate the session and enter the waiting queue
              // Staff messages answer and clear waiting flag
              status: sender === 'client' ? 'active' : s.status,
              isWaitingForSpud: sender === 'client' ? true : false,
              unreadCount: sender === 'client' ? (s.unreadCount || 0) + 1 : 0,
              visitorEmail: visitorEmail || s.visitorEmail,
              visitorPhone: visitorPhone || s.visitorPhone
            };
            return sessionToSave;
          }
          return s;
        });
        return updated;
      } else {
        sessionToSave = {
          id: currentSessionId,
          visitorName,
          visitorEmail,
          visitorPhone,
          lastMessage: text,
          lastTimestamp: fullTimestamp,
          unreadCount: sender === 'client' ? 1 : 0,
          isWaitingForSpud: sender === 'client',
          status: 'active',
          activePage: 'Website Live Chat',
          ipOrLocation: 'Scotland / Worldwide',
          device: typeof navigator !== 'undefined' ? (navigator.userAgent.includes('Mobile') ? 'Mobile Phone' : 'Desktop Browser') : 'Online Visitor',
          createdAt: new Date().toISOString()
        };
        return [sessionToSave, ...prev];
      }
    });

    // Sync to Cloud Firestore
    syncToFirestore('chat_messages', newMsg.id, newMsg).catch(e => console.warn(e));
    if (sessionToSave) {
      syncToFirestore('chat_sessions', (sessionToSave as ChatSession).id, sessionToSave).catch(e => console.warn(e));
    }

    // If Staff (Spud, Developer, or Admin) replies, automatically mark all prior unread messages in this session as read
    if (isStaff) {
      setChatMessages(prev => {
        const updated = prev.map(m => {
          if (m && m.sessionId === currentSessionId && !m.isRead) {
            if (db && m.id) {
              setDoc(doc(db, 'chat_messages', m.id), { isRead: true }, { merge: true }).catch(e => console.warn(e));
            }
            return { ...m, isRead: true };
          }
          return m;
        });
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(updated));
          } catch (e) {}
        }
        return updated;
      });

      setChatSessions(prev => {
        const updated = prev.map(s => {
          if (s && s.id === currentSessionId) {
            return { ...s, unreadCount: 0, isWaitingForSpud: false };
          }
          return s;
        });
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`, JSON.stringify(updated));
          } catch (e) {}
        }
        return updated;
      });

      if (currentSessionId && db) {
        setDoc(doc(db, 'chat_sessions', currentSessionId), { unreadCount: 0, isWaitingForSpud: false }, { merge: true }).catch(e => console.warn(e));
      }
    }

    if (sender === 'client') {
      addNotification({
        type: 'chat_message',
        title: `Live Chat from ${visitorName}`,
        message: `"${text.length > 40 ? text.slice(0, 40) + '...' : text}"`,
        actionUrl: '/admin/messages',
        relatedId: currentSessionId
      });

      // Dispatch instant Brevo alert to Spud@spudthepiper.com
      if (typeof window !== 'undefined') {
        fetch('/api/brevo/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'admin_chat_alert',
            name: visitorName,
            recipientEmail: visitorEmail,
            visitorPhone,
            messageContent: text
          })
        }).catch(err => console.warn('Brevo admin chat alert error:', err));
      }

      // If Spud is offline, post an immediate courteous system reply
      if (!isSpudOnline) {
        setTimeout(() => {
          const now = new Date();
          const formattedDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
          const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const offlineBotMsg: ChatMessage = {
            id: `msg-${Date.now() + 1}`,
            sender: 'system',
            senderName: 'Spud the Piper (Away Notice)',
            text: `Failte! Spud is currently away performing at a Highland venue or event. Your question has been delivered to his Live Message Center. If you would like an email reply, please use the "Email Us / Leave Question" tab!`,
            timestamp: `${formattedDate}, ${formattedTime}`,
            createdAt: now.toISOString(),
            isRead: true,
            sessionId: currentSessionId
          };
          setChatMessages(c => [...c, offlineBotMsg]);
          syncToFirestore('chat_messages', offlineBotMsg.id, offlineBotMsg).catch(e => console.warn(e));
        }, 800);
      } else {
        // Auto-reply assistant if Spud is online but hasn't picked up after 1.5s
        setTimeout(() => {
          const autoReplies: { [key: string]: string } = {
            wedding: 'Aye! Spud specializes in wedding ceremonies, greeting guests at castle gates, and piping the top table into the reception. Check our Booking Diary to view available dates!',
            price: 'Typical rates range from £220 for memorial laments to £450 - £650 for full wedding and castle events, depending on location and duration. You can use our instant quote calculator on the booking page!',
            tartan: 'Spud can perform in Full No. 1 Dress with Feather Bonnet, Fraser Tartan (Calum Fraser\'s Clan Tartan), Black Watch Military, or Modern Highland Tweed. You can preview all tartans in our Attire Selector!',
            tune: 'Spud plays all classic Highland bagpipe tunes including Highland Cathedral, Scotland the Brave, Flower of Scotland, and Amazing Grace. Feel free to use the audio jukebox on our site to preview them!'
          };

          const lower = text.toLowerCase();
          let replyText = 'Thanks for your message! Spud will reply to your conversation directly in a moment. You can also call or WhatsApp Spud directly on 07793 491367.';
          if (lower.includes('wedding') || lower.includes('marry') || lower.includes('bride')) {
            replyText = autoReplies.wedding;
          } else if (lower.includes('price') || lower.includes('cost') || lower.includes('quote') || lower.includes('fee')) {
            replyText = autoReplies.price;
          } else if (lower.includes('tartan') || lower.includes('dress') || lower.includes('kilt') || lower.includes('outfit')) {
            replyText = autoReplies.tartan;
          } else if (lower.includes('tune') || lower.includes('song') || lower.includes('music') || lower.includes('cathedral')) {
            replyText = autoReplies.tune;
          }

          const now = new Date();
          const formattedDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
          const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const botMsg: ChatMessage = {
            id: `msg-${Date.now() + 1}`,
            sender: 'spud',
            senderName: 'Spud the Piper (Auto-Assist)',
            text: replyText,
            timestamp: `${formattedDate}, ${formattedTime}`,
            createdAt: now.toISOString(),
            isRead: true,
            sessionId: currentSessionId
          };
          setChatMessages(c => [...c, botMsg]);
          syncToFirestore('chat_messages', botMsg.id, botMsg).catch(e => console.warn(e));
        }, 1500);
      }
    }
  };

  const submitOfflineInquiry = (inquiry: {
    name: string;
    email: string;
    phone?: string;
    eventDate?: string;
    eventType?: string;
    question: string;
  }) => {
    // Check if an existing session exists for this email
    const existingSession = chatSessions.find(s => 
      s.visitorEmail && s.visitorEmail.trim().toLowerCase() === inquiry.email.trim().toLowerCase()
    );

    const sessionId = existingSession ? existingSession.id : `session-inquiry-${Date.now()}`;

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullTimestamp = `${formattedDate}, ${formattedTime}`;

    let sessionToSave: ChatSession;
    if (existingSession) {
      sessionToSave = {
        ...existingSession,
        visitorName: `${inquiry.name} (Offline Inquiry)`,
        visitorPhone: inquiry.phone || existingSession.visitorPhone,
        lastMessage: inquiry.question,
        lastTimestamp: fullTimestamp,
        unreadCount: (existingSession.unreadCount || 0) + 1,
        // Crucial: if user contacts again from this email, reopen as live offline_inquiry in waiting queue!
        status: 'offline_inquiry',
        isWaitingForSpud: true,
        eventType: inquiry.eventType || existingSession.eventType || 'General Inquiry',
        eventDate: inquiry.eventDate || existingSession.eventDate
      };
      setChatSessions(prev => prev.map(s => s.id === sessionId ? sessionToSave : s));
    } else {
      sessionToSave = {
        id: sessionId,
        visitorName: `${inquiry.name} (Offline Inquiry)`,
        visitorEmail: inquiry.email,
        visitorPhone: inquiry.phone,
        lastMessage: inquiry.question,
        lastTimestamp: fullTimestamp,
        unreadCount: 1,
        isWaitingForSpud: true,
        status: 'offline_inquiry',
        activePage: 'Offline Question Form',
        ipOrLocation: 'Direct Email Inquiry',
        device: typeof navigator !== 'undefined' ? (navigator.userAgent.includes('Mobile') ? 'Mobile Phone' : 'Desktop') : 'Website Inquiry',
        createdAt: now.toISOString(),
        eventType: inquiry.eventType || 'General Inquiry',
        eventDate: inquiry.eventDate
      };
      setChatSessions(prev => [sessionToSave, ...prev]);
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'client',
      senderName: inquiry.name,
      text: `OFFLINE INQUIRY: ${inquiry.question} ${inquiry.eventDate ? `[Date: ${inquiry.eventDate}]` : ''} ${inquiry.eventType ? `[Type: ${inquiry.eventType}]` : ''} [Reply to: ${inquiry.email}]`,
      timestamp: fullTimestamp,
      createdAt: now.toISOString(),
      isRead: false,
      sessionId,
      visitorEmail: inquiry.email,
      visitorPhone: inquiry.phone
    };

    const updatedMessages = [...chatMessages, newMsg];
    setChatMessages(updatedMessages);

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(updatedMessages));
      } catch (e) {}
    }

    // Sync to Cloud Firestore
    syncToFirestore('chat_sessions', sessionId, sessionToSave).catch(e => console.warn(e));
    syncToFirestore('chat_messages', newMsg.id, newMsg).catch(e => console.warn(e));

    // Capture into mailing list contacts
    addMailingContact({
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      source: 'enquiry',
      status: 'subscribed',
      tags: ['LiveChat', 'OfflineInquiry', inquiry.eventType || 'General'],
      eventType: inquiry.eventType,
      eventDate: inquiry.eventDate,
      addedAt: new Date().toISOString().split('T')[0],
      brevoSynced: false,
      notes: `Offline Question: "${inquiry.question}"`
    });

    addNotification({
      type: 'chat_message',
      title: 'New Offline Inquiry Received',
      message: `${inquiry.name} asked: "${inquiry.question.slice(0, 45)}..."`,
      actionUrl: '/admin/messages',
      relatedId: sessionId
    });

    // Dispatch instant Brevo alert to Spud@spudthepiper.com
    if (typeof window !== 'undefined') {
      fetch('/api/brevo/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'admin_inquiry_alert',
          name: inquiry.name,
          recipientEmail: inquiry.email,
          visitorPhone: inquiry.phone,
          eventType: inquiry.eventType,
          eventDate: inquiry.eventDate,
          originalQuestion: inquiry.question,
          messageContent: inquiry.question
        })
      }).catch(err => console.warn('Brevo admin inquiry alert error:', err));
    }
  };

  const markChatAsRead = (sessionId?: string) => {
    const targetSessionId = sessionId || activeChatSessionId;
    
    // 1. Mark messages as read in state, Firestore & localStorage
    setChatMessages(prev => {
      const updated = prev.map(m => {
        if (!m) return m;
        if (!targetSessionId || m.sessionId === targetSessionId) {
          if (!m.isRead) {
            if (db && m.id) {
              setDoc(doc(db, 'chat_messages', m.id), { isRead: true }, { merge: true }).catch(e => console.warn(e));
            }
            return { ...m, isRead: true };
          }
        }
        return m;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    // 2. Mark sessions as read in state, Firestore & localStorage
    setChatSessions(prev => {
      const updated = prev.map(s => {
        if (!s) return s;
        if (!targetSessionId || s.id === targetSessionId) {
          if (s.unreadCount > 0 || s.isWaitingForSpud) {
            if (db && s.id) {
              setDoc(doc(db, 'chat_sessions', s.id), { unreadCount: 0, isWaitingForSpud: false }, { merge: true }).catch(e => console.warn(e));
            }
            return { ...s, unreadCount: 0, isWaitingForSpud: false };
          }
        }
        return s;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    if (targetSessionId && db) {
      setDoc(doc(db, 'chat_sessions', targetSessionId), { id: targetSessionId, unreadCount: 0, isWaitingForSpud: false }, { merge: true }).catch(e => console.warn(e));
    }
  };

  const markSessionResolved = (sessionId: string) => {
    markChatAsRead(sessionId);

    const existingSession = chatSessions.find(s => s && s.id === sessionId);
    const msgs = chatMessages.filter(m => (m.sessionId || 'session-visitor-live') === sessionId);
    const lastMsg = msgs[msgs.length - 1];
    const clientMsg = msgs.find(m => m.sender === 'client');

    const resolvedSessionPayload: ChatSession = {
      id: sessionId,
      visitorName:
        existingSession?.visitorName ||
        clientMsg?.senderName ||
        (lastMsg?.senderName && lastMsg?.senderName !== 'Spud the Piper' && !lastMsg.senderName.includes('Developer') ? lastMsg.senderName : 'Website Visitor'),
      ...(existingSession?.visitorEmail || clientMsg?.visitorEmail || lastMsg?.visitorEmail
        ? { visitorEmail: existingSession?.visitorEmail || clientMsg?.visitorEmail || lastMsg?.visitorEmail }
        : {}),
      ...(existingSession?.visitorPhone || clientMsg?.visitorPhone || lastMsg?.visitorPhone
        ? { visitorPhone: existingSession?.visitorPhone || clientMsg?.visitorPhone || lastMsg?.visitorPhone }
        : {}),
      lastMessage: existingSession?.lastMessage || lastMsg?.text || 'Conversation resolved',
      lastTimestamp: existingSession?.lastTimestamp || lastMsg?.timestamp || 'Just now',
      unreadCount: 0,
      isWaitingForSpud: false,
      status: 'resolved',
      activePage: existingSession?.activePage || 'Website Live Chat',
      ipOrLocation: existingSession?.ipOrLocation || 'Online Session',
      device: existingSession?.device || 'Online Visitor',
      createdAt: existingSession?.createdAt || new Date().toISOString()
    };

    setChatSessions(prev => {
      let found = false;
      const updated = prev.map(s => {
        if (s && s.id === sessionId) {
          found = true;
          return { ...s, ...resolvedSessionPayload, status: 'resolved' as const, isWaitingForSpud: false, unreadCount: 0 };
        }
        return s;
      });

      if (!found) {
        updated.unshift(resolvedSessionPayload);
      }

      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    if (sessionId && db) {
      setDoc(doc(db, 'chat_sessions', sessionId), JSON.parse(JSON.stringify(resolvedSessionPayload)), { merge: true }).catch(e => console.warn(e));
    }
    logUserActivity('messages', 'Resolved Live Chat', `${resolvedSessionPayload.visitorName} (${sessionId})`);

    addNotification({
      type: 'system',
      title: 'Chat Session Resolved',
      message: `Conversation has been marked as resolved and removed from the waiting queue.`,
      actionUrl: '/admin/messages'
    });
  };

  const reopenSession = (sessionId: string) => {
    setChatSessions(prev => {
      const updated = prev.map(s => {
        if (s && s.id === sessionId) {
          return { ...s, status: 'active' as const, isWaitingForSpud: true };
        }
        return s;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    if (sessionId && db) {
      setDoc(doc(db, 'chat_sessions', sessionId), { status: 'active', isWaitingForSpud: true }, { merge: true }).catch(e => console.warn(e));
    }

    addNotification({
      type: 'system',
      title: 'Chat Session Re-opened',
      message: `Conversation returned to the active queue.`,
      actionUrl: '/admin/messages'
    });
  };

  const deleteChatSession = (sessionId: string) => {
    setChatSessions(prev => {
      const remaining = prev.filter(s => s.id !== sessionId);
      if (activeChatSessionId === sessionId) {
        setActiveChatSessionId(remaining.length > 0 ? remaining[0].id : '');
      }
      return remaining;
    });
    setChatMessages(prev => prev.filter(m => m.sessionId !== sessionId));

    if (sessionId && db) {
      deleteDoc(doc(db, 'chat_sessions', sessionId)).catch(e => console.warn(e));
    }
  };

  const clearAllChatHistory = () => {
    chatSessions.forEach(s => {
      if (s && s.id) deleteFromFirestore('chat_sessions', s.id).catch(e => console.warn(e));
    });
    chatMessages.forEach(m => {
      if (m && m.id) deleteFromFirestore('chat_messages', m.id).catch(e => console.warn(e));
    });

    setChatSessions([]);
    setChatMessages([]);
    setActiveChatSessionId('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}chat`);
      localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}chat_sessions`);
    }
    addNotification({
      type: 'system',
      title: 'Chat History Cleared',
      message: 'All test chat messages and sessions have been reset for live testing.',
      actionUrl: '/admin/messages'
    });
  };

  // Audio Bagpipe Player & Tune Manager
  const setAudioPlaybackEnabled = async (enabled: boolean) => {
    setAudioPlaybackEnabledState(enabled);
    if (!enabled) {
      stopTune();
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}audio_playback_enabled`, enabled ? 'true' : 'false');
    }
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'audio_config'), { 
          audioPlaybackEnabled: enabled,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore audio_config sync error:', e);
      }
    }
    addNotification({
      type: 'system',
      title: enabled ? 'Music Previews Enabled' : 'Master Audio Kill Switch Active',
      message: enabled 
        ? 'Audio playback options are now visible and active across the site.' 
        : 'All music playback buttons and audio previews are completely hidden across the website.',
      actionUrl: '/admin'
    });
  };

  const playTune = (titleOrId: string) => {
    if (!audioPlaybackEnabled) {
      console.warn('Audio playback is disabled via master kill switch.');
      return;
    }
    const targetQuery = (titleOrId || '').toLowerCase();
    const tune = (tunesList || []).find(t => 
      t && (t.id === titleOrId || (t.title && t.title.toLowerCase() === targetQuery))
    );
    
    // Stop any existing audio or synth first
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    if (bagpipeSynth) {
      bagpipeSynth.stop();
    }

    // Never stream from unauthorized external domains
    const cleanUrl = tune?.audioUrl && !tune.audioUrl.includes('scottishbagpipers.com') ? tune.audioUrl : undefined;

    // If the tune has an authentic authorized audio track URL, stream it
    if (cleanUrl && cleanUrl.trim().length > 0) {
      try {
        const audio = new Audio(cleanUrl);
        audioPlayerRef.current = audio;
        audio.onended = () => {
          setCurrentPlayingTune(null);
        };
        audio.onerror = (e) => {
          console.warn('Audio playback error:', e);
        };
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setCurrentPlayingTune(tune?.title || titleOrId);
            })
            .catch(err => {
              console.warn('Audio autoplay/play promise error:', err);
            });
        }
      } catch (e) {
        console.warn('Audio instantiation error:', e);
      }
    }
  };

  const playSampleTune = () => {
    if (!audioPlaybackEnabled) {
      console.warn('Audio playback is disabled via master kill switch.');
      return;
    }
    const cleanTunes = tunesList.filter(t => t.audioUrl && t.audioUrl.trim().length > 0 && !t.audioUrl.includes('scottishbagpipers.com'));
    if (cleanTunes.length > 0) {
      const randomTune = cleanTunes[Math.floor(Math.random() * cleanTunes.length)];
      playTune(randomTune.title);
    }
  };

  const stopTune = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }
    if (bagpipeSynth) {
      bagpipeSynth.stop();
    }
    setCurrentPlayingTune(null);
  };

  const addTune = async (newTuneData: Omit<BagpipeTune, 'id'>) => {
    const newTune: BagpipeTune = {
      ...newTuneData,
      id: `tune-${Date.now()}`
    };
    setTunesList(prev => {
      const updated = [newTune, ...prev];
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}tunes`, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    await syncToFirestore('bagpipe_tunes', newTune.id, newTune);
    addNotification({
      type: 'tune_added',
      title: 'New Bagpipe Tune Added',
      message: `"${newTune.title}" was added to Spud's Jukebox!`,
      actionUrl: '/tunes'
    });
  };

  const updateTune = async (id: string, updated: Partial<BagpipeTune>) => {
    let updatedTune: BagpipeTune | null = null;
    setTunesList(prev => {
      const updatedList = prev.map(t => {
        if (t.id === id) {
          updatedTune = { ...t, ...updated };
          return updatedTune;
        }
        return t;
      });
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}tunes`, JSON.stringify(updatedList));
      } catch (e) {}
      return updatedList;
    });
    if (updatedTune) {
      await syncToFirestore('bagpipe_tunes', id, updatedTune);
    }
  };

  const deleteTune = async (id: string) => {
    if (currentPlayingTune) {
      stopTune();
    }
    setTunesList(prev => {
      const updatedList = prev.filter(t => t.id !== id);
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}tunes`, JSON.stringify(updatedList));
      } catch (e) {}
      return updatedList;
    });
    await deleteFromFirestore('bagpipe_tunes', id);
  };

  // SEO handlers for all 14 pages
  const getSeoForPage = (pageIdOrPath: string): SeoPageConfig => {
    const clean = pageIdOrPath.replace(/^\//, '') || 'home';
    const match = seoPages.find(p => p.pageId === clean || p.path === pageIdOrPath || p.path === `/${clean}`);
    return match || seoPages[0] || initialSeoConfig;
  };

  const updatePageSeo = async (pageId: string, newConfig: Partial<SeoPageConfig>) => {
    let targetDoc: SeoPageConfig | null = null;
    setSeoPages(prev => {
      const idx = prev.findIndex(p => p.pageId === pageId);
      let updatedList: SeoPageConfig[];
      if (idx >= 0) {
        targetDoc = { ...prev[idx], ...newConfig };
        updatedList = [...prev];
        updatedList[idx] = targetDoc;
      } else {
        const fallback = initialSeoPages.find(p => p.pageId === pageId) || {
          pageId,
          pageName: pageId.charAt(0).toUpperCase() + pageId.slice(1),
          path: `/${pageId}`,
          title: `Spud the Piper | ${pageId}`,
          metaDescription: 'World-Class Scottish Bagpiper for Weddings & Events',
          keywords: ['bagpiper', 'scotland'],
          h1: `Spud the Piper - ${pageId}`,
          canonicalUrl: `https://www.spudthepiper.com/${pageId}`,
          ogImage: 'https://www.spudthepiper.com/og-image.png',
          schemaType: 'LocalBusiness'
        };
        targetDoc = { ...fallback, ...newConfig };
        updatedList = [...prev, targetDoc];
      }

      if (pageId === 'home') {
        setSeoConfig(targetDoc);
      }
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}seo_pages`, JSON.stringify(updatedList));
      } catch (e) {}
      return updatedList;
    });

    if (targetDoc) {
      console.log(`[Firestore] Directly persisting SEO page to seo_pages/${pageId}:`, targetDoc);
      await syncToFirestore('seo_pages', pageId, targetDoc);
    }
  };

  const updateSeoConfig = async (newConfig: Partial<SeoPageConfig>) => {
    await updatePageSeo('home', newConfig);
  };

  const openSeoDrawer = (pageId: string = 'home') => {
    const clean = pageId.replace(/^\//, '') || 'home';
    setActiveSeoDrawerPageId(clean);
  };

  const closeSeoDrawer = () => {
    setActiveSeoDrawerPageId(null);
  };

  // Full Database Seed & Sync Helper to create and populate all Firestore collections
  const syncAllToFirestore = async (): Promise<{ success: boolean; count: number; error?: string }> => {
    if (!db) {
      console.warn('[Firestore] Firebase Firestore is not initialized');
      return { success: false, count: 0, error: 'Firebase Firestore is not initialized' };
    }
    setIsSyncingFirestore(true);
    try {
      console.log('[Firestore] Initiating complete cloud sync to Firebase...');
      let totalSynced = 0;

      // 1. Sync all 14 SEO Pages
      const pagesToSync = seoPages && seoPages.length > 0 ? seoPages : initialSeoPages;
      for (const page of pagesToSync) {
        await setDoc(doc(db, 'seo_pages', page.pageId), JSON.parse(JSON.stringify(page)), { merge: true });
        totalSynced++;
      }

      // 2. Sync Bagpipe Tunes
      const tunesToSync = tunesList && tunesList.length > 0 ? tunesList : initialTunes;
      for (const tune of tunesToSync) {
        await setDoc(doc(db, 'bagpipe_tunes', tune.id), JSON.parse(JSON.stringify(tune)), { merge: true });
        totalSynced++;
      }

      // 3. Sync CMS Blocks
      const blocksToSync = cmsBlocks && cmsBlocks.length > 0 ? cmsBlocks : initialCmsBlocks;
      for (const block of blocksToSync) {
        await setDoc(doc(db, 'cms_blocks', block.id), JSON.parse(JSON.stringify(block)), { merge: true });
        totalSynced++;
      }

      // 4. Sync Forum Categories
      const catsToSync = forumCategories && forumCategories.length > 0 ? forumCategories : initialForumCategories;
      for (const cat of catsToSync) {
        await setDoc(doc(db, 'forum_categories', cat.id), JSON.parse(JSON.stringify(cat)), { merge: true });
        totalSynced++;
      }

      // 5. Sync Social Links
      await setDoc(doc(db, 'settings', 'social_links'), JSON.parse(JSON.stringify(socialLinks)), { merge: true });
      totalSynced++;

      // 6. Sync Bookings
      const bookingsToSync = bookings && bookings.length > 0 ? bookings : initialBookings;
      for (const b of bookingsToSync) {
        await setDoc(doc(db, 'bookings', b.id), JSON.parse(JSON.stringify(b)), { merge: true });
        totalSynced++;
      }

      // 7. Sync Reviews
      const reviewsToSync = reviews && reviews.length > 0 ? reviews : initialReviews;
      for (const r of reviewsToSync) {
        await setDoc(doc(db, 'reviews', r.id), JSON.parse(JSON.stringify(r)), { merge: true });
        totalSynced++;
      }

      // 8. Sync Social Posts
      const postsToSync = socialPosts && socialPosts.length > 0 ? socialPosts : initialSocialPosts;
      for (const p of postsToSync) {
        await setDoc(doc(db, 'social_posts', p.id), JSON.parse(JSON.stringify(p)), { merge: true });
        totalSynced++;
      }

      // 9. Sync Services & Packages
      const servicesToSync = services && services.length > 0 ? services : initialServices;
      for (const srv of servicesToSync) {
        await setDoc(doc(db, 'services', srv.id), JSON.parse(JSON.stringify(srv)), { merge: true });
        totalSynced++;
      }

      // 10. Sync Travel & Expense Config
      await setDoc(doc(db, 'settings', 'travel_config'), JSON.parse(JSON.stringify(travelConfig)), { merge: true });
      totalSynced++;

      // 11. Sync Users Collection
      const usersToSync = users && users.length > 0 ? users : initialUsers;
      for (const u of usersToSync) {
        await setDoc(doc(db, 'users', u.id), JSON.parse(JSON.stringify(u)), { merge: true });
        totalSynced++;
      }

      // 12. Sync Admin Whitelist Settings Doc
      await setDoc(doc(db, 'settings', 'admin_whitelist'), { admins: usersToSync }, { merge: true });
      totalSynced++;

      // 13. Sync Chat Status Setting
      await setDoc(doc(db, 'settings', 'chat_status'), { isSpudOnline, updatedAt: new Date().toISOString() }, { merge: true });
      totalSynced++;

      // 14. Sync Chat Sessions & Messages
      for (const session of chatSessions) {
        if (session && session.id) {
          await setDoc(doc(db, 'chat_sessions', session.id), JSON.parse(JSON.stringify(session)), { merge: true });
          totalSynced++;
        }
      }
      for (const msg of chatMessages) {
        if (msg && msg.id) {
          await setDoc(doc(db, 'chat_messages', msg.id), JSON.parse(JSON.stringify(msg)), { merge: true });
          totalSynced++;
        }
      }

      // 15. Sync Gallery Items
      const galleryToSync = galleryItems && galleryItems.length > 0 ? galleryItems : initialGallery;
      for (const g of galleryToSync) {
        if (g && g.id) {
          await setDoc(doc(db, 'gallery', g.id), JSON.parse(JSON.stringify(g)), { merge: true });
          totalSynced++;
        }
      }

      // 16. Sync Partners & Ecosystem
      const partnersToSync = partners && partners.length > 0 ? partners : initialPartners;
      for (const p of partnersToSync) {
        if (p && p.id) {
          await setDoc(doc(db, 'partners', p.id), JSON.parse(JSON.stringify(p)), { merge: true });
          totalSynced++;
        }
      }

      // 17. Sync Highland Attires & Tartan Studio
      const attiresToSync = attires && attires.length > 0 ? attires : initialAttires;
      for (const a of attiresToSync) {
        if (a && a.id) {
          await setDoc(doc(db, 'attires', a.id), JSON.parse(JSON.stringify(a)), { merge: true });
          totalSynced++;
        }
      }

      // 18. Sync YouTube Videos Showcase
      const videosToSync = videos && videos.length > 0 ? videos : initialVideos;
      for (const v of videosToSync) {
        if (v && v.id) {
          await setDoc(doc(db, 'videos', v.id), JSON.parse(JSON.stringify(v)), { merge: true });
          totalSynced++;
        }
      }

      // 19. Sync Blog Posts & Video Stories
      const blogToSync = blogPosts && blogPosts.length > 0 ? blogPosts : initialBlogPosts;
      for (const b of blogToSync) {
        if (b && b.id) {
          await setDoc(doc(db, 'blog_posts', b.id), JSON.parse(JSON.stringify(b)), { merge: true });
          totalSynced++;
        }
      }

      console.log(`[Firestore SUCCESS] Full Cloud Sync Complete: ${totalSynced} documents verified in Firestore!`);
      addNotification({
        type: 'system',
        title: 'Firebase Firestore Fully Synced',
        message: `Successfully synchronized ${totalSynced} items across all collections (users, services, travel_config, seo_pages, bagpipe_tunes, cms_blocks, bookings, reviews, etc.) to Firebase!`,
        actionUrl: '/admin'
      });
      setIsSyncingFirestore(false);
      return { success: true, count: totalSynced };
    } catch (err: any) {
      console.error('[Firestore ERROR] Full sync encountered an error:', err);
      setIsSyncingFirestore(false);
      return { success: false, count: 0, error: err?.message || 'Sync encountered an error' };
    }
  };

  // Travel Config Handler
  const updateTravelConfig = async (newConfig: Partial<TravelExpensesConfig>) => {
    const updated: TravelExpensesConfig = { ...travelConfig, ...newConfig };
    setTravelConfig(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}travel_config`, JSON.stringify(updated));
    }
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'travel_config'), updated, { merge: true });
      } catch (e) {
        console.warn('Firestore updateTravelConfig warning:', e);
      }
    }
    logUserActivity('pricing', 'Updated Travel Expenses Settings', `Free radius: ${updated.freeRadiusMiles}mi`);
    addNotification({
      type: 'system',
      title: 'Travel & Expenses Config Saved',
      message: `Base location and radius expense tiers have been updated.`,
      actionUrl: '/admin'
    });
  };

  // Public Pricing & POA Config Handler
  const updatePricingConfig = async (newConfig: Partial<PricingConfig>) => {
    const updated: PricingConfig = { ...pricingConfig, ...newConfig };
    setPricingConfig(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}pricing_config`, JSON.stringify(updated));
    }
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'pricing_config'), updated, { merge: true });
      } catch (e) {
        console.warn('Firestore updatePricingConfig warning:', e);
      }
    }
    logUserActivity('pricing', 'Updated Public Pricing / POA Mode', updated.hidePrices ? 'POA (Prices Hidden)' : 'Public Fixed Prices');
    addNotification({
      type: 'system',
      title: updated.hidePrices ? 'Price on Application (POA) Mode Enabled' : 'Public Fixed Prices Mode Enabled',
      message: updated.hidePrices 
        ? `Website is now displaying "${updated.poaLabel}" on all services and booking calendar.` 
        : `Fixed service prices are now displayed publicly.`,
      actionUrl: '/admin'
    });
  };

  // Mailing List Handlers
  const addMailingContact = (contactData: Omit<MailingContact, 'id'>) => {
    const id = `mc-${Date.now().toString().slice(-6)}`;
    const newContact: MailingContact = {
      ...contactData,
      id,
      addedAt: contactData.addedAt || new Date().toISOString(),
      brevoSynced: true
    };
    setMailingContacts(prev => {
      const exists = prev.find(c => c.email.toLowerCase() === newContact.email.toLowerCase());
      if (exists) {
        return prev.map(c => c.email.toLowerCase() === newContact.email.toLowerCase() ? { ...c, ...newContact } : c);
      }
      const updated = [newContact, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(updated));
      }
      return updated;
    });
    syncToFirestore('mailing_contacts', id, newContact);
    return newContact;
  };

  const removeMailingContact = (id: string) => {
    setMailingContacts(prev => {
      const updated = prev.filter(c => c.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(updated));
      }
      return updated;
    });
    if (db) {
      deleteDoc(doc(db, 'mailing_contacts', id)).catch(e => console.warn(e));
    }
  };

  const updateMailingContact = async (id: string, updated: Partial<MailingContact>) => {
    let fullContact: MailingContact | null = null;
    setMailingContacts(prev => {
      const next = prev.map(c => {
        if (c.id === id) {
          fullContact = { ...c, ...updated };
          return fullContact;
        }
        return c;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(next));
      }
      return next;
    });
    if (db && fullContact) {
      await setDoc(doc(db, 'mailing_contacts', id), fullContact, { merge: true }).catch(e => console.warn(e));
    }
  };

  const saveEmailCampaign = async (campaign: EmailCampaign) => {
    setEmailCampaigns(prev => {
      const exists = prev.some(c => c.id === campaign.id);
      const updated = exists ? prev.map(c => c.id === campaign.id ? campaign : c) : [campaign, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}campaigns`, JSON.stringify(updated));
      }
      return updated;
    });
    if (db) {
      await setDoc(doc(db, 'email_campaigns', campaign.id), campaign, { merge: true }).catch(e => console.warn(e));
    }
  };

  const syncCrmToMailingList = async (): Promise<{ syncedCount: number; total: number }> => {
    const existingEmails = new Set((mailingContacts || []).map(c => (c.email || '').toLowerCase().trim()));
    const newContacts: MailingContact[] = [];

    (bookings || []).forEach(b => {
      if (!b || !b.clientEmail) return;
      const cleanEmail = b.clientEmail.toLowerCase().trim();
      if (!cleanEmail || existingEmails.has(cleanEmail)) return;
      existingEmails.add(cleanEmail);

      const isWedding = (b.eventType || '').toLowerCase().includes('wedding') || (b.eventType || '').toLowerCase().includes('handfasting');
      const isCorporate = (b.eventType || '').toLowerCase().includes('corporate') || (b.eventType || '').toLowerCase().includes('gala') || (b.venueName || '').toLowerCase().includes('castle');

      const tags = ['CRM Client'];
      if (isWedding) tags.push('Wedding');
      if (isCorporate) tags.push('Corporate & Castle');
      if (b.status === 'deposit_paid') tags.push('Deposit Paid');

      const contact: MailingContact = {
        id: `contact-crm-${b.id}`,
        name: b.clientName || 'Valued Client',
        email: cleanEmail,
        phone: b.clientPhone || undefined,
        source: 'booking',
        status: 'subscribed',
        tags,
        eventType: b.eventType || 'Event',
        eventDate: b.date,
        venueName: b.venueName,
        notes: b.notes || undefined,
        addedAt: b.createdAt || new Date().toISOString(),
        brevoSynced: true
      };
      newContacts.push(contact);
    });

    (chatSessions || []).forEach(s => {
      if (!s || !s.visitorEmail) return;
      const cleanEmail = s.visitorEmail.toLowerCase().trim();
      if (!cleanEmail || existingEmails.has(cleanEmail)) return;
      existingEmails.add(cleanEmail);

      const contact: MailingContact = {
        id: `contact-inquiry-${s.id}`,
        name: s.visitorName || 'Inquiry Contact',
        email: cleanEmail,
        phone: s.visitorPhone || undefined,
        source: 'enquiry',
        status: 'subscribed',
        tags: ['Inquiry Lead'],
        addedAt: s.createdAt || new Date().toISOString(),
        brevoSynced: true
      };
      newContacts.push(contact);
    });

    if (newContacts.length > 0) {
      const updated = [...mailingContacts, ...newContacts];
      setMailingContacts(updated);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(updated));
        } catch (e) {}
      }
      if (db) {
        for (const contact of newContacts) {
          await setDoc(doc(db, 'mailing_contacts', contact.id), contact, { merge: true }).catch(e => console.warn(e));
        }
      }
    }

    return {
      syncedCount: newContacts.length,
      total: (mailingContacts || []).length + newContacts.length
    };
  };

  const clearBroadcastAudits = async () => {
    setBroadcastAudits([]);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}broadcast_audits`);
      } catch (e) {}
    }
  };

  const optOutContact = async (email: string, reason?: string): Promise<boolean> => {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) return false;

    // 1. Immediately record in optOutEmails state & ref
    setOptOutEmails(prev => Array.from(new Set([...prev, cleanEmail])));
    optOutEmailsRef.current.add(cleanEmail);

    // 2. Look up any existing booking for this email to retain client's full name, phone, venue
    const clientBooking = (bookings || []).find(b => normalizeEmail(b.clientEmail) === cleanEmail);

    // 3. Update mailingContacts state with deduplication
    setMailingContacts(prev => {
      const isPresent = prev.some(c => normalizeEmail(c.email) === cleanEmail);
      let list = isPresent 
        ? prev.map(c => normalizeEmail(c.email) === cleanEmail ? {
            ...c,
            status: 'unsubscribed' as const,
            unsubscribedAt: new Date().toISOString(),
            unsubscribeReason: reason || 'Client opted out'
          } : c)
        : [
            ...prev,
            {
              id: clientBooking ? `contact-crm-${clientBooking.id}` : `optout-${Date.now()}`,
              name: clientBooking?.clientName || cleanEmail.split('@')[0],
              email: cleanEmail,
              phone: clientBooking?.clientPhone || undefined,
              source: clientBooking ? 'booking' as const : 'manual' as const,
              status: 'unsubscribed' as const,
              tags: clientBooking ? ['Opted Out', 'CRM Client'] : ['Opted Out'],
              venueName: clientBooking?.venueName,
              eventType: clientBooking?.eventType,
              eventDate: clientBooking?.date,
              addedAt: new Date().toISOString(),
              unsubscribedAt: new Date().toISOString(),
              unsubscribeReason: reason || 'Client opted out',
              brevoSynced: true
            }
          ];

      const { cleanContacts } = deduplicateAndMergeContacts(list, optOutEmailsRef.current);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(cleanContacts));
        } catch (e) {}
      }
      return cleanContacts;
    });

    // 4. Update Firestore with deduplication
    if (db) {
      try {
        const optOutDocId = cleanEmail.replace(/[^a-zA-Z0-9_-]/g, '_');
        await setDoc(doc(db, 'opt_outs', optOutDocId), {
          email: cleanEmail,
          status: 'unsubscribed',
          updatedAt: new Date().toISOString(),
          reason: reason || 'Client opted out'
        }, { merge: true });

        const snap = await getDocs(collection(db, 'mailing_contacts'));
        const matchingDocs: any[] = [];
        snap.forEach((d: any) => {
          if (normalizeEmail(d.data().email) === cleanEmail) {
            matchingDocs.push(d);
          }
        });

        if (matchingDocs.length > 0) {
          await updateDoc(matchingDocs[0].ref, {
            status: 'unsubscribed',
            unsubscribedAt: new Date().toISOString(),
            unsubscribeReason: reason || 'Client opted out'
          });
          for (let i = 1; i < matchingDocs.length; i++) {
            await deleteDoc(matchingDocs[i].ref).catch(e => console.warn(e));
          }
        } else {
          const docId = `contact-${optOutDocId}`;
          await setDoc(doc(db, 'mailing_contacts', docId), {
            id: docId,
            name: clientBooking?.clientName || cleanEmail.split('@')[0],
            email: cleanEmail,
            phone: clientBooking?.clientPhone || undefined,
            source: clientBooking ? 'booking' : 'manual',
            status: 'unsubscribed',
            tags: clientBooking ? ['Opted Out', 'CRM Client'] : ['Opted Out'],
            venueName: clientBooking?.venueName || undefined,
            eventType: clientBooking?.eventType || undefined,
            eventDate: clientBooking?.date || undefined,
            addedAt: new Date().toISOString(),
            unsubscribedAt: new Date().toISOString(),
            unsubscribeReason: reason || 'Client opted out',
            brevoSynced: true
          }, { merge: true });
        }
      } catch (e) {
        console.warn('Firestore optOutContact warning:', e);
      }
    }
    return true;
  };

  const optInContact = async (email: string): Promise<boolean> => {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) return false;

    setOptOutEmails(prev => prev.filter(e => e !== cleanEmail));
    optOutEmailsRef.current.delete(cleanEmail);

    setMailingContacts(prev => {
      const updated = prev.map(c => {
        if (normalizeEmail(c.email) === cleanEmail) {
          return {
            ...c,
            status: 'subscribed' as const,
            unsubscribedAt: undefined,
            unsubscribeReason: undefined
          };
        }
        return c;
      });
      const { cleanContacts } = deduplicateAndMergeContacts(updated, optOutEmailsRef.current);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(cleanContacts));
        } catch (e) {}
      }
      return cleanContacts;
    });

    if (db) {
      try {
        const optOutDocId = cleanEmail.replace(/[^a-zA-Z0-9_-]/g, '_');
        await deleteDoc(doc(db, 'opt_outs', optOutDocId)).catch(e => console.warn(e));

        const snap = await getDocs(collection(db, 'mailing_contacts'));
        snap.forEach((d: any) => {
          if (normalizeEmail(d.data().email) === cleanEmail) {
            updateDoc(d.ref, {
              status: 'subscribed',
              unsubscribedAt: null,
              unsubscribeReason: null
            }).catch(e => console.warn(e));
          }
        });
      } catch (e) {
        console.warn('Firestore optInContact warning:', e);
      }
    }
    return true;
  };

  const deduplicateAndCleanMailingList = async () => {
    const baseContacts = [...mailingContacts];
    const { cleanContacts, duplicateCount } = deduplicateAndMergeContacts(baseContacts, optOutEmailsRef.current);

    setMailingContacts(cleanContacts);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}mailing_contacts`, JSON.stringify(cleanContacts));
      } catch (e) {}
    }

    let dbDuplicatesRemoved = 0;
    if (db) {
      try {
        const snap = await getDocs(collection(db, 'mailing_contacts'));
        const seenDocEmails = new Map<string, any>();
        const docsToDelete: any[] = [];
        const docsToUpdate: { ref: any; updates: any }[] = [];

        snap.forEach((d: any) => {
          const data = d.data();
          const email = normalizeEmail(data.email);
          if (!email || !email.includes('@')) {
            docsToDelete.push(d.ref);
            return;
          }

          const isOptedOut = data.status === 'unsubscribed' || optOutEmailsRef.current.has(email);

          if (!seenDocEmails.has(email)) {
            seenDocEmails.set(email, { ref: d.ref, data });
            if (isOptedOut && data.status !== 'unsubscribed') {
              docsToUpdate.push({
                ref: d.ref,
                updates: { status: 'unsubscribed', unsubscribedAt: data.unsubscribedAt || new Date().toISOString() }
              });
            }
          } else {
            const existing = seenDocEmails.get(email);
            if (isOptedOut && existing.data.status !== 'unsubscribed') {
              docsToUpdate.push({
                ref: existing.ref,
                updates: { status: 'unsubscribed', unsubscribedAt: new Date().toISOString() }
              });
              existing.data.status = 'unsubscribed';
            }
            docsToDelete.push(d.ref);
            dbDuplicatesRemoved++;
          }
        });

        for (const item of docsToUpdate) {
          await updateDoc(item.ref, item.updates).catch(e => console.warn(e));
        }
        for (const ref of docsToDelete) {
          await deleteDoc(ref).catch(e => console.warn(e));
        }
      } catch (err) {
        console.warn('Firestore deduplication scan error:', err);
      }
    }

    return {
      before: baseContacts.length,
      after: cleanContacts.length,
      duplicatesRemoved: duplicateCount + dbDuplicatesRemoved
    };
  };

  const dispatchBroadcastCampaign = async (campaign: EmailCampaign, recipients: MailingContact[]) => {
    try {
      const res = await fetch('/api/brevo/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaign, recipients })
      });
      const data = await res.json();
      if (data?.success) {
        const updatedCamp: EmailCampaign = {
          ...campaign,
          status: 'sent',
          sentAt: new Date().toISOString(),
          recipientCount: data.sentCount || recipients.length
        };
        saveEmailCampaign(updatedCamp);

        // Record Broadcast Audit Log
        const senderName = firebaseUser?.displayName || firebaseUser?.email || (isLegacyAdminLoggedIn ? 'Spud (Admin)' : 'Spud (Admin)');
        const auditRecipients: BroadcastRecipientAudit[] = recipients.map(r => {
          const resItem = (data.results || []).find((res: any) => (res.email || '').toLowerCase() === (r.email || '').toLowerCase());
          const isSent = resItem ? resItem.status === 201 : !data.warning;
          const rec: BroadcastRecipientAudit = {
            name: r.name || 'Valued Client',
            email: r.email,
            status: isSent ? 'sent' : (data.warning ? 'simulated' : 'failed'),
            sentAt: new Date().toISOString()
          };
          if (resItem?.error) {
            rec.error = String(resItem.error);
          }
          return rec;
        });

        const auditEntry: BroadcastAuditEntry = {
          id: `audit-${Date.now()}`,
          campaignId: campaign.id || 'custom',
          campaignTitle: campaign.title || 'Broadcast Campaign',
          subject: campaign.subject || '',
          heading: campaign.heading || '',
          bodyContent: campaign.bodyContent || '',
          ctaText: campaign.ctaText || '',
          ctaUrl: campaign.ctaUrl || '',
          segment: campaign.segment || 'all',
          sentAt: new Date().toISOString(),
          sentBy: senderName || 'Spud (Admin)',
          recipientCount: auditRecipients.length,
          recipients: auditRecipients
        };

        setBroadcastAudits(prev => {
          const updated = [auditEntry, ...prev];
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(`${LOCAL_STORAGE_PREFIX}broadcast_audits`, JSON.stringify(updated));
            } catch (e) {}
          }
          return updated;
        });

        if (db) {
          const sanitizeForFirestore = (obj: any): any => {
            if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
            if (obj !== null && typeof obj === 'object') {
              const clean: Record<string, any> = {};
              for (const [k, v] of Object.entries(obj)) {
                if (v !== undefined) clean[k] = sanitizeForFirestore(v);
              }
              return clean;
            }
            return obj;
          };
          const cleanAudit = sanitizeForFirestore(auditEntry);
          setDoc(doc(db, 'broadcast_audits', auditEntry.id), cleanAudit).catch(e => console.warn('Audit save error:', e));
        }

        addNotification({
          type: 'system',
          title: 'Seasonal Broadcast Dispatched via Brevo',
          message: `Campaign "${campaign.title}" successfully sent to ${data.sentCount || recipients.length} clients!`,
          actionUrl: '/admin'
        });
      }
      return data;
    } catch (err: any) {
      console.error('Dispatch campaign failed:', err);
      return { success: false, error: err?.message };
    }
  };

  // FAQ Handlers (Firestore Synced)
  const addFaq = async (faqData: Omit<FaqItem, 'id'>) => {
    const id = `faq-${Date.now()}`;
    const newFaq: FaqItem = {
      ...faqData,
      id,
      order: faqData.order ?? (faqs.length + 1),
      showOnHome: faqData.showOnHome ?? true,
      updatedAt: new Date().toISOString()
    };
    setFaqs(prev => {
      const updated = [...prev, newFaq];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(updated));
      }
      return updated;
    });
    await syncToFirestore('faqs', id, newFaq);
    addNotification({
      type: 'system',
      title: 'New FAQ Question Published',
      message: `Added: "${newFaq.question.slice(0, 45)}..."`,
      actionUrl: '/admin'
    });
  };

  const updateFaq = async (id: string, updates: Partial<FaqItem>) => {
    let targetFaq: FaqItem | null = null;
    setFaqs(prev => {
      const updated = prev.map(f => {
        if (f.id === id) {
          targetFaq = { ...f, ...updates, updatedAt: new Date().toISOString() };
          return targetFaq;
        }
        return f;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetFaq) {
      await syncToFirestore('faqs', id, targetFaq);
    }
  };

  const deleteFaq = async (id: string) => {
    setFaqs(prev => {
      const updated = prev.filter(f => f.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(updated));
      }
      return updated;
    });
    await deleteFromFirestore('faqs', id);
  };

  const reorderFaqs = async (newOrderedList: FaqItem[]) => {
    const updated = newOrderedList.map((f, idx) => ({ ...f, order: idx + 1 }));
    setFaqs(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(updated));
    }
    if (db) {
      for (const f of updated) {
        await syncToFirestore('faqs', f.id, f);
      }
    }
  };

  const restoreDefaultFaqs = async () => {
    const currentList = faqs && faqs.length > 0 ? faqs : [];
    const initialIds = new Set(initialFaqs.map(f => f.id));
    const merged: FaqItem[] = initialFaqs.map(f => ({ ...f }));

    // Keep any custom FAQs that were added by the user
    currentList.forEach(existing => {
      if (!initialIds.has(existing.id)) {
        merged.push(existing);
      }
    });

    merged.sort((a, b) => (a.order || 0) - (b.order || 0));
    setFaqs(merged);

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}faqs`, JSON.stringify(merged));
      } catch (e) {}
    }

    if (db) {
      for (const item of merged) {
        await syncToFirestore('faqs', item.id, item);
      }
    }

    addNotification({
      type: 'system',
      title: 'FAQs Restored & Synchronized',
      message: `Successfully rebuilt and synchronized all ${merged.length} Scottish Piping Q&As to Cloud Firestore and local storage.`,
      actionUrl: '/admin/faqs'
    });
  };

  const updateSpudProfileAvatar = async (avatarUrl: string) => {
    const cleanUrl = avatarUrl.trim();
    if (!cleanUrl) return;

    setSpudProfileAvatarState(cleanUrl);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}spud_avatar`, cleanUrl);
      } catch (e) {}
    }

    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'spud_profile'), {
          avatarUrl: cleanUrl,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore setDoc spud_profile error:', err);
      }
    }

    // Sync with users collection in Firestore and local state
    const currentUsers = usersRef.current || users || [];
    const spudUser = currentUsers.find(u => u && (((u.email || '').toLowerCase() === 'piperspud@gmail.com') || u.role === 'owner'));
    if (spudUser && spudUser.avatarUrl !== cleanUrl) {
      updateUser(spudUser.id, { avatarUrl: cleanUrl }).catch(() => {});
    }

    setSocialPosts(prev => {
      const updated = prev.map(p => {
        if (p.authorRole === 'Spud the Piper') {
          return { ...p, authorAvatar: cleanUrl };
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}social_posts`, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });

    if (db) {
      try {
        const spudPosts = socialPosts.filter(p => p.authorRole === 'Spud the Piper');
        for (const post of spudPosts) {
          await syncToFirestore('social_posts', post.id, { ...post, authorAvatar: cleanUrl });
        }
      } catch (err) {
        console.warn('Syncing updated avatar to social_posts:', err);
      }
    }

    addNotification({
      type: 'system',
      title: 'Profile Picture Updated',
      message: "Spud's official profile avatar has been updated and synchronized across all pages and social posts.",
      actionUrl: '/social'
    });
  };

  // Gallery item handlers
  const addGalleryItem = async (item: Omit<GalleryItem, 'id' | 'createdAt'>) => {
    const id = `gal-${Date.now()}`;
    const newItem: GalleryItem = {
      ...item,
      id,
      createdAt: new Date().toISOString()
    };
    setGalleryItems(prev => {
      const updated = [newItem, ...(prev || [])];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gallery`, JSON.stringify(updated));
      }
      return updated;
    });
    await syncToFirestore('gallery', id, newItem);
    addNotification({
      type: 'system',
      title: 'New Gallery Photo Added',
      message: `Added: "${newItem.title}" (${newItem.martOrVenueName || newItem.location})`,
      actionUrl: '/gallery'
    });
  };

  const updateGalleryItem = async (id: string, updates: Partial<GalleryItem>) => {
    let targetItem: GalleryItem | null = null;
    setGalleryItems(prev => {
      const updated = (prev || []).map(g => {
        if (g.id === id) {
          targetItem = { ...g, ...updates };
          return targetItem;
        }
        return g;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gallery`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetItem) {
      await syncToFirestore('gallery', id, targetItem);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    setGalleryItems(prev => {
      const updated = (prev || []).filter(g => g.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gallery`, JSON.stringify(updated));
      }
      return updated;
    });
    await deleteFromFirestore('gallery', id);
  };

  const likeGalleryItem = async (id: string, delta: number = 1) => {
    let targetItem: GalleryItem | null = null;
    setGalleryItems(prev => {
      const updated = (prev || []).map(g => {
        if (g.id === id) {
          const currentLikes = typeof g.likes === 'number' ? g.likes : 0;
          const nextLikes = Math.max(0, currentLikes + delta);
          targetItem = { ...g, likes: nextLikes };
          return targetItem;
        }
        return g;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}gallery`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetItem) {
      await syncToFirestore('gallery', id, targetItem);
    }
  };

  // Partner Item Handlers (Firestore & LocalStorage synced)
  const addPartner = async (partnerData: Omit<PartnerItem, 'id'> | PartnerItem) => {
    const id = ('id' in partnerData && partnerData.id) ? partnerData.id : `partner-${Date.now()}`;
    const newPartner: PartnerItem = {
      ...partnerData,
      id,
      tags: partnerData.tags || []
    };
    setPartners(prev => {
      const updated = [newPartner, ...(prev || [])];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}partners`, JSON.stringify(updated));
      }
      return updated;
    });
    await syncToFirestore('partners', id, newPartner);
    addNotification({
      type: 'system',
      title: 'New Partner Card Added',
      message: `Added: "${newPartner.name}" (${newPartner.category})`,
      actionUrl: '/partners'
    });
  };

  const updatePartner = async (id: string, updates: Partial<PartnerItem>) => {
    let targetPartner: PartnerItem | null = null;
    setPartners(prev => {
      const updated = (prev || []).map(p => {
        if (p.id === id) {
          targetPartner = { ...p, ...updates };
          return targetPartner;
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}partners`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetPartner) {
      await syncToFirestore('partners', id, targetPartner);
    }
  };

  const deletePartner = async (id: string) => {
    setPartners(prev => {
      const updated = (prev || []).filter(p => p.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}partners`, JSON.stringify(updated));
      }
      return updated;
    });
    await deleteFromFirestore('partners', id);
  };

  const reorderPartners = async (newOrderedList: PartnerItem[]) => {
    setPartners(newOrderedList);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}partners`, JSON.stringify(newOrderedList));
    }
    if (db) {
      for (const p of newOrderedList) {
        await syncToFirestore('partners', p.id, p);
      }
    }
  };

  // Highland Attire & Tartan Studio Handlers (Firestore & LocalStorage synced)
  const addAttire = async (attireData: Omit<AttireItem, 'id'> | AttireItem): Promise<string> => {
    const id = ('id' in attireData && attireData.id) ? attireData.id : `attire-${Date.now()}`;
    const baseList = (attires && attires.length > 0) ? attires : initialAttires;
    const newAttire: AttireItem = {
      ...attireData,
      id,
      colorScheme: Array.isArray(attireData.colorScheme) ? attireData.colorScheme : ['#991B1B', '#1E3A8A', '#D4AF37'],
      imageUrl: attireData.imageUrl || '/og-image.png',
      order: attireData.order ?? (baseList.length + 1)
    };

    setAttires(prev => {
      const current = prev || [];
      // If the item already exists by ID, replace it; otherwise append it
      const exists = current.some(a => a.id === id);
      const updated = exists ? current.map(a => a.id === id ? newAttire : a) : [...current, newAttire];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}attires`, JSON.stringify(updated));
      }
      return updated;
    });

    await syncToFirestore('attires', id, newAttire);
    addNotification({
      type: 'system',
      title: 'New Highland Attire Added',
      message: `Added: "${newAttire.title}" (${newAttire.name})`,
      actionUrl: '/attire'
    });
    return id;
  };

  const updateAttire = async (id: string, updates: Partial<AttireItem>): Promise<boolean> => {
    let targetAttire: AttireItem | null = null;
    setAttires(prev => {
      const current = prev || [];
      const updated = current.map(a => {
        if (a.id === id) {
          targetAttire = { 
            ...a, 
            ...updates,
            colorScheme: updates.colorScheme !== undefined ? updates.colorScheme : a.colorScheme
          };
          return targetAttire;
        }
        return a;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}attires`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetAttire) {
      await syncToFirestore('attires', id, targetAttire);
      return true;
    }
    return false;
  };

  const deleteAttire = async (id: string): Promise<boolean> => {
    setAttires(prev => {
      const current = prev || [];
      const updated = current.filter(a => a.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}attires`, JSON.stringify(updated));
      }
      return updated;
    });
    await deleteFromFirestore('attires', id);
    addNotification({
      type: 'system',
      title: 'Highland Attire Option Removed',
      message: `Removed attire style from Tartan Studio and booking forms.`,
      actionUrl: '/attire'
    });
    return true;
  };

  const setSelectedAttireId = (id: string) => {
    setSelectedAttireIdState(id);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}selected_attire_id`, id);
      } catch (e) {}
    }
  };

  const reorderAttires = async (newOrderedList: AttireItem[]): Promise<void> => {
    setAttires(newOrderedList);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}attires`, JSON.stringify(newOrderedList));
    }
    if (db) {
      for (let i = 0; i < newOrderedList.length; i++) {
        const item = { ...newOrderedList[i], order: i + 1 };
        await syncToFirestore('attires', item.id, item);
      }
    }
  };

  // Video Showcase Handlers (Firestore & LocalStorage synced)
  const addVideo = async (videoData: Omit<VideoItem, 'id'> | VideoItem): Promise<string> => {
    const id = ('id' in videoData && videoData.id) ? videoData.id : `vid-${Date.now()}`;
    const baseList = (videos && videos.length > 0) ? videos : initialVideos;
    const newVideo: VideoItem = {
      ...videoData,
      id,
      order: videoData.order ?? (baseList.length + 1),
      addedAt: videoData.addedAt || new Date().toISOString()
    };

    if (db) {
      for (const initItem of initialVideos) {
        if (!baseList.some(b => b.id === initItem.id)) {
          await syncToFirestore('videos', initItem.id, initItem);
        }
      }
    }

    setVideos(prev => {
      const current = (prev && prev.length > 0) ? prev : initialVideos;
      const exists = current.some(v => v.id === id);
      const updated = exists ? current.map(v => v.id === id ? newVideo : v) : [...current, newVideo];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}videos`, JSON.stringify(updated));
      }
      return updated;
    });

    await syncToFirestore('videos', id, newVideo);
    addNotification({
      type: 'system',
      title: 'New Video Added to Showcase',
      message: `Added: "${newVideo.title}"`,
      actionUrl: '/meet-spud'
    });
    return id;
  };

  const updateVideo = async (id: string, updates: Partial<VideoItem>): Promise<boolean> => {
    let targetVideo: VideoItem | null = null;
    setVideos(prev => {
      const current = (prev && prev.length > 0) ? prev : initialVideos;
      const updated = current.map(v => {
        if (v.id === id) {
          targetVideo = { ...v, ...updates };
          return targetVideo;
        }
        return v;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}videos`, JSON.stringify(updated));
      }
      return updated;
    });
    if (targetVideo) {
      await syncToFirestore('videos', id, targetVideo);
      return true;
    }
    return false;
  };

  const deleteVideo = async (id: string): Promise<boolean> => {
    setVideos(prev => {
      const current = (prev && prev.length > 0) ? prev : initialVideos;
      const updated = current.filter(v => v.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}videos`, JSON.stringify(updated));
      }
      return updated;
    });
    await deleteFromFirestore('videos', id);
    addNotification({
      type: 'system',
      title: 'Video Removed',
      message: `Removed video from Spud\'s video showcase.`,
      actionUrl: '/meet-spud'
    });
    return true;
  };

  const reorderVideos = async (newOrderedList: VideoItem[]): Promise<void> => {
    setVideos(newOrderedList);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}videos`, JSON.stringify(newOrderedList));
    }
    if (db) {
      for (let i = 0; i < newOrderedList.length; i++) {
        const item = { ...newOrderedList[i], order: i + 1 };
        await syncToFirestore('videos', item.id, item);
      }
    }
  };

  // Spud's Blog & Video Distribution Hub Handlers
  const addBlogPost = async (postData: Omit<BlogPost, 'id' | 'createdAt'> | BlogPost): Promise<string> => {
    const id = ('id' in postData && postData.id) ? postData.id : `post-${Date.now()}`;
    const now = new Date().toISOString();
    const newPost: BlogPost = {
      ...postData,
      id,
      author: postData.author || 'Spud The Piper',
      publishDate: postData.publishDate || now.split('T')[0],
      isPublished: postData.isPublished !== undefined ? postData.isPublished : true,
      views: postData.views ?? 0,
      likes: postData.likes ?? 0,
      createdAt: ('createdAt' in postData && postData.createdAt) ? postData.createdAt : now,
      updatedAt: now
    };

    setBlogPosts(prev => {
      const current = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const exists = current.some(p => p.id === id);
      const updated = exists ? current.map(p => p.id === id ? newPost : p) : [newPost, ...current];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });

    await syncToFirestore('blog_posts', id, newPost);
    logUserActivity('content', 'Published Blog Story', newPost.title);
    addNotification({
      type: 'system',
      title: 'New Story Published to Spud\'s Blog',
      message: `"${newPost.title}" is now published.`,
      actionUrl: `/blog?story=${newPost.slug}`
    });
    return id;
  };

  const updateBlogPost = async (id: string, updates: Partial<BlogPost>): Promise<boolean> => {
    const now = new Date().toISOString();
    const current = (blogPosts && blogPosts.length > 0) ? blogPosts : initialBlogPosts;
    const existing = current.find(p => p.id === id);
    const targetPost: BlogPost = existing 
      ? { ...existing, ...updates, updatedAt: now } 
      : { ...updates, id, updatedAt: now } as BlogPost;

    setBlogPosts(prev => {
      const list = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const exists = list.some(p => p.id === id);
      const updated = exists ? list.map(p => p.id === id ? targetPost : p) : [targetPost, ...list];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });

    await syncToFirestore('blog_posts', id, targetPost);
    logUserActivity('content', 'Edited Blog Story', targetPost.title || id);
    return true;
  };

  const deleteBlogPost = async (id: string): Promise<boolean> => {
    // 1. Add ID to local deleted tombstone set so initialBlogPosts never resurrects it
    let deletedSet = new Set<string>();
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`);
        if (stored) deletedSet = new Set(JSON.parse(stored));
        deletedSet.add(id);
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}deleted_blog_posts`, JSON.stringify(Array.from(deletedSet)));
      } catch (e) {}
    }

    // 2. Remove from active state and persist to localStorage
    setBlogPosts(prev => {
      const current = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const updated = current.filter(p => p.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });

    // 3. Delete document from Firestore
    await deleteFromFirestore('blog_posts', id);

    // 4. Save tombstone to Firestore settings/deleted_records so ALL devices sync
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'deleted_records'), {
          deletedBlogPostIds: arrayUnion(id),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore deleted_records sync note for blog:', e);
      }
    }

    addNotification({
      type: 'system',
      title: 'Blog Story Removed',
      message: 'The story was deleted from Spud\'s blog.',
      actionUrl: '/admin'
    });
    return true;
  };

  const togglePublishBlogPost = async (id: string): Promise<boolean> => {
    let newStatus = false;
    let targetPost: BlogPost | null = null;
    setBlogPosts(prev => {
      const current = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const updated = current.map(p => {
        if (p.id === id) {
          newStatus = !p.isPublished;
          targetPost = { ...p, isPublished: newStatus, updatedAt: new Date().toISOString() };
          return targetPost;
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });

    if (targetPost) {
      await syncToFirestore('blog_posts', id, targetPost);
    }
    return newStatus;
  };

  const likeBlogPost = async (id: string, delta: number = 1): Promise<void> => {
    setBlogPosts(prev => {
      const current = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const updated = current.map(p => {
        if (p.id === id) {
          const newLikes = Math.max(0, (p.likes ?? 0) + delta);
          return { ...p, likes: newLikes };
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });
    try {
      if (db) {
        await setDoc(doc(db, 'blog_posts', id), {
          likes: increment(delta)
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Could not update likes on Firestore:', e);
    }
  };

  const recordBlogPostView = async (id: string): Promise<void> => {
    // Session-level deduplication: Only count 1 view per story per browser session to prevent infinite runaway loops
    if (typeof window !== 'undefined') {
      try {
        const sessionKey = `spud_viewed_story_${id}`;
        if (sessionStorage.getItem(sessionKey)) {
          return; // Already recorded for this session, ignore
        }
        sessionStorage.setItem(sessionKey, '1');
      } catch (e) {}
    }

    setBlogPosts(prev => {
      const current = (prev && prev.length > 0) ? prev : initialBlogPosts;
      const updated = current.map(p => {
        if (p.id === id) {
          return { ...p, views: (p.views ?? 0) + 1 };
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_PREFIX}blog_posts`, JSON.stringify(updated));
      }
      return updated;
    });
    try {
      if (db) {
        await setDoc(doc(db, 'blog_posts', id), {
          views: increment(1)
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Could not update views on Firestore:', e);
    }
  };

  // Modal handlers
  const openBrevoPreview = (booking: BookingEvent) => {
    const paypalLink = `https://spudthepiper.com/pay?id=${booking.id}`;
    setActiveBrevoEmail({
      isOpen: true,
      recipientName: booking.clientName,
      recipientEmail: booking.clientEmail,
      booking,
      paypalLink
    });
  };

  const closeBrevoPreview = () => {
    setActiveBrevoEmail(null);
  };

  const openPayPalModal = (booking: BookingEvent) => {
    setActivePayPalModal({
      isOpen: true,
      booking
    });
  };

  const closePayPalModal = () => {
    setActivePayPalModal(null);
  };

  const setShowLiveStream = (show: boolean) => {
    setShowLiveStreamState(show);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}show_livestream`, show ? 'true' : 'false');
    }
    if (db) {
      setDoc(doc(db, 'settings', 'livestream'), { showLiveStream: show }, { merge: true }).catch(e => console.warn(e));
    }
  };

  const toggleLiveStream = () => {
    setShowLiveStream(!showLiveStream);
  };

  const unreadNotifCount = (notifications || []).filter(n => n && !n.isRead).length;
  const unreadChatCount = (chatMessages || []).filter(m => m && !m.isRead && m.sender === 'client').length;

  return (
    <AppContext.Provider value={{
      isMounted,
      isAdminLoggedIn,
      firebaseUser,
      users,
      currentUserRecord,
      currentUserRole,
      isOwnerOrDev,
      canViewModule,
      canEditModule,
      getUserModuleAccess,
      adminWhitelist,
      addUser,
      updateUser,
      updateUserPermissions,
      syncAllUsersToFirestore,
      toggleUserOnlineStatus,
      removeUser,
      addAuthorizedAdmin,
      removeAuthorizedAdmin,
      isEmailAuthorized,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      sendPasswordReset,
      loginAdmin,
      logoutAdmin,
      currentDeviceId,
      revokeDeviceSession,
      revokeAllOtherDevices,
      logUserActivity,
      isPinUnlocked,
      hasSecurityPinSet,
      setUserSecurityPin,
      verifyUserSecurityPin,
      resetUserSecurityPin,
      lockBackOfficePin,
      services,
      createService,
      updateService,
      deleteService,
      getServiceBySlug,
      isVisualEditMode,
      toggleVisualEditMode,
      cmsBlocks,
      editingBlock,
      setEditingBlock,
      updateCmsBlock,
      getCmsContent,
      bookings,
      createBooking,
      updateBooking,
      addBookingAudit,
      sendBookingMessage,
      approveBooking,
      resendApprovalEmail,
      rejectBooking,
      revertDeclinedBooking,
      reinstateAndApproveBooking,
      markDepositPaid,
      markRemainingBalancePaid,
      sendSevenDayReminder,
      sendOneDayReminder,
      deleteBooking,
      googleCalendarEvents,
      isGoogleCalendarLoading,
      lastGoogleCalendarSync,
      googleCalendarError,
      syncGoogleCalendar,
      isGoogleCalendarBlockEnabled,
      setIsGoogleCalendarBlockEnabled,
      googleCalendarUrl,
      setGoogleCalendarUrl,
      travelConfig,
      updateTravelConfig,
      pricingConfig,
      updatePricingConfig,
      mailingContacts,
      emailCampaigns,
      addMailingContact,
      removeMailingContact,
      updateMailingContact,
      saveEmailCampaign,
      dispatchBroadcastCampaign,
      syncCrmToMailingList,
      broadcastAudits,
      clearBroadcastAudits,
      optOutContact,
      optInContact,
      optOutEmails,
      deduplicateAndCleanMailingList,
      showLiveStream,
      toggleLiveStream,
      setShowLiveStream,
      reviews,
      submitReview,
      approveReview,
      rejectReview,
      toggleFeatureReview,
      updateReview,
      respondToReview,
      responseToReview: respondToReview,
      deleteReview,
      socialPosts,
      createSocialPost,
      likeSocialPost,
      addCommentToPost,
      deleteSocialPost,
      forumCategories,
      createForumCategory,
      deleteForumCategory,
      editForumCategory,
      socialLinks,
      updateSocialLinks,
      
      // Live Chat & Message Center
      isSpudOnline,
      toggleSpudOnline,
      setSpudOnline,
      quickResponses,
      addQuickResponse,
      updateQuickResponse,
      deleteQuickResponse,
      chatSessions,
      activeChatSessionId,
      setActiveChatSessionId,
      chatMessages,
      sendChatMessage,
      submitOfflineInquiry,
      markChatAsRead,
      markSessionResolved,
      reopenSession,
      deleteChatSession,
      clearAllChatHistory,
      waitingChatSessionsCount: chatSessions.filter(s => s.isWaitingForSpud && s.status !== 'resolved').length,
      unreadChatCount,

      audioPlaybackEnabled,
      setAudioPlaybackEnabled,
      currentPlayingTune,
      playTune,
      playSampleTune,
      stopTune,
      tunesList,
      addTune,
      updateTune,
      deleteTune,
      notifications,
      unreadNotifCount,
      markNotifAsRead,
      clearAllNotifs,
      deleteNotification,
      addNotification,
      testDeviceNotificationAlert,
      requestNotificationPermission,
      seoPages,
      seoConfig,
      getSeoForPage,
      updatePageSeo,
      updateSeoConfig,
      activeSeoDrawerPageId,
      openSeoDrawer,
      closeSeoDrawer,
      faqs,
      addFaq,
      updateFaq,
      deleteFaq,
      reorderFaqs,
      restoreDefaultFaqs,
      spudProfileAvatar,
      updateSpudProfileAvatar,
      galleryItems,
      addGalleryItem,
      updateGalleryItem,
      deleteGalleryItem,
      likeGalleryItem,
      partners,
      addPartner,
      updatePartner,
      deletePartner,
      reorderPartners,
      attires,
      selectedAttireId,
      setSelectedAttireId,
      addAttire,
      updateAttire,
      deleteAttire,
      reorderAttires,
      videos,
      addVideo,
      updateVideo,
      deleteVideo,
      reorderVideos,
      blogPosts,
      addBlogPost,
      updateBlogPost,
      deleteBlogPost,
      togglePublishBlogPost,
      likeBlogPost,
      recordBlogPostView,
      isSyncingFirestore,
      syncAllToFirestore,
      activeBrevoEmail,
      openBrevoPreview,
      closeBrevoPreview,
      activePayPalModal,
      openPayPalModal,
      closePayPalModal,
      isOffline,
      isOfflineShowcaseMode,
      toggleOfflineShowcaseMode,
      offlineQueueCount,
      syncOfflineQueue,
      isSyncingOfflineQueue,
      offlineLastSyncedAt
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
