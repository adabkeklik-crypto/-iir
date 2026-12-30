import {
  AdminQueueItem,
  AmbientSoundId,
  ArticleItem,
  AuditLogItem,
  AuthorProfile,
  ContestCandidate,
  Conversation,
  NotificationItem,
  PoemItem,
  PoetryClub,
  StoryItem,
  ThemeMeta,
} from '../types/misra';

// Local bespoke soft-editorial photographs generated specifically for MİSRA
export const MISRA_IMAGES = {
  heroMoonlitMist: '/src/assets/images/hero_moonlit_mist_1798639019922.jpg',
  poemDriedRoses: '/src/assets/images/poem_dried_roses_1798639019619.jpg',
  articleWritingDesk: '/src/assets/images/article_writing_desk_1798639019465.jpg',
  poemRainWindow: '/src/assets/images/poem_rain_window_1798639020640.jpg',
  avatarDavut: '/src/assets/images/avatar_davut_1798639021321.jpg',
  avatarZeynep: '/src/assets/images/avatar_zeynep_1798639021634.jpg',
};

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'paper-soft',
    name: 'Keten Kâğıt',
    subtitle: 'Sıcak pamuklu kâğıt ve adaçayı tonu',
    isLight: true,
    canvasHex: '#F5F1EA',
    accentHex: '#4C665F',
    inkHex: '#24211D',
  },
  {
    id: 'mist-day',
    name: 'Sabah Sisi',
    subtitle: 'Duru gri ve dingin lacivert mürekkep',
    isLight: true,
    canvasHex: '#EFF2F5',
    accentHex: '#4D6480',
    inkHex: '#212832',
  },
  {
    id: 'rose-dusk',
    name: 'Gül Kurusu',
    subtitle: 'Yumuşak pudra parşömen ve mürdüm',
    isLight: true,
    canvasHex: '#F6EFED',
    accentHex: '#7F5764',
    inkHex: '#2B2323',
  },
  {
    id: 'sage-garden',
    name: 'Adaçayı',
    subtitle: 'Botanik huzur ve yosun yeşili',
    isLight: true,
    canvasHex: '#EEF2ED',
    accentHex: '#4C6C56',
    inkHex: '#202821',
  },
  {
    id: 'velvet-night',
    name: 'Kadife Gece',
    subtitle: 'Gözü yormayan yumuşak gece mavisi',
    canvasHex: '#191C22',
    accentHex: '#9BB4CB',
    inkHex: '#EAE5DC',
  },
  {
    id: 'amber-evening',
    name: 'Loş Akşam',
    subtitle: 'Sıcak espresso ve kehribar ışığı',
    canvasHex: '#1F1B17',
    accentHex: '#CCA67A',
    inkHex: '#EEE6D9',
  },
];

export const AMBIENT_OPTIONS: {
  id: AmbientSoundId;
  label: string;
  description: string;
  icon: string;
}[] = [
  { id: 'off', label: 'Sessiz', description: 'Yalnızca sesli okuma', icon: 'volume_off' },
  { id: 'rain', label: 'Gece Yağmuru', description: 'Camda yumuşak yağmur sesi', icon: 'rainy' },
  { id: 'breeze', label: 'Akşam Rüzgârı', description: 'Hafif esinti ve yaprak hışırtısı', icon: 'air' },
  { id: 'pad', label: 'Dingin Piyano', description: 'Yumuşak armonik eşlik', icon: 'music_note' },
  { id: 'vinyl', label: 'Eski Plak', description: 'Sıcak analog plak dokusu', icon: 'album' },
];

export const SOFT_ACCENT_SWATCHES = [
  { name: 'Adaçayı Grisi', hex: '#4C665F' },
  { name: 'Gül Kurusu', hex: '#7F5764' },
  { name: 'Sisli Çivit', hex: '#4D6480' },
  { name: 'Antik Bronz', hex: '#8C6E54' },
  { name: 'Orman Sisi', hex: '#4C6C56' },
  { name: 'Yumuşak Mürdüm', hex: '#6B5C7A' },
];

