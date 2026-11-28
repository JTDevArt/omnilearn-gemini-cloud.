const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');

const output = path.resolve(process.env.OMNILEARN_QA_OUTPUT || 'visual-qa');
const report = {status:'BLOCKED',build:process.env.GITHUB_SHA || 'local',screenshots:[],checks:[],failures:[]};
let server, browser, page;

async function startServer() {
  server = spawn(process.execPath,['server.js'],{
    env:{...process.env,PORT:'0',NODE_ENV:'test',GEMINI_API_KEY:'TEST_ONLY_NOT_A_REAL_KEY'},
    stdio:['ignore','pipe','pipe'],
  });
  return new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>reject(new Error('Fixture server startup timed out')),15000);
    server.once('exit',code=>{clearTimeout(timer);reject(new Error('Fixture server exited '+code));});
    server.stdout.on('data',chunk=>{
      const port = String(chunk).match(/listening on port (\d+)/)?.[1];
      if(port){clearTimeout(timer);resolve('http://127.0.0.1:'+port);}
    });
  });
}

async function open(base,view) {
  await page.goto(base+'/dashboard?view='+view);
  await page.locator(view==='home'?'.home-composer':'.dashboard-focus [data-clock]').waitFor();
  if(view==='home') await page.locator('.home-hero img').evaluate(image=>image.decode());
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>scrollTo(0,0));
}

async function checkLayout(view,width,theme) {
  const measurements = await page.evaluate(()=>{
    const box = selector=>{
      const node=document.querySelector(selector),rect=node?.getBoundingClientRect();
      return rect?{x:rect.x,y:rect.y,width:rect.width,height:rect.height,bottom:rect.bottom}:null;
    };
    const input=document.querySelector('.home-composer textarea');
    return {
      overflow:document.documentElement.scrollWidth>innerWidth,
      overflowingElements:[...document.querySelectorAll('main *')].filter(node=>{
        const r=node.getBoundingClientRect();return r.width>0 && (r.right>innerWidth+1 || r.left< -1);
      }).map(node=>node.tagName+'.'+node.className).slice(0,8),
      mascot:box('.home-hero img'),header:box('.product-top'),composer:box('.home-composer'),
      send:box('.home-composer [type=submit]'),hero:box('.home-hero'),library:box('.dashboard-resources'),timer:box('.dashboard-focus'),
      level:box('.dashboard-level'),stats:box('.dashboard-summary'),
      homeLibrary:box('.home-library'),homeTools:box('.home-library-layout > .home-secondary-tools'),
      inputBorder:input?getComputedStyle(input).borderTopWidth:null,
      imageLoaded:document.querySelector('.home-hero img')?.naturalWidth>0,
      theme:document.documentElement.dataset.theme,scrollY,
      profileLines:(()=>{const range=document.createRange();range.selectNodeContents(document.querySelector('.master-profile'));return range.getClientRects().length;})(),
    };
  });
  assert.equal(measurements.theme,theme);
  assert.equal(measurements.profileLines,1,'Profile text must remain on one line');
  assert.equal(measurements.overflow,false,JSON.stringify(measurements));
  assert.deepEqual(measurements.overflowingElements,[],JSON.stringify(measurements));
  if(view==='home') {
    assert.equal(measurements.inputBorder,'0px','Textarea must not create a nested border');
    assert.equal(measurements.imageLoaded,true,'Mascot must load');
    assert.ok(measurements.mascot.y>=measurements.header.bottom,'Mascot must not sit beneath the header');
    assert.ok(measurements.send.bottom<=900,'Send action must fit initial viewport');
    assert.equal(await page.locator('.home-learning-stage>.home-session').count(),1);
    assert.ok(measurements.composer.y>=measurements.hero.bottom,'Tutor starts beneath the hero');
    assert.ok(Math.abs(measurements.mascot.x+measurements.mascot.width/2-measurements.composer.x-measurements.composer.width/2)<2,'Mascot and tutor share a center line');
    assert.ok(measurements.homeLibrary.y>=measurements.composer.bottom,'The saved library follows the tutor');
    if (width >= 1100) assert.ok(measurements.homeTools.x>=measurements.homeLibrary.x+measurements.homeLibrary.width,'Tools sit alongside the library');
    else assert.ok(measurements.homeTools.y>=measurements.homeLibrary.bottom,'Tools follow the library on narrow screens');
  } else {
    assert.ok(measurements.level.y>=measurements.stats.bottom,'Level panel follows statistics');
    if (width >= 1100) {
      assert.ok(measurements.timer.x>=measurements.library.x+measurements.library.width,'Focus sits alongside the collection');
      assert.ok(Math.abs(measurements.stats.y-measurements.library.y)<2,'Study planning aligns with the collection');
    } else {
      assert.ok(measurements.stats.y>=measurements.library.bottom,'Progress follows the collection on narrow screens');
      assert.ok(Math.abs(measurements.stats.width-measurements.library.width)<2,'Collection spans the dashboard on narrow screens');
    }
  }
  report.checks.push({view,width,theme,...measurements});
}

