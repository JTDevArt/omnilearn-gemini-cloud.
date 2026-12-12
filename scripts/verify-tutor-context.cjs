// Run separately from npm test with Playwright available. Real local uploads,
// intercepted AI calls, isolated browser storage and no provider credentials.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');

async function verify(page, base) {
  const errors = [], chats = [], studies = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  const home = base + '/dashboard?view=home';
  const snapshot = () => page.evaluate(() => OmniProduct.snapshot());
  const button = name => page.getByRole('button', {name, exact:true});
  const reload = async () => {
    await page.evaluate(() => OmniLocalLibrary.flush());
    await page.reload();
    await page.waitForFunction(() => !!window.OmniProduct);
  };
  let chatMode = 'hold', release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/api/chat', async route => {
    const data = route.request().postDataJSON();
    chats.push(data);
    if (chatMode === 'hold') await gate;
    if (chatMode === 'limit') return route.fulfill({status:429,json:{code:'GEMINI_RATE_LIMIT'}});
    if (chatMode === 'empty') return route.fulfill({json:{answer:' '}});
    if (chatMode === 'timeout') return route.fulfill({status:500,json:{code:'GEMINI_TIMEOUT'}});
    return route.fulfill({json:{answer:'Fixture answer for ' + data.message}});
  });
  await page.route('**/api/study', route => {
    const data = route.request().postDataJSON();
    studies.push(data);
    if (studies.length === 1) return route.fulfill({json:{structuredData:{title:'Invalid',chapters:[]}}});
    const title = data.material.includes('Roots') ? 'Plant lesson' : 'Triangle lesson';
    return route.fulfill({json:{structuredData:{
      type:'journey', title, chapters:[{id:'one',title:'Intro',explanation:data.material}],
    }}});
  });
  await page.goto(home);
  const question = page.locator('#homeQuestion');
  await page.waitForFunction(() => document.querySelector('[data-home-picker]')?.disabled === false);
  const texts = ['Roots absorb water. Leaves convert sunlight into energy.', 'A triangle has three sides.'];
  await page.setInputFiles('#homeFilePicker', texts.map((text,i) => ({
    name:['plants.txt','triangle.txt'][i], mimeType:'text/plain', buffer:Buffer.from(text),
  })));
  await question.fill('Explain these notes');
  await question.press('Control+Enter');
  await page.getByText(/Unggah atau lepas lampiran/).waitFor();
  await reload();
  await button('Unggah 2 file').waitFor();
  assert.equal(await question.inputValue(), 'Explain these notes');
  await button('Unggah 2 file').click();
  await page.waitForFunction(() => OmniProduct.snapshot().sources.filter(s=>s.meta.uploadState==='completed').length===2);
  await page.locator('[data-file-status]').getByText(/Pilih materi untuk tutor/).waitFor();
  await button('Kirim').click();
  assert.equal(chats.length,0);
  const sources = (await snapshot()).sources;
  const [plants,triangle] = texts.map(text => sources.find(s => s.text === text));
  assert.ok(plants.hasOriginal && triangle.hasOriginal);
  await button('Pilih materi').click();
  await page.locator('.source-picker-results button').filter({hasText:'plants.txt'}).click();

  const requested = page.waitForRequest('**/api/chat');
  await page.evaluate(() => {
    const form = document.getElementById('homeQuestion').form;
    form.requestSubmit();
    form.requestSubmit();
  });
  await requested;
  assert.equal(await page.evaluate(id=>OmniProduct.selectSource(id),triangle.id),false);
  await page.click('#cancelChat');
  await page.locator('#retryChat').waitFor();
  release();
  assert.equal(chats.length,1);
  assert.equal(chats[0].material,plants.text);
  assert.equal(await question.inputValue(),'Explain these notes');
  assert.equal((await snapshot()).sources.find(s=>s.id===plants.id).chat?.length || 0,0);

  for (const mode of ['limit','empty']) {
    chatMode = mode;
    const response = page.waitForResponse('**/api/chat');
    await page.click('#retryChat');
    await response;
    await page.locator('#retryChat').waitFor();
    assert.equal(await question.inputValue(),'Explain these notes');
    assert.equal(await page.locator('.chat-material-action').count(),0);
  }
  chatMode = 'success';
  await page.click('#retryChat');
  await button('Jadikan Materi').waitFor();
  assert.equal(chats.length,4);
  assert.ok(chats.every(d=>d.materialId === plants.id && d.history.length === 0));
  assert.equal((await snapshot()).pendingTasks.length,0);
  await page.waitForFunction(()=>document.querySelector('#homeQuestion').value==='');
  await page.evaluate(async id=>{
    const source = OmniProduct.getSource(id);
    source.journey = {title:'Plants',chapters:[
      {id:'roots',title:'Roots',explanation:'Roots absorb water.'},
      {id:'leaves',title:'Leaves',explanation:'Leaves convert sunlight into energy.'},
    ]};
    source.activeChapter = 'leaves';
    await OmniProduct.persistAsync();
    OmniProduct.navigate('journey');
  },plants.id);
  await page.click('[data-ask-chapter]');
  await button('Beralih ke tanya umum').click();
  await reload();
  await button('Pakai materi terpilih').waitFor();
  await page.getByRole('link',{name:'Materi dan bab',exact:true}).click();
  await page.click('[data-ask-chapter]');
  await page.click('#sendButton');
  await page.locator('.chat-material-action').nth(1).waitFor();
  const sent = chats.at(-1);
  assert.equal(sent.scope,'document');
  assert.equal(sent.materialId,plants.id);
  assert.equal(sent.learningContext.chapter.title,'Leaves');
  assert.equal(sent.history.length,2);
  await reload();
  assert.equal((await snapshot()).freeChat.length,0);
  assert.equal(await page.evaluate(()=>OmniProduct.chatRequestContext().history.length),4);

  for (const [index, source] of [plants,triangle].entries()) {
    if (index) {
      await page.evaluate(id=>{
        OmniProduct.selectSource(id);
        OmniProduct.navigate('chat');
      },source.id);
      await page.fill('#chatInput','Explain triangles');
      await page.click('#sendButton');
      await button('Jadikan Materi').waitFor();
      assert.equal(chats.at(-1).history.length,0);
    }
    await page.locator('.chat-material-action').last().click();
    if (!index) {
      await button('Coba susun ulang').waitFor();
      assert.equal((await snapshot()).sources.length,2);
      await button('Coba susun ulang').click();
    }
    await button('Simpan dan buka').waitFor();
    await page.waitForFunction(()=>document.querySelector('.chat-material-dialog [type=submit]')?.disabled===false);
    assert.equal(studies.at(-1).materialId,source.id);
    assert.equal(studies.at(-1).task,'journey');
    if (!index) assert.match(studies.at(-1).tutorConversation,/Bab: Leaves/);
    else assert.doesNotMatch(studies.at(-1).tutorConversation,/Leaves/);
    await page.evaluate(()=>{
      const form = document.querySelector('.chat-material-dialog form');
      form.requestSubmit();
      form.requestSubmit();
    });
    await page.locator('.journey-workspace').waitFor();
    await reload();
    await page.locator('.journey-workspace').waitFor();
    const current = await page.evaluate(()=>OmniProduct.getCurrentSource());
    assert.equal(current.meta.parentSourceId,source.id);
    assert.equal(current.lessonTitle,index ? 'Triangle lesson' : 'Plant lesson');
    if (!index) assert.equal(current.meta.parentChapterId,'leaves');
  }
  const saved = (await snapshot()).sources;
  assert.equal(saved.length,4);
  assert.equal(new Set(saved.map(s=>s.id)).size,4);
  assert.equal(saved.find(s=>s.id===plants.id).chat.length,4);
  assert.equal(saved.find(s=>s.id===triangle.id).chat.length,2);

  // Retry an earlier chapter from the recovery queue after working elsewhere.
  await page.evaluate(id=>{
    OmniProduct.selectSource(id);
    OmniProduct.navigate('chat');
  },plants.id);
  chatMode = 'timeout';
  await page.fill('#chatInput','Review the leaf chapter');
  await page.click('#sendButton');
  await page.locator('#retryChat').waitFor();
  assert.equal(await page.inputValue('#chatInput'),'Review the leaf chapter');
  await page.evaluate(id=>{
    OmniProduct.getCurrentSource().activeChapter = 'roots';
    OmniProduct.selectSource(id);
  },triangle.id);
  await reload();
  const tasks = await page.evaluate(()=>OmniProduct.pendingTasks());
  assert.equal(tasks.length,1);
  assert.equal(tasks[0].body.chapterId,'leaves');
  chatMode = 'success';
  await page.evaluate(id=>OmniProduct.retryTask(id),tasks[0].id);
  assert.equal(chats.at(-1).materialId,plants.id);
  assert.equal(chats.at(-1).learningContext.chapter.title,'Leaves');
  assert.equal(chats.at(-1).history.length,4);
  assert.equal((await snapshot()).pendingTasks.length,0);
  await reload();
  const afterRetry = (await snapshot()).sources;
  assert.equal(afterRetry.find(s=>s.id===plants.id).chat.length,6);
  assert.equal(afterRetry.find(s=>s.id===triangle.id).chat.length,2);
  assert.deepEqual(errors,[]);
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
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    await verify(await browser.newPage(),base);
    console.log('PASS: staged and confirmed files, contextual retry, cancellation, chapter history, two independent lessons (fixture AI).');
  } finally {
    await browser?.close();
    server.kill();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
