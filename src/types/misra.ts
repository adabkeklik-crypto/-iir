export type ScreenId =
  | 'home'
  | 'poems'
  | 'poem-detail'
  | 'magazine'
  | 'contests'
  | 'studio'
  | 'notifications'
  | 'messages'
  | 'chat'
  | 'profile'
  | 'settings'
  | 'admin';

export type ThemeId =
  | 'paper-soft'
  | 'mist-day'
  | 'rose-dusk'
  | 'sage-garden'
  | 'velvet-night'
  | 'amber-evening';

export type LanguageCode = 'tr' | 'en';

export type ContentCategory = 'Şiir' | 'Makale' | 'Düşünce' | 'Fotoğraf';

export type AmbientSoundId = 'off' | 'rain' | 'breeze' | 'pad' | 'vinyl';

export interface AuthorProfile {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  verified: boolean;
  role: string;
  bio: string;
  followers: string;
  following: string;
  postsCount: number;
  location?: string;
}

export interface CommentItem {
  id: string;
  authorName: string;
  authorAvatar: string;
  verified?: boolean;
  time: string;
  text: string;
  likes: number;
  liked?: boolean;
}

export interface MarginNote {
  id: string;
  poemId: string;
  poemTitle: string;
  lineIndex?: number;
  quote?: string;
  note: string;
  createdAt: string;
}

export interface PoemItem {
  id: string;
  title: string;
  excerpt: string;
  stanzas: string[];
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  verified: boolean;
  authorRole: string;
  category: string;
  mood?: string;
  badge?: string;
  date: string;
  timeAgo: string;
  image?: string;
  imageAlt?: string;
  reads: string;
  likes: number;
  commentsCount: number;
  reposts: number;
  audioDurationSec: number;
  audioBlobUrl?: string;
  section?: 'featured' | 'popular' | 'new';
  tags?: string[];
  isUserCreated?: boolean;
  type: ContentCategory;
  comments: CommentItem[];
}

export interface ArticleItem {
  id: string;
  title: string;
  summary: string;
  body: string[];
  authorName: string;
  authorAvatar: string;
  category: 'İnceleme' | 'Kitap Değerlendirme' | 'Deneme';
  readTime: string;
  likes: number;
  image?: string;
  featured?: boolean;
  timeAgo?: string;
  pullQuote?: string;
}

export interface StoryItem {
  id: string;
  label: string;
  authorName: string;
  avatar: string;
  quote: string;
  timeAgo: string;
  unread: boolean;
  verified?: boolean;
  poemId: string;
}

export interface NotificationItem {
  id: string;
  kind: 'like' | 'comment' | 'repost' | 'featured' | 'message' | 'event';
  actorName?: string;
  text: string;
  timeAgo: string;
  unread: boolean;
  targetScreen: ScreenId;
  targetId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  text?: string;
  time: string;
  poemCard?: {
    id: string;
    title: string;
    quote: string;
    image?: string;
  };
  voiceNote?: {
    durationSec: number;
    transcript?: string;
  };
}

export interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  icon?: string;
  verified?: boolean;
  online?: boolean;
  lastMessage: string;
  timeAgo: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface ContestCandidate {
  id: string;
  title: string;
  authorName: string;
  avatar: string;
  votes: number;
  voted: boolean;
  excerpt?: string;
}

export interface PoetryClub {
  id: string;
  name: string;
  members: number;
  description: string;
  joined: boolean;
  schedule?: string;
}

export interface AdminQueueItem {
  id: string;
  title: string;
  author: string;
  type: 'Şiir' | 'Makale' | 'Şikâyet';
  status: 'Günün Şiiri' | 'Onaylandı' | 'Öne Çıkarıldı' | 'İnceleniyor' | 'Çözümlendi';
  actionLabel: 'Yönet' | 'Öne Çıkar' | 'Yayında' | 'İncele' | 'Tamamlandı';
}

export interface AuditLogItem {
  id: string;
  time: string;
  text: string;
}

export interface CustomThemeSettings {
  accentHex: string;
  fontScale: 'normal' | 'large';
  useSerifHeadlines: boolean;
}

export interface AudioPreferences {
  voiceURI: string;
  rate: number;
  pitch: number;
  ambient: AmbientSoundId;
  ambientVolume: number;
  voiceVolume: number;
  sleepTimerMin: number;
  autoPlayNext: boolean;
}

export interface AudioTrack {
  id: string;
  kind: 'poem' | 'article';
  title: string;
  authorName: string;
  authorAvatar?: string;
  cover?: string;
  lines: string[];
  estimatedDurationSec: number;
  audioBlobUrl?: string;
}

export interface ListeningStats {
  totalSeconds: number;
  itemsListened: number;
  streakDays: number;
  lastDate: string;
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  isLight?: boolean;
  canvasHex: string;
  accentHex: string;
  inkHex: string;
}