export const INITIAL_AUTHORS: AuthorProfile[] = [
  {
    id: 'davut',
    name: 'Davut Koyuncu',
    handle: '@davutkoyuncu',
    avatar: MISRA_IMAGES.avatarDavut,
    verified: true,
    role: 'Şair ve Yazar',
    bio: 'Sözün ve gecenin izinde, duygulara yumuşak mısralarla dokunan bir kalem.',
    followers: '128K',
    following: '342',
    postsCount: 248,
    location: 'İstanbul',
  },
  {
    id: 'zeynep',
    name: 'Zeynep Yılmaz',
    handle: '@zeynepyilmaz',
    avatar: MISRA_IMAGES.avatarZeynep,
    verified: true,
    role: 'Şair ve Deneme Yazarı',
    bio: 'Sessizliğin estetiğini, yağmur kokulu sokakları ve şehir akşamlarını mısralara taşıyorum.',
    followers: '84.5K',
    following: '198',
    postsCount: 214,
    location: 'İzmir',
  },
  {
    id: 'mehmet',
    name: 'Mehmet Arslan',
    handle: '@mehmetarslan',
    avatar: '',
    verified: true,
    role: 'Eleştirmen ve Şair',
    bio: 'İkinci Yeni’den günümüze imge, ses ve Türk şiirinde yalınlık üzerine incelemeler.',
    followers: '51.2K',
    following: '142',
    postsCount: 168,
    location: 'Ankara',
  },
];

export const INITIAL_STORIES: StoryItem[] = [
  {
    id: 'story-davut',
    label: 'Davut K.',
    authorName: 'Davut Koyuncu',
    avatar: MISRA_IMAGES.avatarDavut,
    quote: '“Gecenin en sessiz yerinde, kalbim yine seni aradı...”',
    timeAgo: '2 sa.',
    unread: true,
    verified: true,
    poemId: 'bir-hasretin-golgesinde',
  },
  {
    id: 'story-zeynep',
    label: 'Zeynep Y.',
    authorName: 'Zeynep Yılmaz',
    avatar: MISRA_IMAGES.avatarZeynep,
    quote: '“Sessizliğin içinden doğan kelimeler en uzun yaşar.”',
    timeAgo: '3 sa.',
    unread: true,
    verified: true,
    poemId: 'yalnizligin-siiri',
  },
  {
    id: 'story-lovers',
    label: 'Günün Notu',
    authorName: 'MİSRA Editoryal',
    avatar: MISRA_IMAGES.articleWritingDesk,
    quote: '“Bir dize bazen bir ömrün en sakin özetidir.”',
    timeAgo: '4 sa.',
    unread: false,
    poemId: 'yagmur-penceremde',
  },
  {
    id: 'story-poets',
    label: 'Gece Meclisi',
    authorName: 'Gece Şairleri',
    avatar: MISRA_IMAGES.poemRainWindow,
    quote: '“Şiir, akşamın kalbinde yakılan en duru ışıktır.”',
    timeAgo: '6 sa.',
    unread: false,
    poemId: 'mavi-bir-ruya',
  },
];

