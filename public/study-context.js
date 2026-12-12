import {lessonChapter} from './lesson-label.js';

const scopedTools = new Set(['summary','quiz','cards','map','note-editor','podcast']);
function studyChapter(source, task) {
  if (!scopedTools.has(task) || source?.studyScope === 'document') return;
  return lessonChapter(source);
}

// Keep the existing document key so older libraries and backup rebinding still work.
export function studyContext(source, task) {
  const chapter = studyChapter(source,task);
  if (!chapter) return {suffix:'', fields: source ? {studyScope:'document'} : {}};
  const revision = chapter.studyRevision || 1;
  const content = [chapter.title, chapter.objective, chapter.explanation, chapter.example,
    chapter.formula, chapter.recap, chapter.practice?.question, chapter.practice?.answer,
    chapter.practice?.explanation, ...(Array.isArray(chapter.sourceReferences) ? chapter.sourceReferences : [])];
  return {
    suffix:':chapter:'+encodeURIComponent(chapter.id)+':'+revision,
    fields:{studyScope:'chapter',chapterId:chapter.id,chapterRevision:revision},
    title:chapter.title,
    material:content.filter(value=>typeof value==='string' && value.trim()).join('\n\n'),
  };
}

export function invalidateChapter(source,chapter) {
  const generated = {...source.generated};
  const retired = {};
  for (const [key,entry] of Object.entries(generated)) {
    if (entry.chapterId !== chapter.id) continue;
    retired[key] = entry;
    delete generated[key];
  }
  if (!Object.keys(retired).length) return {};
  return {generated,archivedArtifacts:[...(source.archivedArtifacts || []),
    {reason:'chapter-edited',chapterId:chapter.id,generated:retired}]};
}

export function reviewDecks(source) {
  return [source,...Object.values(source?.generated || {})].filter(item=>Array.isArray(item?.deck) && item.deck.length);
}

const filled = value => typeof value === 'string' && Boolean(value.trim());
function distinct(values) {
  return Array.isArray(values) && values.length && values.every(filled) &&
    new Set(values.map(v=>v.trim().toLowerCase())).size === values.length;
}
function validQuestion(q,type) {
  if (!filled(q?.question)) return false;
  if (type === 'multiple') return ['A','B','C','D'].includes(q.correctAnswer) &&
    distinct(['A','B','C','D'].map(letter=>q.options?.[letter])) && filled(q.correctExplanation);
  if (q.type !== type || !filled(q.explanation)) return false;
  if (type === 'truefalse') return typeof q.correctAnswer === 'boolean';
  if (type === 'blanks') return filled(q.correctAnswer);
  const matches = (items, ids) => Array.isArray(items) && items.length >= 2 &&
    items.length === ids?.length && distinct(ids) && distinct(items.map(i=>i?.id)) &&
    items.every(i=>filled(i.text) && ids.includes(i.id));
  if (type === 'ordering') return matches(q.items,q.correctOrder);
  return type === 'matching' && Array.isArray(q.correctPairs) &&
    matches(q.left,q.correctPairs.map(pair=>pair?.leftId)) && matches(q.right,q.correctPairs.map(pair=>pair?.rightId));
}

export function validStudyOutput(task,data,questionType) {
  if (!filled(data?.result)) return false;
  const value = data.structuredData;
  if (task==='cards') return Array.isArray(value?.cards) &&
    distinct(value.cards.map(card=>card?.front)) && value.cards.every(card=>filled(card.back));
  if (task==='quiz') return Array.isArray(value?.questions) &&
    value.type === (questionType==='multiple'?'quiz':'quiz-v4') &&
    distinct(value.questions.map(q=>q?.question)) && value.questions.every(q=>validQuestion(q,questionType));
  if (task==='map') {
    if (!filled(value?.centralTopic) || !Array.isArray(value.branches) || !value.branches.length) return false;
    const names = new Set([value.centralTopic]);
    for (const branch of value.branches) {
      if (!filled(branch?.title) || !Array.isArray(branch.subconcepts)) return false;
      names.add(branch.title);
      for (const node of branch.subconcepts) {
        if (!filled(node?.title)) return false;
        names.add(node.title);
      }
    }
    return !value.relationships || (Array.isArray(value.relationships) && value.relationships.every(edge=>
      names.has(edge?.from) && names.has(edge.to) && edge.from !== edge.to && filled(edge.relation)));
  }
  return task!=='summary' || /[\p{L}\p{N}]/u.test(data.result);
}
