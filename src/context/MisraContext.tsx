import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ADMIN_QUEUE,
  INITIAL_ARTICLES,
  INITIAL_AUDIT_LOGS,
  INITIAL_CANDIDATES,
  INITIAL_CLUBS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POEMS,
  INITIAL_STORIES,
  MISRA_IMAGES,
  THEME_OPTIONS,
} from '../data/seed';
import {
  AdminQueueItem,
  ArticleItem,
  AudioPreferences,
  AuditLogItem,
  ContentCategory,
  ContestCandidate,
  Conversation,
  CustomThemeSettings,
  LanguageCode,
  ListeningStats,
  MarginNote,
  NotificationItem,
  PoemItem,
  PoetryClub,
  ScreenId,
  StoryItem,
  ThemeId,
} from '../types/misra';

const STORAGE_KEY = 'misra_soft_studio_v2';

const VALID_THEMES: ThemeId[] = [
  'paper-soft',
  'mist-day',
  'rose-dusk',
  'sage-garden',
  'velvet-night',
  'amber-evening',
];

const DEFAULT_AUDIO_PREFS: AudioPreferences = {
  voiceURI: '',
  rate: 0.9,
  pitch: 0.98,
  ambient: 'rain',
  ambientVolume: 0.22,
  voiceVolume: 0.95,
  sleepTimerMin: 0,
  autoPlayNext: true,
};

interface MisraPersistedState {
  poems: PoemItem[];
  articles: ArticleItem[];
  stories: StoryItem[];
  notifications: NotificationItem[];
  conversations: Conversation[];
  candidates: ContestCandidate[];
  clubs: PoetryClub[];
  adminQueue: AdminQueueItem[];
  auditLogs: AuditLogItem[];
  likedPoemIds: string[];
  repostedPoemIds: string[];
  savedPoemIds: string[];
  likedArticleIds: string[];
  savedArticleIds: string[];
  followedAuthorIds: string[];
  marginNotes: MarginNote[];
  listeningStats: ListeningStats;
  audioPrefs: AudioPreferences;
  draftText: string;
  draftTitle: string;
  profileBio: string;
  profileName: string;
  theme: ThemeId;
  customTheme: CustomThemeSettings;
  language: LanguageCode;
  dailyPoemTitle: string;
  weeklyAuthorName: string;
  rsvpEvents: string[];
}

const getDefaultState = (): MisraPersistedState => ({
  poems: INITIAL_POEMS,
  articles: INITIAL_ARTICLES,
  stories: INITIAL_STORIES,
  notifications: INITIAL_NOTIFICATIONS,
  conversations: INITIAL_CONVERSATIONS,
  candidates: INITIAL_CANDIDATES,
  clubs: INITIAL_CLUBS,
  adminQueue: INITIAL_ADMIN_QUEUE,
  auditLogs: INITIAL_AUDIT_LOGS,
  likedPoemIds: [],
  repostedPoemIds: [],
  savedPoemIds: ['bir-hasretin-golgesinde'],
  likedArticleIds: [],
  savedArticleIds: [],
  followedAuthorIds: [],
  marginNotes: [
    {
      id: 'mn-1',
      poemId: 'bir-hasretin-golgesinde',
      poemTitle: 'Bir Hasretin Gölgesinde',
      lineIndex: 8,
      quote: 'Bir kelime düşer gecenin kalbine,',
      note: 'Gece ve sabah arasındaki geçiş çok yumuşak kurulmuş.',
      createdAt: '14 Nisan',
    },
  ],
  listeningStats: {
    totalSeconds: 420,
    itemsListened: 3,
    streakDays: 4,
    lastDate: new Date().toISOString().slice(0, 10),
  },
  audioPrefs: DEFAULT_AUDIO_PREFS,
  draftText: '',
  draftTitle: '',
  profileBio: 'Sözün ve gecenin izinde, duygulara yumuşak mısralarla dokunan bir kalem.',
  profileName: 'Davut Koyuncu',
  theme: 'paper-soft',
  customTheme: {
    accentHex: '',
    fontScale: 'normal',
    useSerifHeadlines: true,
  },
  language: 'tr',
  dailyPoemTitle: 'Bir Hasretin Gölgesinde',
  weeklyAuthorName: 'Davut Koyuncu',
  rsvpEvents: [],
});