export const INITIAL_POEMS: PoemItem[] = [
  {
    id: 'bir-hasretin-golgesinde',
    title: 'Bir Hasretin Gölgesinde',
    excerpt: 'Gecenin en sessiz yerinde, kalbim yine seni aradı...',
    stanzas: [
      'Gecenin en sessiz yerinde,\nkalbim yine seni aradı.\nUzak diyarlarda olsan da,\nsözlerin hâlâ kulağımda.',
      'Bir hasretin gölgesinde,\nömür geçse de unutamam.\nÇünkü sen her mevsimimde,\nen güzel rüyam, en derin sızım.',
      'Bir kelime düşer gecenin kalbine,\nsabah olur, içimde yankılanır.\nVe ben hayatın sessizliğinde,\nşiirlerimle yeniden var olurum.',
    ],
    authorId: 'davut',
    authorName: 'Davut Koyuncu',
    authorHandle: '@davutkoyuncu',
    authorAvatar: MISRA_IMAGES.avatarDavut,
    verified: true,
    authorRole: 'Şair ve Yazar',
    category: 'Hasret Şiirleri',
    mood: 'Dingin ve Lirik',
    badge: 'Günün Seçimi',
    date: '14 Nisan 2025',
    timeAgo: '12 dk.',
    image: MISRA_IMAGES.heroMoonlitMist,
    imageAlt: 'Sabah sisinde durgun bir göl manzarası',
    reads: '25.4K',
    likes: 12400,
    commentsCount: 842,
    reposts: 2100,
    audioDurationSec: 68,
    section: 'featured',
    tags: ['#şiir', '#hasret', '#gece', '#mısra'],
    type: 'Şiir',
    comments: [
      {
        id: 'c-1',
        authorName: 'Zeynep Yılmaz',
        authorAvatar: MISRA_IMAGES.avatarZeynep,
        verified: true,
        time: '2 sa.',
        text: 'Sesli dinlediğimde her mısra içime daha da yerleşti. Kaleminize sağlık.',
        likes: 152,
      },
      {
        id: 'c-2',
        authorName: 'Mehmet Arslan',
        authorAvatar: '',
        verified: true,
        time: '5 sa.',
        text: 'Gece imgesi ve duruluk olağanüstü dengelenmiş. İkinci kıta unutulmaz.',
        likes: 64,
      },
    ],
  },
  {
    id: 'yalnizligin-siiri',
    title: 'Yalnızlığın Şiiri',
    excerpt: 'Yalnızlık, bazen en güzel şiirin başlangıcıdır...',
    stanzas: [
      'Yalnızlık, bazen en güzel şiirin başlangıcıdır,\nkapılar kapandığında açılır içimizdeki gökyüzü.\nNe bir ses arar kulak, ne bir ayak izi,\nsadece kelimelerin usulca nefes alışı.',
      'Karanlığa bırakılmış bir fener gibi,\nyanar satırların arasında sabır.\nHer suskunluk yeni bir mısra doğurur,\nher gece şafağın adını taşır.',
    ],
    authorId: 'zeynep',
    authorName: 'Zeynep Yılmaz',
    authorHandle: '@zeynepyilmaz',
    authorAvatar: MISRA_IMAGES.avatarZeynep,
    verified: true,
    authorRole: 'Şair ve Deneme Yazarı',
    category: 'Gece Şiirleri',
    mood: 'Sakin ve Düşünceli',
    date: '9 Nisan 2025',
    timeAgo: '3 sa.',
    image: MISRA_IMAGES.poemDriedRoses,
    imageAlt: 'Açık şiir kitabı üzerinde kurutulmuş beyaz gül',
    reads: '18.2K',
    likes: 8700,
    commentsCount: 321,
    reposts: 1200,
    audioDurationSec: 54,
    section: 'popular',
    tags: ['#yalnızlık', '#gece', '#şiir'],
    type: 'Şiir',
    comments: [
      {
        id: 'c-3',
        authorName: 'Ayşe Demir',
        authorAvatar: '',
        time: '1 gün',
        text: 'Her okuduğumda içimde sakin bir pencere açılıyor.',
        likes: 43,
      },
    ],
  },
  {
    id: 'yagmur-penceremde',
    title: 'Yağmur Penceremde',
    excerpt: 'Damlalar camda beklerken, eski bir mektup gibi açılır akşam...',
    stanzas: [
      'Damlalar camda beklerken,\neski bir mektup gibi açılır akşam.\nUzaklarda tek bir sokak lambası,\nzeytin ağaçlarına sarılır usulca.',
      'Çayın buğusunda dinlenir günün yorgunluğu,\nsusmak bile bir türkü olur bu odada.\nBütün aceleler kapının dışında kalır,\nbir dize yeter yeniden başlamaya.',
    ],
    authorId: 'davut',
    authorName: 'Davut Koyuncu',
    authorHandle: '@davutkoyuncu',
    authorAvatar: MISRA_IMAGES.avatarDavut,
    verified: true,
    authorRole: 'Şair ve Yazar',
    category: 'Doğa ve Huzur',
    mood: 'Yağmurlu ve Sıcak',
    badge: 'Sesli Öneri',
    date: '6 Nisan 2025',
    timeAgo: '8 sa.',
    image: MISRA_IMAGES.poemRainWindow,
    imageAlt: 'Yağmur damlalı pencere ve uzak sokak lambası',
    reads: '16.5K',
    likes: 7340,
    commentsCount: 214,
    reposts: 890,
    audioDurationSec: 58,
    section: 'popular',
    tags: ['#yağmur', '#huzur', '#akşam'],
    type: 'Şiir',
    comments: [
      {
        id: 'c-yp',
        authorName: 'Mehmet Arslan',
        authorAvatar: '',
        verified: true,
        time: '4 sa.',
        text: 'Yağmur sesi eşliğinde dinlemek apayrı bir deneyim olmuş.',
        likes: 37,
      },
    ],
  },
  {
    id: 'mavi-bir-ruya',
    title: 'Mavi Bir Rüya',
    excerpt: 'Hayallerin en yumuşak renginde yine sen vardın...',
    stanzas: [
      'Hayallerin en yumuşak renginde yine sen vardın,\nbir gülün yaprağında dinlenen sabah ışığı gibi.\nZamanın kıyısında beklerken mevsimler,\nrüzgâr hep aynı şarkıyı fısıldardı.',
      'Ne uzaklar ayırır gönülden gönüle giden yolu,\nne de yıllar siler bir tebessümün izini.\nSakin bir rüya olarak kalsın bu gece,\nsabaha uyanırken bile unutmayalım.',
    ],
    authorId: 'davut',
    authorName: 'Davut Koyuncu',
    authorHandle: '@davutkoyuncu',
    authorAvatar: MISRA_IMAGES.avatarDavut,
    verified: true,
    authorRole: 'Şair ve Yazar',
    category: 'Lirik Şiir',
    mood: 'İnce ve Umutlu',
    date: '2 Nisan 2025',
    timeAgo: '1 gün',
    image: MISRA_IMAGES.poemDriedRoses,
    imageAlt: 'Lirik şiir için kurutulmuş gül ve kâğıt doku',
    reads: '14.9K',
    likes: 6900,
    commentsCount: 387,
    reposts: 932,
    audioDurationSec: 52,
    section: 'new',
    tags: ['#rüya', '#lirik', '#umut'],
    type: 'Şiir',
    comments: [
      {
        id: 'c-4',
        authorName: 'Ali Veli',
        authorAvatar: '',
        time: '6 sa.',
        text: 'Bu kadar yalın ve yumuşak bir anlatım uzun zamandır okumamıştım.',
        likes: 28,
      },
    ],
  },
  {
    id: 'kagit-ve-zaman',
    title: 'Kâğıt ve Zaman',
    excerpt: 'Mürekkep kururken bile sözün sıcaklığı dağılmaz...',
    stanzas: [
      'Mürekkep kururken bile sözün sıcaklığı dağılmaz,\neski bir defterin köşesinde saklanır sesimiz.\nBir fincan çayın yanında ağır ağır akar saat,\nacele etmez artık hiçbir düşünce.',
      'Kâğıt sabırlıdır, dinler bizi yargılamadan,\nhem sığınağımız olur hem en dürüst aynamız.\nBir gün döner bakarız bu sessiz satırlara,\nve gülümseriz geçmişteki kendimize.',
    ],
    authorId: 'mehmet',
    authorName: 'Mehmet Arslan',
    authorHandle: '@mehmetarslan',
    authorAvatar: '',
    verified: true,
    authorRole: 'Eleştirmen ve Şair',
    category: 'Düşünce Şiirleri',
    mood: 'Sakin ve Bilgece',
    date: '29 Mart 2025',
    timeAgo: '2 gün',
    image: MISRA_IMAGES.articleWritingDesk,
    imageAlt: 'Ahşap yazı masası, dolma kalem ve çay',
    reads: '11.4K',
    likes: 4120,
    commentsCount: 164,
    reposts: 540,
    audioDurationSec: 56,
    section: 'new',
    tags: ['#zaman', '#kâğıt', '#edebiyat'],
    type: 'Düşünce',
    comments: [],
  },
  {
    id: 'sabah-isigi',
    title: 'Sabah Işığında Durulmak',
    excerpt: 'Perdenin aralığından süzülen ışık, bütün soruları hafifletir...',
    stanzas: [
      'Perdenin aralığından süzülen ışık,\nbütün soruları hafifletir ağır ağır.\nGecenin bıraktığı ağır düğümleri çözer,\nbir kuşun uzak ve berrak sesi.',
      'Her sabah yeniden yazılan bir sayfadır dünya,\neski yorgunlukları nazikçe kenara bırak.\nKüçük bir şükürle başlasın yeni gün,\nkelimelerin en durusu seni bulacaktır.',
    ],
    authorId: 'zeynep',
    authorName: 'Zeynep Yılmaz',
    authorHandle: '@zeynepyilmaz',
    authorAvatar: MISRA_IMAGES.avatarZeynep,
    verified: true,
    authorRole: 'Şair ve Deneme Yazarı',
    category: 'Doğa ve Huzur',
    mood: 'Ferah ve Umutlu',
    date: '25 Mart 2025',
    timeAgo: '3 gün',
    image: MISRA_IMAGES.heroMoonlitMist,
    imageAlt: 'Sabah ışığında dingin göl kıyısı',
    reads: '13.8K',
    likes: 5410,
    commentsCount: 198,
    reposts: 760,
    audioDurationSec: 50,
    section: 'new',
    tags: ['#sabah', '#umut', '#sükûnet'],
    type: 'Şiir',
    comments: [],
  },
];

