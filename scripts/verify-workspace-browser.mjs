// Provider responses are explicit fixtures; quiz grading uses the real local route.
import silentWav from './silent-wav.cjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {normalizeQuizV4} from '../lib/learning-v4.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
let browser, server;
function startServer() {
  server=spawn(process.execPath,['server.js'],{
    env:{...process.env,PORT:'0',NODE_ENV:'test',GEMINI_API_KEY:'TEST_ONLY_NOT_A_REAL_KEY'},
    stdio:['ignore','pipe','inherit'],
  });
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('Workspace fixture server startup timed out')),20000);
    server.once('exit',code=>{clearTimeout(timer);reject(new Error(`Workspace fixture server exited (${code})`));});
    server.stdout.on('data',chunk=>{
      const port=String(chunk).match(/listening on port (\d+)/)?.[1];
      if(port){clearTimeout(timer);resolve(`http://127.0.0.1:${port}`);}
    });
  });
}
const chapter={id:'chapter-1',title:'Cells',objective:'Know cells',explanation:'Cells are the basic unit of life.',recap:'Cells form life.',example:'',formula:'',practice:{question:'What is a cell?',answer:'A basic unit.',explanation:'From the source.'},sourceReferences:['[Page 1]']};
const common={question:'Check the source.',explanation:'From the source.',hint:'Read the source.'};
const variants={truefalse:{...common,correctAnswer:true},blanks:{...common,correctAnswer:'cell',acceptedAnswers:['cell']},ordering:{...common,items:[{id:'b',text:'Second'},{id:'a',text:'First'}],correctOrder:['a','b']},matching:{...common,left:[{id:'l1',text:'Cell'},{id:'l2',text:'Membrane'}],right:[{id:'r1',text:'Boundary'},{id:'r2',text:'Unit'}],correctPairs:[{leftId:'l1',rightId:'r2'},{leftId:'l2',rightId:'r1'}]}};
try {
 const base=process.env.DASHBOARD_TEST_URL || await startServer();
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage();page.setDefaultTimeout(8000);const errors=[];const requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.route('**/api/source/analyze',r=>r.fulfill({json:{blueprint:{title:'Cells',topics:[]}}}));
 await page.route('**/api/study',r=>{
  const body=r.request().postDataJSON();requests.push(body);let data;
  if(body.task==='journey')data={title:'Cells course',chapters:[chapter,{...chapter,id:'chapter-2',title:'Membrane'}]};
  if(body.task==='map')data={centralTopic:'Cells',summary:'Cells form life.',branches:[{title:'Membrane',explanation:'A boundary.',subconcepts:[]}],relationships:[]};
  if(body.task==='cards')data={cards:[{front:'What is a cell?',back:'A unit of life.'},{front:'Cell boundary?',back:'Membrane.'}]};
  if(body.task==='quiz')data=body.questionType==='multiple'?{type:'quiz',questions:[1,2].map(i=>({id:'q'+i,question:'What is a cell? '+i,difficulty:'mudah',options:{A:'Unit of life',B:'Stone',C:'Metal',D:'Gas'},correctAnswer:'A',correctExplanation:'From the source.',optionExplanations:{B:'Not supported.'}}))}:{type:'quiz-v4',questions:normalizeQuizV4([variants[body.questionType],{...variants[body.questionType],question:'Second question.'}],body.questionType)};
  return r.fulfill({json:{result:'Fixture learning output.',structuredData:data,model:'fixture-model'}});
 });
 await page.goto(base+'/dashboard',{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>document.body.dataset.appView==='dashboard' && document.querySelector('#appStartup')?.hidden);
 const id=await page.evaluate(async()=>{const s=OmniProduct.addSource({name:'Cells.txt',text:'[Page 1] Cells are the basic unit of life. A membrane is a boundary.',meta:{partialRead:true,warnings:['Fixture OCR warning']}});await OmniProduct.saveOriginal(new File(['Original cells bytes'],'Cells.txt',{type:'text/plain'}));OmniProduct.navigate('journey');return s.id;});
 const nav=async view=>{await page.evaluate(v=>OmniProduct.navigate(v),view);};
 await page.getByText('Tinjau hasil ekstraksi').click();
 await page.getByLabel(/Saya sudah memeriksa/).check();
 await page.keyboard.press('Escape');
 await nav('journey');
 await page.getByRole('button',{name:'Susun jalur dari materi ini'}).click();await page.locator('[data-edit-chapter]').click();
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.setViewportSize({width:1280,height:900});
 await page.locator('dialog [name=recap]').fill('My edited recap.');await page.locator('dialog [name=sourceReferences]').fill('[Page 9]');await page.getByRole('button',{name:'Simpan bab',exact:true}).click();await page.locator('dialog [role=status]').filter({hasText:'penanda'}).waitFor();
 await page.locator('dialog [name=sourceReferences]').fill('[Page 1]');await page.getByRole('button',{name:'Simpan bab',exact:true}).click();await page.getByText('My edited recap.',{exact:true}).waitFor();
 const answerBox=page.getByRole('textbox',{name:'Jawaban latihan',exact:true});
 const compare=page.getByRole('button',{name:'Bandingkan jawaban',exact:true});
 const feedback=page.getByRole('heading',{name:'Contoh jawaban dan pembahasan',exact:true});
 await answerBox.fill('   ');
 await compare.click();
 await page.getByText('Tulis jawabanmu sebelum melihat pembahasan.',{exact:true}).waitFor();
 assert.equal(await feedback.isVisible(),false);
 await answerBox.fill('My practice answer.');
 const beforeReview=requests.length;
 await compare.click();
 await feedback.waitFor();
 await page.getByText('A basic unit.',{exact:true}).waitFor();
 assert.equal(requests.length,beforeReview);
 await page.locator('[data-complete]').click();
 await page.getByRole('heading',{name:'Cells',exact:true}).waitFor();
 await page.locator('[data-next-chapter]').click();await nav('note-editor');await page.locator('#noteEditor').fill('My saved notes.');await nav('journey');await page.getByRole('heading',{name:'Membrane',exact:true}).waitFor();
 await page.evaluate(()=>OmniProduct.persistAsync());await page.reload();await page.locator('[data-chapter=chapter-1]').click();assert.equal(await page.getByRole('textbox',{name:'Jawaban latihan',exact:true}).inputValue(),'My practice answer.');
 await page.locator('[data-original-journey]').click();assert.match(await page.locator('dialog pre').textContent(),/Cells form life/);await page.getByRole('button',{name:'Tutup',exact:true}).click();
 await nav('map');await page.getByRole('button',{name:'Buat mindmap',exact:true}).click();await page.getByRole('button',{name:'Kelola node',exact:true}).click();await page.getByRole('textbox',{name:'Judul node',exact:true}).fill('Edited map');await page.getByRole('button',{name:'Simpan judul & penjelasan',exact:true}).click();
 await page.getByRole('button',{name:'Urungkan',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Judul node',exact:true}).inputValue(),'Cells');await page.getByRole('button',{name:'Ulangi',exact:true}).click();
 const downloadPromise=page.waitForEvent('download');await page.locator('dialog').getByRole('button',{name:'Ekspor JSON',exact:true}).click();assert.match((await downloadPromise).suggestedFilename(),/mindmap.json/);await page.getByRole('button',{name:'Tutup',exact:true}).click();await nav('note-editor');await nav('map');await page.getByRole('button',{name:'▾ Edited map',exact:true}).waitFor();
 await nav('quiz');await page.locator('#regenQuizBtn').click();
 const progress=page.getByRole('progressbar',{name:'Progres jawaban kuis'});
 await page.getByText('0 dari 2 dijawab · 0% selesai',{exact:true}).waitFor();
 assert.equal(await progress.getAttribute('aria-valuenow'),'0');
 assert.equal(await page.getByText('Skor sementara 0/0',{exact:true}).count(),0);
 await page.locator('[data-opt=A]').click();await page.locator('#quizSubmitBtn').click();await page.locator('.quiz-feedback-box.is-correct').waitFor();
 await page.getByText('1 dari 2 dijawab · 50% selesai',{exact:true}).waitFor();
 assert.equal(await progress.getAttribute('aria-valuenow'),'1');
 await page.locator('#quizNextBtn').click();await nav('note-editor');await nav('quiz');assert.match(await page.locator('.quiz-question-title').textContent(),/2/);
 assert.equal(await progress.getAttribute('aria-valuenow'),'1');

 // One correct and one wrong answer: keep the original score, then retry only the mistake.
 await page.locator('[data-opt=B]').click();
 await page.locator('#quizSubmitBtn').click();
 await page.locator('#quizNextBtn').click();
 const score=page.locator('.quiz-score-big');
 assert.match(await score.textContent(),/1 \/ 2/);
 assert.equal(await page.getByRole('button',{name:'Bahas kesalahan soal 2',exact:true}).count(),1);
 await page.evaluate(()=>OmniProduct.setChatScope('general'));
 let mistakeChat;
 const mistakeRoute=async route=>{
  mistakeChat=route.request().postDataJSON();
  await route.fulfill({json:{answer:'Let’s review the source.',model:'fixture-model'}});
 };
 await page.route('**/api/chat',mistakeRoute);
 await page.getByRole('button',{name:'Bahas kesalahan soal 2',exact:true}).click();
 const prompt=page.locator('#chatInput');
 assert.match(await prompt.inputValue(),/What is a cell\? 2.*Jawabanku: Stone.*Kunci kuis: Unit of life/);
 assert.equal(await prompt.evaluate(el=>el===document.activeElement),true);
 assert.equal(mistakeChat,undefined);
 await page.evaluate(()=>OmniProduct.setChatScope('general'));
 await page.locator('#sendButton').click();
 await page.getByText(/Draf kuis ini memakai sumber berbeda/).waitFor();
 assert.equal(mistakeChat,undefined);
 await page.evaluate(()=>OmniProduct.setChatScope('document'));
 await page.locator('#sendButton').click();
 await page.locator('#chatMessages').getByText('Let’s review the source.',{exact:true}).waitFor();
 assert.equal(mistakeChat.materialId,id);
 assert.equal(mistakeChat.sourceVersion,1);
 await page.unroute('**/api/chat',mistakeRoute);
 await nav('quiz');
 const generationCalls=requests.length;
 await page.getByRole('button',{name:'Latih lagi',exact:true}).click();
 assert.match(await page.locator('.quiz-question-title').textContent(),/What is a cell\? 2/);
 assert.equal(await progress.getAttribute('aria-valuenow'),'0');
 await page.locator('[data-opt=A]').click();
 await page.locator('#quizSubmitBtn').click();
 await page.locator('#quizNextBtn').click();
 assert.match(await score.textContent(),/1 \/ 1/);
 await page.getByText('Hasil kuis awal: 1 / 2 benar.',{exact:true}).waitFor();
 assert.equal(requests.length,generationCalls);
 await page.evaluate(()=>OmniProduct.persistAsync());
 await page.reload();
 await page.getByRole('heading',{name:'Hasil latihan ulang',exact:true}).waitFor();
 await page.getByRole('button',{name:'Kembali ke hasil awal',exact:true}).click();
 assert.match(await score.textContent(),/1 \/ 2/);
 await page.getByRole('button',{name:'Lihat hasil latihan',exact:true}).click();
 assert.match(await score.textContent(),/1 \/ 1/);
 await page.getByRole('button',{name:'Kembali ke hasil awal',exact:true}).click();
 for(const type of ['truefalse','blanks','ordering','matching']) {
  await page.locator('#quizQuestionType').selectOption(type);await page.locator('#regenQuizBtn').click();await page.locator('.v4-quiz').waitFor();await page.waitForFunction(()=>!busy);
  if(type==='truefalse')await page.locator('[name=v4answer][value=true]').check();
  if(type==='blanks')await page.locator('[name=v4answer]').fill('cell');
  if(type==='ordering'){await page.locator('[name=position]').nth(0).selectOption('a');await page.locator('[name=position]').nth(1).selectOption('b');}
  if(type==='matching'){await page.locator('[data-left=l1]').selectOption('r2');await page.locator('[data-left=l2]').selectOption('r1');}
  await page.locator('.v4-quiz [type=submit]').click();await page.locator('.v4-quiz .is-correct').waitFor();await page.locator('[data-next]').click();await nav('note-editor');await nav('quiz');assert.match(await page.locator('.v4-quiz').textContent(),/Soal 2 \/ 2/);
 }
 await page.evaluate(()=>OmniProduct.persistAsync());await page.reload();await page.locator('#quizQuestionType').selectOption('matching');await page.locator('.v4-quiz').waitFor();assert.match(await page.locator('.v4-quiz').textContent(),/Soal 2 \/ 2/);
 await nav('cards');await page.locator('#regenCardsBtn').click();await page.getByRole('button',{name:'Balik kartu',exact:true}).click();await page.locator('.omni-grade-good').click();await page.getByRole('button',{name:'Balik kartu',exact:true}).click();await nav('note-editor');await nav('cards');assert.equal(await page.locator('.omni-review-card').getAttribute('aria-pressed'),'true');assert.match(await page.locator('.omni-card-progress').textContent(),/2 \/ 2/);
 await page.locator('.omni-card-management summary').focus();await page.keyboard.press('Enter');
 await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByLabel('Jawaban',{exact:true}).fill('Edited membrane answer.');await page.getByRole('button',{name:'Simpan kartu',exact:true}).click();await page.getByRole('button',{name:'Hapus kartu',exact:true}).click();await page.getByRole('button',{name:'Ya, hapus',exact:true}).click();await page.evaluate(()=>OmniProduct.persistAsync());await page.reload();await page.locator('.omni-card-progress').waitFor();assert.match(await page.locator('.omni-card-progress').textContent(),/1 \/ 1/);assert.equal(await page.evaluate(()=>Object.keys(OmniProduct.getSavedTool(getTabCacheKey('cards')).reviews).length),1);
 await nav('note-editor');
 assert.equal(await page.locator('#noteEditor').inputValue(),'');
 await nav('journey');
 await page.locator('[data-chapter=chapter-2]').click();
 await nav('sticky');await page.getByRole('button',{name:'＋ Tempel ide',exact:true}).click();await page.getByRole('textbox',{name:'Isi catatan tempel'}).fill('Remember membranes.');await nav('podcast');await page.locator('#spokenText').fill('My audio recap.');await nav('note-editor');assert.equal(await page.locator('#noteEditor').inputValue(),'My saved notes.');await nav('podcast');assert.equal(await page.locator('#spokenText').inputValue(),'My audio recap.');
 await page.route('**/api/speech',r=>r.fulfill({json:{mimeType:'audio/wav',audioBase64:silentWav()}}));await page.locator('[data-generate-audio]').click();await page.locator('[data-audio-download]').waitFor();assert.match(await page.locator('[data-audio-download]').getAttribute('href'),/^blob:/);
 let calls=0,held;const chatBodies=[];await page.route('**/api/chat',r=>{calls++;chatBodies.push(r.request().postDataJSON());if(calls===1)return r.fulfill({status:503,json:{error:'Temporary fixture failure.'}});if(calls===3){held=r;return;}return r.fulfill({json:{answer:'A cell is a basic unit. [Page 1]',model:'fixture-model'}});});
 await nav('chat');await page.locator('#chatInput').fill('Explain cells');await page.locator('#sendButton').click();await page.locator('#retryChat').waitFor();await page.locator('#retryChat').click();await page.waitForFunction(()=>!busy && chatHistory.some(x=>x.content.includes('A cell is a basic unit.')));assert.equal(chatBodies[1].materialId,id);assert.match(chatBodies[1].material,/Cells/);await page.locator('#chatInput').fill('Cancel this');await page.locator('#sendButton').click();await page.waitForFunction(()=>busy);await page.locator('#cancelChat').click();await page.waitForFunction(()=>!busy);await page.getByText('Jawaban dibatalkan. Pertanyaanmu tetap tersedia.',{exact:true}).waitFor();if(held)await held.abort().catch(()=>{});
 await page.evaluate(()=>OmniProduct.persistAsync());await page.reload();await page.locator('#chatMessages').getByText('A cell is a basic unit. [Page 1]',{exact:true}).waitFor();
 await nav('sources');await page.locator('.source-management>summary').click();await page.getByRole('button',{name:'Revisi teks sumber',exact:true}).click();await page.locator('dialog textarea').fill('[Page 1] Revised lesson about cells and membranes.');await page.locator('dialog').getByRole('button',{name:'Simpan sebagai versi baru',exact:true}).click();await page.waitForFunction(()=>OmniProduct.getCurrentSource().version===2);await page.locator('.source-management:not([open])>summary').click();await page.getByRole('button',{name:'Arsip versi',exact:true}).click();await page.locator('dialog').getByText(/Versi 1/).first().waitFor();
 const saved=await page.evaluate(async()=>{const s=OmniProduct.getCurrentSource();return {original:await(await OmniLocalLibrary.readFile(s.id,1)).text(),archived:s.versions[0],sticky:OmniProduct.snapshot().stickyNotes};});
 assert.equal(saved.original,'Original cells bytes');assert.equal(saved.archived.journey.chapters[0].recap,'My edited recap.');assert.equal(saved.archived.meta.partialRead,true);assert.equal(saved.sticky[0].text,'Remember membranes.');assert.equal(saved.archived.chapterWork['chapter:chapter-2'].podcastText,'My audio recap.');assert.deepEqual(errors,[]);
 console.log('Workspace checks passed: fixture generation, editable/archived lessons, practice/progress, map edit/undo/redo/export, all five quiz types with real grading, flashcard scheduling/edit/delete/resume, notes/sticky/podcast drafts, audio download fixture, source-grounded chat/retry/cancel/history, source versions/original bytes.');
} finally {await browser?.close();server?.kill();}