const loadInitialState = (): MisraPersistedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<MisraPersistedState>;
    const defaults = getDefaultState();
    const safeTheme =
      parsed.theme && VALID_THEMES.includes(parsed.theme) ? parsed.theme : 'paper-soft';
    return {
      ...defaults,
      ...parsed,
      theme: safeTheme,
      audioPrefs: {
        ...DEFAULT_AUDIO_PREFS,
        ...(parsed.audioPrefs || {}),
      },
      customTheme: {
        ...defaults.customTheme,
        ...(parsed.customTheme || {}),
      },
      listeningStats: {
        ...defaults.listeningStats,
        ...(parsed.listeningStats || {}),
      },
      marginNotes: Array.isArray(parsed.marginNotes) ? parsed.marginNotes : defaults.marginNotes,
      rsvpEvents: Array.isArray(parsed.rsvpEvents) ? parsed.rsvpEvents : [],
    };
  } catch {
    return getDefaultState();
  }
};

interface MisraContextValue extends MisraPersistedState {
  screen: ScreenId;
  activePoemId: string;
  activeConversationId: string;
  activeArticleId: string | null;
  toastMessage: string | null;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  navigate: (
    next: ScreenId,
    opts?: { poemId?: string; conversationId?: string; articleId?: string | null }
  ) => void;
  goBack: () => void;
  showToast: (msg: string) => void;
  toggleLikePoem: (id: string) => void;
  toggleRepostPoem: (id: string) => void;
  toggleSavePoem: (id: string) => void;
  toggleLikeArticle: (id: string) => void;
  toggleSaveArticle: (id: string) => void;
  toggleFollowAuthor: (id: string) => void;
  addComment: (poemId: string, text: string) => void;
  toggleLikeComment: (poemId: string, commentId: string) => void;
  addMarginNote: (note: Omit<MarginNote, 'id' | 'createdAt'>) => void;
  deleteMarginNote: (id: string) => void;
  publishPoem: (payload: {
    title: string;
    body: string;
    type: ContentCategory;
    category: string;
    mood?: string;
    image?: string;
    tags?: string[];
    audioBlobUrl?: string;
  }) => void;
  setDraft: (title: string, text: string) => void;
  saveDraftNow: (title: string, text: string) => void;
  markStoryRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  sendChatMessage: (
    conversationId: string,
    payload: {
      text?: string;
      poemCard?: { id: string; title: string; quote: string; image?: string };
      voiceNote?: { durationSec: number; transcript?: string };
    }
  ) => void;
  voteCandidate: (candidateId: string) => void;
  submitContestPoem: (title: string, excerpt: string) => void;
  toggleJoinClub: (clubId: string) => void;
  toggleRsvpEvent: (eventId: string, title: string) => void;
  updateProfileBio: (bio: string) => void;
  updateProfileName: (name: string) => void;
  setTheme: (theme: ThemeId) => void;
  updateCustomTheme: (patch: Partial<CustomThemeSettings>) => void;
  updateAudioPrefs: (patch: Partial<AudioPreferences>) => void;
  recordListeningTick: (seconds: number) => void;
  toggleLanguage: () => void;
  clearCache: () => void;
  resetDemoData: () => void;
  exportBackupJson: () => void;
  handleAdminQueueAction: (id: string) => void;
  updateCuration: (poemTitle: string, authorName: string) => void;
  createContest: (name: string) => void;
}

const MisraContext = createContext<MisraContextValue | null>(null);