export const QUOTE_SLIDES = [
  {
    quote: '“Şiir, insanın kalbinde en sessiz yerden konuşan sestir.”',
    author: 'Davut Koyuncu',
    poemId: 'bir-hasretin-golgesinde',
  },
  {
    quote: '“Bir kelime düşer gecenin kalbine, ağır ağır sabah olur.”',
    author: 'Davut Koyuncu',
    poemId: 'yalnizligin-siiri',
  },
  {
    quote: '“Bazı cümleler yalnızca okunmaz; insanın içinde yaşar.”',
    author: 'Edebiyat Günlüğü',
    poemId: 'kagit-ve-zaman',
  },
  {
    quote: '“Sessizliğin içinden doğan kelimeler en uzun yaşar.”',
    author: 'Zeynep Yılmaz',
    poemId: 'sabah-isigi',
  },
];

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'kelimelerin-hafizasi',
    title: 'Kelimelerin Hafızası: Modern Şiirde Gece İmgesi',
    summary:
      'Gecenin sessizliği şairin dilinde nasıl bir sığınağa dönüşür? Çağdaş mısralar üzerine dingin ve kapsamlı bir inceleme.',
    pullQuote: 'Gündüzün gürültüsü çekildiğinde, şair kelimelerin gerçek ağırlığını ve merhametini duymaya başlar.',
    body: [
      'Bazı cümleler okunmaz; insanın içinde yaşar ve zamanla kendi sesini bulur. Modern Türk şiirinde gece, yalnızca günün sona erdiği bir zaman dilimi değil, aynı zamanda benliğin kendisiyle yüzleştiği en berrak aynadır.',
      'Klasik divan geleneğinden bugünün serbest ölçülü dizelerine kadar gece; yalnızlık, hasret, sabır ve yeniden doğuş kavramlarını taşır. Şair, gündüzün gürültüsü çekildiğinde kelimelerin gerçek ağırlığını duymaya başlar.',
      'MİSRA arşivindeki yüzlerce eser incelendiğinde de görülür ki okurun en çok sesli dinlediği ve yeniden paylaştığı şiirler, dingin gece atmosferinde kurulmuş içten imgelerle şekilleniyor.',
      'Sesli okuma ise bu deneyime ikinci bir katman ekler: Bir mısranın temposu, nefes aralıkları ve duraklamaları, kâğıttaki sessizliği yaşayan bir buluşmaya dönüştürür.',
    ],
    authorName: 'Davut Koyuncu',
    authorAvatar: MISRA_IMAGES.avatarDavut,
    category: 'İnceleme',
    readTime: '6 dk. okuma',
    likes: 618,
    image: MISRA_IMAGES.articleWritingDesk,
    featured: true,
    timeAgo: '1 sa.',
  },
  {
    id: 'sessizligin-estetigi',
    title: 'Sessizliğin Estetiği ve Boşluk',
    summary: 'Bir dizede söylenmeyenler, söylenenler kadar güçlü ve yumuşak bir yankı bırakabilir.',
    pullQuote: 'Müzikte es ne ise, şiirde de satır sonu boşluğu ve nefes alanı odur.',
    body: [
      'Müzikte es ne ise şiirde de satır sonu boşluğu odur. Okurun nefes aldığı, kendi anılarını mısranın arasına yerleştirdiği yer tam olarak o görünmez alandır.',
      'Zaman zaman süslü sıfatlardan arınmak, şiirin kalbine daha doğrudan ulaşmamızı sağlar. Yalın bir sözcük doğru yerde durduğunda bütün bir sayfayı aydınlatabilir.',
      'Bugünün hızlı dijital akışında yavaşlayan, okura göz ve ruh dinginliği sunan metinler eskisinden daha kıymetlidir.',
    ],
    authorName: 'Zeynep Yılmaz',
    authorAvatar: MISRA_IMAGES.avatarZeynep,
    category: 'Deneme',
    readTime: '4 dk. okuma',
    likes: 412,
    image: MISRA_IMAGES.poemDriedRoses,
    timeAgo: '5 sa.',
  },
  {
    id: 'ikinci-yeniden-gunumuze',
    title: 'İkinci Yeni’den Günümüze İmge',
    summary: 'Dijital çağda şiir kitaplarının okunma biçimleri, sesli arşivler ve yeni nesil antolojiler.',
    pullQuote: 'Okur artık yalnızca izleyici değil; yorumuyla, notuyla ve sesiyle eserin yaşamına eşlik ediyor.',
    body: [
      'Ekran çağında dikkat süresi kısaldı dense de iyi kurulmuş bir imge hâlâ okuru durdurmayı başarıyor. Dijital dergiler ve sesli şiir kayıtları, yeni kuşakların edebiyatla kurduğu bağı tazeliyor.',
      'Antoloji mantığı bugün topluluk kürasyonuna evrilmiş durumda: Okur sadece tüketmiyor, yorumuyla ve sesiyle eserin yaşamına eşlik ediyor.',
    ],
    authorName: 'Mehmet Arslan',
    authorAvatar: '',
    category: 'Kitap Değerlendirme',
    readTime: '8 dk. okuma',
    likes: 289,
    image: MISRA_IMAGES.poemRainWindow,
    timeAgo: '1 gün',
  },
  {
    id: 'sesli-siir-sanati',
    title: 'Şiiri Yüksek Sesle Okumanın Unutulan İnceliği',
    summary: 'Sözün kâğıttan sese yolculuğu: Tempo, durak ve nefesin anlam üzerindeki etkisi.',
    pullQuote: 'Her şiir, sessiz okunurken bir tablo; sesli okunurken bir yolculuktur.',
    body: [
      'Yüzyıllar boyunca şiir kulaktan kulağa, meclisten meclise taşınmıştır. Bir mısrayı kulağınızla duyduğunuzda hecelerin ağırlığını ve duygu geçişlerini bambaşka bir açıklıkla fark edersiniz.',
      'Yağmur veya hafif rüzgâr gibi yumuşak bir fon eşliğinde şiir dinlemek, zihni günün gürültüsünden uzaklaştırarak dingin bir dikkat alanı açar.',
    ],
    authorName: 'Davut Koyuncu',
    authorAvatar: MISRA_IMAGES.avatarDavut,
    category: 'Deneme',
    readTime: '5 dk. okuma',
    likes: 534,
    timeAgo: '2 gün',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    kind: 'like',
    actorName: 'Zeynep Yılmaz',
    text: '“Bir Hasretin Gölgesinde” şiirinizi beğendi.',
    timeAgo: '1 dk.',
    unread: true,
    targetScreen: 'poem-detail',
    targetId: 'bir-hasretin-golgesinde',
  },
  {
    id: 'n-2',
    kind: 'comment',
    actorName: 'Mehmet Arslan',
    text: 'yorum yaptı: “Gece imgesi ve duruluk olağanüstü dengelenmiş.”',
    timeAgo: '3 dk.',
    unread: true,
    targetScreen: 'poem-detail',
    targetId: 'bir-hasretin-golgesinde',
  },
  {
    id: 'n-3',
    kind: 'repost',
    actorName: 'Ayşe Demir',
    text: '“Yalnızlığın Şiiri” eserini yeniden paylaştı.',
    timeAgo: '5 dk.',
    unread: false,
    targetScreen: 'poem-detail',
    targetId: 'yalnizligin-siiri',
  },
  {
    id: 'n-4',
    kind: 'featured',
    text: 'Şiiriniz Günün Seçimleri rafında öne çıkarıldı.',
    timeAgo: '10 dk.',
    unread: false,
    targetScreen: 'magazine',
  },
  {
    id: 'n-5',
    kind: 'message',
    actorName: 'Ali Veli',
    text: 'size yeni bir mesaj gönderdi.',
    timeAgo: '15 dk.',
    unread: true,
    targetScreen: 'chat',
    targetId: 'ali',
  },
  {
    id: 'n-6',
    kind: 'event',
    text: 'Bu akşam 21:00’de Sessiz Okuma ve Şiir Gecesi başlıyor.',
    timeAgo: '20 dk.',
    unread: false,
    targetScreen: 'contests',
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'zeynep',
    name: 'Zeynep Yılmaz',
    avatar: MISRA_IMAGES.avatarZeynep,
    verified: true,
    online: true,
    lastMessage: 'Teşekkür ederim, çok anlamlı bir mısraydı...',
    timeAgo: '2 dk.',
    unreadCount: 0,
    messages: [
      {
        id: 'm-1',
        sender: 'other',
        text: 'Merhaba Davut Bey, son paylaştığınız “Bir Hasretin Gölgesinde” şiirini yağmur sesi eşliğinde dinledim.',
        time: '21:15',
      },
      {
        id: 'm-2',
        sender: 'me',
        text: 'Çok teşekkür ederim Zeynep Hanım, beğenmenize gerçekten sevindim.',
        time: '21:16',
      },
      {
        id: 'm-3',
        sender: 'other',
        poemCard: {
          id: 'bir-hasretin-golgesinde',
          title: 'Bir Hasretin Gölgesinde',
          quote: '“Gecenin en sessiz yerinde, kalbim yine seni aradı.”',
          image: MISRA_IMAGES.heroMoonlitMist,
        },
        time: '21:17',
      },
      {
        id: 'm-4',
        sender: 'other',
        voiceNote: {
          durationSec: 12,
          transcript: 'Bir kelime düşer gecenin kalbine, sabah olur, içimde yankılanır. Ne güzel bir dize.',
        },
        time: '21:18',
      },
    ],
  },
  {
    id: 'mehmet',
    name: 'Mehmet Arslan',
    avatar: '',
    verified: true,
    online: false,
    lastMessage: 'Yeni şiirinizi sabırsızlıkla bekliyorum.',
    timeAgo: '5 dk.',
    unreadCount: 1,
    messages: [
      {
        id: 'mm-1',
        sender: 'other',
        text: 'Hocam dijital derginin yeni sayısı için inceleme yazısını tamamladım.',
        time: '19:40',
      },
      {
        id: 'mm-2',
        sender: 'other',
        text: 'Yeni şiirinizi sabırsızlıkla bekliyorum.',
        time: '19:42',
      },
    ],
  },
  {
    id: 'ali',
    name: 'Ali Veli',
    avatar: '',
    lastMessage: 'Sesli şiir özelliği gerçekten huzur verici olmuş!',
    timeAgo: '15 dk.',
    unreadCount: 1,
    messages: [
      {
        id: 'mal-1',
        sender: 'other',
        text: 'Merhaba, sesli şiir özelliği gerçekten huzur verici olmuş! Yağmur sesiyle dinlemek çok keyifli.',
        time: '17:55',
      },
    ],
  },
  {
    id: 'club',
    name: 'Edebiyat Kulübü',
    icon: 'groups',
    lastMessage: 'Bu hafta şiir buluşması var, katılıyor musunuz?',
    timeAgo: '30 dk.',
    unreadCount: 0,
    messages: [
      {
        id: 'mc-1',
        sender: 'other',
        text: 'Bu hafta şiir buluşması var, katılıyor musunuz? Cumartesi 21:00’de başlıyoruz.',
        time: '16:30',
      },
    ],
  },
];

