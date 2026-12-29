'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Clock, 
  Check, 
  CheckCircle2,
  Smile, 
  Phone,
  Mail,
  Plus,
  Edit2,
  Trash2,
  Settings2,
  X,
  Radio,
  AlertCircle,
  Smartphone,
  Globe,
  Calendar,
  Layers,
  Search,
  Filter,
  Users
} from 'lucide-react';
import { ChatMessage, QuickResponse, ChatSession } from '@/types/spud';

// Helper to extract a reliable Date from a ChatMessage
function getMessageDate(msg: ChatMessage): Date | null {
  if (msg.createdAt) {
    const d = new Date(msg.createdAt);
    if (!isNaN(d.getTime())) return d;
  }
  if (msg.id && msg.id.startsWith('msg-')) {
    const rawMs = msg.id.replace(/^msg-/, '').split('-')[0];
    const ms = Number(rawMs);
    if (!isNaN(ms) && ms > 1500000000000) {
      const d = new Date(ms);
      if (!isNaN(d.getTime())) return d;
    }
  }
  if (msg.timestamp) {
    const parsed = Date.parse(msg.timestamp);
    if (!isNaN(parsed)) return new Date(parsed);
  }
  return null;
}

// Formats message timestamp with both date and time
function formatMessageDateTime(msg: ChatMessage): string {
  const d = getMessageDate(msg);
  
  let timeStr = '';
  if (msg.timestamp) {
    const parts = msg.timestamp.split(',');
    if (parts.length > 1) {
      timeStr = parts[parts.length - 1].trim();
    } else if (msg.timestamp.includes(':')) {
      timeStr = msg.timestamp.trim();
    }
  }
  if (!timeStr && d) {
    timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  if (!d) {
    return msg.timestamp || 'Just now';
  }

  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const isSameYear = d.getFullYear() === now.getFullYear();

  if (isToday) {
    return `Today • ${timeStr}`;
  }
  if (isYesterday) {
    return `Yesterday • ${timeStr}`;
  }

  const dayMonth = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const yearStr = isSameYear ? '' : ` ${d.getFullYear()}`;
  return `${dayMonth}${yearStr} • ${timeStr}`;
}

// Full date/time for tooltip hover
function getMessageFullHover(msg: ChatMessage): string {
  const d = getMessageDate(msg);
  if (!d) return msg.timestamp || '';
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Day grouping key
function getMessageDayKey(msg: ChatMessage): string {
  const d = getMessageDate(msg);
  if (d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return 'unknown';
}

// Day divider label
function formatDayDividerLabel(dayKey: string, date: Date | null): string {
  if (!date || dayKey === 'unknown') return 'Message Thread';
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return `Today • ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday • ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// Format timestamp for session list in Column 1
function formatSessionListTimestamp(session: ChatSession, allMessages: ChatMessage[]): string {
  const sessionMsgs = (allMessages || []).filter(m => m && m.sessionId === session.id);
  const lastMsg = sessionMsgs[sessionMsgs.length - 1];
  const d = lastMsg ? getMessageDate(lastMsg) : (session.createdAt ? new Date(session.createdAt) : null);

  if (d && !isNaN(d.getTime())) {
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (isToday) return `Today, ${timeStr}`;
    if (isYesterday) return `Yesterday, ${timeStr}`;

    const isSameYear = d.getFullYear() === now.getFullYear();
    const dayMonth = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return isSameYear ? `${dayMonth}, ${timeStr}` : `${dayMonth} ${d.getFullYear()}`;
  }

  return session.lastTimestamp || 'Just now';
}

// Format timeline date in Column 3
function formatTimelineDate(input: string | Date | null | undefined): string {
  if (!input) return 'Recently';
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return String(input);

  const dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${dateStr} at ${timeStr}`;
}

export const AdminMessageCenter: React.FC = () => {
  const { 
    chatMessages, 
    sendChatMessage,
    chatSessions,
    activeChatSessionId,
    setActiveChatSessionId,
    markChatAsRead,
    markSessionResolved,
    deleteChatSession,
    clearAllChatHistory,
    isSpudOnline,
    toggleSpudOnline,
    setSpudOnline,
    quickResponses,
    addQuickResponse,
    updateQuickResponse,
    deleteQuickResponse,
    waitingChatSessionsCount,
    unreadChatCount,
    currentUserRecord,
    currentUserRole,
    firebaseUser,
    reopenSession
  } = useApp();

  const isDeveloper = currentUserRole === 'developer' || currentUserRecord?.role === 'developer';
  const rawDeveloperName = currentUserRecord?.displayName || currentUserRecord?.name || firebaseUser?.displayName || 'Allan';
  const formattedDeveloperName = rawDeveloperName.toLowerCase().includes('developer') 
    ? rawDeveloperName 
    : `${rawDeveloperName} (Developer)`;

  const [replySenderRole, setReplySenderRole] = useState<'developer' | 'spud'>(isDeveloper ? 'developer' : 'spud');

  React.useEffect(() => {
    if (isDeveloper) {
      setReplySenderRole('developer');
    }
  }, [isDeveloper]);

  const [replyText, setReplyText] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'active' | 'waiting' | 'inquiries' | 'resolved' | 'all'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Quick Response Modal & Filter
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [editingQrId, setEditingQrId] = useState<string | null>(null);
  const [qrFormTitle, setQrFormTitle] = useState('');
  const [qrFormCategory, setQrFormCategory] = useState<QuickResponse['category']>('Weddings');
  const [qrFormText, setQrFormText] = useState('');

  // Email Reply Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Derive all active sessions including auto-synthesized sessions from orphaned messages
  const effectiveSessions = React.useMemo(() => {
    const sessionMap = new Map<string, ChatSession>();
    
    // 1. Add known chatSessions (preserving status such as 'resolved' from Firestore)
    (chatSessions || []).forEach(s => {
      if (s && s.id) sessionMap.set(s.id, { ...s });
    });

    // 2. Synthesize missing sessions or enrich partial Firestore stub docs from chatMessages
    (chatMessages || []).forEach(m => {
      if (!m) return;
      const sId = m.sessionId || 'session-visitor-live';
      const inferredVisitorName =
        m.sender === 'client' && m.senderName && m.senderName !== 'Spud the Piper' && !m.senderName.includes('Developer')
          ? m.senderName
          : undefined;

      const existing = sessionMap.get(sId);
      if (existing) {
        // Enrich missing display metadata from messages without altering Firestore status/waiting flags
        if (!existing.visitorName && inferredVisitorName) existing.visitorName = inferredVisitorName;
        if (!existing.visitorEmail && m.visitorEmail) existing.visitorEmail = m.visitorEmail;
        if (!existing.visitorPhone && m.visitorPhone) existing.visitorPhone = m.visitorPhone;
        if (!existing.lastMessage && m.text) existing.lastMessage = m.text;
        if (!existing.lastTimestamp && m.timestamp) existing.lastTimestamp = m.timestamp;
      } else {
        sessionMap.set(sId, {
          id: sId,
          visitorName: inferredVisitorName || 'Website Visitor',
          visitorEmail: m.visitorEmail,
          visitorPhone: m.visitorPhone,
          lastMessage: m.text,
          lastTimestamp: m.timestamp || 'Just now',
          unreadCount: m.sender === 'client' && !m.isRead ? 1 : 0,
          isWaitingForSpud: m.sender === 'client',
          status: 'active',
          activePage: 'Website Live Chat',
          ipOrLocation: 'Online Session',
          device: 'Online Visitor',
          createdAt: new Date().toISOString()
        });
      }
    });

    // Ensure every session has a fallback display name
    sessionMap.forEach(s => {
      if (!s.visitorName) s.visitorName = 'Website Visitor';
      if (!s.lastMessage) s.lastMessage = 'No messages yet';
    });

    return Array.from(sessionMap.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [chatSessions, chatMessages]);

  // Queue counts
  const activeCount = effectiveSessions.filter(s => s.status !== 'resolved').length;
  const waitingCount = effectiveSessions.filter(s => s.isWaitingForSpud && s.status !== 'resolved').length;
  const inquiriesCount = effectiveSessions.filter(s => s.status === 'offline_inquiry').length;
  const resolvedCount = effectiveSessions.filter(s => s.status === 'resolved').length;

  // Filter sessions list
  const filteredSessions = (effectiveSessions || []).filter(s => {
    if (!s) return false;
    // Category filter
    if (sessionFilter === 'active' && s.status === 'resolved') return false;
    if (sessionFilter === 'waiting' && (!s.isWaitingForSpud || s.status === 'resolved')) return false;
    if (sessionFilter === 'inquiries' && s.status !== 'offline_inquiry') return false;
    if (sessionFilter === 'resolved' && s.status !== 'resolved') return false;
    
    // Search filter
    const q = (searchTerm || '').toLowerCase().trim();
    if (q) {
      const matchName = (s.visitorName || '').toLowerCase().includes(q);
      const matchMsg = (s.lastMessage || '').toLowerCase().includes(q);
      const matchEmail = (s.visitorEmail || '').toLowerCase().includes(q);
      if (!matchName && !matchMsg && !matchEmail) return false;
    }
    return true;
  });

  // Active session object
  const activeSession = effectiveSessions.find(s => s.id === activeChatSessionId) || 
    filteredSessions[0] || 
    effectiveSessions.find(s => s.status !== 'resolved') || 
    effectiveSessions[0];
  const currentSessionId = activeSession?.id || (chatMessages.length > 0 ? (chatMessages[0].sessionId || 'session-visitor-live') : '');

  // Automatically mark the currently viewed session as read
  React.useEffect(() => {
    if (activeSession?.id) {
      markChatAsRead(activeSession.id);
    }
  }, [activeSession?.id]);

  // Filter messages for current active session
  const activeSessionMessages = chatMessages.filter(m => {
    if (!m) return false;
    if (!currentSessionId) return true;
    return m.sessionId === currentSessionId || (!m.sessionId && effectiveSessions.length <= 1);
  });

  const handleResolveSession = (sessionId: string) => {
    markSessionResolved(sessionId);
    const remaining = filteredSessions.filter(s => s.id !== sessionId);
    if (remaining.length > 0) {
      setActiveChatSessionId(remaining[0].id);
    } else {
      const nextUnresolved = effectiveSessions.find(s => s.id !== sessionId && s.status !== 'resolved');
      setActiveChatSessionId(nextUnresolved ? nextUnresolved.id : '');
    }
  };

  const handleReopenSession = (sessionId: string) => {
    reopenSession(sessionId);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const targetSession = currentSessionId || activeSession?.id || `session-visitor-${Date.now()}`;
    const senderRole = isDeveloper ? replySenderRole : 'spud';
    const senderName = senderRole === 'developer' ? formattedDeveloperName : 'Spud the Piper';
    
    sendChatMessage(replyText, senderRole, targetSession, undefined, undefined, undefined, senderName);
    setReplyText('');
  };

  const handleSelectSession = (sessionId: string) => {
    setActiveChatSessionId(sessionId);
    markChatAsRead(sessionId);
  };

  const handleInsertQuickResponse = (content: string) => {
    setReplyText(content);
  };

  const handleOpenEmailModal = () => {
    if (!activeSession?.visitorEmail) return;
    setEmailSubject(`Regarding Your Bagpipe Inquiry - Spud the Piper`);
    setEmailBody(
      `Hi ${activeSession.visitorName || 'there'},\n\nThank you for reaching out regarding your inquiry.\n\n`
    );
    setEmailStatusMsg(null);
    setIsEmailModalOpen(true);
  };

  const handleSendEmailReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession?.visitorEmail || !emailBody.trim() || isSendingEmail) return;

    setIsSendingEmail(true);
    setEmailStatusMsg(null);

    try {
      const res = await fetch('/api/brevo/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'inquiry_reply',
          to: activeSession.visitorEmail,
          name: activeSession.visitorName,
          subject: emailSubject.trim() || 'Regarding Your Bagpipe Inquiry - Spud the Piper',
          replyMessage: emailBody.trim(),
          originalQuestion: activeSession.lastMessage || ''
        })
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setEmailStatusMsg({ type: 'success', text: 'Email reply sent successfully via Brevo!' });
        
        // Append to chat thread as a system/sent email log
        const sentNote = `✉️ [Email Sent via Brevo to ${activeSession.visitorEmail}]:\n${emailBody.trim()}`;
        const senderRole = isDeveloper ? replySenderRole : 'spud';
        const senderName = senderRole === 'developer' ? formattedDeveloperName : 'Spud the Piper';
        sendChatMessage(sentNote, senderRole, activeSession.id, undefined, undefined, undefined, senderName);
        
        // Mark session resolved and advance
        handleResolveSession(activeSession.id);

        setTimeout(() => {
          setIsEmailModalOpen(false);
          setEmailStatusMsg(null);
        }, 1500);
      } else {
        setEmailStatusMsg({ type: 'error', text: result.error || 'Failed to send email. Please check your Brevo configuration.' });
      }
    } catch (err: any) {
      setEmailStatusMsg({ type: 'error', text: err.message || 'Network error sending email.' });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleOpenNewQrModal = () => {
    setEditingQrId(null);
    setQrFormTitle('');
    setQrFormCategory('Weddings');
    setQrFormText('');
    setIsQrModalOpen(true);
  };

  const handleOpenEditQrModal = (qr: QuickResponse) => {
    setEditingQrId(qr.id);
    setQrFormTitle(qr.title);
    setQrFormCategory(qr.category);
    setQrFormText(qr.text);
    setIsQrModalOpen(true);
  };

  const handleSaveQrForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrFormTitle.trim() || !qrFormText.trim()) return;

    if (editingQrId) {
      updateQuickResponse(editingQrId, {
        title: qrFormTitle.trim(),
        category: qrFormCategory,
        text: qrFormText.trim()
      });
    } else {
      addQuickResponse({
        title: qrFormTitle.trim(),
        category: qrFormCategory,
        text: qrFormText.trim()
      });
    }
    setIsQrModalOpen(false);
  };

  const categoriesList: { id: QuickResponse['category'] | 'all'; label: string }[] = [
    { id: 'all', label: 'All Categories' },
    { id: 'Weddings', label: '💍 Weddings' },
    { id: 'Pricing', label: '💷 Pricing & Deposits' },
    { id: 'Travel', label: '🗺️ Travel Radius' },
    { id: 'Attire', label: '👗 Attire & Tartans' },
    { id: 'Tunes', label: '🎵 Tunes & Music' },
    { id: 'Booking', label: '📅 Booking Diary' },
    { id: 'General', label: '💬 General' }
  ];

  const filteredQuickResponses = quickResponses.filter(q => {
    if (selectedCategoryFilter !== 'all' && q.category !== selectedCategoryFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header & Status Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-tartan-card p-6 rounded-3xl border border-tartan-border shadow-xl">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white font-serif">Live Message Center</h2>
            {waitingChatSessionsCount > 0 && (
              <span className="bg-red-500/20 text-red-300 border border-red-500/40 text-xs px-2.5 py-1 rounded-full font-bold animate-pulse flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {waitingChatSessionsCount} Waiting for Reply
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Real-time chat dispatch, multi-visitor queue management & canned quick replies
          </p>
        </div>

        {/* Spud Online / Offline Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-tartan-dark/90 p-2 sm:p-2.5 rounded-2xl border border-tartan-border shadow-md">
          <div className="flex items-center gap-2 pl-3 pr-2">
            <span className={`w-3.5 h-3.5 rounded-full ${isSpudOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
            <div className="text-left">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold block">Spud Status</span>
              <span className={`text-xs font-bold ${isSpudOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isSpudOnline ? '🟢 Live & Online' : '🔴 Offline / Away'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSpudOnline}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition shadow flex items-center gap-1.5 ${
                isSpudOnline 
                  ? 'bg-amber-600/30 text-amber-300 hover:bg-amber-600/50 border border-amber-500/40' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-900/50'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isSpudOnline ? 'Set Offline' : 'Go Online'}</span>
            </button>
            <span className="text-[10px] text-gray-400/90 bg-tartan-navy/80 px-2.5 py-1.5 rounded-xl border border-tartan-border/60 hidden sm:inline-block">
              Auto-switches to offline when everyone logs out
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Sessions List (4 cols) - Middle Chat Stream (5 cols) - Right Intelligence (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= COLUMN 1: SESSIONS & QUEUE (4 cols) ================= */}
        <div className="lg:col-span-4 bg-tartan-card rounded-3xl border border-tartan-border shadow-xl flex flex-col h-[650px] overflow-hidden">
          
          {/* Queue Filter Bar */}
          <div className="p-4 border-b border-tartan-border bg-tartan-navy space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-tartan-gold" />
                Conversations ({filteredSessions.length})
              </span>
              <div className="flex items-center gap-2">
                {unreadChatCount > 0 && (
                  <button
                    onClick={() => markChatAsRead()}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1 font-semibold"
                    title="Mark all messages across all conversations as read"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark All Read
                  </button>
                )}
                {effectiveSessions.length > 0 && (
                  <button
                    onClick={() => {
                      if (confirm('Clear all chat conversations & reset for live testing?')) {
                        clearAllChatHistory();
                      }
                    }}
                    className="text-[11px] text-red-400 hover:text-red-300 hover:underline flex items-center gap-1"
                    title="Purge test chat sessions"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setIsQrModalOpen(true)}
                  className="text-[11px] text-tartan-gold hover:text-white flex items-center gap-1 font-semibold"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Quick Responses
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="grid grid-cols-4 gap-1 text-[10px] bg-tartan-dark p-1 rounded-xl border border-tartan-border">
              <button
                onClick={() => setSessionFilter('active')}
                className={`py-1.5 px-1.5 rounded-lg font-bold text-center transition ${
                  sessionFilter === 'active' ? 'bg-tartan-accent text-tartan-dark' : 'text-gray-400 hover:text-white'
                }`}
              >
                Active {activeCount > 0 && `(${activeCount})`}
              </button>
              <button
                onClick={() => setSessionFilter('waiting')}
                className={`py-1.5 px-1 rounded-lg font-bold text-center transition flex items-center justify-center gap-1 ${
                  sessionFilter === 'waiting' ? 'bg-red-600 text-white' : 'text-red-400 hover:text-red-300'
                }`}
              >
                Waiting {waitingCount > 0 && `(${waitingCount})`}
              </button>
              <button
                onClick={() => setSessionFilter('inquiries')}
                className={`py-1.5 px-1 rounded-lg font-bold text-center transition ${
                  sessionFilter === 'inquiries' ? 'bg-tartan-accent text-tartan-dark' : 'text-gray-400 hover:text-white'
                }`}
              >
                Inquiries {inquiriesCount > 0 && `(${inquiriesCount})`}
              </button>
              <button
                onClick={() => setSessionFilter('resolved')}
                className={`py-1.5 px-1 rounded-lg font-bold text-center transition ${
                  sessionFilter === 'resolved' ? 'bg-tartan-accent text-tartan-dark' : 'text-gray-400 hover:text-white'
                }`}
              >
                Resolved {resolvedCount > 0 && `(${resolvedCount})`}
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search clients or messages..."
                className="w-full bg-tartan-dark border border-tartan-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-accent"
              />
            </div>
          </div>

          {/* Sessions List Feed */}
          <div className="flex-1 overflow-y-auto divide-y divide-tartan-border/50 bg-tartan-dark/40">
            {filteredSessions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-xs space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-gray-600 mb-2" />
                <p className="font-semibold text-gray-300">No active conversations</p>
                <p className="text-[11px] text-gray-500">
                  {effectiveSessions.length === 0 
                    ? 'When a visitor chats or submits a question on the site, their conversation will appear here live in real-time.' 
                    : 'No conversations match this filter.'}
                </p>
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isActive = session.id === currentSessionId;
                const isWaiting = session.isWaitingForSpud;
                const isOfflineInquiry = session.status === 'offline_inquiry';
                const isResolved = session.status === 'resolved';

                return (
                  <div
                    key={session.id}
                    onClick={() => handleSelectSession(session.id)}
                    className={`p-3.5 cursor-pointer transition flex items-start gap-3 hover:bg-white/5 relative ${
                      isActive ? 'bg-tartan-accent/15 border-l-4 border-tartan-accent' : ''
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${
                        isOfflineInquiry 
                          ? 'bg-purple-900 text-purple-200' 
                          : isWaiting 
                          ? 'bg-amber-700 text-white' 
                          : 'bg-slate-700 text-gray-200'
                      }`}>
                        {session.visitorName.slice(0, 1).toUpperCase()}
                      </div>
                      {isWaiting && (
                        <span className="w-3 h-3 bg-red-500 rounded-full absolute -top-0.5 -right-0.5 border-2 border-tartan-navy animate-ping" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="text-xs font-bold text-white truncate">
                          {session.visitorName}
                        </h4>
                        <span 
                          className="text-[10px] text-gray-400 shrink-0 flex items-center gap-1"
                          title={`Last Activity: ${session.lastTimestamp}`}
                        >
                          <Clock className="w-2.5 h-2.5 text-gray-500" />
                          <span>{formatSessionListTimestamp(session, chatMessages)}</span>
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-300 truncate">
                        {session.lastMessage}
                      </p>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        {isWaiting && (
                          <span className="text-[9px] bg-red-600/30 text-red-300 border border-red-500/50 px-1.5 py-0.5 rounded font-bold">
                            Waiting for Spud
                          </span>
                        )}
                        {isOfflineInquiry && (
                          <span className="text-[9px] bg-purple-600/30 text-purple-300 border border-purple-500/50 px-1.5 py-0.5 rounded font-bold">
                            ✉️ Email Inquiry
                          </span>
                        )}
                        {isResolved && (
                          <span className="text-[9px] bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">
                            ✓ Resolved
                          </span>
                        )}
                        <span className="text-[10px] text-gray-500 truncate">
                          {session.ipOrLocation}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>


        {/* ================= COLUMN 2: ACTIVE CHAT CONSOLE (5 cols) ================= */}
        <div className="lg:col-span-5 bg-tartan-card rounded-3xl border border-tartan-border shadow-xl flex flex-col h-[650px] overflow-hidden">
          
          {/* Active Session Header */}
          <div className="bg-tartan-navy p-4 border-b border-tartan-border flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold shrink-0">
                <User className="w-5 h-5 text-tartan-gold" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {activeSession?.visitorName || 'Live Visitor'}
                </h4>
                <p className="text-[11px] text-gray-400 truncate">
                  {activeSession?.visitorEmail || activeSession?.ipOrLocation || 'Online Session'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeSession?.visitorEmail && (
                <button
                  onClick={handleOpenEmailModal}
                  className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow transition"
                  title="Compose and send an email reply via Brevo"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Reply</span>
                </button>
              )}
              {activeSession && (
                activeSession.status === 'resolved' ? (
                  <button
                    onClick={() => handleReopenSession(activeSession.id)}
                    className="px-2.5 py-1 bg-amber-900/40 text-amber-300 hover:bg-amber-900/70 border border-amber-600/40 rounded-lg text-[11px] font-bold flex items-center gap-1"
                    title="Re-open this conversation and return it to active queue"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Re-open</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleResolveSession(activeSession.id)}
                    className="px-2.5 py-1 bg-emerald-900/40 text-emerald-300 hover:bg-emerald-900/70 border border-emerald-600/40 rounded-lg text-[11px] font-bold flex items-center gap-1"
                    title="Mark this conversation as answered & resolved (removes from waiting queue)"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Resolve</span>
                  </button>
                )
              )}
            </div>
          </div>

          {/* Offline Email Inquiry Alert Banner */}
          {activeSession?.visitorEmail && (
            <div className="bg-purple-950/40 border-b border-purple-500/30 px-4 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] text-purple-200">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                <span>Visitor provided email: <strong className="text-white">{activeSession.visitorEmail}</strong></span>
              </div>
              <button
                onClick={handleOpenEmailModal}
                className="text-[11px] font-bold text-purple-300 hover:text-white underline flex items-center gap-1"
              >
                <Mail className="w-3 h-3" />
                Reply via Email
              </button>
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-tartan-dark/50 text-xs">
            {activeSessionMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500 space-y-2">
                <MessageSquare className="w-8 h-8 text-gray-600" />
                <p>No messages yet in this session.</p>
              </div>
            ) : (
              activeSessionMessages.map((msg, index) => {
                const isStaff = msg.sender === 'spud' || msg.sender === 'developer' || msg.sender === 'admin';
                const isDev = msg.sender === 'developer';
                const isSpud = msg.sender === 'spud';
                const isBot = msg.sender === 'system';

                const msgDate = getMessageDate(msg);
                const dayKey = getMessageDayKey(msg);
                const prevMsg = index > 0 ? activeSessionMessages[index - 1] : null;
                const prevDayKey = prevMsg ? getMessageDayKey(prevMsg) : null;
                const showDayDivider = index === 0 || dayKey !== prevDayKey;

                return (
                  <React.Fragment key={msg.id}>
                    {showDayDivider && (
                      <div className="flex items-center justify-center my-3">
                        <div className="bg-tartan-navy/90 border border-tartan-border px-3 py-1 rounded-full text-[10px] font-bold text-tartan-gold shadow-sm flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-tartan-gold/80" />
                          <span>{formatDayDividerLabel(dayKey, msgDate)}</span>
                        </div>
                      </div>
                    )}

                    <div
                      className={`flex flex-col ${isStaff ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-gray-400">
                        {isBot && <Bot className="w-3 h-3 text-tartan-gold" />}
                        {isDev && (
                          <span className="bg-purple-900/60 text-purple-300 border border-purple-500/40 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                            Developer
                          </span>
                        )}
                        {isSpud && (
                          <span className="bg-amber-900/40 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                            Spud
                          </span>
                        )}
                        <span className="font-bold">{msg.senderName}</span>
                        <span 
                          title={getMessageFullHover(msg)}
                          className="hover:text-white transition cursor-help flex items-center gap-1"
                        >
                          <Clock className="w-2.5 h-2.5 text-gray-500" />
                          <span>{formatMessageDateTime(msg)}</span>
                        </span>
                      </div>

                      <div
                        className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-md ${
                          isDev
                            ? 'bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-purple-100 border border-purple-500/50 font-medium rounded-tr-none shadow-purple-950/40'
                            : isSpud
                            ? 'bg-gold-gradient text-tartan-dark font-semibold rounded-tr-none'
                            : isStaff
                            ? 'bg-emerald-900 text-emerald-100 border border-emerald-500/40 rounded-tr-none'
                            : isBot
                            ? 'bg-slate-800 text-gray-200 border border-slate-700 rounded-tl-none'
                            : 'bg-tartan-navy text-white border border-tartan-accent/40 rounded-tl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            )}
          </div>

          {/* Canned Quick Responses Pill Strip */}
          <div className="bg-tartan-dark px-3 py-2 border-t border-tartan-border flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
            <span className="text-tartan-gold font-bold shrink-0 text-[10px] uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Quick:
            </span>
            {quickResponses.slice(0, 5).map((qr) => (
              <button
                key={qr.id}
                onClick={() => handleInsertQuickResponse(qr.text)}
                className="bg-tartan-navy hover:bg-tartan-accent hover:text-tartan-dark text-gray-300 px-2.5 py-1 rounded-full border border-tartan-border whitespace-nowrap transition text-[11px]"
                title={qr.text}
              >
                {qr.title}
              </button>
            ))}
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="text-tartan-gold hover:underline text-[11px] font-bold px-1.5 whitespace-nowrap"
            >
              + More
            </button>
          </div>

          {/* Reply Form */}
          <form onSubmit={handleSendReply} className="bg-tartan-navy p-3.5 border-t border-tartan-border space-y-2">
            {isDeveloper && (
              <div className="flex items-center justify-between text-[11px] px-1 text-gray-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Replying as:</span>
                  <button
                    type="button"
                    onClick={() => setReplySenderRole('developer')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition flex items-center gap-1 ${
                      replySenderRole === 'developer'
                        ? 'bg-purple-600 text-white shadow'
                        : 'bg-tartan-dark text-gray-400 hover:text-white border border-tartan-border/50'
                    }`}
                  >
                    <span>🛠️</span>
                    <span>{formattedDeveloperName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplySenderRole('spud')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition flex items-center gap-1 ${
                      replySenderRole === 'spud'
                        ? 'bg-gold-gradient text-tartan-dark shadow'
                        : 'bg-tartan-dark text-gray-400 hover:text-white border border-tartan-border/50'
                    }`}
                  >
                    <span>🎵</span>
                    <span>Spud the Piper</span>
                  </button>
                </div>
                <span className="text-[10px] text-purple-300 font-semibold hidden sm:inline">
                  Developer Mode
                </span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={
                  replySenderRole === 'developer'
                    ? `Reply to client as ${formattedDeveloperName}...`
                    : "Reply to client as Spud the Piper..."
                }
                className="flex-1 bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-accent"
              />
              <button
                type="submit"
                className={`px-4 py-2.5 font-extrabold text-xs rounded-xl shadow-md hover:brightness-110 flex items-center gap-1.5 shrink-0 ${
                  replySenderRole === 'developer'
                    ? 'bg-purple-600 text-white shadow-purple-900/40'
                    : 'bg-gold-gradient text-tartan-dark shadow-amber-900/40'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </div>
          </form>

        </div>


        {/* ================= COLUMN 3: VISITOR PROFILE & ACTIONS (3 cols) ================= */}
        <div className="lg:col-span-3 bg-tartan-card rounded-3xl p-5 border border-tartan-border shadow-xl space-y-5 h-[650px] overflow-y-auto">
          
          <div>
            <h3 className="text-sm font-bold text-white font-serif flex items-center gap-1.5">
              <User className="w-4 h-4 text-tartan-gold" />
              Visitor Details
            </h3>
            <p className="text-[11px] text-gray-400">Contextual intelligence & actions</p>
          </div>

          {activeSession ? (
            <div className="space-y-3 text-xs">
              
              {/* Visitor Contact Info */}
              <div className="bg-tartan-dark p-3 rounded-xl border border-tartan-border space-y-2">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-bold block">Client Name</span>
                  <strong className="text-white text-xs">{activeSession.visitorName}</strong>
                </div>

                {activeSession.visitorEmail && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold block">Email</span>
                    <a 
                      href={`mailto:${activeSession.visitorEmail}`} 
                      className="text-tartan-gold hover:underline break-all block"
                    >
                      {activeSession.visitorEmail}
                    </a>
                  </div>
                )}

                {activeSession.visitorPhone && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold block">Phone</span>
                    <a 
                      href={`tel:${activeSession.visitorPhone}`} 
                      className="text-emerald-400 hover:underline block font-semibold"
                    >
                      {activeSession.visitorPhone}
                    </a>
                  </div>
                )}

                {activeSession.eventDate && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold block">Event Date</span>
                    <span className="text-amber-300 font-semibold">{activeSession.eventDate}</span>
                  </div>
                )}

                {activeSession.eventType && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold block">Event Type</span>
                    <span className="text-white">{activeSession.eventType}</span>
                  </div>
                )}
              </div>

              {/* Technical / Source info */}
              <div className="bg-tartan-dark p-3 rounded-xl border border-tartan-border space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="flex items-center gap-1">
                    <Globe className="w-3 h-3 text-tartan-gold" /> Page:
                  </span>
                  <span className="text-white font-medium">{activeSession.activePage || 'Home'}</span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span className="flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-tartan-gold" /> Device:
                  </span>
                  <span className="text-white font-medium">{activeSession.device || 'Web Browser'}</span>
                </div>
              </div>

              {/* Message Timeline & Date Intelligence */}
              <div className="bg-tartan-dark p-3 rounded-xl border border-tartan-border space-y-2 text-[11px]">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-tartan-gold" /> Message Timeline
                </span>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Started:</span>
                    <span className="text-white font-medium text-right">
                      {formatTimelineDate(activeSession.createdAt || (activeSessionMessages[0] ? getMessageDate(activeSessionMessages[0]) : null))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Last Activity:</span>
                    <span className="text-amber-300 font-medium text-right">
                      {formatTimelineDate(activeSessionMessages.length > 0 ? getMessageDate(activeSessionMessages[activeSessionMessages.length - 1]) : activeSession.lastTimestamp)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Total Messages:</span>
                    <span className="text-gray-300 font-semibold">
                      {activeSessionMessages.length} {activeSessionMessages.length === 1 ? 'message' : 'messages'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-tartan-border">
                {activeSession.visitorEmail && (
                  <button
                    type="button"
                    onClick={handleOpenEmailModal}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-purple-900/40 transition"
                  >
                    <Mail className="w-4 h-4 text-white" />
                    <span>Compose & Send Email Reply</span>
                  </button>
                )}

                {activeSession.visitorEmail && (
                  <a
                    href={`mailto:${activeSession.visitorEmail}?subject=Regarding Your Bagpipe Inquiry - Spud the Piper`}
                    className="w-full py-2 bg-tartan-navy hover:bg-slate-700 text-gray-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-tartan-border transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-tartan-gold" />
                    <span>Open in Default Mail App</span>
                  </a>
                )}

                {activeSession.visitorPhone && (
                  <a
                    href={`tel:${activeSession.visitorPhone}`}
                    className="w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow transition"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Phone</span>
                  </a>
                )}

                {activeSession.status === 'resolved' ? (
                  <button
                    onClick={() => handleReopenSession(activeSession.id)}
                    className="w-full py-2 bg-amber-900/30 hover:bg-amber-900/50 text-amber-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-amber-600/40 transition"
                  >
                    <Radio className="w-3.5 h-3.5 text-amber-400" />
                    <span>Re-open Conversation</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleResolveSession(activeSession.id)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mark Session Resolved</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete the chat thread for ${activeSession.visitorName}?`)) {
                      deleteChatSession(activeSession.id);
                    }
                  }}
                  className="w-full py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-red-900/40 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Thread</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="p-4 text-center text-gray-500 text-xs">
              Select a conversation to inspect visitor details.
            </div>
          )}

        </div>

      </div>


      {/* ================= MODAL: QUICK RESPONSES STUDIO ================= */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-tartan-card border border-tartan-border rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="bg-tartan-navy p-5 border-b border-tartan-border flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white font-serif flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-tartan-gold" />
                  Quick Responses & Canned Replies Studio
                </h3>
                <p className="text-xs text-gray-400">
                  Manage instant reply templates to answer wedding, pricing, and tune inquiries with 1 click
                </p>
              </div>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
              
              {/* Form: Add or Edit Quick Response */}
              <form onSubmit={handleSaveQrForm} className="bg-tartan-dark p-4 rounded-2xl border border-tartan-border space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-tartan-gold uppercase tracking-wider">
                    {editingQrId ? 'Edit Quick Response' : 'Create New Quick Response'}
                  </h4>
                  {editingQrId && (
                    <button
                      type="button"
                      onClick={handleOpenNewQrModal}
                      className="text-xs text-gray-400 hover:text-white underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-300 mb-1">Title / Button Label *</label>
                    <input
                      type="text"
                      required
                      value={qrFormTitle}
                      onChange={(e) => setQrFormTitle(e.target.value)}
                      placeholder="e.g. Castle Wedding Package"
                      className="w-full bg-tartan-navy border border-tartan-border rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300 mb-1">Category</label>
                    <select
                      value={qrFormCategory}
                      onChange={(e) => setQrFormCategory(e.target.value as QuickResponse['category'])}
                      className="w-full bg-tartan-navy border border-tartan-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-tartan-accent"
                    >
                      <option value="Weddings">💍 Weddings</option>
                      <option value="Pricing">💷 Pricing</option>
                      <option value="Travel">🗺️ Travel</option>
                      <option value="Attire">👗 Attire</option>
                      <option value="Tunes">🎵 Tunes</option>
                      <option value="Booking">📅 Booking</option>
                      <option value="General">💬 General</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">Full Response Message *</label>
                  <textarea
                    required
                    rows={3}
                    value={qrFormText}
                    onChange={(e) => setQrFormText(e.target.value)}
                    placeholder="Type the exact canned reply text Spud will send..."
                    className="w-full bg-tartan-navy border border-tartan-border rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-accent"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gold-gradient text-tartan-dark font-extrabold text-xs rounded-xl shadow-md hover:brightness-110 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{editingQrId ? 'Update Quick Response' : 'Save Quick Response'}</span>
                  </button>
                </div>
              </form>

              {/* List of Existing Quick Responses */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Existing Responses ({filteredQuickResponses.length})
                  </h4>
                  
                  {/* Category Filter */}
                  <select
                    value={selectedCategoryFilter}
                    onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                    className="bg-tartan-dark border border-tartan-border rounded-lg px-2.5 py-1 text-[11px] text-gray-300 focus:outline-none"
                  >
                    {categoriesList.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  {filteredQuickResponses.map((qr) => (
                    <div
                      key={qr.id}
                      className="bg-tartan-dark p-3.5 rounded-xl border border-tartan-border flex items-start justify-between gap-3 group"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{qr.title}</span>
                          <span className="text-[10px] bg-tartan-navy text-tartan-gold px-2 py-0.5 rounded-full border border-tartan-border">
                            {qr.category}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">{qr.text}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            handleInsertQuickResponse(qr.text);
                            setIsQrModalOpen(false);
                          }}
                          className="px-2.5 py-1 bg-tartan-accent text-tartan-dark font-bold text-[11px] rounded-lg hover:brightness-110"
                          title="Insert into chat reply input"
                        >
                          Use
                        </button>
                        <button
                          onClick={() => handleOpenEditQrModal(qr)}
                          className="p-1 text-gray-400 hover:text-white rounded hover:bg-white/10"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete quick response "${qr.title}"?`)) {
                              deleteQuickResponse(qr.id);
                            }
                          }}
                          className="p-1 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-tartan-navy px-6 py-3 border-t border-tartan-border flex justify-end">
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="px-4 py-2 bg-tartan-dark text-gray-300 hover:text-white rounded-xl text-xs font-bold border border-tartan-border"
              >
                Close Studio
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= MODAL: DIRECT EMAIL COMPOSER ================= */}
      {isEmailModalOpen && activeSession && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-tartan-card border border-purple-500/40 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-purple-950/50 animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-950 via-tartan-navy to-indigo-950 p-5 border-b border-purple-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-serif flex items-center gap-2">
                    Compose & Send Email Reply
                  </h3>
                  <p className="text-xs text-purple-200/80">
                    Dispatched instantly via Brevo to <strong className="text-white">{activeSession.visitorEmail}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!isSendingEmail) {
                    setIsEmailModalOpen(false);
                    setEmailStatusMsg(null);
                  }
                }}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSendEmailReply} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              
              {/* Recipient Details Pill */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-tartan-dark/70 p-3.5 rounded-2xl border border-tartan-border text-xs">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">To:</span>
                  <span className="text-white font-semibold">{activeSession.visitorName}</span>
                  <span className="text-gray-400 text-[11px] block">{activeSession.visitorEmail}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">From:</span>
                  <span className="text-tartan-gold font-semibold">Spud the Piper</span>
                  <span className="text-gray-400 text-[11px] block">spud@spudthepiper.co.uk</span>
                </div>
              </div>

              {/* Subject Line */}
              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1">
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 font-medium"
                />
              </div>

              {/* Original Visitor Question / Inquiry (Context Quote) */}
              {activeSession.lastMessage && (
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700 text-xs space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">
                    Original Visitor Inquiry:
                  </span>
                  <p className="text-gray-300 italic text-[11px] leading-relaxed line-clamp-3">
                    "{activeSession.lastMessage}"
                  </p>
                </div>
              )}

              {/* Insert Quick Response Shortcuts */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-tartan-gold font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Quick Template Insert:
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
                  {quickResponses.slice(0, 6).map((qr) => (
                    <button
                      key={qr.id}
                      type="button"
                      onClick={() => setEmailBody((prev) => `${prev.trim()}\n\n${qr.text}\n`)}
                      className="bg-tartan-dark hover:bg-purple-900/50 hover:text-white text-gray-300 px-2.5 py-1 rounded-lg border border-tartan-border text-[11px] whitespace-nowrap transition"
                      title={qr.text}
                    >
                      + {qr.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Body */}
              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1">
                  Message Content *
                </label>
                <textarea
                  required
                  rows={7}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Type your official email reply to the client..."
                  className="w-full bg-tartan-dark border border-tartan-border rounded-xl p-3.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 leading-relaxed font-sans"
                />
              </div>

              {/* Status Message (Success / Error) */}
              {emailStatusMsg && (
                <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  emailStatusMsg.type === 'success'
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/50'
                    : 'bg-red-950/60 text-red-300 border border-red-500/50'
                }`}>
                  {emailStatusMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  )}
                  <span>{emailStatusMsg.text}</span>
                </div>
              )}

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-tartan-border flex-wrap">
                <button
                  type="button"
                  disabled={isSendingEmail}
                  onClick={() => {
                    setIsEmailModalOpen(false);
                    setEmailStatusMsg(null);
                  }}
                  className="px-4 py-2.5 bg-tartan-dark text-gray-300 hover:text-white rounded-xl text-xs font-semibold border border-tartan-border transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={!emailBody.trim()}
                  onClick={() => {
                    const targetEmail = activeSession?.visitorEmail || '';
                    const full = `To: ${targetEmail}\nSubject: ${emailSubject}\n\n${emailBody}`;
                    navigator.clipboard?.writeText(full);
                    setEmailStatusMsg({
                      type: 'success',
                      text: 'Copied email to clipboard — ready to paste into Outlook!',
                    });
                  }}
                  className="px-3.5 py-2.5 bg-tartan-navy hover:bg-slate-700 text-gray-200 rounded-xl text-xs font-bold border border-tartan-border transition disabled:opacity-40"
                >
                  Copy Email
                </button>

                <button
                  type="button"
                  disabled={!emailBody.trim() || !activeSession?.visitorEmail}
                  onClick={() => {
                    const targetEmail = activeSession?.visitorEmail || '';
                    const subj = emailSubject.trim() || 'Regarding Your Inquiry — Spud the Piper';
                    window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(emailBody)}`;
                    setEmailStatusMsg({
                      type: 'success',
                      text: 'Opened pre-filled reply in your Outlook / Mail app!',
                    });
                  }}
                  className="px-4 py-2.5 bg-sky-950/90 hover:bg-sky-900 text-sky-200 border border-sky-500/70 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition disabled:opacity-40"
                  title="Send from Spud's own Outlook / Mail app (avoids spam folders)"
                >
                  <Mail className="w-3.5 h-3.5 text-sky-400" />
                  <span>Open in Outlook / Mail</span>
                </button>

                <button
                  type="submit"
                  disabled={isSendingEmail || !emailBody.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-900/50 transition disabled:opacity-50"
                >
                  {isSendingEmail ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Sending via Brevo...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Official Email Reply</span>
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