export const MisraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MisraPersistedState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [history, setHistory] = useState<ScreenId[]>(['home']);
  const [activePoemId, setActivePoemId] = useState<string>('bir-hasretin-golgesinde');
  const [activeConversationId, setActiveConversationId] = useState<string>('zeynep');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Persist to localStorage (strip volatile blob URLs if any)
  useEffect(() => {
    try {
      const sanitized: MisraPersistedState = {
        ...state,
        poems: state.poems.map((p) => ({
          ...p,
          audioBlobUrl: p.audioBlobUrl?.startsWith('blob:') ? undefined : p.audioBlobUrl,
        })),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      /* ignore quota errors */
    }
  }, [state]);

  // Apply theme & typography classes cleanly to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', state.theme);
    const meta = THEME_OPTIONS.find((t) => t.id === state.theme);
    if (meta?.isLight) {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
    if (state.customTheme.accentHex) {
      html.style.setProperty('--m-accent', state.customTheme.accentHex);
    } else {
      html.style.removeProperty('--m-accent');
    }
    if (state.customTheme.fontScale === 'large') {
      html.classList.add('font-scale-large');
    } else {
      html.classList.remove('font-scale-large');
    }
  }, [state.theme, state.customTheme]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigate = useCallback(
    (
      next: ScreenId,
      opts?: { poemId?: string; conversationId?: string; articleId?: string | null }
    ) => {
      if (opts?.poemId) setActivePoemId(opts.poemId);
      if (opts?.articleId !== undefined) setActiveArticleId(opts.articleId);
      if (opts?.conversationId) {
        setActiveConversationId(opts.conversationId);
        setState((prev) => ({
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === opts.conversationId ? { ...c, unreadCount: 0 } : c
          ),
        }));
      }
      setHistory((prev) => (prev[prev.length - 1] === next ? prev : [...prev.slice(-14), next]));
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const goBack = useCallback(() => {
    if (history.length <= 1) {
      setScreen('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const updated = history.slice(0, -1);
    setHistory(updated);
    setScreen(updated[updated.length - 1]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [history]);

  const toggleLikePoem = useCallback((id: string) => {
    setState((prev) => {
      const liked = prev.likedPoemIds.includes(id);
      return {
        ...prev,
        likedPoemIds: liked
          ? prev.likedPoemIds.filter((x) => x !== id)
          : [...prev.likedPoemIds, id],
        poems: prev.poems.map((p) =>
          p.id === id ? { ...p, likes: Math.max(0, p.likes + (liked ? -1 : 1)) } : p
        ),
      };
    });
  }, []);

  const toggleRepostPoem = useCallback(
    (id: string) => {
      const reposted = state.repostedPoemIds.includes(id);
      setState((prev) => ({
        ...prev,
        repostedPoemIds: prev.repostedPoemIds.includes(id)
          ? prev.repostedPoemIds.filter((x) => x !== id)
          : [...prev.repostedPoemIds, id],
        poems: prev.poems.map((p) =>
          p.id === id ? { ...p, reposts: Math.max(0, p.reposts + (reposted ? -1 : 1)) } : p
        ),
      }));
      showToast(reposted ? 'Yeniden paylaşım kaldırıldı' : 'Eser profilinizde paylaşıldı');
    },
    [showToast, state.repostedPoemIds]
  );

  const toggleSavePoem = useCallback(
    (id: string) => {
      const saved = state.savedPoemIds.includes(id);
      setState((prev) => ({
        ...prev,
        savedPoemIds: prev.savedPoemIds.includes(id)
          ? prev.savedPoemIds.filter((x) => x !== id)
          : [...prev.savedPoemIds, id],
      }));
      showToast(saved ? 'Kayıtlılardan çıkarıldı' : 'Kütüphanenize kaydedildi');
    },
    [showToast, state.savedPoemIds]
  );

  const toggleLikeArticle = useCallback((id: string) => {
    setState((prev) => {
      const liked = prev.likedArticleIds.includes(id);
      return {
        ...prev,
        likedArticleIds: liked
          ? prev.likedArticleIds.filter((x) => x !== id)
          : [...prev.likedArticleIds, id],
        articles: prev.articles.map((a) =>
          a.id === id ? { ...a, likes: Math.max(0, a.likes + (liked ? -1 : 1)) } : a
        ),
      };
    });
  }, []);

  const toggleSaveArticle = useCallback(
    (id: string) => {
      const saved = state.savedArticleIds.includes(id);
      setState((prev) => ({
        ...prev,
        savedArticleIds: prev.savedArticleIds.includes(id)
          ? prev.savedArticleIds.filter((x) => x !== id)
          : [...prev.savedArticleIds, id],
      }));
      showToast(saved ? 'Makale kaydı kaldırıldı' : 'Makale okuma listenize eklendi');
    },
    [showToast, state.savedArticleIds]
  );

  const toggleFollowAuthor = useCallback(
    (id: string) => {
      const following = state.followedAuthorIds.includes(id);
      setState((prev) => ({
        ...prev,
        followedAuthorIds: prev.followedAuthorIds.includes(id)
          ? prev.followedAuthorIds.filter((x) => x !== id)
          : [...prev.followedAuthorIds, id],
      }));
      showToast(following ? 'Takipten çıkıldı' : 'Şair takip listesine eklendi');
    },
    [showToast, state.followedAuthorIds]
  );

  const addComment = useCallback(
    (poemId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        poems: prev.poems.map((p) =>
          p.id === poemId
            ? {
                ...p,
                commentsCount: p.commentsCount + 1,
                comments: [
                  {
                    id: `c-${Date.now()}`,
                    authorName: prev.profileName,
                    authorAvatar: MISRA_IMAGES.avatarDavut,
                    verified: true,
                    time: 'Şimdi',
                    text: trimmed,
                    likes: 1,
                    liked: true,
                  },
                  ...p.comments,
                ],
              }
            : p
        ),
      }));
      showToast('Yorumunuz eklendi');
    },
    [showToast]
  );

  const toggleLikeComment = useCallback((poemId: string, commentId: string) => {
    setState((prev) => ({
      ...prev,
      poems: prev.poems.map((p) =>
        p.id === poemId
          ? {
              ...p,
              comments: p.comments.map((c) =>
                c.id === commentId
                  ? {
                      ...c,
                      liked: !c.liked,
                      likes: Math.max(0, c.likes + (c.liked ? -1 : 1)),
                    }
                  : c
              ),
            }
          : p
      ),
    }));
  }, []);

  const addMarginNote = useCallback(
    (note: Omit<MarginNote, 'id' | 'createdAt'>) => {
      if (!note.note.trim()) return;
      const dateStr = new Date().toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
      });
      setState((prev) => ({
        ...prev,
        marginNotes: [
          {
            ...note,
            id: `mn-${Date.now()}`,
            createdAt: dateStr,
          },
          ...prev.marginNotes,
        ],
      }));
      showToast('Kenar notunuz kaydedildi');
    },
    [showToast]
  );

  const deleteMarginNote = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        marginNotes: prev.marginNotes.filter((n) => n.id !== id),
      }));
      showToast('Not silindi');
    },
    [showToast]
  );

  const publishPoem = useCallback(
    (payload: {
      title: string;
      body: string;
      type: ContentCategory;
      category: string;
      mood?: string;
      image?: string;
      tags?: string[];
      audioBlobUrl?: string;
    }) => {
      const cleanBody = payload.body.trim();
      if (!cleanBody) {
        showToast('Lütfen bir mısra veya metin yazın.');
        return;
      }
      const stanzas = cleanBody
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      const firstLine = cleanBody.split('\n')[0]?.trim() || 'İsimsiz Eser';
      const newId = `poem-${Date.now()}`;
      const newPoem: PoemItem = {
        id: newId,
        title: payload.title.trim() || firstLine.slice(0, 40),
        excerpt: firstLine.length > 96 ? `${firstLine.slice(0, 96)}...` : firstLine,
        stanzas: stanzas.length > 0 ? stanzas : [cleanBody],
        authorId: 'davut',
        authorName: state.profileName,
        authorHandle: '@davutkoyuncu',
        authorAvatar: MISRA_IMAGES.avatarDavut,
        verified: true,
        authorRole: 'Şair ve Yazar',
        category: payload.category || 'Yeni Eserler',
        mood: payload.mood || 'Dingin',
        badge: payload.audioBlobUrl ? 'Ses Kayıtlı' : 'Yeni',
        date: new Date().toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        timeAgo: 'Şimdi',
        image: payload.image,
        imageAlt: payload.title || 'Yeni eser görseli',
        reads: '1',
        likes: 1,
        commentsCount: 0,
        reposts: 0,
        audioDurationSec: Math.max(20, cleanBody.split(/\s+/).length * 1.1),
        audioBlobUrl: payload.audioBlobUrl,
        section: 'new',
        tags: payload.tags && payload.tags.length > 0 ? payload.tags : ['#mısra', '#şiir'],
        isUserCreated: true,
        type: payload.type,
        comments: [],
      };
      setState((prev) => ({
        ...prev,
        poems: [newPoem, ...prev.poems],
        draftText: '',
        draftTitle: '',
      }));
      showToast('Eseriniz MİSRA arşivinde yayımlandı');
      navigate('poem-detail', { poemId: newId });
    },
    [navigate, showToast, state.profileName]
  );

  const setDraft = useCallback((title: string, text: string) => {
    setState((prev) => ({ ...prev, draftTitle: title, draftText: text }));
  }, []);

  const saveDraftNow = useCallback(
    (title: string, text: string) => {
      setState((prev) => ({ ...prev, draftTitle: title, draftText: text }));
      showToast('Taslağınız güvenle kaydedildi');
    },
    [showToast]
  );

  const markStoryRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) => (s.id === id ? { ...s, unread: false } : s)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    showToast('Tüm bildirimler okundu işaretlendi');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (
      conversationId: string,
      payload: {
        text?: string;
        poemCard?: { id: string; title: string; quote: string; image?: string };
        voiceNote?: { durationSec: number; transcript?: string };
      }
    ) => {
      const nowTime = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const preview = payload.text
        ? payload.text
        : payload.poemCard
          ? `Şiir paylaşıldı: ${payload.poemCard.title}`
          : 'Sesli mesaj gönderildi';

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: preview,
                timeAgo: 'Şimdi',
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'me',
                    text: payload.text,
                    poemCard: payload.poemCard,
                    voiceNote: payload.voiceNote,
                    time: nowTime,
                  },
                ],
              }
            : c
        ),
      }));

      // Gentle literary reply
      if (conversationId === 'zeynep' || conversationId === 'mehmet' || conversationId === 'club') {
        const replyMap: Record<string, string> = {
          zeynep: 'Çok teşekkür ederim, mısranın sükûneti bana da geçti.',
          mehmet: 'Notlarımı aldım hocam, bir sonraki sayıda buluşmak üzere.',
          club: 'Teşekkürler, bu haftaki sessiz okuma oturumunda görüşürüz.',
        };
        window.setTimeout(() => {
          const replyTime = new Date().toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit',
          });
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    lastMessage: replyMap[conversationId],
                    timeAgo: 'Şimdi',
                    messages: [
                      ...c.messages,
                      {
                        id: `reply-${Date.now()}`,
                        sender: 'other',
                        text: replyMap[conversationId],
                        time: replyTime,
                      },
                    ],
                  }
                : c
            ),
          }));
        }, 1200);
      }
    },
    []
  );

  const voteCandidate = useCallback(
    (candidateId: string) => {
      const target = state.candidates.find((c) => c.id === candidateId);
      const nowVoted = target ? !target.voted : true;
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidateId
            ? {
                ...c,
                voted: !c.voted,
                votes: Math.max(0, c.votes + (c.voted ? -1 : 1)),
              }
            : c
        ),
      }));
      showToast(nowVoted ? 'Oyunuz kaydedildi' : 'Oyunuz geri alındı');
    },
    [showToast, state.candidates]
  );

  const submitContestPoem = useCallback(
    (title: string, excerpt: string) => {
      const cleanTitle = title.trim();
      if (!cleanTitle) {
        showToast('Lütfen bir şiir başlığı girin.');
        return;
      }
      setState((prev) => ({
        ...prev,
        candidates: [
          {
            id: `cand-${Date.now()}`,
            title: cleanTitle,
            authorName: state.profileName,
            avatar: MISRA_IMAGES.avatarDavut,
            votes: 1,
            voted: true,
            excerpt: excerpt.trim() || 'Geceye bırakılan yeni bir mısra...',
          },
          ...prev.candidates,
        ],
      }));
      showToast(`“${cleanTitle}” yarışmaya eklendi`);
    },
    [showToast, state.profileName]
  );

  const toggleJoinClub = useCallback(
    (clubId: string) => {
      const target = state.clubs.find((c) => c.id === clubId);
      const nextJoined = target ? !target.joined : true;
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((club) =>
          club.id === clubId
            ? {
                ...club,
                joined: !club.joined,
                members: Math.max(0, club.members + (club.joined ? -1 : 1)),
              }
            : club
        ),
      }));
      showToast(nextJoined ? 'Topluluğa katıldınız' : 'Topluluktan ayrıldınız');
    },
    [showToast, state.clubs]
  );

  const toggleRsvpEvent = useCallback(
    (eventId: string, title: string) => {
      const joined = state.rsvpEvents.includes(eventId);
      setState((prev) => ({
        ...prev,
        rsvpEvents: prev.rsvpEvents.includes(eventId)
          ? prev.rsvpEvents.filter((id) => id !== eventId)
          : [...prev.rsvpEvents, eventId],
      }));
      showToast(joined ? 'Katılım kaydı kaldırıldı' : `“${title}” hatırlatıcısı eklendi`);
    },
    [showToast, state.rsvpEvents]
  );

  const updateProfileBio = useCallback(
    (bio: string) => {
      setState((prev) => ({ ...prev, profileBio: bio }));
      showToast('Biyografi güncellendi');
    },
    [showToast]
  );

  const updateProfileName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, profileName: name.trim() || prev.profileName }));
  }, []);

  const setTheme = useCallback(
    (theme: ThemeId) => {
      setState((prev) => ({
        ...prev,
        theme,
        customTheme: { ...prev.customTheme, accentHex: '' },
      }));
      const meta = THEME_OPTIONS.find((t) => t.id === theme);
      showToast(`Görünüm: ${meta?.name || theme}`);
    },
    [showToast]
  );

  const updateCustomTheme = useCallback(
    (patch: Partial<CustomThemeSettings>) => {
      setState((prev) => ({
        ...prev,
        customTheme: { ...prev.customTheme, ...patch },
      }));
      showToast('Görünüm tercihi güncellendi');
    },
    [showToast]
  );

  const updateAudioPrefs = useCallback((patch: Partial<AudioPreferences>) => {
    setState((prev) => ({
      ...prev,
      audioPrefs: { ...prev.audioPrefs, ...patch },
    }));
  }, []);

  const recordListeningTick = useCallback((seconds: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      listeningStats: {
        ...prev.listeningStats,
        totalSeconds: prev.listeningStats.totalSeconds + seconds,
        lastDate: today,
      },
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    const next: LanguageCode = state.language === 'tr' ? 'en' : 'tr';
    setState((prev) => ({ ...prev, language: next }));
    showToast(`Dil: ${next === 'tr' ? 'Türkçe' : 'English'}`);
  }, [showToast, state.language]);

  const clearCache = useCallback(() => {
    showToast('Çevrim dışı okuma önbelleği temizlendi');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Varsayılan arşiv geri yüklendi');
  }, [showToast]);

  const exportBackupJson = useCallback(() => {
    try {
      const data = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          profileName: state.profileName,
          savedPoemIds: state.savedPoemIds,
          marginNotes: state.marginNotes,
          userPoems: state.poems.filter((p) => p.isUserCreated),
        },
        null,
        2
      );
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `misra-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Kişisel arşiv yedeği indirildi');
    } catch {
      showToast('Yedek oluşturulamadı');
    }
  }, [showToast, state.marginNotes, state.poems, state.profileName, state.savedPoemIds]);

  const handleAdminQueueAction = useCallback(
    (id: string) => {
      const target = state.adminQueue.find((q) => q.id === id);
      if (!target) return;
      const nowTime = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      let updatedItem: AdminQueueItem = target;
      let logText = '';
      let toastMsg = 'İşlem kaydedildi';

      if (target.actionLabel === 'Öne Çıkar') {
        updatedItem = { ...target, status: 'Öne Çıkarıldı', actionLabel: 'Yayında' };
        logText = `“${target.title}” vitrinde öne çıkarıldı.`;
        toastMsg = `“${target.title}” öne çıkarıldı`;
      } else if (target.actionLabel === 'İncele') {
        updatedItem = { ...target, status: 'Çözümlendi', actionLabel: 'Tamamlandı' };
        logText = `${target.title} incelendi ve çözümlendi.`;
        toastMsg = `${target.title} çözümlendi`;
      } else {
        updatedItem = { ...target, status: 'Günün Şiiri', actionLabel: 'Yönet' };
        logText = `“${target.title}” kürasyon kaydı güncellendi.`;
        toastMsg = `“${target.title}” güncellendi`;
      }

      setState((prev) => ({
        ...prev,
        adminQueue: prev.adminQueue.map((item) => (item.id === id ? updatedItem : item)),
        auditLogs: logText
          ? [{ id: `log-${Date.now()}`, time: nowTime, text: logText }, ...prev.auditLogs]
          : prev.auditLogs,
      }));
      showToast(toastMsg);
    },
    [showToast, state.adminQueue]
  );

  const updateCuration = useCallback(
    (poemTitle: string, authorName: string) => {
      const nowTime = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setState((prev) => ({
        ...prev,
        dailyPoemTitle: poemTitle.trim() || prev.dailyPoemTitle,
        weeklyAuthorName: authorName.trim() || prev.weeklyAuthorName,
        auditLogs: [
          {
            id: `log-${Date.now()}`,
            time: nowTime,
            text: `Günün seçimi “${poemTitle.trim() || prev.dailyPoemTitle}” olarak güncellendi.`,
          },
          ...prev.auditLogs,
        ],
      }));
      showToast('Günün seçimi güncellendi');
    },
    [showToast]
  );

  const createContest = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const nowTime = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setState((prev) => ({
        ...prev,
        auditLogs: [
          {
            id: `log-${Date.now()}`,
            time: nowTime,
            text: `Yeni yarışma oluşturuldu: ${clean}`,
          },
          ...prev.auditLogs,
        ],
      }));
      showToast('Yeni yarışma oluşturuldu');
    },
    [showToast]
  );

  const unreadNotificationsCount = state.notifications.filter((n) => n.unread).length;
  const unreadMessagesCount = state.conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <MisraContext.Provider
      value={{
        ...state,
        screen,
        activePoemId,
        activeConversationId,
        activeArticleId,
        toastMessage,
        unreadNotificationsCount,
        unreadMessagesCount,
        searchOpen,
        setSearchOpen,
        navigate,
        goBack,
        showToast,
        toggleLikePoem,
        toggleRepostPoem,
        toggleSavePoem,
        toggleLikeArticle,
        toggleSaveArticle,
        toggleFollowAuthor,
        addComment,
        toggleLikeComment,
        addMarginNote,
        deleteMarginNote,
        publishPoem,
        setDraft,
        saveDraftNow,
        markStoryRead,
        markAllNotificationsRead,
        markNotificationRead,
        deleteNotification,
        sendChatMessage,
        voteCandidate,
        submitContestPoem,
        toggleJoinClub,
        toggleRsvpEvent,
        updateProfileBio,
        updateProfileName,
        setTheme,
        updateCustomTheme,
        updateAudioPrefs,
        recordListeningTick,
        toggleLanguage,
        clearCache,
        resetDemoData,
        exportBackupJson,
        handleAdminQueueAction,
        updateCuration,
        createContest,
      }}
    >
      {children}
    </MisraContext.Provider>
  );
};

export const useMisra = (): MisraContextValue => {
  const ctx = useContext(MisraContext);
  if (!ctx) throw new Error('useMisra must be used within MisraProvider');
  return ctx;
};