export const INITIAL_CANDIDATES: ContestCandidate[] = [
  {
    id: 'cand-1',
    title: 'Gümüş Gölge',
    authorName: 'Zeynep Yılmaz',
    avatar: MISRA_IMAGES.avatarZeynep,
    votes: 642,
    voted: false,
    excerpt: 'Ay düşer suya, gümüşten bir nehir olur gece...',
  },
  {
    id: 'cand-2',
    title: 'Suskun Yıldızlar',
    authorName: 'Mehmet Arslan',
    avatar: '',
    votes: 518,
    voted: false,
    excerpt: 'Göğün sükûnetinde saklı kalır en eski dualar...',
  },
  {
    id: 'cand-3',
    title: 'Kış Sonrası Çiğ',
    authorName: 'Elif Kaya',
    avatar: '',
    votes: 486,
    voted: false,
    excerpt: 'Bir yaprağın ucunda bekler yeni mevsimin ışığı...',
  },
];

export const INITIAL_CLUBS: PoetryClub[] = [
  {
    id: 'club-1',
    name: 'Gece Şairleri Meclisi',
    members: 1480,
    description: 'Haftalık sesli okuma ve ortak şiir dinletileri',
    schedule: 'Cumartesi · 21:00',
    joined: true,
  },
  {
    id: 'club-2',
    name: 'Hece Ustaları Atölyesi',
    members: 892,
    description: 'Vezin, kafiye ve modern hece üzerine sohbetler',
    schedule: 'Çarşamba · 20:00',
    joined: false,
  },
  {
    id: 'club-3',
    name: 'Sabah Denemeleri Kulübü',
    members: 615,
    description: 'Kısa denemeler, çay eşliğinde kitap değerlendirmeleri',
    schedule: 'Pazar · 11:00',
    joined: false,
  },
];

