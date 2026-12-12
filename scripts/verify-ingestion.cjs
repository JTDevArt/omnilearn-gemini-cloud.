// Real HTTP uploads, keyless OCR failure, local IndexedDB. Only AI lesson responses are fixtures.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');

async function verify(page,base) {
  const {pdfFixture} = await import('../tests/fixtures/pdf-fixtures.mjs');
  const errors = [], studies = [], analyses = [];
  page.on('pageerror',error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const button = name => page.getByRole('button',{name,exact:true});
  const source = id => page.evaluate(id=>OmniProduct.getSource(id),id);
  const open = (id,view) => page.evaluate(({id,view})=>{
    if (!OmniProduct.selectSource(id)) throw Error('Source selection failed');
    OmniProduct.navigate(view);
  },{id,view});
  const reload = async () => {
    await page.evaluate(()=>OmniLocalLibrary.flush());
    await page.reload();
    await page.waitForFunction(()=>!!window.OmniProduct);
  };
  await page.route('**/api/source/analyze',route=>{
    analyses.push(route.request().postDataJSON());
    return route.fulfill({json:{blueprint:{overview:'Fixture',concepts:[],quality:{reviewedSections:1,totalSections:1}}}});
  });
  await page.route('**/api/study',route=>{
    const data = route.request().postDataJSON();
    studies.push(data);
    const circle = data.material.includes('radius');
    const title = circle ? 'Circle geometry' : 'Plant biology';
    const chapters = (circle ? ['Radius','Diameter'] : ['Roots','Leaves']).map((name,i)=>({
      id:'chapter-'+(i+1),title:name,objective:'Identify '+name,explanation:title+' fixture '+name,
      practice:{question:'Topic?',answer:name,explanation:'Fixture practice'},
      sourceReferences:circle ? ['[Halaman 1]'] : [],
    }));
    if (studies.length===1) chapters[1].id=chapters[0].id;
    return route.fulfill({json:{structuredData:{type:'journey',title:circle ? title : 'second.txt',chapters}}});
  });
  await page.goto(base+'/dashboard?view=home');
  await page.waitForFunction(()=>document.querySelector('[data-home-picker]')?.disabled === false);
  // Abort after both writes were requested. Neither bytes nor a placeholder may survive.
  assert.deepEqual(await page.evaluate(async()=>{
    await OmniLocalLibrary.flush();
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(...args) {
      const request = put.apply(this,args);
      if (this.name==='state' && this.transaction.objectStoreNames.contains('files')) this.transaction.abort();
      return request;
    };
    let rejected=false;
    try { await OmniProduct.stageUpload(new File(['fixture'],'abort.txt'),'aborted'); }
    catch { rejected=true; }
    finally { IDBObjectStore.prototype.put=put; }
    return [rejected,!!OmniProduct.getSource('aborted'),!!await OmniLocalLibrary.readFile('aborted',1)];
  }),[true,false,false]);
  const files = [
    {name:'opaque.pdf',mimeType:'application/pdf',buffer:await pdfFixture(['text','scan'])},
    {name:'second.txt',mimeType:'text/plain',buffer:Buffer.from('Plant biology\nRoots absorb water. Leaves convert sunlight.')},
    {name:'scan.pdf',mimeType:'application/pdf',buffer:await pdfFixture(['scan'])},
  ];
  await page.setInputFiles('#homeFilePicker',files);
  await button('Unggah 3 file').click();
  await page.waitForFunction(()=>!OmniUploads.hasPending() && OmniProduct.snapshot().sources.length===3);
  const sources=await page.evaluate(()=>OmniProduct.snapshot().sources);
  const [mixed,plants,scan]=files.map(file=>sources.find(s=>s.name===file.name));
  assert.equal(scan.meta.uploadState,'failed');
  assert.equal(scan.text,'');
  assert.equal(mixed.meta.partialRead,true);
  assert.equal(mixed.meta.actualModel,null);
  assert.match(mixed.text,/\[Halaman 2\]\s+\[unreadable\]/);
  assert.equal(await page.evaluate(id=>OmniProduct.lessonTitle(OmniProduct.getSource(id)),plants.id),'Plant biology');
  const row = page.locator('[data-upload="'+mixed.id+'"]');
  await row.locator('input[name=lessonTitle]').fill('Lingkaran');
  await row.getByText('Simpan judul',{exact:true}).click();
  await row.getByText('Judul tersimpan.').waitFor();
  await page.evaluate(id=>OmniProduct.updateDashboard(({sources})=>{
    Object.assign(sources.find(s=>s.id===id),{subject:'Math',pinned:true});
  }),mixed.id);
  await reload();
  await open(mixed.id,'journey');
  await button('Tinjau hasil ekstraksi').click();
  assert.equal(analyses.length,0);
  assert.equal(await button('Analisis sumber').isDisabled(),true);
  await page.locator('dialog input[type=checkbox]').check();
  await button('Tutup').click();
  await page.locator('.source-management summary').first().click();
  await button('Revisi teks sumber').click();
  const revised = mixed.text.replace('[unreadable]','A radius joins the centre to the boundary.');
  await page.getByLabel('Teks sumber versi baru').fill(revised);
  await button('Simpan sebagai versi baru').click();
  await page.locator('dialog.source-review-dialog').waitFor({state:'detached'});
  const fixed = await source(mixed.id);
  assert.equal(fixed.version,2);
  assert.equal(fixed.acceptPartial,undefined);
  assert.equal(fixed.versions[0].text,mixed.text);
  assert.equal(fixed.versions[0].meta.serverMaterialId,mixed.meta.serverMaterialId);
  assert.equal(fixed.text,revised);
  assert.equal(fixed.meta.partialRead,false);

  await open(mixed.id,'journey');
  await button('Susun jalur dari materi ini').click();
  await page.getByText('Gemini belum menghasilkan bab yang valid.').waitFor();
  assert.equal((await source(mixed.id)).journey,undefined);
  await button('Coba susun kembali').click();
  await page.locator('[data-edit-chapter]').click();
  const title = page.locator('dialog textarea[name=title]');
  await title.fill('Jari-jari');
  await reload();
  await open(mixed.id,'journey');
  await page.locator('[data-edit-chapter]').click();
  assert.equal(await title.inputValue(),'Jari-jari');
  const refs = page.locator('dialog textarea[name=sourceReferences]');
  await refs.fill('[Halaman 99]');
  await button('Simpan bab').click();
  await page.getByText(/Gunakan hanya penanda/).waitFor();
  await refs.fill('[Halaman 1]');
  await page.evaluate(async()=>{
    await OmniLocalLibrary.flush();
    const save = OmniLocalLibrary.save;
    OmniLocalLibrary.save = () => {
      OmniLocalLibrary.save = save;
      return Promise.reject(new Error('fixture storage failure'));
    };
  });
  await button('Simpan bab').click();
  await page.locator('dialog [role=status]').filter({hasText:'fixture storage failure'}).waitFor();
  assert.equal((await source(mixed.id)).journey.chapters[0].title,'Radius');
  await button('Simpan bab').click();
  await page.locator('.journey-workspace article h2').filter({hasText:'Jari-jari'}).waitFor();
  await page.locator('.chapter-practice textarea').fill('Draft A');
  assert.equal((await source(mixed.id)).practiceDrafts?.['chapter-1'],'Draft A',JSON.stringify(errors));
  await open(plants.id,'journey');
  await button('Susun jalur dari materi ini').click();
  await page.locator('.chapter-practice textarea').fill('Draft B');
  assert.equal((await source(plants.id)).practiceDrafts?.['chapter-1'],'Draft B',JSON.stringify(errors));
  await reload();
  const a=await source(mixed.id), b=await source(plants.id);
  assert.deepEqual([a.lessonTitle,a.pinned,a.subject],['Lingkaran',true,'Math']);
  assert.deepEqual(a.journey.chapters.map(c=>c.title),['Jari-jari','Diameter']);
  assert.equal(a.journeyOriginal.chapters[0].title,'Radius');
  assert.deepEqual(a.journey.chapters[0].sourceReferences,['[Halaman 1]']);
  assert.deepEqual(b.journey.chapters.map(c=>c.title),['Roots','Leaves']);
  assert.equal(b.journey.title,'Plant biology');
  assert.deepEqual([a.practiceDrafts['chapter-1'],b.practiceDrafts['chapter-1']],['Draft A','Draft B']);
  assert.equal(studies.length,3);
  for(const requests of [analyses,studies]) {
    assert.deepEqual(requests.map(q=>q.materialId),[a.id,a.id,b.id]);
    assert.deepEqual(requests.map(q=>q.sourceVersion),[2,2,1]);
    assert.deepEqual(requests.map(q=>q.material),[revised,revised,b.text]);
  }
  for(const [i,item] of [a,b,await source(scan.id)].entries()) {
    const bytes=await page.evaluate(async id=>Array.from(new Uint8Array(await (await OmniLocalLibrary.readFile(id,1)).arrayBuffer())),item.id);
    assert.deepEqual(Buffer.from(bytes),files[i].buffer);
    assert.equal(item.meta.fileSize,files[i].buffer.length);
    assert.equal(item.meta.mimeType,files[i].mimeType);
    assert.equal(item.name,files[i].name);
  }
  await page.locator('[data-upload="'+scan.id+'"]').getByText('Tinjau sumber',{exact:true}).click();
  await button('Revisi teks sumber').click();
  await page.getByLabel('Teks sumber versi baru').fill('Circle geometry\n[unclear]\nA radius joins the centre to the boundary.');
  await button('Simpan sebagai versi baru').click();
  await page.locator('dialog.source-review-dialog').waitFor({state:'detached'});
  await reload();
  const recovered=await source(scan.id);
  assert.equal(recovered.meta.partialRead,true);
  assert.equal(recovered.meta.uploadState,'completed');
  assert.equal(recovered.versions[0].meta.uploadState,'failed');
  assert.equal(recovered.versions[0].hasOriginal,true);
  assert.equal((await page.evaluate(()=>OmniProduct.snapshot())).sources.length,3);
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
    console.log('PASS: keyless file recovery, source review, two fixture journeys, edits, autosave and reload.');
  } finally {
    await browser?.close();
    server.kill();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
