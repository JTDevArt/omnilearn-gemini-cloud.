import { validLessonDraft } from './chat-material.js';
import { invalidateChapter } from './study-context.js';

const markersIn = text => new Set(String(text).match(/\[(?:(?:Halaman|Page)\s+\d+|\d{1,2}:\d{2}(?::\d{2})?|\d+(?:\.\d+)?s)\]/gi) || []);
export function validDocumentLesson(lesson, text) {
  if (!validLessonDraft(lesson)) return false;
  const markers = markersIn(text);
  const filled = value => typeof value === 'string' && value.trim();
  return lesson.chapters.every((chapter,i) =>
    chapter.id === 'chapter-' + (i+1) &&
    [chapter.objective, chapter.practice?.question, chapter.practice?.answer, chapter.practice?.explanation].every(filled) &&
    Array.isArray(chapter.sourceReferences) && chapter.sourceReferences.every(ref => markers.has(ref))
  );
}

const fields = [['title','Judul bab'],['objective','Tujuan belajar'],['explanation','Penjelasan'],['example','Contoh'],['formula','Rumus'],['recap','Rangkuman bab'],['question','Pertanyaan latihan'],['answer','Jawaban latihan'],['practiceExplanation','Pembahasan latihan'],['sourceReferences','Referensi sumber (satu penanda per baris)']];
export function chapterEdit(values, sourceText) {
  const read = key => String(values[key] || '').trim().slice(0,20000);
  const result = Object.fromEntries(fields.slice(0,6).map(([key])=>[key,read(key)]));
  if (!result.title || !result.explanation) throw new Error('Isi judul dan penjelasan bab.');
  const practice = {question:read('question'), answer:read('answer'), explanation:read('practiceExplanation')};
  const practiceFields = Object.values(practice);
  if (practiceFields.some(Boolean)) {
    if (!practiceFields.every(Boolean)) throw new Error('Lengkapi pertanyaan, jawaban, dan pembahasan latihan.');
    result.practice = practice;
  }
  const markers = markersIn(sourceText);
  result.sourceReferences = [...new Set(read('sourceReferences').split('\n').map(s=>s.trim()).filter(Boolean))];
  if (result.sourceReferences.some(reference=>!markers.has(reference))) throw new Error('Gunakan hanya penanda halaman/waktu yang ada di sumber asli.');
  return result;
}
export function openChapterEditor(chapter, source, api, onSaved) {
  const dialog = document.createElement('dialog'); dialog.className = 'forge-dialog';
  const form = document.createElement('form');
  const title = document.createElement('h2'); title.textContent = 'Edit bab'; form.append(title);
  const journey = source.journey;
  const draft = source.chapterDrafts?.[chapter.id];
  const values = {...chapter, ...chapter.practice, practiceExplanation:chapter.practice?.explanation, explanation:chapter.explanation,sourceReferences:chapter.sourceReferences?.join('\n'),...draft};
  for (const [key,label] of fields) {
    const row=document.createElement('label');row.textContent=label;
    const input=document.createElement('textarea'); input.name=key; input.value=values[key] || '';input.maxLength=20000;input.rows=key==='explanation'?6:2;
    row.append(input);form.append(row);
  }
  const status=document.createElement('p');status.setAttribute('role','status');
  const submit=document.createElement('button');submit.type='submit';submit.textContent='Simpan bab';
  if (draft) status.textContent='Draf bab dipulihkan.';
  form.oninput = () => {
    if (source.journey !== journey || submit.disabled) return;
    source.chapterDrafts = {...source.chapterDrafts,[chapter.id]:Object.fromEntries(new FormData(form))};
    api.persist();
  };
  const close=document.createElement('button');close.type='button';close.textContent='Batal';
  close.onclick=()=>{
    if (source.journey === journey && source.chapterDrafts?.[chapter.id]) {
      delete source.chapterDrafts[chapter.id];
      api.persist();
    }
    dialog.close();
  };
  form.append(status,submit,close);dialog.append(form);document.body.append(dialog);dialog.showModal();dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    if (submit.disabled) return;
    close.disabled=submit.disabled=true;
    try {
      if (api.getCurrentSource() !== source || source.journey !== journey)
        throw new Error('Sumber sudah berubah. Buka ulang bab.');
      const edit=chapterEdit(Object.fromEntries(new FormData(form)),source.text);
      const next = {...chapter,...edit,editedAt:Date.now(),studyRevision:(chapter.studyRevision || 1)+1};
      if (!edit.practice) delete next.practice;
      const drafts = {...source.chapterDrafts};
      delete drafts[chapter.id];
      await api.saveSourceFields(source,{
        ...invalidateChapter(source,chapter),
        journeyOriginal:source.journeyOriginal || structuredClone(journey),
        journey:{...journey,chapters:journey.chapters.map(item=>item===chapter ? next : item)},
        chapterDrafts:drafts,
      });
      dialog.close();onSaved();
    } catch(error) {status.textContent='Belum tersimpan. '+error.message;close.disabled=submit.disabled=false;}
  };
}
