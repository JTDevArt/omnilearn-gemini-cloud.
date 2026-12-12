/* Product navigation adapts the existing learning engine; no duplicate AI clients. */
(async () => {
  document.body.classList.add('product-dashboard');
  const views = {
    home: ['✧', 'Beranda'],
    dashboard: ['⌂', 'Dashboard'],
    subjects: ['▤', 'Mata Pelajaran'],
    streaks: ['◴', 'Streaks'],
    leaderboard: ['♜', 'Leaderboard'],
    profile: ['♙', 'Profil'],
    help: ['?', 'Bantuan'],
    pinned: ['◇', 'Disematkan'],
    updates: ['✦', 'Update List'],
    learn: ['⌂', 'Belajar'],
    journey: ['↝', 'Jalur belajar'],
    exams: ['◷', 'Ujian'],
    notes: ['☷', 'Catatan'],
    'note-editor': ['☷', 'Edit catatan'],
    map: ['⌘', 'Mindmap'],
    quiz: ['✓', 'Kuis'],
    cards: ['▣', 'Flashcard'],
    sources: ['▤', 'Sumber'],
    transcript: ['▷', 'Tambahkan transkrip'],
    research: ['⌕', 'Asisten riset'],
    plan: ['▦', 'Rencana belajar'],
    translate: ['文', 'Terjemahan'],
    chat: ['✧', 'Tanya AI'],
    podcast: ['♫', 'Podcast'],
    video: ['▷', 'Video learning'],
    sticky: ['▧', 'Tempel'],
    settings: ['⚙', 'Pengaturan'],
    account: ['♙', 'Akun & cloud'],
    privacy: ['◇', 'Privasi & data'],
    recovery: ['↻', 'Permintaan tersimpan'],
  };
  const tools = new Set([
    'map',
    'quiz',
    'cards',
    'chat',
    'summary',
    'plan',
    'translate',
    'research',
  ]);
  const key = 'omnilearn-library-v2';
  let sources = [];
  let freeChat = [];
  let chatScope = materialText.trim() ? 'document' : 'general';
  try {
    freeChat = JSON.parse(
      sessionStorage.getItem('omnilearn-free-chat') || '[]'
    );
    if (!Array.isArray(freeChat)) freeChat = [];
  } catch {}
  let profile = {},
    activity = { events: [] },
    stickyNotes = [];
  try {
    profile = JSON.parse(sessionStorage.getItem('omnilearn-profile') || '{}');
    activity = JSON.parse(
      sessionStorage.getItem('omnilearn-activity') || '{"events":[]}'
    );
    stickyNotes = JSON.parse(
      sessionStorage.getItem('omnilearn-sticky') || '[]'
    );
  } catch {}
  const activityAPI = import('/learning-activity.js');
  try {
    sources = JSON.parse(sessionStorage.getItem(key) || '[]');
    if (!Array.isArray(sources)) sources = [];
    sources = sources.filter(
      (source) =>
        source &&
        typeof source.id === 'string' &&
        typeof source.name === 'string' &&
        typeof source.text === 'string'
    );
  } catch {}
  if (!profile || typeof profile !== 'object' || Array.isArray(profile))
    profile = {};
  if (!Array.isArray(activity?.events)) activity = { events: [] };
  if (!Array.isArray(stickyNotes)) stickyNotes = [];
  let durableAvailable = false;
  let pendingTasks = [];
  let libraryEpoch = 0;
  try {
    let owner = 'guest';
    try {
      const accountConfig = await safeRequestJson(
        '/api/account/status',
        {},
        { timeoutMs: 10000, stageContext: 'account-config' }
      );
      if (accountConfig.configured && accountConfig.sessionPresent !== false) {
        const account = await safeRequestJson(
          '/api/account/me',
          {},
          { timeoutMs: 20000, stageContext: 'account-session' }
        );
        owner = account.user.uid;
      }
    } catch {}
    const previousOwner =
      sessionStorage.getItem('omnilearn-account-owner') || 'guest';
    if (previousOwner !== owner) {
      sources = [];
      profile = {};
      activity = { events: [] };
      stickyNotes = [];
      freeChat = [];
      materialText = '';
      materialName = '';
      materialId = '';
      $('retryChat').hidden = true;
      materialMeta = null;
      chatHistory = [];
      chatMessages.replaceChildren();
      for (const name of [
        key,
        SESSION_MATERIAL_KEY,
        SESSION_CHAT_KEY,
        'omnilearn-profile',
        'omnilearn-activity',
        'omnilearn-sticky',
        'omnilearn-free-chat',
        'omnilearn-free-note',
        'omnilearn-library-epoch',
        'omnilearn-tool-options',
        'omnilearn-home-draft',
      ])
        sessionStorage.removeItem(name);
      window.OmniProductSourceChange?.();
      renderMaterialBadgeAndSidebar();
    }
    sessionStorage.setItem('omnilearn-account-owner', owner);
    await window.OmniLocalLibrary.setNamespace(owner);
    const saved = await window.OmniLocalLibrary.load();
    if (saved) {
      libraryEpoch = Number(saved.clearedAt) || 0;
      sources = saved.sources || [];
      pendingTasks = Array.isArray(saved.pendingTasks)
        ? saved.pendingTasks
        : [];
      profile = saved.profile || profile;
      activity = saved.activity || activity;
      stickyNotes = saved.stickyNotes || stickyNotes;
      freeChat = saved.freeChat || freeChat;
      if (typeof saved.freeNote === 'string')
        sessionStorage.setItem('omnilearn-free-note', saved.freeNote);
      if (
        libraryEpoch >
        Number(sessionStorage.getItem('omnilearn-library-epoch') || 0)
      ) {
        materialText = '';
        materialName = '';
        materialId = '';
        materialMeta = null;
        chatHistory = [];
        sessionStorage.removeItem(SESSION_MATERIAL_KEY);
        sessionStorage.removeItem(SESSION_CHAT_KEY);
        chatMessages.replaceChildren();
        window.OmniProductSourceChange?.();
        renderMaterialBadgeAndSidebar();
      }
    }
    sessionStorage.setItem('omnilearn-library-epoch', String(libraryEpoch));
    durableAvailable = true;
  } catch (error) {
    toast(
      'Penyimpanan perangkat tidak tersedia; data sementara di tab. ' +
        error.message
    );
  }
  for (const source of sources) {
    source.version ||= 1;
    if (
      !source.analysisSchema &&
      source.generated &&
      Object.keys(source.generated).length
    ) {
      (source.archivedArtifacts ||= []).push({
        reason: 'before-shared-analysis',
        generated: source.generated,
      });
      source.generated = {};
    }
    source.analysisSchema = 'forge-1';
  }
  let durableWrite = Promise.resolve();
  let pendingWrites = 0, saveSequence = 0, unsavedChanges = false;
  window.addEventListener('beforeunload', event => {
    if (pendingWrites || unsavedChanges) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
  const snapshot = () => ({
    schemaVersion: 1,
    clearedAt: libraryEpoch,
    pendingTasks,
    sources,
    profile,
    activity,
    stickyNotes,
    freeChat,
    freeNote: sessionStorage.getItem('omnilearn-free-note') || '',
  });
  function saveDurable(original) {
    if (!durableAvailable)
      return Promise.reject(new Error('Penyimpanan perangkat tidak tersedia.'));
    const sequence = ++saveSequence;
    pendingWrites++;
    unsavedChanges = true;
    const copy = structuredClone(snapshot());
    durableWrite = Promise.resolve().then(() => window.OmniLocalLibrary.save(copy, original));
    // Capture immediately: subsequent edits must not change this transaction's value.
    durableWrite = Promise.resolve(durableWrite).then(() => {
      pendingWrites--;
      if (sequence === saveSequence) unsavedChanges = false;
    }, error => {
      pendingWrites--;
      throw error;
    });
    durableWrite.catch((error) => toast(error.message));
    return durableWrite;
  }
  const shell = document.querySelector('#ruang-belajar > .shell');
  const workspace = shell.querySelector('.workspace');
  const studyShell = window.OmniStudyShell.mount(workspace);
  const {lessonTitle,lessonChapter,titleSuggestion} = await import('/lesson-label.js');
  const {studyContext,validStudyOutput,reviewDecks} = await import('/study-context.js');
  const panel = document.createElement('div');
  const chatHome = document.createComment('Conversation workspace anchor');
  const feedbackHome = document.createComment('Diagnostics workspace anchor');
  chatMessages.before(chatHome);
  chatFeedback.before(feedbackHome);
  panel.className = 'product-panel';
  shell.prepend(panel);
  const sidebar = document.createElement('aside');
  sidebar.className = 'product-sidebar';
  const navigationIcons = {
    home: 'm3 10 9-7 9 7v10H3ZM9 20v-7h6v7',
    dashboard: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    subjects: 'M12 5v16M12 5C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 1Z',
    notes: 'M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5',
    exams: 'M8 5H5v16h14V5h-3M8 3h8v4H8Zm0 11 3 3 5-6',
    streaks: 'M13 3c1 5-5 5-3 10 2 1 4-1 4-3 4 3 5 5 4 8-2 4-9 4-12 0-3-5 1-10 7-15Z',
    leaderboard: 'M8 3h8v7a4 4 0 0 1-8 0ZM8 5H3v3c0 3 3 4 5 4M16 5h5v3c0 3-3 4-5 4M12 14v7M7 21h10',
    updates: 'M5 5h14v16H5ZM8 3v4M16 3v4M8 11h8M8 15h5',
    profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2',
    pinned: 'M14 3l7 7-3 1-4 5v4L4 10h4l5-4ZM9 15l-6 6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2c-1 .8-2 1-2 2.8m0 3v.1',
    account: 'M6 18a4 4 0 0 1-1-7.9 7 7 0 0 1 13.7-1.2A4.6 4.6 0 0 1 18 18Z',
    privacy: 'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5ZM9 12l2 2 4-5',
    logout: 'M10 3H4v18h6m5-14 5 5-5 5m5-5H9',
    menu: 'M3 6h18M3 12h18M3 18h18',
    close: 'M6 6l12 12M6 18 18 6',
    moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  };
  const shellIcon = id => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${navigationIcons[id]}"/></svg>`;
  function sidebarLink(id) {
    const label = id === 'account' ? 'Akun' : views[id][1];
    return `<a href="/dashboard?view=${id}" data-view="${id}" data-tooltip="${label}" aria-label="${label}">${shellIcon(id)}${label}</a>`;
  }
  sidebar.innerHTML = window.OmniHtml.sanitize(`
    <a class="wordmark" href="/"><img src="/assets/omnilearn-study-mark.svg" width="34" height="34" alt="">omni<span>learn</span></a>
    <nav aria-label="Menu utama">
      <span class="nav-group">Belajar</span>
      ${['home', 'dashboard', 'subjects', 'notes', 'exams'].map(sidebarLink).join('')}
      <span class="nav-group">Aktivitas</span>
      ${['streaks', 'leaderboard', 'updates', 'profile'].map(sidebarLink).join('')}
    </nav>
    <div class="sidebar-bottom">
      ${['pinned', 'help', 'account', 'privacy'].map(sidebarLink).join('')}
      <label>Tema <select data-theme-select aria-label="Tema"><option value="system">Ikuti perangkat</option><option value="light">Terang</option><option value="dark">Gelap</option></select></label>
      <button id="shellLogout">${shellIcon('logout')}Keluar</button>
    </div>`);
  document.body.prepend(sidebar);
  const main = document.querySelector('main');
  main.id = 'appMain';
  main.tabIndex = -1;
  const skipLink = document.createElement('a');
  skipLink.className = 'workspace-skip-link';
  skipLink.href = '#appMain';
  skipLink.textContent = 'Lewati ke konten utama';
  sidebar.before(skipLink);
  const closeSidebar = document.createElement('button');
  closeSidebar.className = 'menu-product secondary';
  closeSidebar.append(window.OmniHtml.fragment(shellIcon('close')));
  closeSidebar.setAttribute('aria-label', 'Tutup navigasi');
  closeSidebar.addEventListener('click', () => {
    setDrawer(false, true);
  });
  sidebar.prepend(closeSidebar);
  const top = document.createElement('header');
  top.className = 'product-top';
  top.innerHTML = window.OmniHtml.sanitize(`
    <button class="secondary" id="productMenu" type="button" aria-label="Menu navigasi" aria-expanded="true">${shellIcon('menu')}</button>
    <span class="workspace-view-label"></span>
    <input type="search" id="sourceSearch" aria-label="Cari sumber belajar" placeholder="Cari sumber belajarmu…">
    <button class="secondary home-mode-switch" id="homeModeSwitch" type="button"></button>
    <button class="secondary" id="productTheme" type="button" aria-label="Ganti tema">${shellIcon('moon')}${shellIcon('sun')}</button>
    <a class="master-profile" href="/dashboard?view=profile" data-view="profile"></a>`);
  document.body.insertBefore(top, main);
  window.OmniDashboard.updateProfile(profile.name);
  const homeModeSwitch = top.querySelector('#homeModeSwitch');
  homeModeSwitch.onclick = () => navigate(current === 'home' ? 'dashboard' : 'home');
  sidebar.querySelector('#shellLogout').onclick = async () => {
    try {
      await persistAsync();
      await safeRequestJson('/api/account/logout', {method:'POST'}, {stageContext:'logout'});
      location.reload();
    } catch (error) { toast(error.message); }
  };
  const materialNav = document.createElement('nav');
  materialNav.className = 'material-navigation';
  materialNav.setAttribute('aria-label', 'Workspace materi');
  materialNav.innerHTML = window.OmniHtml.sanitize(['journey','note-editor','map','quiz','cards','sources','chat','podcast','sticky','video'].map(id => `<a href="/dashboard?view=${id}" data-view="${id}">${id === 'journey' ? 'Belajar' : id === 'note-editor' ? 'Catatan' : views[id][1]}</a>`).join(''));
  materialNav.insertAdjacentHTML('beforeend','<details class=more-tools><summary>Alat lainnya</summary><div>'+['summary','research','translate','plan','recovery'].map(id=>`<a href="/dashboard?view=${id}" data-view="${id}">${({summary:'Ringkasan',research:'Riset',translate:'Terjemahan',plan:'Rencana belajar',recovery:'Permintaan tersimpan'})[id]}</a>`).join('')+'</div></details>');
  const mobile = matchMedia('(max-width:820px)');
  sidebar.id='primarySidebar';
  sidebar.querySelector('.wordmark').setAttribute('aria-label', 'OmniLearn');
  const menu=top.querySelector('#productMenu');menu.setAttribute('aria-controls',sidebar.id);
  const sidebarPreference = 'omnilearn-sidebar-compact';
  let compact = false;
  try { compact = localStorage.getItem(sidebarPreference) === 'true'; } catch {}
  const backdrop=document.createElement('button');backdrop.className='navigation-backdrop';backdrop.setAttribute('aria-label','Tutup navigasi');backdrop.hidden=true;document.body.append(backdrop);
  function syncDrawer() {
    const open=mobile.matches && document.body.classList.contains('dashboard-drawer');
    document.body.classList.toggle('dashboard-collapsed', !mobile.matches && compact);
    const expanded = mobile.matches ? open : !compact;
    const hidden=mobile.matches && !open;
    sidebar.inert=hidden;sidebar.setAttribute('aria-hidden',String(hidden));menu.setAttribute('aria-expanded',String(expanded));backdrop.hidden=!open;
    menu.title=mobile.matches?(open?'Tutup navigasi':'Buka navigasi'):(expanded?'Ringkas sidebar':'Lebarkan sidebar');
    main.inert=open;top.inert=open;skipLink.inert=open;
    sidebar.setAttribute('role',open?'dialog':'complementary');sidebar.setAttribute('aria-label','Navigasi OmniLearn');
    if(open)sidebar.setAttribute('aria-modal','true');else sidebar.removeAttribute('aria-modal');
  }
  function setDrawer(open, restore=false) {
    document.body.classList.toggle('dashboard-drawer',open);syncDrawer();
    if(open)closeSidebar.focus();else if(restore)menu.focus();
  }
  backdrop.onclick=()=>setDrawer(false,true);
  mobile.addEventListener('change',()=>setDrawer(false));syncDrawer();
  sidebar.addEventListener('keydown',event=>{
    if(!mobile.matches || !document.body.classList.contains('dashboard-drawer'))return;
    if(event.key==='Escape'){event.preventDefault();setDrawer(false,true);}
    if(event.key==='Tab') {
      const controls=[...sidebar.querySelectorAll('a,button,select')].filter(node=>!node.hidden && !node.disabled && node.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  shell.prepend(materialNav);
  window.OmniStudyShell.mountMaterialNavigation(materialNav);
  window.OmniTheme?.refreshControls?.();
  safeRequestJson(
    '/api/capabilities',
    {},
    { timeoutMs: 10000, stageContext: 'capabilities' }
  )
    .then((capabilities) => {
      window.OmniCapabilities = capabilities;
      $('materialFile').accept = capabilities.extensions.join(',');
    })
    .catch(() => {});
  const teaching = document.createElement('select');
  teaching.id = 'teachingMode';
  teaching.setAttribute('aria-label', 'Mode penjelasan tutor');
  teaching.innerHTML =
    '<option value="standard">Penjelasan standar</option><option value="simple">Lebih sederhana</option><option value="detailed">Lengkap</option><option value="steps">Langkah demi langkah</option><option value="analogy">Analogi sehari-hari</option><option value="practice">Contoh soal</option><option value="academic">Akademis</option><option value="core">Ringkasan inti</option><option value="interactive">Tanya jawab</option><option value="exam">Persiapan ujian</option><option value="analysis">Analisis mendalam</option>';
  if (profile.teachingMode) teaching.value = profile.teachingMode;
  workspace.querySelector('.head-actions').append(teaching);
  const quizType = document.createElement('select');
  quizType.id = 'quizQuestionType';
  quizType.setAttribute('aria-label', 'Jenis soal');
  quizType.innerHTML =
    '<option value="multiple">Pilihan ganda</option><option value="truefalse">Benar / salah</option><option value="blanks">Isian singkat</option><option value="ordering">Urutan</option><option value="matching">Pasangan</option>';
  document.querySelector('#quizOptions').prepend(quizType);
  quizType.addEventListener('change', () => { if (activeTab === 'quiz' && !busy && !uploadInFlight) selectTab('quiz'); });
  const optionIds = [
    'summaryStyle',
    'quizDifficulty',
    'quizCount',
    'cardsCount',
    'outputLanguage',
    'targetLanguage',
    'teachingMode',
    'quizQuestionType',
  ];
  try {
    const saved = JSON.parse(
      sessionStorage.getItem('omnilearn-tool-options') || '{}'
    );
    for (const id of optionIds) {
      const control = $(id);
      if (
        control &&
        [...control.options].some((option) => option.value === saved[id])
      )
        control.value = saved[id];
    }
  } catch {}
  if (profile.language && [...$('outputLanguage').options].some(option => option.value === profile.language))
    $('outputLanguage').value = profile.language;
  document.addEventListener('change', (event) => {
    if (!optionIds.includes(event.target.id)) return;
    const values = {};
    for (const id of optionIds) if ($(id)) values[id] = $(id).value;
    try {
      sessionStorage.setItem('omnilearn-tool-options', JSON.stringify(values));
    } catch {
      toast('Pilihan alat belum tersimpan.');
    }
  });
  const publishSnapshot = () => {
    window.OmniAccounts?.changed();
    try {
      sessionStorage.setItem(key, JSON.stringify(sources));
      return true;
    } catch {
      if (durableAvailable) return true;
      toast(
        'Penyimpanan sesi penuh. Ekspor catatan penting sebelum menutup tab.'
      );
      return false;
    }
  };
  const persist = () => {
    unsavedChanges = true;
    if (durableAvailable) saveDurable();
    return publishSnapshot();
  };
  // Keep rejected edits out of session recovery and account sync.
  async function saveSourceFields(source, changes) {
    if (!sources.includes(source)) throw new Error('Sumber tidak lagi tersedia.');
    const previous = {...source};
    for (const [key,value] of Object.entries(changes)) {
      if (value === undefined) delete source[key];
      else source[key] = value;
    }
    try { await saveDurable(); }
    catch (error) {
      for (const key of Object.keys(changes)) {
        if (source[key] !== changes[key]) continue;
        if (Object.hasOwn(previous,key)) source[key] = previous[key];
        else delete source[key];
      }
      throw error;
    }
    publishSnapshot();
  }
  const persistAsync = () => {
    persist();
    return durableAvailable ? durableWrite : Promise.reject(new Error('Belum tersimpan di perangkat. Ekspor cadangan sebelum menutup tab.'));
  };
  const html = escapeHtml;
  function capture() {
    if (!materialText || !materialName) {
      freeChat = chatHistory.slice(-24);
      try {
        sessionStorage.setItem('omnilearn-free-chat', JSON.stringify(freeChat));
      } catch {}
      persist();
      return;
    }
    const id = materialId || (materialId = crypto.randomUUID());
    const existing = sources.find((s) => s.id === id);
    if (existing) {
      existing.chat = chatHistory.slice(-24);
      persist();
      return;
    }
    sources.unshift({
      id,
      name: materialName,
      text: materialText,
      meta: materialMeta || {},
      createdAt: Date.now(),
      version: 1,
      analysisSchema: 'forge-1',
      notes: '',
      subject: profile.subject || '',
    });
    persist();
  }
  function sourceRequest() {
    const source = sources.find((source) => source.id === materialId);
    return {
      sourceVersion: source?.version || 1,
      sourcePartial: Boolean(
        source?.meta?.truncated || source?.meta?.partialRead
      ),
      acceptPartial: source?.acceptPartial === true,
    };
  }
  async function ensureAnalysis(signal,context) {
    const source = sources.find((source) => source.id === materialId);
    if (!source) throw new Error('Pilih materi terlebih dahulu.');
    if (!source.text?.trim()) throw new Error('Tinjau teks sumber sebelum meminta analisis.');
    if (sourceRequest().sourcePartial && !source.acceptPartial)
      throw new Error('Periksa teks sebagian di Analisis & bukti atau revisi teks sumber terlebih dahulu.');
    const version = source.version;
    const language = $('outputLanguage').value;
    // The server may have restarted since the local blueprint was saved. Always
    // confirm its hash/version in the server cache before starting a second task.
    const result = await safeRequestJson(
      '/api/source/analyze',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          materialId: source.id,
          material: context?.material ?? source.text,
          ...context?.fields,
          outputLanguage: language,
          ...sourceRequest(),
        }),
      },
      {
        timeoutMs: 65000,
        stageContext: 'source-analysis',
        externalSignal: signal,
      }
    );
    if (!sources.includes(source) || source.version !== version || source.id !== materialId)
      throw new Error(
        'Materi berubah selama analisis. Ulangi dari sumber aktif.'
      );
    signal?.throwIfAborted();
    // Only full-document evidence belongs in the source review panel.
    if (context?.fields.chapterId) return result.blueprint;
    source.blueprint = result.blueprint;
    source.blueprintLanguage = language;
    persist();
    return result.blueprint;
  }
  async function record(event) {
    const { recordActivity } = await activityAPI;
    activity = recordActivity(activity, event);
    persist();
    try {
      sessionStorage.setItem('omnilearn-activity', JSON.stringify(activity));
    } catch {
      toast('Statistik sesi belum bisa disimpan.');
    }
  }
  function renderDeck(cards,entry) {
    if (!window.OmniWorkbench) return false;
    const source = sources.find(s=>s.id===materialId);
    const owner = entry?.deck ? entry : source || {};
    const scope = entry ? getTabCacheKey('cards').replace(/^ai4-v\d+\|/, '') : materialId;
    window.OmniWorkbench.installFlashcards(toolOutput, {
      cards:owner.deck || cards, reviews:owner.reviews || {}, session:owner.reviewSession,
      onSessionChange(session) { owner.reviewSession = session; persist(); },
      onCardsChange(updated) { owner.deck = updated; persist(); },
      onReview(updated, meta) {
        owner.reviews = updated;
        persist();
        if (meta?.type === 'grade')
          record({
            id: `review:${scope}:${meta.review.reviewedAt}:${meta.card.front}`,
            type: 'review',
            topic: materialName,
          });
      },
    });
    return true;
  }
  window.OmniProduct = {
    validStudyOutput,
    studyContext: task => studyContext(sources.find(s=>s.id===materialId),task),
    openDueDeck(id) {
      const source = sources.find(s=>s.id===id);
      const deck = reviewDecks(source).find(item=>item.deck.some(card=>{
        const review = item.reviews?.[JSON.stringify([card.front,card.back])];
        return !review || review.dueAt <= Date.now();
      }));
      if (!deck || !selectSource(id)) return;
      source.studyScope = deck.chapterId ? 'chapter' : 'document';
      if (deck.chapterId) source.activeChapter = deck.chapterId;
      if (deck.settings) {
        $('cardsCount').value = deck.settings.count;
        $('outputLanguage').value = deck.settings.outputLanguage;
      }
      persist();
      navigate('cards');
    },
    lessonTitle,
    lessonChapter,
    getSource: id => sources.find(source => source.id === id),
    openTranscript: () => navigate('transcript'),
    selectSource,
    updateDashboard(mutator) {
      const state = { sources, profile, activity };
      mutator(state);
      activity = state.activity;
      return persistAsync();
    },
    async renameLesson(id, title) {
      const source=sources.find(item=>item.id===id);
      const {saveLessonTitle}=await import('/lesson-label.js');
      const savedTitle = await saveLessonTitle(source,title,() => saveDurable());
      publishSnapshot();
      renderMaterialBadgeAndSidebar();
      return savedTitle;
    },
    persistAsync,
    saveSourceFields,
    storageStatus: () => ({pendingWrites, unsavedChanges}),
    openRecorder(button) { return recordAudio(button); },
    mountDashboardChat(host) {
      host.append(chatMessages, chatFeedback, $('chatRequestActions'));
      refreshChatControls();
    },
    refreshChatControls,
    getChatScope() { return chatScope === 'document' && sources.some(s => s.id === materialId) ? 'document' : 'general'; },
    setChatScope(scope) {
      if (!['general','document'].includes(scope) || busy || uploadInFlight) return false;
      if (scope === 'document' && !sources.some(s => s.id === materialId)) return false;
      capture();
      chatScope = scope;
      saveSessionState();
      cancelActiveStudyRequest(); materialVersion++;
      $('retryChat').hidden = true;
      renderChatHistory(scope === 'general' ? freeChat : chatHistory);
      document.body.dataset.chatScope = scope;
      if (current === 'home') {
        document.querySelectorAll('.chat-scope [data-chat-scope]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.chatScope === scope)));
      } else if (current === 'chat') {
        const source = sources.find(s => s.id === materialId);
        studyShell.update('chat', source, source ? lessonTitle(source) : '', window.OmniProduct);
      }
      return true;
    },
    chatRequestContext() {
      const scope = window.OmniProduct.getChatScope();
      const source = scope === 'document' ? sources.find(s => s.id === materialId) : null;
      const chapter = source?.studyScope === 'document' ? null : lessonChapter(source);
      return {
        scope, history: (source ? chatHistory : freeChat).slice(-24),
        material: source?.text || '', materialId: source?.id || '',
        materialName: source ? lessonTitle(source) : '',
        ...(source ? sourceRequest() : {sourceVersion: undefined, sourcePartial: false, acceptPartial: false}),
        chapterId: chapter?.id,
        chapterRevision: chapter ? chapter.studyRevision || 1 : undefined,
        learningContext: source ? window.OmniProduct.context() : {chapter:null},
      };
    },
    commitChatExchange(message, answer, chapterId) {
      const exchange = [{role:'user',content:message},{role:'assistant',content:answer,chapterId}];
      if (window.OmniProduct.getChatScope() === 'general') {
        freeChat = [...freeChat, ...exchange].slice(-24);
        if (!materialText.trim()) { chatHistory = freeChat; saveSessionState(); }
        try { sessionStorage.setItem('omnilearn-free-chat', JSON.stringify(freeChat)); } catch {}
        persist();
      } else {
        chatHistory.push(...exchange); saveSessionState(); capture();
      }
    },
    clearVisibleChat() {
      if (window.OmniProduct.getChatScope() === 'general') {
        freeChat = [];
        try { sessionStorage.setItem('omnilearn-free-chat','[]'); } catch {}
        if (!materialText.trim()) chatHistory = [];
      } else {
        const source = sources.find(s => s.id === materialId);
        if (source) source.chat = [];
        chatHistory = [];
      }
      chatMessages.replaceChildren(); lastOutput = ''; lastOutputHtml = '';
      saveSessionState(); persist();
    },
    async submitDashboardChat(message) {
      if (busy || uploadInFlight) return { ok: false };
      if (isConceptMapCommand(message)) navigate('chat');
      chatInput.value = message;
      const answered = await sendChat();
      // sendChat handles failures internally; a resolved promise alone does not
      // mean that Gemini answered. Only clear the Home draft after a saved reply.
      return { ok: answered === true };
    },
    capture,
    record,
    persist,
    renderDeck,
    navigate,
    snapshot: () => structuredClone(snapshot()),
    pendingTasks: () => structuredClone(pendingTasks),
    removeTask(id) {
      pendingTasks = pendingTasks.filter((task) => task.id !== id);
      persist();
    },
    clearDeferredTask(route, body) {
      const { material, history, learningContext, ...clean } = body;
      const key = JSON.stringify([route, clean]);
      const task = pendingTasks.find(task => task.key === key);
      if (task) window.OmniProduct.removeTask(task.id);
    },
    deferTask(route, body, error) {
      if (
        error?.isCancelled ||
        error?.status === 400 ||
        error?.status === 413 ||
        error?.status === 422 ||
        !['/api/chat', '/api/study'].includes(route)
      )
        return;
      const { material, history, learningContext, ...clean } = body;
      const key = JSON.stringify([route, clean]);
      const previousTask = pendingTasks.find(task => task.key === key);
      if (previousTask) {
        previousTask.retryAt = Number.isFinite(error?.retryAt) ? error.retryAt : null;
        previousTask.failureKind = error?.failureKind || null;
        previousTask.error = String(error?.message || 'Permintaan belum selesai').slice(0, 1000);
        persist();
      } else {
        pendingTasks.push({
          id: crypto.randomUUID(),
          key,
          route,
          body: clean,
          createdAt: Date.now(),
          retryAt: Number.isFinite(error?.retryAt) ? error.retryAt : null,
          failureKind: error?.failureKind || null,
          error: String(error?.message || 'Permintaan belum selesai').slice(
            0,
            1000
          ),
        });
        persist();
      }
    },
    async retryTask(id) {
      if (busy || uploadInFlight) return;
      const task = pendingTasks.find((task) => task.id === id);
      if (!task) return;
      if (task.retryAt > Date.now())
        throw new Error('Tunggu hingga ' + new Date(task.retryAt).toLocaleString('id-ID') + ' sebelum mencoba kembali.');
      const source = sources.find((s) => s.id === task.body.materialId);
      if (
        task.body.materialId &&
        (!source || source.version !== (task.body.sourceVersion || 1))
      )
        throw new Error(
          'Versi sumber berubah. Pulihkan versi yang sesuai atau buat permintaan baru.'
        );
      if (source) {
        if (task.body.chapterId && !source.journey?.chapters?.some(c => c.id === task.body.chapterId &&
            (!task.body.chapterRevision || (c.studyRevision || 1) === task.body.chapterRevision)))
          throw new Error('Bab berubah. Buka kembali materi dan buat pertanyaan baru.');
        if (!selectSource(source.id)) return;
        if (task.body.chapterId) {
          source.activeChapter = task.body.chapterId;
          source.studyScope = 'chapter';
        }
        if (task.route === '/api/study') source.studyScope = task.body.chapterId ? 'chapter' : 'document';
      }
      else {
        capture();
        materialText = '';
        materialName = '';
        materialId = '';
        materialMeta = null;
        chatHistory = freeChat;
        renderChatHistory(chatHistory);
        window.OmniProductSourceChange?.();
        saveSessionState();
      }
      for (const [field, id] of [
        ['summaryStyle', 'summaryStyle'],
        ['difficulty', 'quizDifficulty'],
        ['questionType', 'quizQuestionType'],
        ['outputLanguage', 'outputLanguage'],
        ['targetLanguage', 'targetLanguage'],
      ])
        if (task.body[field] && $(id)) $(id).value = task.body[field];
      if (task.body.count && ['cards','quiz'].includes(task.body.task))
        $(task.body.task === 'cards' ? 'cardsCount' : 'quizCount').value =
          task.body.count;
      if (task.route === '/api/chat' || !source) chatInput.value = task.body.message || task.body.topic || '';
      if (task.route === '/api/chat') {
        navigate('chat');
        if (await sendChat() && pendingTasks.includes(task)) window.OmniProduct.removeTask(id);
      } else {
        navigate(task.body.task);
        if (await runTool(task.body.task,source ? '' : task.body.topic,true) && pendingTasks.includes(task))
          window.OmniProduct.removeTask(id);
      }
    },
    addSource(input) {
      capture();
      const source = {
        id: crypto.randomUUID(),
        name: input.name,
        text: input.text,
        meta: input.meta || {},
        version: 1,
        createdAt: Date.now(),
        notes: '',
        subject: profile.subject || '',
        analysisSchema: 'forge-1',
      };
      sources.unshift(source);
      selectSource(source.id);
      persist();
      return source;
    },
    async saveChatLesson(lesson, conversation, context) {
      const original = context.scope === 'document' ? sources.find(item => item.id === context.materialId) : null;
      if (context.scope === 'document' && (!original || original.version !== context.sourceVersion || original.text !== context.material)) {
        throw new Error('Sumber berubah. Buka percakapan di sumber terbaru dan susun lagi.');
      }
      if (!durableAvailable) throw new Error('Penyimpanan perangkat belum tersedia untuk Catatan.');
      const source = {
        id: crypto.randomUUID(), name: lesson.title, lessonTitle: lesson.title,
        text: original ? original.text : conversation, journey: lesson, version: 1,
        createdAt: Date.now(), notes: '', subject: original?.subject || profile.subject || '',
        analysisSchema: 'forge-1', acceptPartial: original?.acceptPartial === true,
        meta: {
          origin: original ? 'tutor-source' : 'tutor-general',
          ...(original ? {
            parentSourceId: original.id, parentSourceVersion: original.version,
            parentChapterId: context.chapterId,
            partialRead: Boolean(original.meta?.partialRead || original.meta?.truncated),
          } : {}),
        },
      };
      sources.unshift(source);
      try { await persistAsync(); }
      catch (error) {
        sources = sources.filter(item => item.id !== source.id);
        try { sessionStorage.setItem(key, JSON.stringify(sources)); } catch {}
        throw error;
      }
      return source;
    },
    async stageUpload(file, id) {
      if (!durableAvailable) throw new Error('Penyimpanan perangkat tidak tersedia. Aktifkan penyimpanan sebelum mengunggah.');
      const existing = sources.find(source => source.id === id);
      if (existing) {
        if (existing.version !== 1 || existing.meta.uploadState === 'completed')
          throw new Error('Sumber sudah diperbarui.');
        return;
      }
      const source = {id,name:file.name,text:'',version:1,hasOriginal:true,
        meta:{uploadState:'queued',fileSize:file.size,mimeType:file.type || 'application/octet-stream',lastModified:file.lastModified},
        createdAt:Date.now(),notes:'',subject:profile.subject || '',analysisSchema:'forge-1'};
      sources.unshift(source);
      try { await saveDurable({key:id + ':1',file}); }
      catch (error) {
        sources = sources.filter(item => item !== source);
        throw error;
      }
      publishSnapshot();
    },
    async uploadState(id, state, error = '') {
      const source = sources.find(source => source.id === id);
      if (!source || source.meta.uploadState === 'completed') return;
      source.meta.uploadState = state;
      source.meta.uploadError = String(error).slice(0,1000);
      await persistAsync();
    },
    async finishUpload(id, data) {
      const source = sources.find(source => source.id === id);
      if (!source) throw new Error('Sumber unggahan tidak ditemukan.');
      if (source.version !== 1 || source.meta.uploadState === 'completed')
        throw new Error('Versi sumber berubah. Hasil lama tidak diterapkan.');
      const {text,filename,materialId:serverMaterialId,...meta} = data;
      if (typeof text !== 'string' || !text.trim()) throw new Error('Tidak ada teks yang dapat diekstrak. File asli tetap tersedia.');
      await saveSourceFields(source, {
        text:text.slice(0,50000),
        meta:{...source.meta,...meta,serverMaterialId,uploadState:'completed',uploadError:''},
      });
      if (source.id === materialId) {
        materialText = source.text;
        materialMeta = source.meta;
        saveSessionState();
        renderMaterialBadgeAndSidebar();
      }
      return source;
    },
    async importLibrary(next, files) {
      if (busy || uploadInFlight)
        throw new Error('Tunggu proses saat ini sebelum mengubah pustaka.');
      setBusy(true);
      try {
        const { validateLibrary } = await import('/backup-format.js');
        next = validateLibrary(next);
        await window.OmniLocalLibrary.importData(
          { ...next, clearedAt: libraryEpoch },
          files
        );
      } finally {
        setBusy(false);
      }
      sources = next.sources;
      profile = next.profile || profile;
      activity = next.activity || activity;
      stickyNotes = next.stickyNotes || stickyNotes;
      freeChat = next.freeChat || [];
      pendingTasks = next.pendingTasks || [];
      if (typeof next.freeNote === 'string')
        sessionStorage.setItem('omnilearn-free-note', next.freeNote);
      if (sources.some((s) => s.id === materialId))
        selectSource(materialId, true);
      else {
        materialText = '';
        materialName = '';
        materialId = '';
        materialMeta = null;
        chatHistory = freeChat;
        chatMessages.replaceChildren();
        for (const message of chatHistory)
          addMessage(message.role, message.content);
        window.OmniProductSourceChange?.();
        saveSessionState();
        renderMaterialBadgeAndSidebar();
        persist();
      }
      sourcesView(current === 'learn');
    },
    canApplyCloud: () =>
      ['learn', 'sources'].includes(current) &&
      !busy &&
      !uploadInFlight &&
      !document.querySelector('dialog[open]') &&
      !document.activeElement?.matches('input,textarea,select'),
    saveMapGraph(graph) {
      if (!conceptMapState.originalGenerated) {
        const { originalGenerated, editorGraph, ...original } = conceptMapState;
        conceptMapState.originalGenerated = structuredClone(original);
      }
      conceptMapState.editorGraph = graph;
      const root = graph.nodes.find((n) => n.id === graph.rootId);
      conceptMapState.centralTopic = root.title;
      conceptMapState.summary = root.description;
      const cacheKey = getTabCacheKey('map'),
        entry = tabViewCache.get(cacheKey) || {};
      entry.conceptMapState = conceptMapState;
      entry.markdown = graph.nodes
        .map(
          (n) => `- **${n.title}**${n.description ? ': ' + n.description : ''}`
        )
        .join('\n');
      tabViewCache.set(cacheKey, entry);
      const persisted = window.OmniProduct.saveTool(cacheKey, entry);
      if (persisted === false)
        throw new Error(
          'Mindmap belum tersimpan. Ekspor JSON untuk mencadangkannya.'
        );
      lastOutput = entry.markdown;
      lastOutputHtml = renderMarkdownToSafeHtml(lastOutput);
      renderInteractiveConceptMap();
      return durableAvailable ? durableWrite : Promise.resolve();
    },
    ensureAnalysis,
    sourceRequest,
    async saveOriginal(file) {
      const source = sources.find((source) => source.id === materialId);
      if (!source || !durableAvailable) return;
      try {
        await window.OmniLocalLibrary.saveFile(source.id, source.version, file);
        source.hasOriginal = true;
        await persistAsync();
      } catch {
        toast(
          'Teks tersimpan; file asli belum tersimpan. Periksa kapasitas perangkat.'
        );
      }
    },
    getCurrentSource: () => sources.find((s) => s.id === materialId),
    currentQuiz() {
      const entry = window.OmniProduct.getSavedTool(getTabCacheKey('quiz'));
      return entry?.quizState || entry?.quizV4;
    },
    getSavedTool(cacheKey) {
      return sources.find((s) => s.id === materialId)?.generated?.[
        cacheKey.replace(/^ai4-v\d+\|/, '')
      ];
    },
    saveTool(cacheKey, entry) {
      const source = sources.find((s) => s.id === materialId);
      if (source) {
        source.generated ||= {};
        if (!entry.studyScope) Object.assign(entry,studyContext(source,'map').fields);
        source.generated[cacheKey.replace(/^ai4-v\d+\|/, '')] = entry;
        return persist();
      }
    },
    context() {
      const source = sources.find((s) => s.id === materialId);
      const chapter = source?.studyScope === 'document' ? null : lessonChapter(source);
      return {
        profile: {education: profile.education, subject: profile.subject, goal: profile.goal},
        chapter: chapter
          ? { title: chapter.title, explanation: chapter.explanation }
          : null,
      };
    },
  };
  if (materialText && !sources.some((source) => source.id === materialId))
    capture();
  function selectSource(id, force = false) {
    const source = sources.find((s) => s.id === id);
    if (!source) return false;
    if (materialId !== id || force) interruptTool();
    if (busy || uploadInFlight) return false;
    if (materialId === id && !force) {
      return chatScope === 'document' || window.OmniProduct.setChatScope('document');
    }
    chatScope = 'document';
    const previous = sources.find((s) => s.id === materialId);
    if (chatRetry && chatInput.value === chatRetry.message) chatInput.value = '';
    chatRetry = null;
    if (previous && previous.id !== source.id)
      previous.chat = chatHistory.slice(-24);
    cancelActiveStudyRequest();
    materialVersion++;
    tabViewCache.clear();
    toolOutput.replaceChildren();
    $('retryChat').hidden = true;
    materialText = source.text;
    materialName = source.name;
    materialId = source.id;
    materialMeta = source.meta;
    chatHistory = Array.isArray(source.chat) ? source.chat : [];
    renderChatHistory(chatHistory);
    lastOutput = '';
    lastOutputHtml = '';
    window.OmniProductSourceChange?.();
    saveSessionState();
    renderMaterialBadgeAndSidebar();
    source.lastOpenedAt = Date.now();
    persist();
    return true;
  }
  function sourceCards(query = '') {
    const type = panel.querySelector('#sourceType')?.value || 'all';
    const subject = panel.querySelector('#sourceSubject')?.value || 'all';
    const sort = panel.querySelector('#sourceSort')?.value || 'newest';
    const kind = (s) =>
      s.meta?.extractionMode?.includes('audio')
        ? 'audio'
        : s.meta?.extractionMode?.includes('video')
          ? 'video'
          : s.meta?.extractionMode?.includes('transcript') || s.meta?.extractionMode === 'authorized-youtube-captions'
            ? 'transcript'
            : 'document';
    const list = sources
      .filter(
        (s) =>
          [lessonTitle(s), s.name, s.subject || ''].some(value => value.toLowerCase().includes(query.toLowerCase())) &&
          (type === 'all' || kind(s) === type) &&
          (subject === 'all' || s.subject === subject)
      )
      .sort((a, b) =>
        sort === 'title'
          ? lessonTitle(a).localeCompare(lessonTitle(b), 'id')
          : sort === 'oldest'
            ? a.createdAt - b.createdAt
            : sort === 'subject'
              ? (a.subject || '').localeCompare(b.subject || '')
              : b.createdAt - a.createdAt
      );
    if (!list.length && sources.length)
      return '<p class="source-empty" role="status">Tidak ada materi yang cocok. Ubah pencarian atau filter.</p>';
    if (!list.length)
      return '<div class="empty-panel"><div><h3>Mulai dari satu materi.</h3><p>Upload dokumen atau tempel transkrip. Semua alat belajar memakai sumber yang kamu pilih.</p><button class="primary" data-upload>＋ Tambah sumber</button></div><img src="/mascot.svg" width="140" height="140" alt="Maskot OmniLearn"></div>';
    return `<div class="source-grid">${list.map((s) => {
      const sourceId = html(s.id);
      const hasChapters = Boolean(s.journey?.chapters?.length);
      const canStudy = hasChapters || s.text.trim();
      return `<article class="source-card">
        <div class="source-card-kicker"><span>${{ audio: 'Audio', video: 'Video', transcript: 'Transkrip', document: 'Dokumen' }[kind(s)]}</span><span>${html(s.subject || 'Tanpa pelajaran')}</span></div>
        <h3>${html(lessonTitle(s))}</h3>
        <p>${Number(s.meta?.pageCount || 1)} bagian · ${s.text.length.toLocaleString('id-ID')} karakter<br>${new Date(s.createdAt).toLocaleDateString('id-ID')}</p>
        <p class="subject-tag">${s.meta?.uploadState && s.meta.uploadState !== 'completed' ? 'Ekstraksi belum selesai; file asli tersimpan jika tersedia' : s.meta?.partialRead || s.meta?.truncated ? 'Teks sebagian; periksa sumber asli' : 'Teks siap dipakai'}</p>
        <details class="source-original"><summary>Sumber asli</summary><p>${html(s.name)}</p><div class="panel-actions"><button data-source="${sourceId}" data-action="preview">Pratinjau</button><button data-source="${sourceId}" data-action="download">Unduh teks</button></div></details>
        <div class="panel-actions">
          ${canStudy ? `<button data-source="${sourceId}" data-action="journey">${hasChapters ? 'Baca materi' : 'Susun bab'}</button>` : ''}
          <button data-source="${sourceId}" data-action="chat">Buka tutor</button>
          <button data-source="${sourceId}" data-action="rename">Ubah judul</button>
        </div>
        <details class="source-card-tools"><summary>Alat belajar &amp; kelola</summary><div class="panel-actions"><button data-source="${sourceId}" data-action="summary">Ringkas</button><button data-source="${sourceId}" data-action="quiz">Kuis</button><button data-source="${sourceId}" data-action="cards">Kartu</button><button data-source="${sourceId}" data-action="map">Mindmap</button><button data-source="${sourceId}" data-action="delete">Hapus</button></div></details>
      </article>`;
    }).join('')}</div>`;
  }
  function sourcesView(home = false, query = '') {
    panel.innerHTML = window.OmniHtml.sanitize(`<h1>${home ? 'Mau belajar apa hari ini?' : 'Pustaka sumbermu'}</h1><p>Dokumen dan transkrip tersimpan di perangkat ini.</p><section class="source-inventory" aria-labelledby="sourceInventoryHeading"><h2 id="sourceInventoryHeading">Sumber tersimpan</h2><div id="sourceResults">${sourceCards(query)}</div></section><div class="panel-actions"><button data-explorer>Jelajahi bidang ilmu</button><button data-free-chat data-open="chat">Tanya tanpa dokumen</button></div>`);
    const intro = panel.querySelector('h1');
    const active = sources.find((source) => source.id === materialId);
    const sourceControls = document.createElement('section');
    sourceControls.className = 'source-intelligence-controls';
    const caption = document.createElement('h2');
    caption.textContent = active
      ? `${lessonTitle(active)} · versi ${active.version}`
      : 'Cadangan pustaka';
    const actions = document.createElement('div');
    actions.className = 'panel-actions';
    sourceControls.append(caption, actions);
    const add = (label, action) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = action;
      actions.append(button);
    };
    const api = {
      persist,
      ensureAnalysis,
      async restore(source, version) {
        if (busy || uploadInFlight) throw new Error('Tunggu proses saat ini.');
        const next = window.OmniBackup.restoredSource(source, version),
          current = snapshot(),
          files = [];
        if (next.hasOriginal) {
          const file = await window.OmniLocalLibrary.readFile(
            source.id,
            version.version
          );
          if (file)
            files.push({ sourceId: source.id, version: next.version, file });
          else next.hasOriginal = false;
        }
        current.sources = current.sources.map((s) =>
          s.id === source.id ? next : s
        );
        await window.OmniProduct.importLibrary(current, files);
      },
      async revise(source, text) {
        if (busy || uploadInFlight)
          throw new Error('Tunggu proses yang sedang berlangsung.');
        const { versions = [], ...old } = source;
        const truncated = !!source.meta?.truncated;
        const partialRead = truncated || /\[(?:unclear|unreadable(?: page)?|halaman kosong atau teks tidak terbaca)\]|�/i.test(text);
        const meta = {
          ...source.meta,
          partialRead,
          partialReadNotice: truncated ? 'Teks asli terpotong. Periksa revisi dan file asli.' :
            partialRead ? 'Teks revisi masih memuat bagian tidak terbaca.' : null,
          truncated,
          pageQuality: [],
          characters: text.length,
          extractionMode: 'user-revised-text',
          ...(source.meta?.uploadState ? {uploadState: 'completed', uploadError: ''} : {}),
        };
        const changes = {
          versions:[...versions,{...structuredClone(old),archivedAt:Date.now()}],
          text,meta,version:source.version + 1,updatedAt:Date.now(),generated:{},chat:[],
        };
        for (const field of [
          'blueprint',
          'blueprintLanguage',
          'acceptPartial',
          'journey',
          'journeyOriginal',
          'practiceDrafts',
          'chapterDrafts',
          'chapterWork',
          'studyScope',
          'reviewSession',
          'podcastText',
          'activeChapter',
          'completedChapters',
          'deck',
          'reviews',
          'hasOriginal',
        ])
          changes[field] = undefined;
        await saveSourceFields(source, changes);
        selectSource(source.id, true);
        sourcesView(current === 'learn');
      },
    };
    if (active) {
      add('Analisis & bukti', () =>
        window.OmniSourceTools.showAnalysis(active, api)
      );
      add('Revisi teks sumber', () =>
        window.OmniSourceTools.editSource(active, api)
      );
      add('Arsip versi', () => window.OmniSourceTools.history(active, api));
      const attachmentVersion = active.hasOriginal
        ? active.version
        : active.versions?.findLast(version => version.hasOriginal)?.version;
      if (attachmentVersion)
        add('Unduh file asli', async () => {
          const file = await window.OmniLocalLibrary.readFile(
            active.id,
            attachmentVersion
          );
          if (!file) {
            toast('File asli tidak tersedia di perangkat ini.');
            return;
          }
          const url = URL.createObjectURL(file),
            a = document.createElement('a');
          a.href = url;
          a.download = file.name || active.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
    }
    add('Ekspor cadangan JSON', () =>
      window.OmniSourceTools.exportJson(snapshot(), 'omnilearn-library.json')
    );
    add('Cadangkan / impor ZIP', () =>
      window.OmniBackup.open(window.OmniProduct)
    );
    if (active)
      add('Mindmap manual', () => {
        conceptMapState = structuredClone(
          window.OmniProduct.getSavedTool(getTabCacheKey('map'))
            ?.conceptMapState || {
            centralTopic: studyContext(active,'map').title || lessonTitle(active),
            summary: '',
            branches: [],
            relationships: [],
          }
        );
        window.OmniMapWorkspace.open(conceptMapState, (graph) => {
          const saved = window.OmniProduct.saveMapGraph(graph);
          navigate('map');
          return saved;
        });
      });
    const privacy = document.createElement('p');
    privacy.textContent = durableAvailable
      ? 'Pustaka disimpan di browser perangkat ini, termasuk file asli yang berhasil disimpan. Ekspor cadangan secara berkala. File asli diunduh terpisah dari JSON. Hapus data melalui Pengaturan.'
      : 'Penyimpanan perangkat tidak tersedia. Data hanya sementara di tab ini; ekspor cadangan sebelum menutup.';
    sourceControls.append(privacy);
    const management=document.createElement('details');
    management.className='source-management';
    const managementLabel=document.createElement('summary');
    managementLabel.textContent='Teks sumber, versi & cadangan';
    management.append(managementLabel,sourceControls);
    const inventory = panel.querySelector('.source-inventory');
    inventory.after(management);
    if (home) {
      const hour = Number(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: 'numeric',
          hour12: false,
        }).format(Date.now())
      );
      intro.textContent = `Selamat ${hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam'}${profile.name ? ', ' + profile.name : ''}. Mau belajar apa?`;
    }
    const hub = document.createElement('section');
    hub.className = 'source-import-actions panel-actions';
    hub.setAttribute('aria-label', 'Tambahkan sumber belajar');
    hub.innerHTML = '<button type="button" class="primary" data-input-kind="document">Unggah dokumen</button><button type="button" data-input-kind="audio">Unggah audio</button><button type="button" data-input-kind="video">Unggah video</button><button type="button" data-input-kind="youtube">YouTube &amp; transkrip</button><button type="button" data-record-audio>Rekam audio</button><span role="status" id="recordStatus"></span>';
    inventory.before(hub);
    const filters = document.createElement('div');
    filters.className = 'source-filters';
    filters.innerHTML = window.OmniHtml.sanitize(`<select id="sourceType" aria-label="Filter tipe sumber"><option value="all">Semua tipe</option><option value="document">Dokumen</option><option value="audio">Audio</option><option value="video">Video</option><option value="transcript">Transkrip</option></select><select id="sourceSubject" aria-label="Filter mata pelajaran"><option value="all">Semua pelajaran</option>${[...new Set(sources.map((s) => s.subject).filter(Boolean))].map((s) => `<option>${html(s)}</option>`).join('')}</select><select id="sourceSort" aria-label="Urutkan sumber"><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="title">Judul A–Z</option><option value="subject">Mata pelajaran</option></select>`);
    panel.querySelector('#sourceResults').before(filters);
    filters.onchange = () =>
      (panel.querySelector('#sourceResults').innerHTML = window.OmniHtml.sanitize(sourceCards(
        top.querySelector('#sourceSearch').value
      )));
    if (home) {
      const stats = document.createElement('div');
      stats.className = 'learning-stats';
      hub.before(stats);
      activityAPI.then(({ activitySummary }) => {
        if (!stats.isConnected) return;
        const summary = activitySummary(activity);
        stats.innerHTML = window.OmniHtml.sanitize(summary.xp
          ? `<div class="learning-stat"><strong>${summary.xp}</strong><span>XP dari aktivitas tercatat</span></div><div class="learning-stat"><strong>${summary.level}</strong><span>Level belajar</span></div><div class="learning-stat"><strong>${summary.streak}</strong><span>Hari berurutan (WIB)</span></div><div class="learning-stat"><strong>${summary.accuracy ?? '—'}%</strong><span>Akurasi ${summary.answered} jawaban</span></div>`
          : '<p>Belum ada aktivitas belajar tercatat. Mulai dari satu sumber; progres akan muncul dari latihan dan bab yang kamu selesaikan.</p>');
        if (summary.weakTopics.length) {
          const weak = document.createElement('div');
          weak.className = 'source-card';
          weak.innerHTML =
            window.OmniHtml.sanitize('<h3>Materi yang perlu diulang</h3>' +
            summary.weakTopics
              .map(
                (item) =>
                  `<p>${html(item.topic)} · ${item.count} jawaban keliru</p>`
              )
              .join(''));
          stats.after(weak);
        }
      });
    }
  }
  function studyDraft(source, context) {
    if (!context.fields.chapterId) return source;
    const work = source.chapterWork ||= {};
    return work['chapter:'+context.fields.chapterId] ||= {};
  }
  function scopedOutput() {
    return ['summary','quiz','cards','map']
      .map(task=>window.OmniProduct.getSavedTool(getTabCacheKey(task)))
      .filter(entry=>entry?.markdown)
      .sort((a,b)=>(b.generatedAt || 0)-(a.generatedAt || 0))[0]?.markdown || '';
  }
  function notesView() {
    const source = sources.find((s) => s.id === materialId);
    const context = studyContext(source,'note-editor');
    const draft = studyDraft(source,context);
    if (window.OmniWorkbench) {
      let value = draft?.notes || '';
      try {
        if (!source)
          value = sessionStorage.getItem('omnilearn-free-note') || '';
      } catch {}
      window.OmniWorkbench.installNotes(panel, {
        value,
        sourceName: source ? [lessonTitle(source),context.title].filter(Boolean).join(' · ') : 'Catatan bebas',
        storageLabel: durableAvailable
          ? 'Tersimpan di browser perangkat ini.'
          : 'Tersimpan sementara di tab ini.',
        async onSave(value) {
          if (source) {
            draft.notes = value;
            if (!persist())
              throw new Error(
                'Penyimpanan penuh; ekspor catatan untuk menyimpannya.'
              );
          } else
            try {
              sessionStorage.setItem('omnilearn-free-note', value);
            } catch {
              throw new Error('Ekspor catatan; penyimpanan penuh.');
            }
          if (!source) persist();
          if (durableAvailable) await durableWrite;
        },
        onAssist(action, value) {
          if (!window.OmniProduct.setChatScope(source ? 'document' : 'general')) return;
          const instruction =
            {
              summarize: 'Ringkas catatan ini',
              clarify: 'Perjelas catatan ini dengan bahasa sederhana',
              questions: 'Buat pertanyaan latihan dari catatan ini',
            }[action] || 'Bantu jelaskan catatan ini';
          chatInput.value = `${instruction}: ${value.slice(0, 6000)}`;
          navigate('chat');
          chatInput.focus();
        },
      });
      return;
    }
    panel.innerHTML = window.OmniHtml.sanitize(`<span class="handwriting">tulis dengan bahasamu sendiri</span><h1>Catatan belajarmu</h1><p>${html(source ? lessonTitle(source) : 'Catatan bebas dalam sesi ini')}</p><div class="panel-actions"><button data-fill-note>Ambil hasil AI terakhir</button><button data-export-note>Ekspor .txt</button><button data-open="summary">Buat ringkasan AI ↗</button></div><textarea id="noteEditor" aria-label="Editor catatan" placeholder="Tulis atau tempel catatan di sini…"></textarea><p class="note-status" id="noteStatus">Tersimpan dalam sesi tab ini.</p>`);
    const editor = panel.querySelector('#noteEditor');
    try {
      editor.value =
        source ? draft.notes || '' : sessionStorage.getItem('omnilearn-free-note') || '';
    } catch {}
    editor.addEventListener('input', () => {
      if (source) {
        draft.notes = editor.value;
        persist();
      } else
        try {
          sessionStorage.setItem('omnilearn-free-note', editor.value);
        } catch {
          panel.querySelector('#noteStatus').textContent =
            'Penyimpanan penuh. Ekspor catatan untuk menyimpannya.';
        }
    });
  }
  function transcriptView() {
    let subtitleSegments = [],
      subtitleText = '';
    panel.innerHTML =
      '<h1>Tambahkan transkrip</h1><p>Tempel transkrip milikmu atau caption yang boleh kamu gunakan. Tautan disimpan sebagai referensi; aplikasi tidak mengambil video atau caption otomatis.</p><form class="transcript-form"><label>Judul materi<input name="title" maxlength="180" required></label><label>Tautan YouTube (opsional)<input name="url" type="url" placeholder="https://www.youtube.com/watch?v=…"></label><label>Isi transkrip<textarea name="text" maxlength="50000" required></textarea></label><div class="panel-actions"><button class="primary" type="submit">Simpan sebagai sumber</button><button type="button" data-open="sources">Batal</button></div><p role="status" id="transcriptError"></p></form>';
    const transcriptForm = panel.querySelector('form'),
      status = panel.querySelector('#transcriptError'),
      automatic = document.createElement('button'),
      subtitle = document.createElement('input');
    automatic.type = 'button';
    automatic.textContent = 'Ambil caption dengan izin';
    automatic.onclick = async () => {
      automatic.disabled = true;
      status.textContent = 'Memeriksa caption yang diizinkan…';
      try {
        const data = await safeRequestJson(
          '/api/youtube/transcript',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: transcriptForm.elements.url.value }),
          },
          { timeoutMs: 50000, stageContext: 'youtube-captions' }
        );
        window.OmniProduct.addSource({
          name: data.title,
          text: data.text.slice(0, 50000),
          meta: {
            sourceUrl: data.url,
            extractionMode: 'authorized-youtube-captions',
            transcriptSegments: data.segments,
            truncated: data.text.length > 50000,
            captionLanguage: data.language,
          },
        });
        navigate('video');
      } catch (error) {
        status.textContent =
          error.message + ' Tempel transkrip atau pilih subtitle di bawah.';
      } finally {
        automatic.disabled = false;
      }
    };
    subtitle.type = 'file';
    subtitle.accept = '.srt,.vtt';
    subtitle.setAttribute('aria-label', 'Impor subtitle');
    subtitle.onchange = async () => {
      try {
        if (!subtitle.files[0]) return;
        const { parseSubtitles } = await import('/transcripts.js');
        subtitleSegments = parseSubtitles(await subtitle.files[0].text());
        subtitleText = subtitleSegments
          .map((s) => `[${s.start.toFixed(3)}s] ${s.text}`)
          .join('\n');
        transcriptForm.elements.text.value = subtitleText.slice(0, 50000);
        if (!transcriptForm.elements.title.value)
          transcriptForm.elements.title.value = subtitle.files[0].name;
        status.textContent = `${subtitleSegments.length} segmen dibaca dari subtitle.`;
      } catch (error) {
        status.textContent = error.message;
      }
    };
    transcriptForm.prepend(automatic, subtitle);
    const saveTranscript = transcriptForm.querySelector('[type=submit]');
    transcriptForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (saveTranscript.disabled || automatic.disabled) return;
      const data = new FormData(transcriptForm);
      const url = data.get('url').trim();
      if (url) {
        try {
          const u = new URL(url);
          if (
            u.protocol !== 'https:' ||
            !['youtube.com', 'www.youtube.com', 'youtu.be'].includes(
              u.hostname
            ) ||
            u.username ||
            u.password
          )
            throw Error();
        } catch {
          status.textContent = 'Gunakan tautan HTTPS YouTube yang valid.';
          return;
        }
      }
      const text = data.get('text').trim();
      const title = data.get('title').trim();
      if (!title || !text) {
        status.textContent = 'Isi judul dan transkrip sebelum menyimpan.';
        return;
      }
      const source = {
        id: 'transcript-' + crypto.randomUUID(),
        name: title,
        text,
        meta: {
          extractionMode: 'user-transcript',
          sourceUrl: url,
          transcriptSegments: text === subtitleText ? subtitleSegments : [],
          pageCount: 1,
        },
        createdAt: Date.now(),
        version: 1,
        analysisSchema: 'forge-1',
        notes: '',
      };
      saveTranscript.disabled = true;
      automatic.disabled = true;
      status.textContent = 'Menyimpan transkrip…';
      sources.unshift(source);
      try {
        await persistAsync();
      } catch {
        sources = sources.filter(item => item.id !== source.id);
        persist();
        status.textContent = 'Transkrip belum tersimpan. Periksa penyimpanan perangkat lalu coba lagi.';
        saveTranscript.disabled = false;
        automatic.disabled = false;
        return;
      }
      toast('Transkrip tersimpan di Sumber.');
      if (!transcriptForm.isConnected) return;
      if (selectSource(source.id)) navigate('sources');
      else {
        status.textContent = 'Transkrip tersimpan. Buka menu Sumber setelah proses berjalan selesai.';
        saveTranscript.hidden = true;
        automatic.disabled = false;
      }
    });
  }
  function settingsView() {
    const capabilities = window.OmniCapabilities;
    const formats =
      capabilities?.extensions?.join(', ').toUpperCase() ||
      'PDF, DOCX, PPTX, XLSX, TXT, PNG, JPEG, MP3, M4A, WAV, WEBM, MP4';
    panel.innerHTML = window.OmniHtml.sanitize(`<header class="master-heading"><div><h1>Pengaturan sesi</h1><p>Sesuaikan tampilan dan cara tutor membantumu.</p></div><button data-open="profile">Profil pelajar</button></header>
      <div class="preferences-layout"><aside><h2>Privasi dan AI</h2><p>Materi dikirim ke Gemini saat diproses. Periksa fakta penting dan gunakan materi yang boleh dibagikan kepada penyedia AI.</p><h3>Format yang tersedia</h3><p>Upload ${formats} hingga ${formatFileSize(window.OmniCapabilities?.maxFileBytes || 15 * 1024 * 1024)}. Caption otomatis memerlukan izin resmi YouTube. Transkrip manual dan SRT/VTT tetap tersedia.</p>
      <h3>Data perangkat</h3><p>Sumber, catatan, dan riwayat tersimpan di browser ini.</p>
      <div class="panel-actions"><button data-open="account">Akun &amp; cloud</button><button data-delete-session>Hapus data perangkat</button></div></aside></div>`);
    const form = document.createElement('form');
    form.className = 'profile-form';
    form.innerHTML = window.OmniHtml.sanitize(`<h2>Preferensi belajar</h2><p>Semua kolom opsional dan disimpan di perangkat ini.</p><label>Nama panggilan<input name="learnerName" maxlength="50" value="${html(profile.name || '')}"></label><label>Jenjang pendidikan<input name="education" maxlength="100" value="${html(profile.education || '')}"></label><label>Mata pelajaran<input name="subject" maxlength="100" value="${html(profile.subject || '')}"></label><label>Target belajar<input name="goal" maxlength="200" value="${html(profile.goal || '')}"></label><label>Mode tutor<select name="teachingMode">${teaching.innerHTML}</select></label><label>Tema<select name="theme" data-theme-select><option value="system">Ikuti sistem</option><option value="light">Terang</option><option value="dark">Gelap</option></select></label><button class="primary">Simpan preferensi</button><p role="status" data-profile-status></p>`);
    panel.querySelector('.preferences-layout').prepend(form);
    form.querySelector('[name=theme]').closest('label').after(window.OmniHtml.fragment('<button type="button" data-theme-setting>Ganti tema</button>'));
    form.elements.teachingMode.value = profile.teachingMode || 'standard';
    form.elements.theme.value = window.OmniTheme?.getPreference() || 'system';
    form.onsubmit = async (event) => {
      event.preventDefault();
      const data = new FormData(form);
      profile = {
        ...profile,
        name: data.get('learnerName').trim(),
        education: data.get('education').trim(),
        subject: data.get('subject').trim(),
        goal: data.get('goal').trim(),
        teachingMode: data.get('teachingMode'),
      };
      let saved = false;
      try {
        sessionStorage.setItem('omnilearn-profile', JSON.stringify(profile));
        saved = true;
      } catch {
        toast('Preferensi belum tersimpan.');
      }
      window.OmniDashboard.updateProfile(profile.name);
      teaching.value = profile.teachingMode;
      teaching.dispatchEvent(new Event('change', { bubbles: true }));
      window.OmniTheme?.setPreference(data.get('theme'));
      const status = form.querySelector('[data-profile-status]');
      status.textContent = 'Menyimpan…';
      try { await persistAsync(); status.textContent = 'Preferensi tersimpan di perangkat.'; }
      catch (error) { status.textContent = 'Belum tersimpan di perangkat. ' + error.message; }
    };
  }
  let disposePodcast = () => {};
  function podcastView() {
    disposePodcast();
    const source = sources.find(s => s.id === materialId);
    const context = studyContext(source,'podcast');
    const draft = studyDraft(source,context);
    panel.innerHTML =
      `<header class="master-heading"><div><h1>Dengarkan catatanmu</h1><p class="podcast-topic"></p></div></header>
      <div class="podcast-layout">
        <section><div class="script-heading"><h2>Naskah podcast</h2><button data-spoken-last>Ambil hasil AI</button></div>
          <textarea id="spokenText" aria-label="Teks yang dibacakan" placeholder="Tempel catatan atau ambil hasil AI terakhir…"></textarea>
          <p class="script-length"></p>
        </section>
        <aside><h2>Audio dari naskah</h2><p>Buat rekaman suara yang bisa kamu unduh.</p>
          <button class="primary" data-generate-audio>Buat audio</button>
          <audio controls data-generated-audio hidden></audio><a data-audio-download hidden>Unduh audio WAV</a>
          <h3>Pratinjau suara</h3><div class="panel-actions"><button data-speak>▶ Baca di perangkat</button><button data-pause>Jeda / lanjut</button><button data-stop>Berhenti</button></div>
          <p id="speechStatus" role="status"></p>
        </aside>
      </div>`;
    panel.querySelector('.podcast-topic').textContent = source ? [lessonTitle(source),context.title].filter(Boolean).join(' · ') : 'Naskah bebas';
    const audio = panel.querySelector('[data-generated-audio]');
    const download = panel.querySelector('[data-audio-download]');
    let audioUrl;
    const speechAbort = new AbortController();
    const cleanup = new MutationObserver(() => { if (!audio.isConnected) disposePodcast(); });
    disposePodcast = () => {
      speechAbort.abort(); audio.pause(); if (audioUrl) URL.revokeObjectURL(audioUrl);
      window.speechSynthesis?.cancel(); cleanup.disconnect();
    };
    cleanup.observe(panel,{childList:true,subtree:true});
    panel
      .querySelector('[data-generate-audio]')
      .addEventListener('click', async (event) => {
        const button = event.currentTarget;
        const text = panel.querySelector('#spokenText').value.trim();
        const status = panel.querySelector('#speechStatus');
        if (!text) {
          status.textContent = 'Masukkan teks terlebih dahulu.';
          return;
        }
        button.disabled = true;
        status.textContent = 'Membuat audio…';
        try {
          const response = await safeRequestJson(
            '/api/speech',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({text,materialId,sourceVersion:source?.version,...context.fields}),
            },
            { timeoutMs: 50000, stageContext: 'speech', externalSignal: speechAbort.signal }
          );
          if (!button.isConnected || speechAbort.signal.aborted || text !== spoken.value.trim() ||
              window.OmniProduct.getCurrentSource() !== source || studyContext(source,'podcast').suffix !== context.suffix) return;
          const bytes = Uint8Array.from(atob(response.audioBase64 || ''), (char) =>
            char.charCodeAt(0)
          );
          if (bytes.length <= 44 || String.fromCharCode(...bytes.slice(0,4)) !== 'RIFF' ||
              String.fromCharCode(...bytes.slice(8,12)) !== 'WAVE') throw new Error('Audio tidak valid. Coba lagi.');
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          audioUrl = URL.createObjectURL(
            new Blob([bytes], { type: response.mimeType || 'audio/wav' })
          );
          audio.src = audioUrl;
          audio.hidden = false;
          download.href = audioUrl;
          download.download = 'omnilearn-audio.wav';
          download.hidden = false;
          status.textContent = 'Audio selesai dibuat.';
        } catch (error) {
          status.textContent =
            error.message || 'Audio gagal dibuat. Coba lagi.';
        } finally {
          button.disabled = false;
        }
      });
    const spoken = panel.querySelector('#spokenText');
    spoken.maxLength = 6000;
    spoken.value = source ? draft.podcastText ?? (draft.notes || scopedOutput() || context.material || source.text).slice(0,6000)
      : profile.freePodcastText || '';
    const length = panel.querySelector('.script-length');
    const showLength = () => {
      length.textContent = spoken.value.length.toLocaleString('id-ID') + ' / 6.000 karakter';
    };
    showLength();
    spoken.oninput = () => {
      showLength();
      audio.pause();
      audio.hidden = download.hidden = true;
      panel.querySelector('#speechStatus').textContent = '';
      if (draft) draft.podcastText = spoken.value;
      else profile.freePodcastText = spoken.value;
      persist();
    };
    if (!('speechSynthesis' in window)) {
      panel.querySelector('#speechStatus').textContent =
        'Text-to-speech tidak tersedia di browser ini.';
      panel
        .querySelectorAll('[data-speak],[data-pause],[data-stop]')
        .forEach((b) => (b.disabled = true));
    }
  }
  let current = 'learn';
  function navigate(view, push = true) {
    interruptTool();
    if (recorder?.state === 'recording') {
      toast('Selesaikan rekaman mikrofon sebelum pindah menu.');
      return;
    }
    // Home/dashboard switching preserves the shared chat request and its DOM anchor.
    if (busy && !uploadInFlight && !['home', 'dashboard'].includes(view)) {
      if(!push) history.replaceState({},'',`/dashboard?view=${encodeURIComponent(current)}`);
      toast('Tunggu proses saat ini selesai.');
      return;
    }
    view=({ujian:'exams',flashcards:'cards',mindmap:'map',update:'updates'})[view] || view;
    if (current === 'podcast') disposePodcast();
    panel.dashboardRenderId = null;
    panel.classList.remove('master-home-mode', 'master-dashboard-mode', 'exam-page', 'page-subjects', 'page-streaks', 'page-profile', 'page-leaderboard', 'page-notes', 'page-pinned', 'page-updates');
    chatHome.after(chatMessages);
    feedbackHome.after(chatFeedback, $('chatRequestActions'));
    if (!views[view] && !tools.has(view)) view = 'dashboard';
    current = view;
    document.body.dataset.appView = view;
    if (!tools.has(view)) delete document.body.dataset.studyTool;
    document.body.classList.toggle('ai-home-view', view === 'home');
    top.querySelector('.workspace-view-label').textContent = views[view]?.[1] || 'Ruang belajar';
    const destination = view === 'home' ? 'dashboard' : 'home';
    homeModeSwitch.replaceChildren(window.OmniHtml.fragment(shellIcon(destination)), views[destination][1]);
    homeModeSwitch.setAttribute('aria-label', view === 'home' ? 'Buka Dashboard' : 'Buka Beranda AI');
    if (push)
      history.pushState({}, '', `/dashboard?view=${encodeURIComponent(view)}`);
    document.querySelectorAll('[data-view]').forEach((a) => {
      a.classList.toggle(
        'active',
        a.dataset.view === view ||
          (view === 'learn' && !!materialId && a.dataset.view === 'journey') ||
          (materialId && (tools.has(view) || ['journey','note-editor'].includes(view)) && a.dataset.view === 'notes')
      );
      if (a.classList.contains('active'))
        a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    setDrawer(false);
    document.body.classList.toggle('has-lesson',!!materialId);
    materialNav.hidden = !materialId || ![...tools,'journey','learn','note-editor','sources','podcast','sticky','video'].includes(view);
    const selected=sources.find(s=>s.id===materialId);
    materialNav.querySelector('[data-view=video]').hidden=!(/video/.test(selected?.meta?.extractionMode || '') || selected?.meta?.youtubeUrl);
    panel.tabIndex=-1;panel.setAttribute('aria-label',views[view]?.[1] || view);
    if (['home', 'dashboard'].includes(view)) window.scrollTo({top:0,left:0,behavior:'instant'});
    workspace.hidden = !tools.has(view);
    panel.hidden = tools.has(view);
    if (push && !panel.hidden) panel.focus({preventScroll:true});
    if (['home','dashboard','notes','subjects','streaks','leaderboard','profile','help','pinned','updates'].includes(view)) {
      return window.OmniDashboard.render(panel, view, window.OmniProduct);
    }
    if (tools.has(view)) {
      studyShell.update(view,selected,selected?lessonTitle(selected):'',window.OmniProduct);
      if (push) workspace.querySelector('.study-title')?.focus({preventScroll:true});
      window.scrollTo({top:0,left:0,behavior:'instant'});
      if (view === 'research')
        window.OmniResearch?.mount(workspace, window.OmniProduct);
      else
        workspace
          .querySelector('#externalResearch')
          ?.setAttribute('hidden', '');
      selectTab(view);
      return;
    }
    if (view === 'learn' && selected?.journey?.chapters?.length)
      window.OmniJarvis?.renderJourney(panel, window.OmniProduct);
    else if (view === 'learn' || view === 'sources') sourcesView(view === 'learn');
    if (view === 'transcript') transcriptView();
    if (view === 'note-editor') notesView();
    if (view === 'settings') settingsView();
    if (view === 'podcast') podcastView();
    if (view === 'exams') window.OmniExams.render(panel, window.OmniProduct);
    if (view === 'video') window.OmniVideo.render(panel, window.OmniProduct);
    if (view === 'account')
      window.OmniAccounts.render(panel, window.OmniProduct);
    if (view === 'privacy') {
      panel.replaceChildren(window.OmniHtml.fragment(`
        <h1>Privasi &amp; data</h1>
        <section class="master-section">
          <h2>Pustaka di perangkat ini</h2>
          <p>Dokumen asli, catatan, percakapan, dan progres tersimpan di browser. Pustaka tamu dan tiap akun terpisah. Pustaka tetap ada setelah keluar dari akun.</p>
          <div class="panel-actions"><button type="button" data-open-device-backup>Cadangkan atau pulihkan ZIP</button><button type="button" data-delete-session>Hapus pustaka di perangkat</button></div>
        </section>
        <section class="master-section">
          <h2>Pemrosesan AI</h2>
          <p>Gemini menerima pertanyaan dan materi yang kamu pilih untuk diproses. Gunakan dokumen yang boleh dibagikan. Riset daring dan caption YouTube memiliki layanan tersendiri ketika diaktifkan.</p>
        </section>
        <section class="master-section">
          <h2>Akun dan sinkronisasi</h2>
          <p>Firebase menangani akun jika terhubung. Sinkronisasi yang kamu aktifkan mengirim teks dan hasil belajar ke Firestore. File asli tetap di perangkat.</p>
          <p>Penghapusan pustaka perangkat tidak menghapus akun atau salinan cloud. Penghapusan akun dari aplikasi belum tersedia.</p>
          <a href="/dashboard?view=account" data-view="account">Buka pengaturan akun</a>
        </section>
      `));
      panel.querySelector('[data-open-device-backup]').onclick = () => window.OmniBackup.open(window.OmniProduct);
    }
    if (view === 'recovery')
      window.OmniRecovery.render(panel, window.OmniProduct);
    if (view === 'journey')
      window.OmniJarvis?.renderJourney(panel, window.OmniProduct);
    if (view === 'sticky')
      window.OmniWorkbench?.installSticky(panel, {
        notes: stickyNotes,
        onSave(notes) {
          stickyNotes = notes;
          try {
            sessionStorage.setItem('omnilearn-sticky', JSON.stringify(notes));
          } catch {
            toast('Catatan tempel belum tersimpan.');
          }
          return persistAsync();
        },
      });
  }
  let utterance;
  let recorder, recordingStream;
  async function recordAudio(button) {
    const status = panel.querySelector('#recordStatus');
    const label = button.querySelector('span') || button;
    const onHome = button.closest('.home-composer');
    function enableRecorder() {
      button.disabled = false;
      if (onHome && document.activeElement === document.body) button.focus({ preventScroll: true });
    }
    function showRecording(active) {
      button.setAttribute('aria-pressed', String(active));
      label.textContent = active ? 'Selesai merekam' : onHome ? 'Rekam' : 'Rekam audio';
    }
    if (recorder?.state === 'recording') {
      button.disabled = true;
      recorder.stop();
      return;
    }
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
      if (status)
        status.textContent =
          'Rekaman tidak didukung. Upload file audio sebagai alternatif.';
      return;
    }
    button.disabled = true;
    if (status) status.textContent = 'Menunggu izin mikrofon…';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach(track => track.stop());
      if (!button.isConnected) {
        release();
        return;
      }
      recordingStream = stream;
      const chunks = [];
      let size = 0;
      recorder = new MediaRecorder(stream);
      let failed = false;
      const limit = window.OmniCapabilities?.maxFileBytes || 15 * 1024 * 1024;
      recorder.ondataavailable = (e) => {
        if (e.data.size) {
          size += e.data.size;
          if (size > limit) {
            if (recorder.state === 'recording') recorder.stop();
            return;
          }
          chunks.push(e.data);
        }
      };
      recorder.onstop = async () => {
        release();
        showRecording(false);
        enableRecorder();
        if (failed) return;
        if (status) status.textContent = '';
        if (size > limit) {
          toast('Rekaman melebihi ' + formatFileSize(limit) + '. Coba rekam lebih singkat.');
          return;
        }
        const type = recorder.mimeType;
        const name = type.includes('mp4') ? 'rekaman.m4a' : 'rekaman.webm';
        const file = new File(chunks, name, { type });
        if (onHome) {
          const retry = document.createElement('button');
          retry.type = 'button';
          retry.textContent = 'Unggah ulang rekaman';
          retry.onclick = async () => {
            retry.disabled = true;
            try {
              const accepted = await window.OmniUploads.enqueue([file]);
              if (accepted.length) return retry.remove();
            } catch {
              toast('Antrean unggahan belum tersedia.');
            } finally {
              retry.disabled = false;
            }
            status.after(retry);
          };
          await retry.onclick();
          return;
        }
        workspace.hidden = false;
        panel.hidden = true;
        await uploadFile(file);
      };
      recorder.onerror = () => {
        failed = true;
        release();
        if (status)
          status.textContent = 'Rekaman gagal; coba upload file audio.';
      };
      recorder.start(1000);
      showRecording(true);
      if (status)
        status.textContent = 'Mikrofon aktif. Klik selesai saat rekaman cukup.';
    } catch {
      recordingStream?.getTracks().forEach(track => track.stop());
      if (status) status.textContent = 'Izin mikrofon tidak diberikan atau perangkat tidak tersedia.';
    } finally {
      enableRecorder();
    }
  }
  const mapObserver = new MutationObserver(() => {
    const cards = toolOutput.querySelector('.fc-widget');
    if (cards && !cards.querySelector('[data-review-due]')) {
      const review = document.createElement('button');
      review.className = 'tool-action';
      review.dataset.reviewDue = '';
      review.textContent = 'Ulangi kartu yang jatuh tempo';
      review.addEventListener('click', () => {
        const source = sources.find((s) => s.id === materialId);
        const now = Date.now();
        const due = flashcardState.allCards
          .map((card, index) => ({
            index,
            review: source?.reviews?.[JSON.stringify([card.front, card.back])],
          }))
          .filter((item) => !item.review || item.review.dueAt <= now);
        if (!due.length) {
          toast(
            'Belum ada kartu jatuh tempo. Jadwal tersimpan selama sesi tab.'
          );
          return;
        }
        flashcardState.deckOrder = due
          .sort((a, b) => (a.review?.dueAt || 0) - (b.review?.dueAt || 0))
          .map((item) => item.index);
        flashcardState.currentIndex = 0;
        flashcardState.reviewHardOnly = false;
        renderInteractiveFlashcards();
      });
      cards.append(review);
    }
    const map = toolOutput.querySelector('.cmap-widget');
    if (!map || toolOutput.querySelector('.product-map-tools')) return;
    const controls = document.createElement('div');
    controls.className = 'product-map-tools panel-actions';
    controls.innerHTML =
      '<button data-zoom="-0.1" aria-label="Perkecil mindmap">−</button><button data-zoom="0" aria-label="Reset zoom">100%</button><button data-zoom="0.1" aria-label="Perbesar mindmap">＋</button><button data-fit-map>Pas layar</button><button data-edit-map>Edit node</button><button data-manage-map>Kelola node</button><button data-regenerate-map>Buat ulang</button><button data-export-map>Ekspor JSON</button>';
    const viewport = document.createElement('div');
    viewport.className = 'map-viewport';
    map.before(controls, viewport);
    viewport.append(map);
    let zoom = 1,
      drag = null;
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-manage-map')) {
        window.OmniMapWorkspace.open(
          conceptMapState,
          window.OmniProduct.saveMapGraph
        );
        return;
      }
      if (button.hasAttribute('data-fit-map')) {
        map.style.zoom = 1;
        zoom = Math.min(1, viewport.clientWidth / map.scrollWidth);
        map.style.zoom = zoom;
        controls.querySelector('[data-zoom="0"]').textContent =
          Math.round(zoom * 100) + '%';
        return;
      }
      if (button.hasAttribute('data-regenerate-map')) {
        runTool('map', '', true);
        return;
      }
      if (button.hasAttribute('data-edit-map')) {
        const originalKey = getTabCacheKey('map');
        const nodes = [
          {
            node: conceptMapState,
            titleKey: 'centralTopic',
            detailKey: 'summary',
          },
        ];
        for (const branch of conceptMapState.branches) {
          nodes.push({
            node: branch,
            titleKey: 'title',
            detailKey: 'explanation',
          });
          for (const sub of branch.subconcepts || [])
            nodes.push({ node: sub, titleKey: 'title', detailKey: 'detail' });
        }
        const dialog = document.createElement('dialog');
        dialog.className = 'map-edit-dialog';
        dialog.innerHTML = window.OmniHtml.sanitize(`<form><h2>Edit node mindmap</h2><label>Pilih node<select name="node">${nodes.map((entry, i) => `<option value="${i}">${html(entry.node[entry.titleKey])}</option>`).join('')}</select></label><label>Judul<input name="nodeTitle" maxlength="180" required></label><label>Penjelasan<textarea name="detail" maxlength="5000"></textarea></label><div class="panel-actions"><button type="submit">Simpan</button><button type="button" data-close>Batal</button></div><p>Edit ini adalah catatanmu, bukan hasil verifikasi AI.</p></form>`);
        const form = dialog.querySelector('form');
        const fill = () => {
          const entry = nodes[Number(form.elements.node.value)];
          form.elements.nodeTitle.value = entry.node[entry.titleKey];
          form.elements.detail.value = entry.node[entry.detailKey] || '';
        };
        fill();
        form.elements.node.onchange = fill;
        dialog.querySelector('[data-close]').onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
        form.onsubmit = (event) => {
          event.preventDefault();
          if (getTabCacheKey('map') !== originalKey || !map.isConnected) {
            dialog.close();
            return toast('Materi atau bab sudah berubah.');
          }
          const entry = nodes[Number(form.elements.node.value)];
          const before = entry.node[entry.titleKey];
          const title = form.elements.nodeTitle.value.trim();
          if (!title) return;
          entry.node[entry.titleKey] = title;
          entry.node[entry.detailKey] = form.elements.detail.value.trim();
          for (const relationship of conceptMapState.relationships || []) {
            if (relationship.from === before) relationship.from = title;
            if (relationship.to === before) relationship.to = title;
          }
          lastOutput =
            conceptMapState.centralTopic +
            '\n\n' +
            conceptMapState.branches
              .map(
                (branch) =>
                  branch.title +
                  ': ' +
                  branch.explanation +
                  '\n' +
                  (branch.subconcepts || [])
                    .map((sub) => '- ' + sub.title + ': ' + sub.detail)
                    .join('\n')
              )
              .join('\n\n');
          lastOutputHtml = renderMarkdownToSafeHtml(lastOutput);
          const cacheKey = getTabCacheKey('map');
          const entryCache = { markdown: lastOutput, conceptMapState };
          tabViewCache.set(cacheKey, entryCache);
          window.OmniProduct.saveTool(cacheKey, entryCache);
          dialog.close();
          renderInteractiveConceptMap();
        };
        return;
      }
      if (button.hasAttribute('data-export-map')) {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(conceptMapState, null, 2)], {
            type: 'application/json',
          })
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = 'omnilearn-mindmap.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
      const delta = Number(button.dataset.zoom);
      zoom = delta === 0 ? 1 : Math.min(1.5, Math.max(0.5, zoom + delta));
      map.style.zoom = zoom;
      controls.querySelector('[data-zoom="0"]').textContent =
        Math.round(zoom * 100) + '%';
    });
    viewport.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button,a,input')) return;
      drag = {
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
      };
      viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag) return;
      viewport.scrollLeft = drag.left + drag.x - event.clientX;
      viewport.scrollTop = drag.top + drag.y - event.clientY;
    });
    viewport.addEventListener('pointerup', () => (drag = null));
    viewport.addEventListener('pointercancel', () => (drag = null));
  });
  mapObserver.observe(toolOutput, { childList: true, subtree: true });
  // Capture the current card before the existing assessment handler advances it.
  document.addEventListener(
    'click',
    async (event) => {
      if (event.target.closest('#clearChat')) {
        if (window.OmniProduct.getChatScope() === 'general') return;
        const source = sources.find((source) => source.id === materialId);
        if (source) source.chat = [];
        persist();
        return;
      }
      const button = event.target.closest('#fcMarkEasyBtn,#fcMarkHardBtn');
      if (!button || !flashcardState?.allCards?.length) return;
      const index = flashcardState.deckOrder[flashcardState.currentIndex];
      const card = flashcardState.allCards[index];
      const source = sources.find((s) => s.id === materialId);
      if (!source || !card) return;
      const { scheduleReview } = await import('/review-scheduler.js');
      const id = JSON.stringify([card.front, card.back]);
      source.reviews ||= {};
      source.reviews[id] = scheduleReview(
        source.reviews[id],
        button.id === 'fcMarkEasyBtn'
      );
      persist();
      toast(
        `Ulangi kartu ini pada ${new Date(source.reviews[id].dueAt).toLocaleDateString('id-ID')}. Jadwal tersimpan dalam sesi tab.`
      );
    },
    true
  );
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button,a');
    if (!button) return;
    if (button.dataset.chatScope) {
      event.preventDefault();
      if (window.OmniProduct.setChatScope(button.dataset.chatScope)) {
        button.focus();
      }
      return;
    }
    if (button.matches('.tab[data-tab]')) {
      current = button.dataset.tab;
      top.querySelector('.workspace-view-label').textContent = views[current]?.[1] || 'Ruang belajar';
      history.replaceState(
        {},
        '',
        `/dashboard?view=${encodeURIComponent(current)}`
      );
      sidebar.querySelectorAll('[data-view]').forEach((a) => {
        const selected =
          a.dataset.view === current ||
          (current === 'summary' && a.dataset.view === 'notes');
        a.classList.toggle('active', selected);
        if (selected) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    }
    if (button.dataset.view) {
      event.preventDefault();
      navigate(button.dataset.view);
    }
    if (button.hasAttribute('data-free-chat')) {
      if (busy || uploadInFlight) return;
      chatScope = 'general';
      const previous = sources.find((source) => source.id === materialId);
      if (previous) previous.chat = chatHistory.slice(-24);
      cancelActiveStudyRequest();
      materialVersion++;
      tabViewCache.clear();
      materialText = '';
      materialName = '';
      materialId = '';
      $('retryChat').hidden = true;
      materialMeta = null;
      window.OmniProductSourceChange?.();
      chatHistory = freeChat;
      chatMessages.replaceChildren();
      for (const item of chatHistory) addMessage(item.role, item.content);
      saveSessionState();
      renderMaterialBadgeAndSidebar();
      persist();
    }
    if (button.dataset.open) {
      event.preventDefault();
      navigate(button.dataset.open);
    }
    if (button.hasAttribute('data-upload')) {
      $('materialFile').accept = (
        window.OmniCapabilities?.extensions || [
          '.pdf',
          '.docx',
          '.pptx',
          '.xlsx',
          '.txt',
          '.png',
          '.jpg',
          '.jpeg',
          '.mp3',
          '.wav',
          '.m4a',
          '.mp4',
          '.mov',
          '.webm',
        ]
      ).join(',');
      $('materialFile').click();
    }
    if (button.hasAttribute('data-transcript')) navigate('transcript');
    if (button.dataset.inputKind) {
      const kind = button.dataset.inputKind;
      if (kind === 'youtube') navigate('transcript');
      else {
        const input = $('materialFile');
        input.accept =
          kind === 'audio'
            ? '.mp3,.wav,.m4a,.webm'
            : kind === 'video'
              ? '.mp4,.mov,.webm'
              : '.pdf,.docx,.pptx,.xlsx,.txt,.png,.jpg,.jpeg';
        workspace.hidden = false;
        panel.hidden = true;
        input.click();
      }
    }
    if (button.hasAttribute('data-record-audio')) recordAudio(button);
    if (button.hasAttribute('data-explorer')) {
      const explorer = $('jelajahi');
      explorer.style.display = 'block';
      explorer.scrollIntoView({ behavior: 'smooth' });
    }
    if (button.dataset.source && !button.dataset.inputKind) {
      const id = button.dataset.source;
      if (button.dataset.action === 'rename') {
        const source = sources.find(item => item.id === id);
        if (!source || busy || uploadInFlight) return;
        // A literal extracted heading is only a suggestion, never an AI-certified title.
        const suggested = source.lessonTitle || titleSuggestion(source.text) ||
          (lessonTitle(source) === 'Materi belum diberi judul' ? '' : lessonTitle(source));
        const chosen = prompt('Judul topik materi (periksa sesuai isi dokumen)', suggested);
        if (chosen === null || !chosen.trim()) return;
        button.disabled = true;
        try {
          await window.OmniProduct.renameLesson(id, chosen.trim());
          if (['notes','pinned','dashboard'].includes(current))
            window.OmniDashboard.render(panel,current,window.OmniProduct);
          else sourcesView(current === 'learn');
          toast('Judul materi tersimpan. Nama file asli tetap dipertahankan.');
        } catch (error) {
          toast('Judul belum tersimpan: ' + error.message);
          button.disabled = false;
        }
        return;
      }
      if (['preview', 'download'].includes(button.dataset.action)) {
        const source = sources.find((s) => s.id === id);
        if (!source) return;
        if (button.dataset.action === 'download') {
          const url = URL.createObjectURL(
            new Blob([source.text], { type: 'text/plain;charset=utf-8' })
          );
          const link = document.createElement('a');
          link.href = url;
          link.download = 'omnilearn-source.txt';
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } else {
          const dialog = document.createElement('dialog');
          dialog.className = 'map-edit-dialog';
          const title = document.createElement('h2');
          title.textContent = lessonTitle(source);
          const text = document.createElement('pre');
          text.style.cssText =
            'white-space:pre-wrap;max-height:55vh;overflow:auto';
          text.textContent = source.text;
          const close = document.createElement('button');
          close.textContent = 'Tutup';
          close.onclick = () => dialog.close();
          dialog.append(title, text, close);
          dialog.onclose = () => dialog.remove();
          document.body.append(dialog);
          dialog.showModal();
        }
        return;
      }
      if (button.dataset.action === 'delete') {
        if (busy || uploadInFlight) return;
        if (!confirm('Hapus materi ini dan file aslinya? Ekspor cadangan jika masih diperlukan.')) return;
        setBusy(true);
        try {
        const previous = sources;
        sources = sources.filter((s) => s.id !== id);
        try { await persistAsync(); }
        catch (error) {
          sources = previous;
          try { sessionStorage.setItem(key, JSON.stringify(sources)); } catch {}
          toast('Penghapusan dibatalkan. ' + error.message); return;
        }
        if (id === materialId) {
          materialId = ''; materialName = ''; materialText = ''; materialMeta = null;
          chatHistory = freeChat; chatMessages.replaceChildren();
          for (const message of freeChat) addMessage(message.role, message.content);
          saveSessionState(); renderMaterialBadgeAndSidebar();
          window.OmniProductSourceChange?.();
        }
        await window.OmniLocalLibrary.deleteSourceFiles(id).catch(error => toast(error.message));
        if (['home','notes','pinned','dashboard'].includes(current)) window.OmniDashboard.render(panel,current,window.OmniProduct);
        else sourcesView(current === 'learn');
        } finally { setBusy(false); }
      } else if (selectSource(id)) navigate(button.dataset.action);
    }
    if (button.id === 'productTheme') {
      const theme = window.OmniTheme;
      theme.setPreference(theme.getResolved() === 'dark' ? 'light' : 'dark');
    }
    if (button.hasAttribute('data-theme-setting')) $('themeToggle').click();
    if (button.id === 'productMenu') {
      if(mobile.matches)setDrawer(!document.body.classList.contains('dashboard-drawer'));
      else {
        compact = !compact;
        try { localStorage.setItem(sidebarPreference, String(compact)); } catch {}
        syncDrawer();
      }
    }
    if (button.hasAttribute('data-fill-note')) {
      if (!scopedOutput()) return toast('Belum ada hasil AI untuk materi ini.');
      panel.querySelector('#noteEditor').value = scopedOutput();
      panel.querySelector('#noteEditor').dispatchEvent(new Event('input'));
    }
    if (button.hasAttribute('data-export-note')) {
      const blob = new Blob([panel.querySelector('#noteEditor').value], {
        type: 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'omnilearn-notes.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    if (button.hasAttribute('data-delete-session')) {
      if (busy || uploadInFlight) {
        toast('Tunggu hingga proses belajar selesai sebelum menghapus pustaka.');
        return;
      }
      if (
        !confirm(
          'Hapus pustaka lokal yang sedang aktif beserta file aslinya? Data cloud dan pustaka akun lain tidak ikut dihapus. Ekspor cadangan terlebih dahulu jika diperlukan.'
        )
      )
        return;
      window.OmniAccounts?.pause();
      setBusy(true);
      try {
        await window.OmniLocalLibrary.clear();
        libraryEpoch = (await window.OmniLocalLibrary.load()).clearedAt;
        sessionStorage.setItem('omnilearn-library-epoch', String(libraryEpoch));
      } catch (error) {
        toast('Data perangkat belum berhasil dihapus: ' + error.message);
        return;
      } finally {
        setBusy(false);
      }
      sources = [];
      activity = { events: [] };
      profile = {};
      stickyNotes = [];
      freeChat = [];
      pendingTasks = [];
      materialId = materialName = materialText = '';
      materialMeta = null;
      chatScope = 'general';
      for (const storageKey of [
        key,
        SESSION_MATERIAL_KEY,
        SESSION_CHAT_KEY,
        'omnilearn-home-draft',
        'omnilearn-tool-options',
        'omnilearn-free-note',
        'omnilearn-activity',
        'omnilearn-profile',
        'omnilearn-sticky',
        'omnilearn-free-chat',
      ])
        sessionStorage.removeItem(storageKey);
      $('clearChat').click();
      window.OmniProductSourceChange?.();
      renderMaterialBadgeAndSidebar();
      navigate('learn');
    }
    if (button.hasAttribute('data-spoken-last')) {
      const value = scopedOutput();
      if (!value) return toast('Belum ada hasil AI untuk materi ini.');
      const spoken = panel.querySelector('#spokenText'); spoken.value = value.slice(0,6000); spoken.dispatchEvent(new Event('input'));
    }
    if (button.hasAttribute('data-speak')) {
      speechSynthesis.cancel();
      utterance = new SpeechSynthesisUtterance(
        panel.querySelector('#spokenText').value
      );
      utterance.lang = $('outputLanguage').value === 'en' ? 'en-US' : 'id-ID';
      const status = panel.querySelector('#speechStatus');
      utterance.onstart = () => (status.textContent = 'Sedang dibacakan…');
      utterance.onend = () => (status.textContent = 'Selesai.');
      utterance.onerror = () =>
        (status.textContent =
          'Suara belum tersedia. Periksa pengaturan suara perangkat.');
      speechSynthesis.speak(utterance);
    }
    if (button.hasAttribute('data-pause')) {
      if (speechSynthesis.paused) speechSynthesis.resume();
      else speechSynthesis.pause();
    }
    if (button.hasAttribute('data-stop')) speechSynthesis.cancel();
  });
  top.querySelector('#sourceSearch').addEventListener('input', (e) => {
    if (!['learn', 'sources'].includes(current)) navigate('sources');
    const results = panel.querySelector('#sourceResults');
    if (results) results.innerHTML = window.OmniHtml.sanitize(sourceCards(e.target.value));
  });
  window.addEventListener('popstate', () =>
    navigate(new URLSearchParams(location.search).get('view') || 'dashboard', false)
  );
  window.addEventListener('pagehide', () => {
    window.speechSynthesis?.cancel();
    recordingStream?.getTracks().forEach((track) => track.stop());
    panel.querySelectorAll('audio').forEach((audio) => {
      if (audio.src.startsWith('blob:')) URL.revokeObjectURL(audio.src);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('dashboard-drawer')) setDrawer(false,true);
  });
  const initial = new URLSearchParams(location.search);
  const accountReady = () => window.OmniAccounts.install(window.OmniProduct);
  if (window.OmniAccounts) accountReady();
  else window.addEventListener('load', accountReady, { once: true });
  const restoredSource = sources.find((source) => source.id === materialId);
  if (restoredSource) {
    selectSource(restoredSource.id, true);
    if (restoredChatScope === 'general') window.OmniProduct.setChatScope('general');
  }
  else if (!materialText && freeChat.length) {
    chatHistory = freeChat;
    renderChatHistory(freeChat);
  }
  persist();
  window.OmniUploads?.restore();
  await navigate(initial.get('tool') || initial.get('view') || 'dashboard', false);
  window.OmniAppStartup?.complete();
})().catch(error => {
  console.error('OmniLearn initialization failed.', error?.name || 'Error');
  window.OmniAppStartup?.fail();
});
