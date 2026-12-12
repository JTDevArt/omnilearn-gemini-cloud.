// Real Chromium, local IndexedDB and Express quiz grading. Generation uses deterministic fixtures.
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function verify(page,base) {
  const studies=[], analyses=[], speeches=[], errors=[];
  let mode='ok', release;
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.route('**/api/source/analyze',route=>{
    analyses.push(route.request().postDataJSON());
    return route.fulfill({json:{blueprint:{quality:{},concepts:[]}}});
  });
  await page.route('**/api/speech',route=>{
    speeches.push(route.request().postDataJSON());
    if (mode==='bad') return route.fulfill({json:{audioBase64:'AAAA'}});
    // 100 ms silent WAV to exercise the native player, no synthesized speech.
    const wav=Buffer.alloc(1644);
    wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8);
    wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
    wav.writeUInt32LE(8000,24); wav.writeUInt32LE(16000,28); wav.writeUInt16LE(2,32);
    wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(1600,40);
    return route.fulfill({json:{audioBase64:wav.toString('base64'),mimeType:'audio/wav'}});
  });
  await page.route('**/api/study', async route=>{
    const q=route.request().postDataJSON();
    studies.push(q);
    if (mode==='hold') await new Promise(resolve=>{release=resolve;});
    if (mode==='timeout') return route.fulfill({status:500,json:{code:'GEMINI_TIMEOUT'}});
    if (mode==='wrong') return route.fulfill({json:{result:'Other chapter',chapterId:'wrong-chapter'}});
    if (mode==='bad') return route.fulfill({json:{result:'broken',structuredData:{cards:[],questions:[],branches:[]}}});
    const name=q.studyScope==='document'?'Full document':q.material.split('\n')[0];
    const quiz=q.questionType==='multiple'
      ? {type:'quiz',questions:[{id:1,question:name+' question?',correctAnswer:'A',options:{A:name,B:'two',C:'three',D:'four'},correctExplanation:name+' evidence',optionExplanations:{A:name},difficulty:'Easy'}]}
      : {type:'quiz-v4',questions:[{id:1,question:name+' true?',type:'truefalse',correctAnswer:true,explanation:name+' evidence'}]};
    const structuredData={
      cards:{type:'cards',cards:[{front:name+' card',back:'Back '+name}]},
      quiz,
      map:{type:'map',centralTopic:name,branches:[{title:name+' branch',subconcepts:[],relationToCenter:'includes'}],relationships:[]}
    }[q.task];
    return route.fulfill({json:{result:name+' '+q.task+' '+q.summaryStyle,structuredData}});
  });
  await page.goto(base+'/dashboard?view=notes');
  await page.waitForFunction(()=>!!window.OmniProduct);
  const ids=await page.evaluate(async()=>{
    const ids=['Plants','Geometry'].map((name,i)=>{
      const chapters=(i?['Circle','Triangle']:['Leaves','Roots']).map((title,j)=>({
        id:'chapter-'+(j+1),title,objective:'Learn '+title,explanation:title+' evidence is specific to this chapter.',
        sourceReferences:['[Page '+(j+1)+']'],
      }));
      const s=OmniProduct.addSource({name,text:chapters.map(c=>c.sourceReferences[0]+' '+c.explanation).join('\n')});
      s.journey={title:name,chapters}; s.notes='Document notes '+name; s.version=i+2;
      return s.id;
    });
    await OmniProduct.persistAsync(); return ids;
  });
  const contexts=['Leaves','Roots','Circle','Triangle'].map((name,i)=>({
    name,id:ids[Math.floor(i/2)],version:2+Math.floor(i/2),chapter:'chapter-'+(1+i%2),page:1+i%2,
  }));
  const open=async(c,view)=>page.evaluate(({c,view})=>{
    if(!OmniProduct.selectSource(c.id)) throw Error('Source switch failed');
    const s=OmniProduct.getCurrentSource();
    s.activeChapter=c.chapter;
    s.studyScope='chapter';
    OmniProduct.persist();
    OmniProduct.navigate(view);
  },{c,view});
  const nav=view=>page.evaluate(v=>OmniProduct.navigate(v),view);
  const snapshot=()=>page.evaluate(()=>OmniProduct.snapshot());
  const tool=(task,force=false)=>page.evaluate(({task,force})=>runTool(task,'',force),{task,force});
  const output=()=>page.evaluate(()=>toolOutput.textContent);
  const reload=async()=>{
    await page.evaluate(()=>OmniLocalLibrary.flush()); await page.reload();
    await page.waitForFunction(()=>!!window.OmniProduct);
  };
  const notes=page.locator('#noteEditor'), script=page.locator('#spokenText');
  for(const c of contexts){
    await open(c,'summary');
    assert.equal(await page.evaluate(()=>OmniProduct.chatRequestContext().chapterId),c.chapter);
    for(const task of ['summary','map','quiz','cards']){
      await nav(task);
      assert.match(await output(),/Belum ada hasil/);
      assert.equal(await tool(task),true,task+' '+await output()+' '+errors);
      assert.ok((await output()).includes(c.name),task);
      for (const req of [analyses.at(-1),studies.at(-1)]) {
        assert.deepEqual([req.materialId,req.sourceVersion,req.chapterId,req.chapterRevision],[c.id,c.version,c.chapter,1]);
        assert.ok(req.material.includes(c.name+' evidence') && req.material.includes('[Page '+c.page+']'));
        assert.ok(contexts.every(other=>other===c || !req.material.includes(other.name)));
      }
      if(task==='quiz'){
        await page.locator('.quiz-opt-btn[data-opt=A]').click();
        await page.locator('#quizSubmitBtn').click();
        await page.locator('#quizNextBtn').click();
      }
      if(task==='cards'){
        await page.locator('.omni-review-card').click();
        await page.locator('.omni-review-grades button').nth(2).click();
      }
    }
    await nav('note-editor');
    assert.equal(await notes.inputValue(),'');
    await notes.fill('Notes '+c.name);
    await nav('podcast');
    assert.equal(await script.inputValue(),'Notes '+c.name);
    await script.fill('Script '+c.name);
    if(c===contexts[0]){
      mode='bad';
      await page.locator('[data-generate-audio]').click();
      await page.getByText(/Audio tidak valid/).waitFor();
      mode='ok';
    }
    await page.locator('[data-generate-audio]').click();
    await page.waitForFunction(()=>document.querySelector('audio[data-generated-audio]')?.readyState>=1);
    assert.deepEqual([speeches.at(-1).materialId,speeches.at(-1).chapterId,speeches.at(-1).text],[c.id,c.chapter,'Script '+c.name]);
  }
  async function revisit(c) {
    await open(c,'summary');
    for (const task of ['summary','map','quiz','cards']) {
      await nav(task);
      const entry=await page.evaluate(task=>OmniProduct.getSavedTool(getTabCacheKey(task)),task);
      assert.ok(entry?.markdown.startsWith(c.name+' '+task),task+' '+c.name);
      if (task==='quiz') {
        assert.equal(entry.quizState.completed,true);
        assert.equal(entry.quizState.answers[0].isCorrect,true);
      } else if (task==='cards') {
        const reviews=Object.values(entry.reviews);
        assert.equal(reviews.length,1);
        assert.equal(reviews[0].reviews,1);
        assert.ok(reviews[0].dueAt>reviews[0].reviewedAt);
      } else assert.ok((await output()).includes(c.name));
    }
    await nav('note-editor'); assert.equal(await notes.inputValue(),'Notes '+c.name);
    await nav('podcast'); assert.equal(await script.inputValue(),'Script '+c.name);
  }
  for(const c of contexts) await revisit(c);
  const activity=(await snapshot()).activity.events;
  assert.equal(activity.filter(e=>e.type==='quiz').length,4);
  assert.equal(activity.filter(e=>e.type==='review').length,4);
  await reload();
  for(const c of contexts) await revisit(c);
  assert.equal(studies.length,16);
  assert.deepEqual((await snapshot()).activity.events,activity);
  console.log('Four contexts, scoped analysis, notes, audio, maps, schedules, scores and reload passed.');

  const [a,b,c,d]=contexts;
  await open(a,'summary');
  mode='wrong';
  await tool('summary',true);
  await page.locator('.study-error').waitFor();
  mode='ok';
  await nav('summary');
  assert.match(await output(),/Leaves summary/);
  await page.selectOption('#summaryStyle','catatan_kuliah');
  assert.match(await output(),/Belum ada hasil/);
  await tool('summary');
  assert.match(await output(),/Leaves summary catatan_kuliah/);
  await page.selectOption('#summaryStyle','ringkasan_lengkap');
  assert.match(await output(),/Leaves summary ringkasan_lengkap/);
  await nav('cards');
  await page.selectOption('#cardsCount','5');
  assert.match(await output(),/Belum ada hasil/);
  await page.selectOption('#cardsCount','10');
  await nav('quiz');
  await page.selectOption('#quizQuestionType','truefalse');
  await tool('quiz');
  await page.locator('[name=v4answer][value=true]').check();
  await page.locator('.v4-quiz button[type=submit]').click();
  await page.locator('.v4-quiz .is-correct').waitFor();
  await page.locator('[data-reset-quiz]').click();
  await page.locator('[name=v4answer][value=true]').check();
  await page.locator('.v4-quiz button[type=submit]').click();
  await page.locator('.v4-quiz .is-correct').waitFor();
  await page.selectOption('#quizQuestionType','multiple');
  assert.equal((await snapshot()).activity.events.filter(e=>e.type==='quiz').length,5);

  await nav('summary');
  await page.locator('.study-chapters').getByText('Seluruh materi').click();
  assert.match(await output(),/Belum ada hasil/);
  await tool('summary');
  assert.equal(studies.at(-1).chapterId,undefined);
  assert.ok(studies.at(-1).material.includes('Leaves') && studies.at(-1).material.includes('Roots'));
  await reload();
  await nav('summary');
  assert.match(await output(),/Full document/);
  await page.locator('.study-chapters button').filter({hasText:'Leaves'}).click();
  await page.locator('[data-edit-chapter]').click();
  await page.locator('dialog [name=explanation]').fill('Leaves edited evidence is specific to this chapter.');
  await page.getByText('Simpan bab',{exact:true}).click();
  await page.locator('dialog.forge-dialog').waitFor({state:'detached'});
  for (const task of ['summary','quiz','map','cards']){
    await nav(task);
    assert.match(await output(),/Belum ada hasil/);
  }
  const edited=(await snapshot()).sources.find(s=>s.id===a.id);
  assert.equal(edited.notes,'Document notes Plants');
  assert.match(edited.text,/Leaves evidence/);
  assert.deepEqual(edited.journey.chapters[0].sourceReferences,['[Page 1]']);
  assert.ok(Object.values(edited.generated).some(e=>e.markdown.startsWith('Full document')));
  assert.ok(!Object.values(edited.generated).some(e=>e.chapterId===a.chapter));
  assert.ok(Object.values(edited.archivedArtifacts.at(-1).generated).some(e=>e.quizState?.completed));
  await nav('note-editor'); assert.equal(await notes.inputValue(),'Notes Leaves');
  await nav('podcast'); assert.equal(await script.inputValue(),'Script Leaves');
  await revisit(b); await revisit(c); await revisit(d);

  await open(a,'summary');
  const held=async switchTo=>{
    mode='hold'; release=null;
    const request=page.waitForRequest('**/api/study');
    const pending=tool('summary',true);
    await request;
    if (switchTo) await open(switchTo,'summary');
    else await page.getByText('Batalkan pembuatan',{exact:true}).click();
    release(); await pending; mode='ok';
  };
  await held(c);
  assert.match(await output(),/Circle summary/);
  await open(a,'summary');
  assert.match(await output(),/Belum ada hasil/);
  await held(null);
  assert.match(await output(),/Belum ada hasil/);
  mode='timeout';
  await tool('summary');
  await page.locator('.study-error').waitFor();
  const pending=(await snapshot()).pendingTasks.find(t=>t.body.task==='summary');
  assert.equal(pending.body.chapterRevision,2);
  await open(d,'summary');
  mode='ok';
  await page.evaluate(id=>OmniProduct.retryTask(id),pending.id);
  assert.equal(studies.at(-1).materialId,a.id);
  assert.equal(studies.at(-1).chapterId,a.chapter);
  assert.match(studies.at(-1).material,/Leaves edited evidence/);
  assert.match(await output(),/Leaves summary/);
  assert.equal((await snapshot()).pendingTasks.length,0);
  mode='bad';
  for(const task of ['cards','quiz','map']){
    await nav(task);
    await tool(task,true);
    await page.locator('.study-error').waitFor();
    assert.equal(await page.evaluate(task=>!!OmniProduct.getSavedTool(getTabCacheKey(task)),task),false);
  }
  mode='ok';
  await page.getByText('Coba buat kembali',{exact:true}).click();
  await page.locator('.cmap-widget').waitFor();
  await reload();
  await revisit(b);
  assert.equal((await snapshot()).activity.events.length,activity.length+1);
  // A pre-chapter deck belongs only to the explicitly selected whole document.
  await page.evaluate(()=>OmniProduct.updateDashboard(()=>{
    OmniProduct.getCurrentSource().deck=[{front:'Legacy document card',back:'Whole source'}];
  }));
  await nav('cards');
  assert.doesNotMatch(await output(),/Legacy document card/);
  await page.locator('.study-chapters').getByText('Seluruh materi').click();
  await page.getByText('Legacy document card',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: four contexts, settings, document mode, targeted edit, XP, delayed switch, cancellation, timeout, invalid results and retry.');
}

async function run() {
  const server = spawn(process.execPath,['server.js'],{
    env:{...process.env,PORT:'0',NODE_ENV:'test',GEMINI_API_KEY:'',FIREBASE_PROJECT_ID:'',FIREBASE_WEB_API_KEY:''},
    stdio:['ignore','pipe','inherit'],
  });
  let browser;
  try {
    const base = await new Promise((resolve,reject)=>{
      const timer = setTimeout(()=>reject(Error('Startup timeout')),15000);
      server.once('exit',()=>{clearTimeout(timer);reject(Error('Server exited'));});
      server.stdout.on('data',chunk=>{
        const port = String(chunk).match(/listening on port (\d+)/)?.[1];
        if (port) {clearTimeout(timer);resolve('http://127.0.0.1:'+port);}
      });
    });
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
    await verify(await browser.newPage(),base);
  } finally {
    await browser?.close();
    server.kill();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
