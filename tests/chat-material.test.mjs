import test from 'node:test';
import assert from 'node:assert/strict';
import {conversationForLesson, validLessonDraft} from '../public/chat-material.js';

test('lesson draft requires a title and readable chapters with distinct IDs', () => {
  const chapter = {id:'one', title:'Roots', explanation:'Roots absorb water.'};
  const valid = {title:'Plants', chapters:[chapter]};
  assert.equal(validLessonDraft(valid), true);
  for (const chapters of [[], [null], [chapter, chapter], [{...chapter, explanation:' '}],
    [{...chapter,id:1}], [{...chapter,title:''}], 'bad']) {
    assert.equal(validLessonDraft({...valid, chapters}), false);
  }
  assert.equal(validLessonDraft({...valid, title:' '}), false);
});

test('lesson uses the selected turn and respects the backend conversation limit', () => {
  const turn = conversationForLesson(' Why? ', ' Because. ');
  assert.equal(turn, 'Pertanyaan: Why?\n\nJawaban tutor: Because.');
  assert.equal(conversationForLesson('A'.repeat(8000), 'B'.repeat(15000)).length,12000);
});
