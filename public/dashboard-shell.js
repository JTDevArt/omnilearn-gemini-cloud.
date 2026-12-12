(() => {
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  let homeVisited = false;
  let dashboardVisited = false;
  const HOME_DRAFT_KEY = 'omnilearn-home-draft';
  const action = (label, view) =>
    `<button data-open="${view}">${label}</button>`;
  function animateMetrics(stats, items) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const counters = stats.querySelectorAll(':scope > a strong');
    const format = new Intl.NumberFormat('id-ID');
    const start = performance.now();
    function tick(now) {
      if (!stats.isConnected) return;
      const progress = motion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 420);
      counters.forEach((counter, i) => {
        counter.textContent = format.format(Math.round(items[i][0] * (1 - (1 - progress) ** 3)));
      });
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function updateProfile(name, level) {
    const badge = document.querySelector('.product-top .master-profile');
    badge.textContent = name || 'Profil';
    badge.dataset.initial = Array.from(name?.trim() || 'O')[0].toLocaleUpperCase('id-ID');
    badge.setAttribute('aria-label', `Profil ${name || 'pelajar'}` + (level == null ? '' : `, level ${level}`));
  }
  async function render(host, view, api) {
    const renderId = Symbol();
    host.dashboardRenderId = renderId;
    const state = api.snapshot(),
      sources = state.sources || [],
      profile = state.profile || {};
    const { activitySummary, activityDay } =
      await import("./learning-activity.js");
    const { progressMetrics } = await import("./progress-metrics.js");
    const [{ lessonTitle, lessonChapter }, { isYoutubeSource }] = await Promise.all([
      import('./lesson-label.js'), import('./transcripts.js'),
    ]);
    const { dashboardMetrics } = await import('./dashboard-metrics.js');
    if (!host.isConnected || host.dashboardRenderId !== renderId || host.hidden)
      return;
    host.classList.remove("video-learning", "home-enter", "dashboard-enter");
    host.classList.toggle('master-home-mode', view === 'home');
    host.classList.toggle('master-dashboard-mode', view === 'dashboard');
    for (const page of ['notes','pinned','subjects','streaks','profile','leaderboard','updates'])
      host.classList.toggle('page-' + page, view === page);
    const summary = activitySummary(state.activity);
    const metrics = progressMetrics(sources, state.activity);
    const dashboard = dashboardMetrics(sources, profile, state.activity);
    updateProfile(profile.name, summary.level);
    const title = {
      home: "Mau belajar <span>apa hari ini?</span>",
      dashboard: "Ringkasan belajarmu",
      notes: "Catatan",
      subjects: "Mata Pelajaran",
      streaks: "Streak & Aktivitas",
      leaderboard: "Leaderboard",
      profile: "Profil",
      help: "Bantuan",
      pinned: "Disematkan",
      updates: "Update List",
    }[view];
    host.innerHTML = window.OmniHtml.sanitize(`<div class="master-heading"><div><h1>${title}</h1>${view === "home" ? '' : '<p>Belajar dengan sumber dan progres milikmu sendiri.</p>'}</div></div>`);
    const section = (heading, content) => {
      const node = document.createElement("section");
      node.className = "master-section";
      const title = document.createElement('h2');
      title.textContent = heading;
      node.append(title);
      if (typeof content === 'string') node.append(document.createTextNode(content));
      else if (window.OmniHtml.isSanitizedNode(content)) node.append(content);
      else throw new TypeError('Section content must be text or a sanitized fragment.');
      host.append(node);
      return node;
    };
    const saveStatus = document.createElement('p');
    saveStatus.setAttribute('role', 'status');
    host.append(saveStatus);
    let saving = false;
    async function commit(mutator, onSaved = () => {}) {
      if (saving) return;
      saving = true;
      saveStatus.textContent = 'Menyimpan di perangkat…';
      try {
        await api.updateDashboard(mutator);
        saveStatus.textContent = 'Tersimpan di perangkat.';
        if (host.dashboardRenderId === renderId) await onSaved();
      } catch (error) {
        saveStatus.textContent = 'Belum tersimpan di perangkat. ' + error.message;
      } finally { saving = false; }
    }
    const assistantLessonLabel = source => ({'tutor-general':'Tutor umum', 'tutor-source':'Tutor berdasarkan sumber'})[source.meta?.origin] || '';
    const subjectNames = value => Array.isArray(value)
      ? value.filter(name => typeof name === 'string') : [];
    function library(pinned = false, heading = pinned ? "Materi disematkan" : "Catatan") {
      const listFirst = ['home', 'dashboard', 'notes', 'pinned'].includes(view);
      const folders = [...new Set([...subjectNames(profile.subjects), ...sources.map(s => s.subject)].filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'id'));
      const node = section(
        heading,
        window.OmniHtml.fragment(`<div class="master-filters"><input type="search" aria-label="Cari catatan" placeholder="Cari judul atau isi…"><select aria-label="Format catatan"><option value="all">Semua sumber</option><option value="document">Dokumen</option><option value="tutor">Dari tutor</option><option value="slide">Slide</option><option value="audio">Audio</option><option value="video">Video</option><option value="youtube">YouTube</option><option value="paste">Teks tempel</option></select><select aria-label="${view === 'home' ? 'Filter mata pelajaran' : 'Mata pelajaran'}"><option value="">Semua folder</option>${folders.map((s) => `<option>${escape(s)}</option>`).join("")}</select><select aria-label="Urutan"><option value="new">Terbaru</option><option value="old">Terlama</option><option value="title">Judul A–Z</option></select><div class="library-layout" role="group" aria-label="Tampilan catatan"><button type="button" data-layout="grid" aria-pressed="true">Galeri</button><button type="button" data-layout="list" aria-pressed="false">Daftar</button></div></div><p class="library-result-count" role="status"></p><div class="master-library"></div>`),
      );
      const [search, type, subject, sort] =
          node.querySelectorAll("input,select"),
        results = node.querySelector(".master-library");
      results.classList.toggle('list', listFirst);
      for (const button of node.querySelectorAll('[data-layout]')) {
        button.setAttribute('aria-pressed', String(button.dataset.layout === (listFirst ? 'list' : 'grid')));
      }
      const kind = (s) =>
        assistantLessonLabel(s) ? 'tutor' : isYoutubeSource(s)
          ? "youtube"
          : /pptx/.test(s.name)
            ? "slide"
            : /video/.test(s.meta?.extractionMode || "")
              ? "video"
              : s.meta?.extractionMode === 'paste'
                ? 'paste'
                : /audio/.test(s.meta?.extractionMode || "")
              ? "audio"
              : "document";
      const collectionPage = view === 'notes' || view === 'pinned';
      let pinnedOnly = pinned;
      if (view === 'notes') {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'pin-filter';
        toggle.textContent = 'Disematkan';
        toggle.setAttribute('aria-pressed', 'false');
        toggle.onclick = () => {
          pinnedOnly = !pinnedOnly;
          toggle.setAttribute('aria-pressed', String(pinnedOnly));
          draw();
        };
        node.querySelector('.library-result-count').before(toggle);
      }
      function chapterProgress(source) {
        const chapters = source.journey?.chapters;
        if (!collectionPage || !Array.isArray(chapters) || !chapters.length) return '';
        const done = chapters.filter(c => source.completedChapters?.includes(c.id)).length;
        return `<div class="note-progress"><progress max="${chapters.length}" value="${done}" aria-label="Bab selesai"></progress>${done}/${chapters.length} selesai</div>`;
      }
      function draw() {
        if (view === 'notes' && node.isConnected) {
          host.querySelector('.master-heading p').textContent = dashboard.materials + ' materi · ' + dashboard.notes + ' catatan terisi · ' + sources.filter(source => source.pinned).length + ' disematkan';
        }
        const query = search.value.trim().toLocaleLowerCase('id');
        const hasFilters = query || type.value !== 'all' || subject.value || (pinnedOnly && !pinned);
        const list = sources
          .filter(
            (s) =>
              (!pinnedOnly || s.pinned) &&
              (!query || [lessonTitle(s), s.subject, s.notes, s.text].some(value => String(value || '').toLocaleLowerCase('id').includes(query))) &&
              (type.value === "all" || kind(s) === type.value) &&
              (!subject.value || s.subject === subject.value),
          )
          .sort(
            (a, b) => sort.value === 'title' ? lessonTitle(a).localeCompare(lessonTitle(b), 'id')
              : (sort.value === "old" ? 1 : -1) * (a.createdAt - b.createdAt),
          );
        results.innerHTML = window.OmniHtml.sanitize(list.length
          ? list
              .map(
                (s) =>
                  `<article class="master-note"><div class="note-identity"><span class="note-subject">${escape(s.subject || 'Tanpa folder')}</span>${s.pinned ? '<span class="note-pin">Disematkan</span>' : ''}</div><h3><button class="note-title" data-source-id="${escape(s.id)}">${escape(lessonTitle(s))}</button></h3><p class="note-excerpt">${escape((s.notes || s.text || '').trim().slice(0, 180)) || 'Belum ada teks untuk dipelajari.'}</p><div class="note-metadata"><span>${escape(assistantLessonLabel(s) || ({document:'Dokumen',slide:'Slide',audio:'Audio',video:'Video',youtube:'YouTube',paste:'Teks tempel'})[kind(s)])}</span><span>${Array.isArray(s.journey?.chapters) ? `${s.journey.chapters.length} bab` : 'Bab belum disusun'}</span></div>${chapterProgress(s)}${s.meta?.uploadState && s.meta.uploadState !== 'completed' ? '<p class="note-warning">Ekstraksi belum selesai. Tinjau sumber asli.</p>' : s.meta?.partialRead || s.meta?.truncated ? '<p class="note-warning">Teks sebagian; periksa sumber asli.</p>' : ''}<div class="note-footer"><time>${escape(new Date(s.lastOpenedAt || s.createdAt).toLocaleDateString('id-ID'))}</time><details class="note-actions"><summary aria-label="Kelola ${escape(lessonTitle(s))}">Kelola</summary><div class="panel-actions">${s.text?.trim() ? `<button data-tutor-source="${escape(s.id)}">Pakai di tutor</button>` : ''}<button data-edit-note="${escape(s.id)}">Edit catatan</button><button data-rename-id="${escape(s.id)}">Ubah judul</button><button data-pin-id="${escape(s.id)}" aria-pressed="${!!s.pinned}">${s.pinned ? 'Lepas pin' : 'Sematkan'}</button><button data-source="${escape(s.id)}" data-action="delete">Hapus</button></div><details><summary>Sumber asli</summary><p>${escape(s.name)}</p></details></details></div></article>`,
              )
              .join("")
          : `<div class="master-empty"><p>${hasFilters ? 'Tidak ada materi yang cocok.' : pinned ? 'Belum ada materi disematkan.' : 'Belum ada catatan. Tambahkan materi pertamamu.'}</p>${hasFilters ? '<button type="button" data-reset-filters>Atur ulang filter</button>' : pinned ? '' : '<button type="button" data-upload>Unggah materi</button>'}</div>`);
        node.querySelector('.library-result-count').textContent = `${list.length} materi`;
      }
      node.classList.add('notes-collection');
      search.oninput = draw;
      for (const filter of [type, subject, sort]) filter.onchange = draw;
      node.onclick = async (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.hasAttribute('data-reset-filters')) {
          search.value = '';
          type.value = 'all';
          subject.value = '';
          pinnedOnly = pinned;
          node.querySelector('.pin-filter')?.setAttribute('aria-pressed', 'false');
          draw();
          search.focus();
        }
        if (b.dataset.layout) {
          results.classList.toggle("list", b.dataset.layout === "list");
          node
            .querySelectorAll("[data-layout]")
            .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        }
        if (b.dataset.sourceId) {
          if (api.selectSource(b.dataset.sourceId)) api.navigate(api.getSource(b.dataset.sourceId)?.text?.trim() ? 'journey' : 'sources');
          else saveStatus.textContent='Materi belum dapat dibuka. Tunggu proses yang sedang berjalan.';
        }
        if (b.dataset.tutorSource) {
          if (api.selectSource(b.dataset.tutorSource) && api.setChatScope('document')) api.navigate('home', view !== 'home');
          else saveStatus.textContent = 'Sumber belum dapat dipakai. Tunggu proses yang sedang berjalan.';
        }
        if (b.dataset.editNote) {
          if (api.selectSource(b.dataset.editNote)) api.navigate('note-editor');
          else saveStatus.textContent='Materi belum dapat dibuka. Tunggu proses yang sedang berjalan.';
        }
        if (b.dataset.renameId) {
          const item = api.getSource(b.dataset.renameId);
          if (!item) return;
          const value = prompt('Judul topik materi', item.lessonTitle || (lessonTitle(item) === 'Materi belum diberi judul' ? '' : lessonTitle(item)));
          if (value === null || !value.trim()) return;
          const next = value.trim().slice(0, 180);
          b.disabled = true;
          try {
            await api.renameLesson(item.id, next);
            const local=sources.find(x=>x.id===item.id); if(local)local.lessonTitle=next;
            saveStatus.textContent='Judul tersimpan di perangkat.'; draw();
          } catch(error) {
            saveStatus.textContent='Judul belum tersimpan: '+error.message;
            b.disabled=false;
          }
        }
        if (b.dataset.pinId) {
          commit((s) => {
            const item = s.sources.find((x) => x.id === b.dataset.pinId);
            item.pinned = !item.pinned;
          }, () => {
            const item = sources.find((x) => x.id === b.dataset.pinId);
            item.pinned = api.getSource(item.id).pinned;
            draw();
            if (collectionPage) {
              const match = [...results.querySelectorAll('[data-source-id]')].find(button => button.dataset.sourceId === item.id);
              (match?.closest('article').querySelector('.note-actions > summary') || search).focus();
            }
          });
        }
      };
      draw();
      return node;
    }
    function openMaterialDialog(trigger, note = false) {
      const dialog = document.createElement('dialog');
      dialog.className = 'create-material-dialog';
      dialog.setAttribute('aria-labelledby', 'createMaterialTitle');
      dialog.append(window.OmniHtml.fragment(`<form><h2 id="createMaterialTitle">${note ? 'Buat Catatan' : 'Tempel materi'}</h2><label>Judul<input name="materialTitle" required maxlength="180" autofocus></label><label>${note ? 'Isi catatan' : 'Teks sumber'}<textarea name="materialBody" required maxlength="50000"></textarea></label><p role="status"></p><div class="panel-actions">${note ? '<button class="primary" type="submit">Simpan catatan</button>' : '<button class="primary" type="submit" value="study">Simpan dan buka materi</button><button type="submit" value="save">Simpan materi</button>'}<button type="button" data-dialog-close>Batal</button></div></form>`));
      document.body.append(dialog);
      dialog.showModal();
      dialog.onclose = () => { dialog.remove(); trigger.focus(); };
      dialog.querySelector('[data-dialog-close]').onclick = () => dialog.close();
      const form = dialog.querySelector('form');
      const submitButtons = form.querySelectorAll('[type=submit]');
      form.onsubmit = async event => {
        event.preventDefault();
        if (submitButtons[0].disabled) return;
        const openAfterSaving = event.submitter?.value === 'study';
        const title = form.elements.materialTitle.value.trim(), text = form.elements.materialBody.value.trim();
        const status = form.querySelector('[role=status]');
        if (!title || text.length < (note ? 1 : 20)) {
          status.textContent = note ? 'Tulis judul dan isi catatan.' : 'Tulis judul dan setidaknya 20 karakter teks sumber.';
          return;
        }
        status.textContent = 'Menyimpan materi…';
        submitButtons.forEach(button => { button.disabled = true; });
        try {
          if (!dialog.dataset.sourceId) {
            const source = api.addSource({name:title, text, meta:{extractionMode:'paste'}});
            dialog.dataset.sourceId = source.id;
          }
          const source = api.getSource(dialog.dataset.sourceId);
          source.lessonTitle = title;
          source.text = text;
          if (note) source.notes = text;
          await api.persistAsync();
          if (!dialog.open) return;
          if (openAfterSaving && !api.selectSource(source.id)) {
            status.textContent = 'Materi tersimpan. Setelah proses berjalan selesai, coba buka lagi.';
            return;
          }
          dialog.close();
          if (openAfterSaving) api.navigate('journey');
          else api.navigate(view, false);
        } catch (error) { status.textContent = error.message; }
        finally { submitButtons.forEach(button => { button.disabled = false; }); }
      };
    }
    function openSourcePicker(trigger, onSelect) {
      const dialog = document.createElement('dialog');
      dialog.className = 'create-material-dialog home-source-picker';
      dialog.setAttribute('aria-labelledby', 'homeSourcePickerTitle');
      dialog.append(window.OmniHtml.fragment('<h2 id="homeSourcePickerTitle">Pilih materi</h2><label>Cari sumber<input type="search" autofocus></label><p role="status"></p><ul class="source-picker-results"></ul><div class="panel-actions"><button type="button" data-picker-close>Batal</button><button type="button" data-open="sources">Buka pustaka sumber</button></div>'));
      const search = dialog.querySelector('input');
      const status = dialog.querySelector('[role=status]');
      const results = dialog.querySelector('ul');
      const entries = api.snapshot().sources.filter(source => source.text?.trim());
      let selected = false;
      function draw() {
        const query = search.value.trim().toLocaleLowerCase('id');
        const matches = entries.filter(source => [lessonTitle(source), source.name, source.subject].some(value =>
          String(value || '').toLocaleLowerCase('id').includes(query)));
        status.textContent = matches.length ? `${matches.length} sumber` : entries.length
          ? 'Tidak ada sumber yang cocok.'
          : 'Unggah atau tinjau teks sumber di pustaka terlebih dahulu.';
        results.replaceChildren(...matches.map(source => {
          const row = document.createElement('li');
          const button = document.createElement('button');
          const label = document.createElement('strong');
          const folder = document.createElement('span');
          button.type = 'button';
          label.textContent = lessonTitle(source);
          folder.textContent = source.subject || source.name || 'Tanpa folder';
          button.append(label, folder);
          button.onclick = () => {
            if (!api.selectSource(source.id)) {
              status.textContent = 'Tunggu proses saat ini selesai sebelum mengganti sumber.';
              return;
            }
            selected = true;
            dialog.close();
            onSelect(source);
          };
          row.append(button);
          return row;
        }));
      }
      search.oninput = draw;
      dialog.querySelector('[data-picker-close]').onclick = () => dialog.close();
      dialog.querySelector('[data-open=sources]').addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => {
        dialog.remove();
        if (!selected && trigger.isConnected) trigger.focus();
      }, {once:true});
      draw();
      document.body.append(dialog);
      dialog.showModal();
    }
    function continuation() {
      const source = sources.filter(item => item.text?.trim())
        .sort((a,b) => (b.lastOpenedAt || b.createdAt) - (a.lastOpenedAt || a.createdAt))[0];
      if (!source) return;
      const chapters = source.journey?.chapters || [];
      const done = chapters.filter(chapter => source.completedChapters?.includes(chapter.id)).length;
      const active = lessonChapter(source);
      const title = escape(lessonTitle(source));
      const detail = escape(active ? active.title || `Bab ${chapters.indexOf(active) + 1}` : 'Bab belum disusun');
      const progress = chapters.length
        ? '<progress aria-label="Progres '+title+'" value="'+done+'" max="'+chapters.length+'"></progress>'
        : '';
      const panel = section('Terakhir dibuka', window.OmniHtml.fragment(
        '<article><div class="resume-copy"><h3>'+title+'</h3><p>'+detail+
        (chapters.length ? ' · '+done+'/'+chapters.length+' bab selesai' : '')+
        '</p></div>'+progress+'<button type="button" class="primary" data-resume="'+escape(source.id)+'">'+(active ? 'Lanjut belajar' : 'Buka materi')+'</button></article>'
      ));
      panel.classList.add('home-continuation');
      panel.querySelector('[data-resume]').onclick = () => {
        if (!api.selectSource(source.id)) return;
        api.navigate(api.getSource(source.id)?.text?.trim() ? 'journey' : 'sources');
      };
    }
    if (view === "home") {
      const hero = host.querySelector('.master-heading');
      hero.classList.add('home-hero');
      const greeting = document.createElement('p');
      greeting.className = 'home-greeting';
      greeting.textContent = profile.name?.trim() ? 'Halo, ' + profile.name.trim() + '!' : 'Selamat datang di OmniLearn';
      hero.querySelector('h1').before(greeting);
      host.classList.toggle('home-enter', !homeVisited);
      homeVisited = true;
      const desk = document.createElement('div');
      desk.className = 'home-study-desk';
      const stage = document.createElement('div');
      stage.className = 'home-learning-stage';
      hero.before(desk);
      desk.append(stage);
      stage.append(hero);
      const chat = document.createElement('section');
      chat.className = 'home-session';
      chat.setAttribute('aria-label', 'Tutor AI');
      chat.innerHTML = `<form class="home-composer master-composer">
        <div class="home-chat-settings">
          <fieldset class="chat-scope"><legend>Konteks jawaban</legend>
            <button type="button" data-chat-scope="general">Tanya umum</button>
            <button type="button" data-chat-scope="document" aria-describedby="homeSourceStatus">Berdasarkan materi</button>
          </fieldset>
          <section class="home-source-context" aria-label="Sumber tutor">
            <p class="home-source-selection" role="status"><span id="homeSourceStatus"></span><strong></strong><small class="home-source-file"></small></p>
            <div class="home-source-actions"><button type="button" data-choose-source aria-haspopup="dialog"></button><button type="button" data-paste-material aria-haspopup="dialog">Tempel materi</button></div>
          </section>
        </div>
        <ul class="home-staged-files" aria-label="File yang dipilih" hidden></ul>
        <div class="file-feedback">
          <p data-file-status role="status"></p>
          <button type="button" data-confirm-files hidden>Unggah file</button>
        </div>
        <label class="home-input-label" for="homeQuestion">Pertanyaan untuk tutor</label>
        <textarea id="homeQuestion" placeholder="Tulis pertanyaan atau ceritakan apa yang ingin kamu pelajari…" required maxlength="8000" rows="3"></textarea>
        <div class="home-composer-actions">
          <button type="button" data-record-audio aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11a6 6 0 0 0 12 0m-6 6v4m-3 0h6"/></svg><span>Rekam</span></button>
          <button type="button" data-home-picker disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5"/></svg>Unggah</button>
          <button type="button" data-transcript><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>YouTube</button>
          <button class="primary" type="submit" aria-label="Kirim" aria-keyshortcuts="Control+Enter Meta+Enter" title="Kirim (Ctrl atau ⌘ + Enter)"><span>Kirim</span> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-5 5 5-5 5 5"/></svg></button>
        </div>
        <input id="homeFilePicker" type="file" multiple hidden>
        <p id="homeDropHint" class="home-drop-hint" hidden>Lepaskan file di sini untuk menambahkannya.</p>
        <span id="recordStatus" role="status"></span>
        <span data-chat-status role="status"></span>
      </form>
      <div class="home-study-suggestions" role="group" aria-label="Saran belajar">
        <button type="button" data-study-prompt="Jelaskan fotosintesis dengan satu contoh sederhana.">Fotosintesis</button>
        <button type="button" data-study-prompt="Bantu aku memahami pecahan dengan satu soal latihan.">Latihan pecahan</button>
        <button type="button" data-study-prompt="Apa inti materi ini? Mulai dari konsep yang paling penting." hidden>Inti materi ini</button>
      </div>
      <nav class="home-source-tools" aria-label="Alat untuk materi aktif" hidden>
        <button type="button" data-open="journey">Susun bab</button>
        <button type="button" data-open="summary">Ringkasan</button>
        <button type="button" data-open="cards">Flashcard</button>
        <button type="button" data-open="quiz">Kuis</button>
        <button type="button" data-open="map">Mindmap</button>
      </nav>`;
      const selectedSource = api.getCurrentSource();
      if (!selectedSource?.text?.trim() && api.getChatScope() === 'document') api.setChatScope('general');
      const chatScope = api.getChatScope();
      const context = chat.querySelector('.home-source-context');
      const pick = context.querySelector('[data-choose-source]');
      const documentScope = chat.querySelector('[data-chat-scope="document"]');
      const suggestions = chat.querySelector('.home-study-suggestions');
      const sourceTools = chat.querySelector('.home-source-tools');
      const read = sourceTools.querySelector('button');
      const otherSourceTools = sourceTools.querySelectorAll('button:not(:first-child)');
      context.querySelector('[data-paste-material]').onclick = event => openMaterialDialog(event.currentTarget);
      function showSource(source) {
        const hasText = Boolean(source?.text?.trim());
        const sourceTitle = source ? lessonTitle(source) : '';
        context.querySelector('span').textContent = hasText ? 'Materi aktif' : source ? 'Teks sumber belum tersedia' : 'Belum ada materi';
        context.querySelector('strong').textContent = sourceTitle;
        context.querySelector('.home-source-file').textContent = source?.name !== sourceTitle ? source?.name || '' : '';
        pick.textContent = source ? 'Ganti materi' : 'Pilih materi';
        const hasChapters = Boolean(source?.journey?.chapters?.length);
        documentScope.disabled = !hasText;
        context.classList.toggle('has-active-source', hasText);
        read.dataset.open = hasChapters ? 'learn' : 'journey';
        read.textContent = hasChapters ? 'Baca materi' : 'Susun bab';
        sourceTools.hidden = !hasText && !hasChapters;
        suggestions.lastElementChild.hidden = !hasText;
        otherSourceTools.forEach(button => { button.hidden = !hasText; });
      }
      showSource(selectedSource);
      for (const choice of chat.querySelectorAll('[data-chat-scope]')) {
        choice.setAttribute('aria-pressed', String(choice.dataset.chatScope === chatScope));
      }
      stage.append(chat);
      const draftInput = chat.querySelector("textarea");
      try { draftInput.value = sessionStorage.getItem(HOME_DRAFT_KEY) || ''; }
      catch { /* Session storage can be unavailable in private mode. */ }
      function fitDraft() {
        draftInput.style.height = 'auto';
        const border = draftInput.offsetHeight - draftInput.clientHeight;
        draftInput.style.height = draftInput.scrollHeight + border + 'px';
      }
      fitDraft();
      draftInput.addEventListener('input', () => {
        fitDraft();
        try { sessionStorage.setItem(HOME_DRAFT_KEY, draftInput.value); } catch {}
      });
      suggestions.onclick = event => {
        const suggestion = event.target.closest('[data-study-prompt]');
        if (!suggestion) return;
        const scope = suggestion === suggestions.lastElementChild ? 'document' : 'general';
        if (!api.setChatScope(scope)) return;
        for (const button of chat.querySelectorAll('[data-chat-scope]')) {
          button.setAttribute('aria-pressed', String(button.dataset.chatScope === api.getChatScope()));
        }
        draftInput.value = suggestion.dataset.studyPrompt;
        draftInput.dispatchEvent(new Event('input'));
        draftInput.focus();
      };
      const form = draftInput.form;
      draftInput.addEventListener('keydown', event => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
          event.preventDefault();
          if (!event.repeat) form.requestSubmit();
        }
      });
      let attachments;
      const draftHelpers = import('./home-draft.js');
      const mounting = import('./home-drop.js').then(async ({mountHomeFiles}) => {
        if (!form.isConnected || !window.OmniUploads) return;
        attachments = await mountHomeFiles(form, window.OmniUploads, window.OmniCapabilities);
        form.querySelector('#homeDropHint').hidden = false;
        form.querySelector('[data-home-picker]').setAttribute('aria-describedby', 'homeDropHint');
      }).catch(() => {
        form.querySelector('[data-file-status]').textContent = 'Pemilih file belum tersedia. Kamu bisa unggah melalui halaman Sumber.';
      });
      form.addEventListener('click', event => {
        if (event.target.closest('[data-chat-scope]:enabled')) attachments?.choose();
      });
      form.onsubmit = async (e) => {
        e.preventDefault();
        const submitted = draftInput.value;
        const button = form.querySelector('button[type="submit"]');
        if (button.disabled || !submitted.trim()) return;
        await mounting;
        if (!form.isConnected || button.disabled || draftInput.value !== submitted || !attachments?.canSend()) return;
        const status = form.querySelector('[data-chat-status]');
        status.textContent = 'Mengirim pertanyaan…';
        form.setAttribute('aria-busy', 'true');
        form.setAttribute('data-submitting', '');
        button.disabled = true;
        Promise.resolve(api.submitDashboardChat(submitted))
          .then(async result => {
            status.textContent = '';
            if (result?.ok !== true) return;
            const {clearSubmittedDraft} = await draftHelpers;
            let cleared = false;
            try { cleared = clearSubmittedDraft(sessionStorage, HOME_DRAFT_KEY, submitted); } catch {}
            const visibleDraft = document.getElementById('homeQuestion');
            if (visibleDraft?.value === submitted && (cleared || visibleDraft === draftInput)) {
              visibleDraft.value = '';
              visibleDraft.style.height = '';
            }
          })
          .catch(() => { status.textContent = 'Pesan belum terkirim. Coba lagi.'; })
          .finally(() => {
            form.removeAttribute('aria-busy');
            form.removeAttribute('data-submitting');
            api.refreshChatControls();
            // Moving focus back to the expanding composer shifts the answer
            // under the pointer while the learner clicks Jadikan Materi.
            if (draftInput.isConnected && document.activeElement === document.body)
              button.focus({preventScroll:true});
          });
      };
      const tools = document.createElement('details');
      tools.className = 'home-secondary-tools';
      tools.append(window.OmniHtml.fragment('<summary>Alat belajar lainnya</summary>'));
      api.mountDashboardChat(chat);
      const quick=section('Alat belajar',window.OmniHtml.fragment('<div class="home-quick-grid">'+[
        ['sources','Unggah materi','<path d="M12 16V3m-4 4 4-4 4 4M4 14v7h16v-7"/>'],
        ['notes','Catatan','<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4"/>'],
        ['quiz','Kuis','<path d="M8 5H5v16h14V5h-3M8 3h8v4H8zM8 14l3 3 5-6"/>'],
        ['cards','Flashcard','<rect x="5" y="6" width="15" height="15" rx="2"/><path d="M4 17H3V3h14v1M9 11h7m-7 5h5"/>'],
        ['map','Mindmap','<path d="M9 10 5 6m10 4 4-4M9 14l-4 4m10-4 4 4"/><circle cx="12" cy="12" r="4"/><circle cx="3" cy="4" r="2"/><circle cx="21" cy="4" r="2"/><circle cx="3" cy="20" r="2"/><circle cx="21" cy="20" r="2"/>'],
        ['podcast','Podcast','<path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>']
      ].map(([route,label,icon])=>'<button class="home-quick" data-open="'+route+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg>'+label+'</button>').join('')+'</div>'));
      quick.className = 'home-quick-section';
      tools.append(quick);
      continuation();
      const studyContext = document.createElement('aside');
      studyContext.className = 'home-study-context';
      studyContext.setAttribute('aria-label', 'Lanjut belajar');
      const resume = host.querySelector(':scope > .home-continuation');
      if (resume) studyContext.append(resume);
      else studyContext.append(window.OmniHtml.fragment('<h2>Lanjut belajar</h2><p>Materi yang kamu buka akan muncul di sini.</p><a href="/dashboard?view=dashboard" data-view="dashboard">Buka Dashboard</a>'));
      const collection = library(false, 'Catatan belajarmu');
      collection.classList.add('home-library', 'workspace-library');
      collection.querySelector('h2').insertAdjacentHTML('afterend', '<a class="manage-folders" href="/dashboard?view=subjects" data-view="subjects">Kelola folder</a>');
      const shelf = document.createElement('div');
      shelf.className = 'home-library-layout';
      shelf.append(studyContext, collection, tools);
      host.append(shelf);
      pick.onclick = () => openSourcePicker(pick, source => {
        attachments?.choose();
        showSource(source);
        for (const button of chat.querySelectorAll('[data-chat-scope]')) {
          button.setAttribute('aria-pressed', String(button.dataset.chatScope === api.getChatScope()));
        }
        pick.focus();
      });
    }
    if (view === "dashboard") {
      const hour = Number(new Intl.DateTimeFormat('id-ID', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format());
      host.querySelector('h1').textContent = `Selamat ${hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam'}${profile.name ? ', ' + profile.name : ''}!`;
      host.querySelector('.master-heading').insertAdjacentHTML('beforeend', '<button type="button" class="primary" data-create-note>Buat Catatan</button>');
      host.querySelector('[data-create-note]').onclick = event => openMaterialDialog(event.currentTarget, true);
      const today = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
      }).format(new Date());
      host.querySelector('.master-heading p').textContent = summary.accuracy === null
        ? today : today + ' · Akurasi kuis ' + summary.accuracy + '%';
      const summaryItems = [
        [dashboard.subjects, 'Mata pelajaran', 'subjects', 'M12 5v16M12 5C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 1Z'],
        [dashboard.notes, 'Catatan terisi', 'notes', 'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5'],
        [summary.answered, 'Soal kuis dijawab', 'quiz', 'M8 5H5v16h14V5h-3M8 3h8v4H8Zm0 11 3 3 5-6'],
        [metrics.xp, 'Total XP', 'profile', 'm12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z'],
      ];
      const stats = document.createElement('div');
      stats.className = 'master-stats dashboard-summary';
      for (const [value, label, route, path] of summaryItems) {
        stats.append(window.OmniHtml.fragment(`<a href="/dashboard?view=${route}" data-view="${route}">
          <i class="dashboard-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg></i>
          <div><strong>${value.toLocaleString('id-ID')}</strong><span>${label}</span></div></a>`));
      }
      const reviewRoute = dashboard.reviewSourceId ? 'cards' : 'notes';
      stats.append(window.OmniHtml.fragment(`<div class="dashboard-links">
        <a href="/dashboard?view=notes" data-view="notes"><strong>${dashboard.materials}</strong> Materi tersimpan</a>
        <a href="/dashboard?view=${reviewRoute}" data-view="${reviewRoute}" ${dashboard.reviewSourceId ? 'data-review-due' : ''}><strong>${metrics.cardsDue}</strong> Flashcard siap diulang</a>
        <a href="#dashboard-focus" data-focus-shortcut><strong>${dashboard.focusMinutes}</strong> Menit fokus</a>
      </div>`));
      host.append(stats);
      const level = section('Progres level', window.OmniHtml.fragment(`
        <div class="progress-level">
          <strong>Level ${metrics.level}</strong>
          <progress max="100" value="${metrics.levelProgress}" aria-label="Progres XP">${metrics.levelProgress}%</progress>
          <span>${metrics.nextLevelXp - metrics.xp} XP menuju level ${metrics.level + 1}</span>
        </div>
        <a href="/dashboard?view=streaks" data-view="streaks">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2c1 5 7 7 7 13a7 7 0 1 1-14 0c0-3 2-6 4-7-1 3 0 4 2 5 2-3 2-7 1-11Z"/></svg>
          <strong>${summary.streak}</strong> hari beruntun
        </a>`));
      level.classList.add('dashboard-level');
      if (!dashboardVisited) {
        dashboardVisited = true;
        host.classList.add('dashboard-enter');
        animateMetrics(stats, summaryItems);
      }
      host.querySelector('[data-review-due]')?.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        api.openDueDeck(dashboard.reviewSourceId);
      });
      continuation();
      const timer = section('Timer fokus', window.OmniHtml.fragment('<div class="focus-timer"></div>'));
      timer.classList.add('dashboard-focus');
      timer.id = 'dashboard-focus';
      timer.tabIndex = -1;
      host.querySelector('[data-focus-shortcut]').addEventListener('click', event => {
        event.preventDefault();
        timer.focus();
      });
      const chart = section('Aktivitas belajar', window.OmniHtml.fragment(`
        <label class="dashboard-period">Periode
          <select><option value="7">7 hari</option><option value="14">14 hari</option><option value="30">30 hari</option></select>
        </label>
        <div class="chart-summary"><strong data-chart-total></strong> · Waktu Jakarta<span data-chart-hint hidden> · Geser untuk melihat tanggal lain</span></div>
        <div class="dashboard-chart"></div><p data-day-detail role="status"></p>`));
      chart.classList.add('dashboard-weekly');
      const chartBars = chart.querySelector('.dashboard-chart');
      const period = chart.querySelector('select');
      const recent = section('Aktivitas terbaru', window.OmniHtml.fragment('<div data-history></div>'));
      recent.classList.add('dashboard-recent');
      const dates = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });
      const labels = { lesson: 'Bab dipelajari', quiz: 'Jawaban kuis', review: 'Ulangan flashcard', note: 'Catatan disimpan', focus: 'Sesi fokus selesai' };
      function drawActivity(event) {
        const activity = api.snapshot().activity;
        const totals = dashboardMetrics(sources, profile, activity, Date.now(), Number(period.value));
        host.querySelector('[data-focus-shortcut] strong').textContent = totals.focusMinutes.toLocaleString('id-ID');
        level.querySelector('[data-view=streaks] strong').textContent = activitySummary(activity).streak;
        const max = Math.max(1, ...totals.week.map(day => day.count));
        const total = totals.week.reduce((sum, day) => sum + day.count, 0);
        chart.querySelector('[data-chart-total]').textContent = total.toLocaleString('id-ID') + ' aktivitas';
        const weekdays = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' });
        chartBars.replaceChildren(window.OmniHtml.fragment(`<ol class="study-chart-bars${totals.week.length > 7 ? ' is-expanded' : ''}" aria-label="Aktivitas harian">${totals.week.map(day => {
          const date = new Date(day.day + 'T00:00:00Z');
          return `<li><button type="button" aria-pressed="false" aria-description="${dates.format(date)}, ${day.count} aktivitas">
            <strong>${day.count}</strong>
            <span class="study-chart-track"><span style="--activity:${day.count / max}"></span></span>
            <time datetime="${day.day}">${weekdays.format(date)}<small>${dates.format(date)}</small></time>
          </button></li>`;
        }).join('')}</ol>`));
        const bars = chartBars.querySelector('ol');
        if (event?.type === 'change') bars.classList.add('redraw');
        const detail = chart.querySelector('[data-day-detail]');
        const buttons = [...bars.querySelectorAll('button')];
        function selectDay(index) {
          const day = totals.week[index];
          buttons.forEach((button, i) => {
            button.tabIndex = i === index ? 0 : -1;
            button.setAttribute('aria-pressed', String(i === index));
          });
          const events = Array.isArray(activity?.events) ? activity.events.filter(event => event?.day === day.day) : [];
          const counts = new Map();
          for (const event of events) {
            const label = labels[event.type] || 'Aktivitas';
            counts.set(label, (counts.get(label) || 0) + 1);
          }
          const breakdown = [...counts].map(([label, count]) => count + ' ' + label.toLocaleLowerCase('id-ID'));
          const date = dates.format(new Date(day.day + 'T00:00:00Z'));
          detail.textContent = date + ' · ' + (breakdown.join(' · ') || 'Tidak ada aktivitas.');
        }
        buttons.forEach((button, index) => {
          button.onclick = () => selectDay(index);
          button.onkeydown = event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            const next = index + (event.key === 'ArrowRight' ? 1 : -1);
            if (buttons[next]) {
              buttons[next].focus();
              selectDay(next);
            }
          };
        });
        selectDay(buttons.length - 1);
        chart.querySelector('[data-chart-hint]').hidden = bars.scrollWidth <= bars.clientWidth;
        bars.scrollLeft = bars.scrollWidth;
        recent.querySelector('[data-history]').replaceChildren(window.OmniHtml.fragment(totals.recent.length
          ? `<ul class="dashboard-activity">${totals.recent.map(event => {
            const detail = event.type === 'focus' ? `${Number(event.minutes) || 0} menit` : event.topic;
            const day = escape(event.day);
            const timestamp = Date.parse(event.day + 'T00:00:00Z');
            return `<li><span><strong>${escape(labels[event.type] || 'Aktivitas belajar')}</strong>${detail ? `<span>${escape(detail)}</span>` : ''}</span>
              <time datetime="${day}">${Number.isFinite(timestamp) ? dates.format(timestamp) : day}</time></li>`;
          }).join('')}</ul>`
          : '<p class="master-empty">Belum ada aktivitas belajar. Selesaikan bab, jawab kuis, atau mulai sesi fokus.</p>'));
      }
      period.onchange = drawActivity;
      drawActivity();
      import('./focus-timer.js').then(({ mountTimer }) => {
        if (timer.isConnected) mountTimer(timer.querySelector('.focus-timer'), api, drawActivity);
      }).catch(() => { timer.querySelector('.focus-timer').textContent = 'Timer belum tersedia.'; });
      const overview = document.createElement('div');
      overview.className = 'dashboard-overview dashboard-progress-layout';
      const collection = library(false, 'Materi belajarmu');
      collection.classList.add('dashboard-resources', 'workspace-library');
      const subjectsLink = document.createElement('a');
      subjectsLink.className = 'manage-folders';
      subjectsLink.href = '/dashboard?view=subjects';
      subjectsLink.dataset.view = 'subjects';
      subjectsLink.textContent = dashboard.subjects ? dashboard.subjects + ' mata pelajaran' : 'Kelola mata pelajaran';
      collection.querySelector('h2').after(subjectsLink);
      const planning = document.createElement('div');
      planning.className = 'dashboard-planning-column';
      planning.append(timer);
      overview.append(chart, recent);
      const resume = host.querySelector(':scope > .home-continuation');
      if (resume) overview.append(resume);
      overview.append(collection, planning);
      host.append(overview);
      const video = section(
        "Lanjutkan dari video",
        window.OmniHtml.fragment(`<p>Video, transkrip, dan ide penting dalam satu tempat.</p><div class="panel-actions"><button data-upload>Unggah video</button>${action("YouTube & transkrip", "sources")}</div><div class="master-video"></div>`),
      );
      const videoSource = sources.find(
        (s) =>
          /video/.test(s.meta?.extractionMode || "") ||
          s.meta?.youtubeUrl ||
          /youtube/.test(s.meta?.sourceUrl || ""),
      );
      const youtubeVideo = video.querySelector('[data-open="sources"]');
      delete youtubeVideo.dataset.open;
      youtubeVideo.setAttribute("data-transcript", "");
      if (videoSource && window.OmniVideo)
        window.OmniVideo.render(video.querySelector(".master-video"), {
          ...api,
          getCurrentSource: () => api.getSource(videoSource.id),
          navigate: (route) => {
            api.selectSource(videoSource.id);
            api.navigate(route);
          },
        });
      else
        video.querySelector(".master-video").innerHTML =
          '<p class="master-empty">Belum ada video. Tambahkan video atau transkrip YouTube untuk melanjutkan belajar.</p>';
      const extras = document.createElement('details');
      extras.className = 'dashboard-materials';
      extras.innerHTML = '<summary>Video dan transkrip</summary>';
      host.append(extras);
      extras.append(video);
    }
    if (view === "pinned") library(true);
    if (view === "notes") {
      host.querySelector('.master-heading').insertAdjacentHTML('beforeend', `<div class="panel-actions">${action('Tambah sumber','sources')}${sources.length ? action('Edit catatan aktif','note-editor') : ''}</div>`);
      const add = host.querySelector('.master-heading [data-open="sources"]');
      add.classList.add('primary');
      const create = document.createElement('button');
      create.type = 'button';
      create.textContent = 'Buat catatan';
      create.onclick = () => openMaterialDialog(create, true);
      add.before(create);
      library(false, 'Catatan tersimpan').classList.add('workspace-library');
    }
    if (view === "subjects") {
      const names = [
        ...new Set([
          ...subjectNames(profile.subjects),
          ...sources.map((s) => s.subject).filter(Boolean),
        ]),
      ];
      host.querySelector('.master-heading p').textContent = names.length + ' pelajaran · ' + sources.filter(source => !source.subject).length + ' materi tanpa pelajaran';
      const node = section(
        "Koleksi pelajaran",
        window.OmniHtml.fragment(`<div class="subject-toolbar"><input type="search" class="subject-search" placeholder="Cari mata pelajaran" aria-label="Cari mata pelajaran"><select aria-label="Urutan mata pelajaran" class="subject-sort"><option value="name">Nama A–Z</option><option value="count">Materi terbanyak</option></select><details class="subject-add"><summary>Tambah pelajaran</summary><form><label>Nama mata pelajaran <input name="subject" required maxlength="100" autocomplete="off"></label><button class="primary">Tambah</button></form></details></div><p class="subject-result-count" role="status"></p><div class="subject-items">${names.map((name, i) => {
          const materials = sources.filter(source => source.subject === name);
          return `<article class="master-subject" data-name="${escape(name.toLowerCase())}" data-count="${materials.length}"><span class="subject-book" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/></svg></span><h3>${escape(name)}</h3><p>${materials.length} materi tersimpan</p><details class="subject-materials"><summary>Buka materi</summary>${materials.length ? `<ul>${materials.map(source => `<li><button data-subject-source="${escape(source.id)}">${escape(lessonTitle(source))}</button></li>`).join('')}</ul>` : '<p>Belum ada materi di pelajaran ini. Kelompokkan materi melalui panel di bawah.</p>'}</details><details class="subject-edit"><summary>Kelola pelajaran</summary><form data-index="${i}"><label>Ubah nama <input name="subject" value="${escape(name)}" required maxlength="100"></label><button>Simpan</button><button type="button" data-delete="${i}">Hapus pelajaran</button></form><p>Materi tetap tersimpan saat pelajaran dihapus.</p></details></article>`;
        }).join("") || '<div class="subject-empty"><img src="/assets/omnilearn-study-mark.svg" width="96" height="96" alt=""><h3>Belum ada mata pelajaran</h3><p>Tambahkan pelajaran pertama, lalu kelompokkan materi yang sudah kamu simpan.</p></div>'}</div><p class="subject-no-match" hidden>Tidak ada pelajaran yang cocok. Ubah pencarianmu.</p>`),
      );
      node.classList.add('subjects-collection');
      function change(old, name) {
        commit((s) => {
          if (s.profile.subjects !== undefined && !Array.isArray(s.profile.subjects))
            s.profile.legacySubjects = s.profile.subjects;
          s.profile.subjects = [
            ...new Set(
              [...subjectNames(s.profile.subjects), ...names]
                .filter((x) => x !== old)
                .concat(name ? [name] : []),
            ),
          ];
          s.sources.forEach((x) => {
            if (old !== null && x.subject === old) x.subject = name;
          });
        }, () => render(host, view, api));
      }
      node.onsubmit = (e) => {
        e.preventDefault();
        const value = e.target.elements.subject.value.trim();
        if (value)
          change(
            e.target.dataset.index === undefined
              ? null
              : names[e.target.dataset.index],
            value,
          );
      };
      node.onclick = (e) => {
        const open = e.target.closest('[data-subject-source]');
        if (open) {
          if (api.selectSource(open.dataset.subjectSource)) api.navigate(api.getSource(open.dataset.subjectSource)?.text?.trim() ? 'journey' : 'sources');
          else saveStatus.textContent = 'Materi belum dapat dibuka. Tunggu proses saat ini selesai.';
          return;
        }
        const b = e.target.closest("[data-delete]");
        if (b) {
          const name = names[b.dataset.delete];
          const count = sources.filter(source => source.subject === name).length;
          if (confirm(`Hapus pelajaran “${name}”? ${count} materi tetap tersimpan di Catatan tanpa pelajaran ini.`))
            change(name, "");
        }
      };
      const sortSubjects = () => {
        const query=node.querySelector('.subject-search').value.toLowerCase();
        const byCount=node.querySelector('.subject-sort').value==='count';
        const items=[...node.querySelectorAll('.master-subject')].sort((a,b)=>(byCount?Number(b.dataset.count)-Number(a.dataset.count):0)||a.dataset.name.localeCompare(b.dataset.name,'id'));
        for(const item of items){item.hidden=!item.dataset.name.includes(query);node.querySelector('.subject-items').append(item);}
        const visible = items.filter(item => !item.hidden).length;
        node.querySelector('.subject-result-count').textContent = `${visible} pelajaran`;
        node.querySelector('.subject-no-match').hidden = !items.length || visible > 0;
      };
      node.querySelector('.subject-search').oninput=sortSubjects;node.querySelector('.subject-sort').onchange=sortSubjects;sortSubjects();
      const assignment = section(
        "Kelompokkan materi",
        window.OmniHtml.fragment(sources
          .map(
            (s) =>
              `<label class="master-assignment">${escape(lessonTitle(s))}<select data-assign="${escape(s.id)}"><option value="">Tanpa pelajaran</option>${names.map((n) => `<option ${s.subject === n ? "selected" : ""}>${escape(n)}</option>`).join("")}</select></label>`,
          )
          .join("") || "<p>Unggah materi terlebih dahulu.</p>"),
      );
      assignment.onchange = (e) => {
        if (e.target.dataset.assign)
          commit((s) => {
            s.sources.find((x) => x.id === e.target.dataset.assign).subject =
              e.target.value;
          }, () => render(host, view, api));
      };
      const subjectLayout = document.createElement('div');
      subjectLayout.className = 'management-columns';
      subjectLayout.append(node, assignment);
      host.append(subjectLayout);
    }
    if (view === "streaks") {
      host.querySelector('.master-heading p').textContent = 'Lihat hari aktif, poin, dan latihan yang perlu diulang.';
      const events = state.activity?.events || [];
      host.insertAdjacentHTML('beforeend', `<div class="learning-summary">${[[summary.streak+' hari','Streak saat ini'],[metrics.longestStreak+' hari','Streak terpanjang'],[metrics.xp.toLocaleString('id-ID'),'Total XP'],[metrics.cardsDue,'Flashcard perlu diulang']].map(([value,label])=>`<article><strong>${value}</strong><span>${label}</span></article>`).join('')}</div>`);
      const counts = new Map();
      for (const event of events) counts.set(event.day, (counts.get(event.day) || 0) + 1);
      const calendar = section('Kalender belajar', window.OmniHtml.fragment(`<p>365 hari terakhir. Semua tanggal mengikuti waktu Jakarta.</p><div class="activity-calendar-scroll"><div class="master-calendar" role="img" aria-label="Kalender: ${counts.size} hari memiliki aktivitas dalam riwayat yang tersimpan. Rincian aktivitas tersedia di bawah.">${Array.from({length:365},(_,i)=>{
        const day=activityDay(Date.now()-(364-i)*86400000), count=counts.get(day)||0;
        return `<span class="${count?'studied':''}" title="${day}: ${count} aktivitas" aria-hidden="true"></span>`;
      }).join('')}</div></div><div class="activity-legend"><span><i aria-hidden="true"></i>Belum tercatat</span><span><i class="studied" aria-hidden="true"></i>Ada aktivitas</span></div><p class="activity-footnote">Riwayat dibatasi 1.000 aktivitas terbaru. Warna menunjukkan aktivitas, bukan tingkat penguasaan.</p>`));
      calendar.classList.add('activity-calendar-panel');
      const days = new Intl.DateTimeFormat('id-ID', { weekday:'short', timeZone:'Asia/Jakarta' });
      const week = document.createElement('ol');
      week.className = 'activity-week';
      week.setAttribute('aria-label', 'Jumlah aktivitas tujuh hari terakhir');
      for (let offset = 6; offset >= 0; offset--) {
        const time = Date.now() - offset * 86400000;
        const day = document.createElement('li');
        const total = counts.get(activityDay(time)) || 0;
        const label = document.createElement('strong');
        label.textContent = total;
        day.title = activityDay(time);
        day.append(days.format(time), label);
        if (total) day.classList.add('studied');
        if (!offset) day.setAttribute('aria-current', 'date');
        week.append(day);
      }
      calendar.querySelector('h2').after(week);
      const labels={lesson:'Bab dipelajari',quiz:'Jawaban kuis',review:'Ulangan flashcard',note:'Catatan disimpan',focus:'Sesi fokus selesai'};
      const history = section('Riwayat terbaru', window.OmniHtml.fragment(events.length ? `<ul class="study-history" tabindex="0" aria-label="Riwayat terbaru">${events.slice(-20).reverse().map(event=>`<li><div><strong>${escape(labels[event.type]||'Aktivitas belajar')}</strong><p>${escape(event.topic||'Tanpa topik')}</p></div><div><time datetime="${escape(event.day)}">${escape(event.day)}</time><span>${Number(event.points)||0} XP</span></div></li>`).join('')}</ul>` : `<div class="progress-empty"><h3>Mulai dari satu pelajaran</h3><p>Selesaikan bab, jawab kuis, atau ulangi flashcard. Aktivitasmu akan tercatat di sini.</p>${action('Buka materi','notes')}</div>`));
      const activityLayout = document.createElement('div');
      activityLayout.className = 'management-columns';
      activityLayout.append(calendar, history);
      host.append(activityLayout);
      const year = calendar.querySelector('.activity-calendar-scroll');
      year.tabIndex = 0;
      year.scrollLeft = year.scrollWidth;
    }
    if (view === "leaderboard") {
      host.querySelector('.master-heading p').remove();
      const personal = section('Progres pribadi', window.OmniHtml.fragment(`<dl class="ranking-personal"><div><dt>Total XP</dt><dd>${metrics.xp.toLocaleString('id-ID')}</dd></div><div><dt>Hari beruntun</dt><dd>${summary.streak}</dd></div><div><dt>Level</dt><dd>${metrics.level}</dd></div></dl><div class="panel-actions">${action('Lihat progresku','streaks')}${action('Lanjutkan belajar','notes')}</div>`));
      const availability = section('Peringkat bersama belum tersedia', 'Aktivitas dan poin belajarmu tersimpan secara pribadi di perangkat ini.');
      const rankingLayout = document.createElement('div');
      rankingLayout.className = 'management-columns';
      personal.querySelector('.panel-actions').before(window.OmniHtml.fragment(
        `<div class="rank-progress"><progress aria-label="Progres XP" max="100" value="${metrics.levelProgress}"></progress>
        <span>${metrics.nextLevelXp - metrics.xp} XP menuju level ${metrics.level + 1}</span></div>`));
      rankingLayout.append(personal, availability);
      host.append(rankingLayout);
    }
    if (view === "profile") {
      host.querySelector('.master-heading p').textContent = 'Kelola identitas, preferensi, dan data belajarmu.';
      section('Profil pelajar', window.OmniHtml.fragment(`<div class="profile-person"><div class="profile-avatar" aria-hidden="true">${escape((profile.name||'O').trim().charAt(0).toLocaleUpperCase('id-ID'))}</div><div><h2>${escape(profile.name||'Pelajar OmniLearn')}</h2><p>Level ${metrics.level} · Progres tersimpan di perangkat ini</p></div><button data-open="account">Kelola akun</button></div><div class="learning-summary">${[[metrics.xp.toLocaleString('id-ID'),'Total XP'],[summary.streak+' hari','Streak'],[sources.filter(s=>typeof s.notes==='string'&&s.notes.trim()).length,'Catatan terisi'],[dashboard.exams,'Ujian selesai']].map(([value,label])=>`<article><strong>${value}</strong><span>${label}</span></article>`).join('')}</div><div class="profile-level"><span>Level ${metrics.level}</span><progress max="100" value="${metrics.levelProgress}" aria-label="Progres XP">${metrics.levelProgress}%</progress><span>${metrics.nextLevelXp-metrics.xp} XP ke level berikutnya</span></div>`)).classList.add('profile-overview');
      const preferences = section(
        "Preferensi pribadi",
        window.OmniHtml.fragment(`<form><label>Nama tampilan <input name="learnerName" maxlength="50" value="${escape(profile.name || "")}" autocomplete="nickname"></label><label>Bahasa jawaban <select name="language"><option value="auto">Otomatis</option><option value="id">Indonesia</option><option value="en">English</option></select></label><div class="panel-actions"><button class="primary">Simpan preferensi</button><button type="button" data-open="settings">Tampilan &amp; preferensi AI</button></div><p role="status"></p></form>`),
      );
      preferences.querySelector("select").value = profile.language || "auto";
      preferences.onsubmit = (e) => {
        e.preventDefault();
        commit((s) => {
          s.profile.name = e.target.elements.learnerName.value.trim();
          s.profile.language = e.target.elements.language.value;
        }, () => {
          e.target.querySelector('[role=status]').textContent = 'Preferensi tersimpan di pustaka perangkat.';
          const name = api.snapshot().profile.name || 'Pelajar OmniLearn';
          host.querySelector('.profile-person h2').textContent = name;
          host.querySelector('.profile-avatar').textContent = name.trim().charAt(0).toLocaleUpperCase('id-ID');
          updateProfile(api.snapshot().profile.name, metrics.level);
        });
        const language = document.querySelector("#outputLanguage");
        if (language) language.value = e.target.elements.language.value;
        e.target.querySelector('[role=status]').textContent = '';
      };
      const identity = section("Identitas akun", window.OmniHtml.fragment("<p>Memeriksa akun…</p>"));
      const usage = section("Penggunaan nyata",
        window.OmniHtml.fragment(`<div class="profile-usage-grid">
          <article><strong>${sources.length}</strong><span>Materi tersimpan</span></article>
          <article><strong>${sources.filter(s => typeof s.notes === 'string' && s.notes.trim()).length}</strong><span>Catatan terisi</span></article>
          <article><strong>${sources.filter(s => s.hasOriginal).length}</strong><span>File asli tersimpan</span></article>
          <article><strong>${metrics.cardsReviewed}</strong><span>Ulangan flashcard</span></article>
          <article><strong>${summary.answered}</strong><span>Jawaban kuis tercatat</span></article>
          <article><strong>${metrics.xp}</strong><span>XP tercatat</span></article>
        </div><p>Hanya aktivitas yang tercatat di perangkat ini. Batas langganan atau kuota API tidak ditampilkan karena belum diverifikasi.</p>`));
      host.insertBefore(usage, identity);
      const profileSections = [preferences, usage, identity];
      const profileTabs = document.createElement('div');
      profileTabs.className = 'profile-tabs';
      profileTabs.setAttribute('role', 'tablist');
      profileTabs.setAttribute('aria-label', 'Bagian profil');
      const tabButtons = ['Preferensi', 'Penggunaan', 'Akun'].map((label, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'profile-tab-' + index;
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', 'profile-panel-' + index);
        button.textContent = label;
        profileTabs.append(button);
        const section = profileSections[index];
        section.id = 'profile-panel-' + index;
        section.setAttribute('role', 'tabpanel');
        section.setAttribute('aria-labelledby', button.id);
        return button;
      });
      const activateProfileTab = index => {
        profileSections.forEach((panel, i) => { panel.hidden = i !== index; });
        tabButtons.forEach((button, i) => {
          button.setAttribute('aria-selected', String(i === index));
          button.tabIndex = i === index ? 0 : -1;
        });
      };
      tabButtons.forEach((button, index) => {
        button.addEventListener('click', () => activateProfileTab(index));
        button.addEventListener('keydown', e => {
          const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabButtons.length - 1 :
            delta ? (index + delta + tabButtons.length) % tabButtons.length : null;
          if (next === null) return;
          e.preventDefault();
          activateProfileTab(next);
          tabButtons[next].focus();
        });
      });
      const profileSettings = document.createElement('div');
      profileSettings.className = 'profile-settings';
      profileSettings.append(profileTabs, ...profileSections);
      const profileLayout = document.createElement('div');
      profileLayout.className = 'management-columns profile-layout';
      host.querySelector('.master-heading').insertAdjacentHTML('beforeend', action('Pengaturan belajar', 'settings'));
      profileLayout.append(host.querySelector('.profile-overview'), profileSettings);
      host.append(profileLayout);
      activateProfileTab(0);
      try {
        const status = await fetch('/api/account/status');
        if (!status.ok) throw new Error('Account status unavailable');
        const config = await status.json();
        const response = config.configured && config.sessionPresent !== false
          ? await fetch('/api/account/me') : null;
        const result = response?.ok ? await response.json() : null;
        if (identity.isConnected)
          identity.textContent = !config.configured
            ? 'Akun cloud belum dikonfigurasi. Pustaka tetap tersedia di perangkat.'
            : result?.user
            ? `${result.user.displayName || ""} · ${result.user.email || ""}`
            : "Belum masuk ke akun. Preferensi dan pustaka perangkat tetap tersedia.";
      } catch {
        if (identity.isConnected)
          identity.textContent = "Identitas akun belum dapat diperiksa.";
      }
      if (identity.isConnected) {
        const links = document.createElement('div');
        links.className = 'panel-actions';
        const accountButton = document.createElement('button');
        accountButton.type = 'button';
        accountButton.textContent = 'Akun & sinkronisasi';
        accountButton.onclick = () => api.navigate('account');
        const backupButton = document.createElement('button');
        backupButton.type = 'button';
        backupButton.textContent = 'Cadangan & sumber';
        backupButton.onclick = () => api.navigate('sources');
        links.append(accountButton, backupButton);
        identity.append(links);
      }
    }
    if (view === "help") {
      section(
        "Format yang didukung",
        window.OmniHtml.fragment("<p>PDF, DOCX, PPTX, XLSX, TXT, gambar, MP3, WAV, M4A, MP4, MOV, WEBM serta subtitle SRT/VTT. Batas berkas dan format aktual tercantum pada diagnostik kemampuan server di bawah.</p>"),
      );
      section(
        "Mulai belajar",
        window.OmniHtml.fragment("<ol><li>Unggah materi melalui Dashboard.</li><li>Buka sumber dan periksa hasil ekstraksi.</li><li>Pilih ringkasan, tutor, kuis, atau flashcard.</li><li>Cadangkan pustaka melalui halaman Sumber.</li></ol><details><summary>Mengapa AI belum menjawab?</summary><p>Ekstraksi, OCR, dan analisis AI adalah tahap terpisah. Periksa status, tunggu batas retry jika kuota habis, lalu coba ulang melalui Permintaan tersimpan. Materi yang telah tersimpan tetap tersedia.</p></details>" +
          action("Permintaan tersimpan", "recovery")),
      );
      const diagnostic = section(
        "Diagnostik koneksi",
        window.OmniHtml.fragment('<p role="status">Memeriksa server…</p>'),
      );
      try {
        const data = await Promise.all(
          ["/api/health", "/api/provider/status", "/api/capabilities"].map(
            async (url) => {
              const response = await fetch(url);
              if (!response.ok) throw Error(`HTTP ${response.status}`);
              return response.json();
            },
          ),
        );
        if (diagnostic.isConnected) {
          diagnostic.replaceChildren();
          const h = document.createElement("h2");
          h.textContent = "Diagnostik aman · versi pengembangan";
          const pre = document.createElement("pre");
          pre.textContent = JSON.stringify(data, null, 2);
          diagnostic.append(h, pre);
        }
      } catch (error) {
        diagnostic.textContent = error.message;
      }
    }
    if (view === "updates") {
      host.querySelector('.master-heading p').textContent = 'Riwayat fitur, perbaikan, dan keterbatasan yang masih tercatat.';
      const updates = section("Riwayat versi", window.OmniHtml.fragment('<p role="status">Memuat riwayat perubahan…</p>'));
      updates.classList.add('release-timeline');
      try {
        const [module, response] = await Promise.all([
          import('./release-history.js'),
          fetch('/data/releases.json', { cache: 'no-store' })
        ]);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const manifest = module.validateReleaseManifest(await response.json());
        if (host.isConnected && host.dashboardRenderId === renderId)
          module.mountReleaseHistory(updates, manifest);
      } catch (error) {
        if (host.isConnected && host.dashboardRenderId === renderId) {
          updates.replaceChildren();
          const message = document.createElement('p');
          message.setAttribute('role', 'alert');
          message.textContent = 'Riwayat versi belum bisa dimuat: ' + error.message;
          updates.append(message);
        }
      }
    }
    if (view !== 'home' && view !== 'dashboard' && host.isConnected && host.dashboardRenderId === renderId) {
      const { enterView } = await import('./ui-motion.js');
      if (host.dashboardRenderId === renderId) enterView(host);
    }
  }
  window.OmniDashboard = { render, updateProfile };
})();
