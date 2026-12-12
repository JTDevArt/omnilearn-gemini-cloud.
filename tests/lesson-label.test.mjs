import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonChapter,lessonTitle,saveLessonTitle,titleSuggestion} from '../public/lesson-label.js';
test('lesson titles preserve user edits and never fall back to a file name',()=>{
  assert.equal(lessonTitle({name:'scan.pdf'}),'Materi belum diberi judul');
  assert.equal(lessonTitle({name:'scan.pdf',journey:{title:'Sistem Pencernaan'}}),'Sistem Pencernaan');
  assert.equal(lessonTitle({name:'scan.pdf',journey:{title:'scan.pdf'},lessonTitle:'Biologi'}),'Biologi');
  assert.equal(lessonTitle({name:'Biologi'}),'Biologi');
});
test('titles use visible content and skip metadata, markers and filenames',()=>{
  const text='[Halaman 1]\n[unreadable]\n[Halaman 2]\nscan.pdf\n# Daur Karbon\nIsi';
  assert.equal(lessonTitle({name:'scan.pdf',text}), 'Daur Karbon');
  assert.equal(lessonTitle({name:'scan.pdf',text,journey:{title:'scan.pdf'}}), 'Daur Karbon');
  assert.equal(lessonTitle({name:'scan.pdf',text,journey:{title:'[unreadable]'}}), 'Daur Karbon');
  assert.equal(titleSuggestion('[0.000s] Fotosintesis pada daun'),'Fotosintesis pada daun');
  assert.equal(titleSuggestion('[blank page]\n[unclear]\nHalaman 2\n12345'),'');
  assert.equal(titleSuggestion('Judul: Struktur Sel'),'Struktur Sel');
  assert.equal(titleSuggestion('Tahun ajaran 2026\nJudul: Struktur Sel'),'Struktur Sel');
  assert.equal(titleSuggestion('[Sheet 1: Untitled]\n[Empty sheet]\n[Sheet 2: Nilai]\nNilai siswa'),'Nilai siswa');
  assert.equal(titleSuggestion('Materi\n'+ 'Siklus air berlangsung terus menerus. '.repeat(5)), 'Siklus air berlangsung terus menerus.');
});
test('title suggestions use only short literal extracted text',()=>{
  assert.equal(titleSuggestion('[Halaman 1]\nSistem Pencernaan\nPenjelasan'), 'Sistem Pencernaan');
  assert.equal(titleSuggestion('[Page 1]\nscan.pdf'), '');
  assert.equal(titleSuggestion('x'.repeat(101)), '');
  assert.equal(titleSuggestion(''), '');
});
test('title review saves the intended source and rolls back failed persistence',async()=>{
  const a={name:'a.pdf'},b={name:'b.pdf',lessonTitle:'Kimia'};
  await saveLessonTitle(a,'  Biologi  ',async()=>{});
  assert.equal(a.lessonTitle,'Biologi');assert.equal(b.lessonTitle,'Kimia');
  await assert.rejects(saveLessonTitle(b,'Baru',async()=>{throw Error('full');}));
  assert.equal(b.lessonTitle,'Kimia');
  await assert.rejects(saveLessonTitle(a,' ',async()=>{}));
  await assert.rejects(saveLessonTitle(a,'scan.pdf',async()=>{}));
});
test('chapter resume honors an explicit chapter or finds the first unfinished one',()=>{
  const chapters = [{id:'first'},{id:'second'}];
  const source = {journey:{chapters},completedChapters:['first']};
  assert.equal(lessonChapter(source),chapters[1]);
  assert.equal(lessonChapter({...source,activeChapter:'first'}),chapters[0]);
  assert.equal(lessonChapter({...source,activeChapter:'archived'}),chapters[1]);
  assert.equal(lessonChapter({...source,completedChapters:['first','second']}),chapters[0]);
  assert.equal(lessonChapter({}),undefined);
});