export const INITIAL_ADMIN_QUEUE: AdminQueueItem[] = [
  {
    id: 'q-1',
    title: 'Bir Hasretin Gölgesinde',
    author: 'Davut Koyuncu',
    type: 'Şiir',
    status: 'Günün Şiiri',
    actionLabel: 'Yönet',
  },
  {
    id: 'q-2',
    title: 'Kelimelerin Hafızası',
    author: 'Edebiyat Günlüğü',
    type: 'Makale',
    status: 'Onaylandı',
    actionLabel: 'Öne Çıkar',
  },
  {
    id: 'q-3',
    title: 'Yorum Bildirimi #4921',
    author: '@anonim_okur',
    type: 'Şikâyet',
    status: 'İnceleniyor',
    actionLabel: 'İncele',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'log-1',
    time: '13:15',
    text: 'Zeynep Yılmaz şair profili doğrulandı.',
  },
  {
    id: 'log-2',
    time: '12:40',
    text: 'Bahar Şiir Yarışması oylamaya açıldı.',
  },
];

export const STUDIO_COVERS = [
  { id: 'mist', label: 'Sabah Sisi', src: MISRA_IMAGES.heroMoonlitMist },
  { id: 'rose', label: 'Kurutulmuş Gül', src: MISRA_IMAGES.poemDriedRoses },
  { id: 'rain', label: 'Yağmurlu Pencere', src: MISRA_IMAGES.poemRainWindow },
  { id: 'desk', label: 'Yazı Masası', src: MISRA_IMAGES.articleWritingDesk },
];

export const formatCompactNumber = (n: number): string => {
  if (n >= 1000) {
    const val = (n / 1000).toFixed(1).replace(/\.0$/, '');
    return `${val}K`;
  }
  return String(n);
};

export const formatDuration = (sec: number): string => {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// Turkish syllable counter (counts Turkish vowels per line — real hece ölçüsü helper!)
export const countTurkishSyllables = (line: string): number => {
  const matches = line.match(/[aeıioöuüAEIİOÖUÜ]/g);
  return matches ? matches.length : 0;
};

export const estimateAudioDurationSec = (lines: string[], rate = 0.9): number => {
  const words = lines.join(' ').trim().split(/\s+/).filter(Boolean).length;
  // Average calm poetry narration ~105 words/min at 1.0x with pauses between lines
  const baseSeconds = (words / 1.75) + lines.length * 1.1;
  return Math.max(12, Math.round(baseSeconds / Math.max(0.5, rate)));
};