async function run() {
  await fs.mkdir(output,{recursive:true});
  const base=await startServer();
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,colorScheme:'dark',locale:'id-ID',reducedMotion:'reduce'});
  const errors=[];
  page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('omnilearn-theme','dark'));
  let inferenceCalls=0;
  let holdInference;
  let inferenceStarted;
  await page.route(/\/api\/(chat|generate|study|source\/analyze)(\?|$)/,async route=>{
    inferenceCalls++;
    if (holdInference) {
      inferenceStarted();
      await holdInference;
    }
    return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Synthetic provider unavailable',code:'AI_DEFERRED'})});
  });
  await open(base,'home');
  assert.equal(await page.locator('.home-session .chat-message').count(),0,'Fresh Home must not repeat the hero greeting in a decorative chat bubble');
  const build = await (await page.request.get(base+'/ui-build.json')).json();
  assert.match(build.uiBuild,/^omnilearn-/);
  assert.equal(await page.locator('body').getAttribute('data-ui-build'),build.uiBuild);
  await page.getByText('Alat belajar lainnya',{exact:true}).click();
  assert.equal(await page.locator('.home-quick:visible').count(),6);
  await page.getByText('Alat belajar lainnya',{exact:true}).click();
  assert.equal(await page.locator('.home-library').count(),1);
  assert.equal(await page.locator('.home-stats').count(),0,'Learning Home keeps analytics in Dashboard');
  await page.evaluate(()=>OmniProduct.navigate('dashboard'));
  await page.locator('.dashboard-focus [data-clock]').waitFor();
  assert.equal(await page.locator('.master-stats>a').count(),4);
  for(const theme of ['dark','light']) {
    for(const width of [1440,1280,1024,820,768,390,360]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(value=>OmniTheme.setPreference(value),theme);
      for(const view of ['home','dashboard']) {
        await page.evaluate(value=>OmniProduct.navigate(value),view);
        await page.locator(view==='home'?'.home-composer':'.dashboard-focus [data-clock]').waitFor();
        if(view==='home') await page.locator('.home-hero img').evaluate(image=>image.decode());
        await checkLayout(view,width,theme);
      }
    }
  }
  assert.equal(inferenceCalls,0,'Layout/theme navigation must not spend AI quota');

  await page.setViewportSize({width:390,height:900});
  await page.locator('#productMenu').click();
  assert.equal(await page.locator('#productMenu').getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#productMenu').getAttribute('aria-expanded'),'false');
  await page.evaluate(()=>OmniProduct.navigate('home'));
  const input=page.locator('#homeQuestion');
  assert.equal(await input.getAttribute('maxlength'),'8000');
  await input.fill('Synthetic study question retained after an unavailable provider.');
  await input.focus();
  assert.equal(await input.evaluate(node=>getComputedStyle(node).outlineStyle),'none');
  assert.equal(await page.locator('.home-composer').evaluate(node=>getComputedStyle(node).outlineStyle),'solid');
  let releaseInference;
  holdInference=new Promise(resolve=>{releaseInference=resolve;});
  const started=new Promise(resolve=>{inferenceStarted=resolve;});
  const composer=page.locator('.home-composer');
  try {
    await composer.evaluate(form=>{form.requestSubmit();form.requestSubmit();});
    await started;
    assert.equal(inferenceCalls,1,'Double submit sends one provider request');
    assert.equal(await composer.locator('[type=submit]').isDisabled(),true,'Send stays disabled until the request finishes');
  } finally {
    releaseInference();
    holdInference=undefined;
  }
  await page.getByRole('heading',{name:'Layanan sedang tidak tersedia',exact:true}).waitFor();
  assert.equal(await page.locator('.ai-error').count(),1);
  assert.doesNotMatch(await page.locator('.ai-error').innerText(),/Synthetic provider unavailable/);
  assert.equal(await page.locator('#chatFeedback').textContent(),'');
  assert.notEqual(await input.inputValue(),'','Failed requests must preserve draft');
  await input.fill('Draft for navigation and refresh');
  await page.evaluate(()=>OmniProduct.navigate('dashboard'));
  await page.locator('.dashboard-focus').waitFor();
  await page.locator('[data-timer=start]').click();
  assert.equal(await page.locator('[data-timer=pause]').evaluate(node=>node===document.activeElement),true);
  await page.locator('[data-timer=pause]').click();
  assert.equal(await page.locator('[data-timer=start]').evaluate(node=>node===document.activeElement),true);
  assert.equal(await page.locator('[data-timer=start]').isEnabled(),true);
  await page.locator('[data-timer=reset]').click();
  await page.goBack();
  await page.locator('.home-composer').waitFor();
  assert.equal(await input.inputValue(),'Draft for navigation and refresh');
  await page.reload();
  await page.locator('.home-composer').waitFor();
  assert.equal(await input.inputValue(),'Draft for navigation and refresh');
  const paste = page.getByRole('button',{name:'Tempel materi',exact:true});
  const sourceTools = page.getByRole('navigation',{name:'Alat untuk materi aktif'});
  assert.equal(await sourceTools.isVisible(),false);
  await paste.focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(),0);
  assert.equal(await paste.evaluate(node=>node===document.activeElement),true);
  const chooser=page.waitForEvent('filechooser');
  await page.locator('.home-composer [data-upload]').click();
  await (await chooser).setFiles([]);
  assert.equal(await page.locator('.home-composer').isVisible(),true,'Canceling the file picker must keep Home visible');
  await page.locator('.home-composer [data-transcript]').click();
  await page.locator('.transcript-form').waitFor();
  await page.waitForURL('**/dashboard?view=transcript');
  await page.goBack();
  await page.locator('.home-composer').waitFor();
  assert.equal(await input.inputValue(),'Draft for navigation and refresh');
  const callsBeforeStudy = inferenceCalls;
  await paste.click();
  const dialog = page.getByRole('dialog',{name:'Tempel materi'});
  await dialog.getByLabel('Judul',{exact:true}).fill('Lingkaran');
  const body = dialog.getByLabel('Teks sumber',{exact:true});
  const openStudy = dialog.getByRole('button',{name:'Simpan dan buka materi'});
  await body.fill('Pendek');
  await openStudy.click();
  await dialog.getByRole('status').filter({hasText:'setidaknya 20 karakter'}).waitFor();
  await body.fill('Diameter adalah dua kali jari-jari lingkaran.');
  await openStudy.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/dashboard?view=journey');
  await page.getByRole('heading',{name:'Lingkaran',exact:true}).waitFor();
  await page.getByRole('button',{name:'Susun jalur dari materi ini'}).waitFor();
  await page.reload();
  await page.getByRole('heading',{name:'Lingkaran',exact:true}).waitFor();
  await page.evaluate(()=>OmniProduct.navigate('home'));
  await paste.click();
  await dialog.getByLabel('Judul',{exact:true}).fill('Membran sel');
  await body.fill('Membran sel mengatur pertukaran zat dengan lingkungannya.');
  await dialog.getByRole('button',{name:'Simpan materi',exact:true}).click();
  await page.getByRole('button',{name:'Ganti materi'}).click();
  const picker = page.getByRole('dialog',{name:'Pilih materi',exact:true});
  await picker.getByRole('button',{name:/Lingkaran/}).click();
  assert.equal(await input.inputValue(),'Draft for navigation and refresh');
  assert.equal(await sourceTools.getByRole('button',{name:'Susun bab'}).evaluate(node=>node===document.activeElement),true);
  await page.getByRole('button',{name:'Tanya umum',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'Tanya umum',exact:true}).getAttribute('aria-pressed'),'true');
  for (const width of [360,390,1440]) {
    await page.setViewportSize({width,height:900});
    assert.equal(await sourceTools.isVisible(),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Active material at ${width}px must fit`);
  }
  for (const [name,view] of [['Susun bab','journey'],['Ringkasan','summary'],['Flashcard','cards'],['Kuis','quiz'],['Mindmap','map']]) {
    await sourceTools.getByRole('button',{name,exact:true}).click();
    await page.waitForURL(`**/dashboard?view=${view}`);
    assert.equal(await page.evaluate(()=>OmniProduct.getCurrentSource().name),'Lingkaran');
    await page.goBack();
    await sourceTools.waitFor();
  }
  await page.getByRole('button',{name:'YouTube',exact:true}).click();
  await page.getByLabel('Judul materi',{exact:true}).fill('Transkrip astronomi');
  await page.getByLabel('Isi transkrip',{exact:true}).fill('Pada gerhana Bulan, bayangan Bumi jatuh pada permukaan Bulan.');
  const videoUrl = page.getByLabel('Tautan YouTube (opsional)',{exact:true});
  await videoUrl.fill('https://example.org/watch');
  await page.getByRole('button',{name:'Simpan sebagai sumber'}).click();
  await page.getByText('Gunakan tautan HTTPS YouTube yang valid.',{exact:true}).waitFor();
  await videoUrl.fill('');
  await page.locator('.transcript-form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});
  await page.waitForURL('**/dashboard?view=sources');
  await page.getByText('Transkrip tersimpan di Sumber.',{exact:true}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'Transkrip astronomi',exact:true}).count(),1);
  await page.getByRole('article').filter({has:page.getByRole('heading',{name:'Transkrip astronomi',exact:true})})
    .getByRole('button',{name:'Susun bab',exact:true}).click();
  await page.getByRole('heading',{name:'Transkrip astronomi',exact:true}).waitFor();
  await page.evaluate(async()=>{
    const source = OmniProduct.getCurrentSource();
    source.journey = {title:source.name,chapters:[
      {id:'first',title:'Pengantar',explanation:'Bab pertama.'},
      {id:'next',title:'Bayangan Bumi',explanation:'Bab kedua.'},
    ]};
    source.completedChapters = ['first'];
    await OmniProduct.persistAsync();
    OmniProduct.navigate('notes');
  });
  await page.reload();
  await page.getByRole('combobox',{name:'Format catatan'}).selectOption('youtube');
  assert.equal(await page.locator('.master-note').count(),1);
  await page.getByRole('button',{name:'Transkrip astronomi',exact:true}).waitFor();
  await page.getByRole('combobox',{name:'Format catatan'}).selectOption('document');
  assert.equal(await page.getByRole('button',{name:'Transkrip astronomi',exact:true}).count(),0);
  await page.evaluate(()=>OmniProduct.navigate('home'));
  const resume = page.locator('.home-continuation');
  await resume.getByText('Bayangan Bumi · 1/2 bab selesai',{exact:true}).waitFor();
  await resume.getByRole('button',{name:'Lanjut belajar',exact:true}).click();
  await page.getByRole('heading',{name:'Bayangan Bumi',exact:true}).waitFor();
  await page.evaluate(()=>OmniProduct.navigate('home'));
  const uploadChooser = page.waitForEvent('filechooser');
  await page.locator('.home-composer [data-upload]').click();
  await (await uploadChooser).setFiles({
    name:'gerak-benda.txt', mimeType:'text/plain', buffer:Buffer.from('Benda bergerak saat posisinya berubah terhadap titik acuan.'),
  });
  const uploadQueue = page.getByRole('region',{name:'Antrean unggahan'});
  await uploadQueue.getByRole('textbox',{name:'Judul topik'}).fill('Gerak benda');
  await uploadQueue.getByRole('button',{name:'Simpan judul'}).click();
  await uploadQueue.getByText('Judul tersimpan.',{exact:true}).waitFor();
  await uploadQueue.getByRole('button',{name:'Tinjau sumber'}).click();
  await page.getByRole('article').filter({has:page.getByRole('heading',{name:'Gerak benda',exact:true})})
    .getByRole('button',{name:'Susun bab',exact:true}).click();
  await page.getByRole('heading',{name:'Gerak benda',exact:true}).waitFor();
  assert.equal(inferenceCalls,callsBeforeStudy,'Saving, picking and opening tools must not spend AI quota');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);
  assert.deepEqual(errors,[]);
  report.interactions='PASS: draft recovery, drawer and dialog keyboard access, timer, TXT upload, YouTube transcript, paste/save/open/reload, five source-bound tools without inference, mobile active source, reduced motion. Provider error is a fixture; microphone/live AI not tested.';
  for(const theme of ['dark','light']) for(const width of [1440,1024,768,390,360]) {
    await page.setViewportSize({width,height:900});
    await page.evaluate(value=>OmniTheme.setPreference(value),theme);
    for(const view of ['sources','subjects','exams','streaks','leaderboard','profile','updates']) {
      await page.goto(base+'/dashboard?view='+view);
      await page.locator('.product-panel h1').waitFor();
      if(view==='updates') await page.locator('.release-filters').waitFor();
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
      assert.equal(overflow,false,`${view} overflows at ${width}px in ${theme}`);
      assert.ok(await page.locator('.product-panel button,.product-panel a,.product-panel summary,.product-panel select').count() || ['streaks','leaderboard'].includes(view),`${view} has no controls`);
      report.checks.push({view,width,theme,overflow});
    }
  }
  assert.deepEqual(errors,[]);
  await context.close();

  const clean=await browser.newContext({deviceScaleFactor:1,colorScheme:'dark',locale:'id-ID',reducedMotion:'reduce'});
  page=await clean.newPage();
  await page.addInitScript(()=>localStorage.setItem('omnilearn-theme','dark'));
  const captures=process.env.QA_SKIP_SCREENSHOTS==='1'?[]:[['01-home-desktop','home',1440],['02-dashboard-desktop','dashboard',1440],['03-home-mobile','home',390],['04-dashboard-mobile','dashboard',390]];
  for(const [name,view,width] of captures) {
    await page.setViewportSize({width,height:900});
    await open(base,view);
    await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
    report.screenshots.push({file:name+'.png',view,width,height:900,theme:'dark',scrollY:0});
  }
  report.status='ASSERTIONS_PASSED_VISUAL_REVIEW_PENDING';
}

run().catch(async error=>{
  report.status=browser?'FAIL':'BLOCKED';
  report.failures.push(error.stack || String(error));
  if(page && !page.isClosed()) {
    try {await page.screenshot({path:path.join(output,'assertion-failure.png')});} catch {}
  }
  process.exitCode=1;
}).finally(async()=>{
  await browser?.close();
  server?.kill();
  await fs.mkdir(output,{recursive:true});
  await fs.writeFile(path.join(output,'STATUS.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
});
