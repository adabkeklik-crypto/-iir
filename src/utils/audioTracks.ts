import { estimateAudioDurationSec } from '../data/seed';
import { ArticleItem, AudioTrack, PoemItem } from '../types/misra';

export const poemToAudioTrack = (poem: PoemItem, rate = 0.9): AudioTrack => {
  const lines = [
    poem.title,
    ...poem.stanzas.flatMap((stanza) => stanza.split('\n').map((l) => l.trim()).filter(Boolean)),
  ];
  return {
    id: poem.id,
    kind: 'poem',
    title: poem.title,
    authorName: poem.authorName,
    authorAvatar: poem.authorAvatar,
    cover: poem.image,
    lines,
    estimatedDurationSec: poem.audioBlobUrl
      ? poem.audioDurationSec
      : estimateAudioDurationSec(lines, rate),
    audioBlobUrl: poem.audioBlobUrl,
  };
};

export const poemBodyLines = (poem: PoemItem): string[] =>
  poem.stanzas.flatMap((stanza) => stanza.split('\n').map((l) => l.trim()).filter(Boolean));

export const articleToAudioTrack = (article: ArticleItem, rate = 0.9): AudioTrack => {
  const lines = [
    article.title,
    article.summary,
    ...article.body.flatMap((p) =>
      p
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
  return {
    id: `article-${article.id}`,
    kind: 'article',
    title: article.title,
    authorName: article.authorName,
    authorAvatar: article.authorAvatar,
    cover: article.image,
    lines,
    estimatedDurationSec: estimateAudioDurationSec(lines, rate),
  };
};
