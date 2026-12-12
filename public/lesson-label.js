const filename = /\.(?:pdf|docx?|pptx?|xlsx?|txt|png|jpe?g|webp|mp3|wav|m4a|mp4|mov|webm|srt|vtt)\b/i;
function cleanTitle(value) {
  if (typeof value !== 'string') return '';
  const title = value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
  return title.length <= 180 && /[\p{L}\p{N}]/u.test(title) && !filename.test(title) &&
    !/\[(?:blank|unreadable|unclear|halaman kosong)|^\[(?:page|halaman)\s+\d+\]$|<[^>]+>|�/i.test(title) ? title : '';
}
export function titleSuggestion(text) {
  if(typeof text!=='string')return '';
  // Keep a literal heading or complete opening sentence. Never invent missing words.
  let fallback = '';
  for (const raw of text.slice(0,4096).split(/\r?\n/)) {
    if (/^\s*\[(?:Sheet \d+:|Empty sheet\])/i.test(raw)) continue;
    const heading = /^\s*(?:#\s+|(?:judul|title|topik|topic)\s*:)/i.test(raw);
    const line = raw.trim().replace(/^\[(?:(?:halaman|page|slide)\s+\d+|\d+(?:\.\d+)?s|\d{1,2}:\d{2}(?::\d{2})?)\]\s*/i,'')
      .replace(/^#{1,6}\s+|^(?:judul|title|topik|topic)\s*:\s*/i,'').trim();
    if (/^(?:(?:halaman|page|slide|bab|chapter)\s+\d+|materi|daftar isi|table of contents|untitled|webvtt)$/i.test(line) ||
        /https?:\/\//i.test(line)) continue;
    const candidate = cleanTitle(line.length <= 100 ? line : line.match(/^.{4,99}?[.!?](?=\s)/)?.[0]);
    if (candidate.length < 5 || !/\p{L}{2}/u.test(candidate)) continue;
    if (heading) return candidate;
    fallback ||= candidate;
  }
  return fallback;
}
export function lessonTitle(source) {
  const named = cleanTitle(source?.lessonTitle);
  if (named) return named;
  const title = cleanTitle(source?.journey?.title);
  if (title) return title;
  const original = !source?.meta?.uploadState && cleanTitle(source?.name);
  return original || titleSuggestion(source?.text) || 'Materi belum diberi judul';
}
export function lessonChapter(source) {
  const chapters = source?.journey?.chapters;
  if (!Array.isArray(chapters)) return undefined;
  return chapters.find(chapter => chapter.id === source.activeChapter) ||
    chapters.find(chapter => !source.completedChapters?.includes(chapter.id)) || chapters[0];
}
export async function saveLessonTitle(source, value, persist) {
  const title=cleanTitle(value);
  if (!source || !title) throw new Error('Isi judul topik 1–180 karakter tanpa nama file.');
  const previous=source.lessonTitle;
  source.lessonTitle=title;
  try { await persist(); }
  catch(error) {
    if(source.lessonTitle===title) { if(previous===undefined)delete source.lessonTitle;else source.lessonTitle=previous; }
    throw error;
  }
  return title;
}
