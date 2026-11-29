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
  const HOME_DRAFT_KEY = 'omnilearn-home-draft';
  const action = (label, view) =>
    `<button data-open="${view}">${label}</button>`;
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
    host.classList.remove("video-learning");
    host.classList.toggle('master-home-mode', view === 'home');
    host.classList.toggle('master-dashboard-mode', view === 'dashboard');
    for (const page of ['notes','pinned','subjects','streaks','profile','leaderboard','updates'])
      host.classList.toggle('page-' + page, view === page);
    const summary = activitySummary(state.activity);
    const metrics = progressMetrics(sources, state.activity);
    const dashboard = dashboardMetrics(sources, profile, state.activity);
    const top = document.querySelector(".product-top");
    let badge = top.querySelector(".master-profile");
    if (!badge) {
      badge = document.createElement("a");
      badge.className = "master-profile";
      badge.href = "/dashboard?view=profile";
      badge.dataset.view = "profile";
      top.append(badge);
    }
    badge.textContent = profile.name || 'Profil';
    badge.setAttribute('aria-label', `Profil ${profile.name || 'pelajar'}, level ${summary.level}`);
    const title = {
      home: "Apa yang ingin kamu pahami?",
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
      function draw() {
        const query = search.value.trim().toLocaleLowerCase('id');
        const hasFilters = query || type.value !== 'all' || subject.value;
        const list = sources
          .filter(
            (s) =>
              (!pinned || s.pinned) &&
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
                  `<article class="master-note"><div class="note-identity"><span class="note-subject">${escape(s.subject || 'Tanpa folder')}</span>${s.pinned ? '<span class="note-pin">Disematkan</span>' : ''}</div><h3><button class="note-title" data-source-id="${escape(s.id)}">${escape(lessonTitle(s))}</button></h3><p class="note-excerpt">${escape((s.notes || s.text || '').trim().slice(0, 180)) || 'Belum ada teks untuk dipelajari.'}</p><div class="note-metadata"><span>${escape(assistantLessonLabel(s) || ({document:'Dokumen',slide:'Slide',audio:'Audio',video:'Video',youtube:'YouTube',paste:'Teks tempel'})[kind(s)])}</span><span>${Array.isArray(s.journey?.chapters) ? `${s.journey.chapters.length} bab` : 'Bab belum disusun'}</span></div>${s.meta?.uploadState && s.meta.uploadState !== 'completed' ? '<p class="note-warning">Ekstraksi belum selesai. Tinjau sumber asli.</p>' : s.meta?.partialRead || s.meta?.truncated ? '<p class="note-warning">Teks sebagian; periksa sumber asli.</p>' : ''}<div class="note-footer"><time>${escape(new Date(s.lastOpenedAt || s.createdAt).toLocaleDateString('id-ID'))}</time><details class="note-actions"><summary aria-label="Kelola ${escape(lessonTitle(s))}">Kelola</summary><div class="panel-actions">${s.text?.trim() ? `<button data-tutor-source="${escape(s.id)}">Pakai di tutor</button>` : ''}<button data-edit-note="${escape(s.id)}">Edit catatan</button><button data-rename-id="${escape(s.id)}">Ubah judul</button><button data-pin-id="${escape(s.id)}" aria-pressed="${!!s.pinned}">${s.pinned ? 'Lepas pin' : 'Sematkan'}</button><button data-source="${escape(s.id)}" data-action="delete">Hapus</button></div><details><summary>Sumber asli</summary><p>${escape(s.name)}</p></details></details></div></article>`,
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
      if (profile.name?.trim()) {
        const greeting = document.createElement('p');
        greeting.className = 'home-greeting';
        greeting.textContent = 'Halo, ' + profile.name.trim();
        hero.querySelector('h1').before(greeting);
      }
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
        <label class="home-input-label" for="homeQuestion">Pertanyaan untuk tutor</label>
        <textarea id="homeQuestion" placeholder="Contoh: Mengapa bulan terlihat berubah bentuk?" required maxlength="8000" rows="2"></textarea>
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
        <div class="home-composer-actions">
          <button type="button" data-record-audio><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11a6 6 0 0 0 12 0m-6 6v4m-3 0h6"/></svg>Rekam</button>
          <button type="button" data-home-picker disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5"/></svg>Unggah</button>
          <button type="button" data-transcript><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>YouTube</button>
          <button class="primary" type="submit">Kirim <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-5 5 5-5 5 5"/></svg></button>
        </div>
        <input id="homeFilePicker" type="file" multiple hidden>
        <p id="homeDropHint" class="home-drop-hint" hidden>Seret file ke kotak ini atau pilih Unggah.</p>
        <ul class="home-staged-files" aria-label="File yang dipilih" hidden></ul>
        <button type="button" data-confirm-files hidden>Unggah file</button>
        <p data-file-status role="status"></p><span id="recordStatus" role="status"></span>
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
      import('./home-drop.js').then(({mountHomeFiles}) => {
        if (!form.isConnected || !window.OmniUploads) return;
        mountHomeFiles(form, window.OmniUploads, window.OmniCapabilities);
        form.querySelector('#homeDropHint').hidden = false;
        form.querySelector('[data-home-picker]').setAttribute('aria-describedby', 'homeDropHint');
      }).catch(() => {
        form.querySelector('[data-file-status]').textContent = 'Pemilih file belum tersedia. Kamu bisa unggah melalui halaman Sumber.';
      });
      form.onsubmit = (e) => {
        e.preventDefault();
        const submitted = draftInput.value;
        const button = form.querySelector('button[type="submit"]');
        if (button.disabled) return;
        form.setAttribute('data-submitting', '');
        button.disabled = true;
        Promise.resolve(api.submitDashboardChat(submitted))
          .then(async result => {
            if (result?.ok !== true) return;
            const {clearSubmittedDraft} = await import('./home-draft.js');
            let cleared = false;
            try { cleared = clearSubmittedDraft(sessionStorage, HOME_DRAFT_KEY, submitted); } catch {}
            const visibleDraft = document.getElementById('homeQuestion');
            if (visibleDraft?.value === submitted && (cleared || visibleDraft === draftInput)) {
              visibleDraft.value = '';
              visibleDraft.style.height = '';
            }
          })
          .catch(error => {
            const status = chat.querySelector('#recordStatus');
            status.textContent = error?.message || 'Pesan belum terkirim.';
          })
          .finally(() => {
            form.removeAttribute('data-submitting');
            api.refreshChatControls();
            if (draftInput.isConnected) draftInput.focus();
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
      desk.append(studyContext);
      const collection = library(false, 'Catatan belajarmu');
      collection.classList.add('home-library', 'workspace-library');
      collection.querySelector('h2').insertAdjacentHTML('afterend', '<a class="manage-folders" href="/dashboard?view=subjects" data-view="subjects">Kelola folder</a>');
      const shelf = document.createElement('div');
      shelf.className = 'home-library-layout';
      shelf.append(collection, tools);
      host.append(shelf);
      pick.onclick = () => openSourcePicker(pick, source => {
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
      host.querySelector('.master-heading p').textContent=summary.answered
        ? summary.answered+' jawaban kuis tersimpan'+(summary.accuracy===null?'':' · '+summary.accuracy+'% benar')
        : 'Progres belajar dan materi tersimpan.';
      const summaryItems = [
        [dashboard.materials, 'Materi tersimpan', 'notes', 'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5'],
        [summary.streak, 'Hari beruntun', 'streaks', 'M12 3c1 5 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 3-6 0 3 1 4 3 4 1-3 1-6 0-9Z'],
        [metrics.cardsDue, 'Flashcard siap diulang', dashboard.reviewSourceId ? 'cards' : 'notes', 'M5 7h15v13H5zM3 16V3h14M8 11h9m-9 4h6'],
        [dashboard.focusMinutes, 'Menit fokus', '#dashboard-focus', 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18']
      ];
      host.append(window.OmniHtml.fragment(`<div class="master-stats dashboard-summary">${summaryItems.map(([value, label, route, path]) => {
        const navigation = route.startsWith('#') ? `href="${route}" data-focus-shortcut`
          : `href="/dashboard?view=${route}" data-view="${route}"${route === 'cards' ? ' data-review-due' : ''}`;
        return `<a ${navigation}><i class="dashboard-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></i><div><strong>${escape(value)}</strong><span>${escape(label)}</span></div></a>`;
      }).join('')}</div>`));
      const level = section('Progres level', window.OmniHtml.fragment(`<div class="progress-level"><div><strong>Level ${metrics.level}</strong><span>${metrics.xp} XP</span></div><progress max="100" value="${metrics.levelProgress}" aria-label="Progres XP">${metrics.levelProgress}%</progress><p>${metrics.nextLevelXp-metrics.xp} XP menuju level ${metrics.level+1}</p></div>`));
      level.classList.add('dashboard-level');
      host.querySelector('[data-review-due]')?.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (api.selectSource(dashboard.reviewSourceId)) api.navigate('cards');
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
        <div class="dashboard-chart"></div><p>Jumlah aktivitas per hari · Waktu Jakarta<span data-chart-hint hidden> · Geser untuk melihat semua tanggal</span></p>`));
      chart.classList.add('dashboard-weekly');
      const chartBars = chart.querySelector('.dashboard-chart');
      const period = chart.querySelector('select');
      const recent = section('Aktivitas terbaru', window.OmniHtml.fragment('<div data-history></div>'));
      recent.classList.add('dashboard-recent');
      const dates = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });
      const labels = { lesson: 'Bab dipelajari', quiz: 'Jawaban kuis', review: 'Ulangan flashcard', note: 'Catatan disimpan', focus: 'Sesi fokus selesai' };
      function drawActivity() {
        const activity = api.snapshot().activity;
        const totals = dashboardMetrics(sources, profile, activity, Date.now(), Number(period.value));
        host.querySelector('[data-focus-shortcut] strong').textContent = totals.focusMinutes.toLocaleString('id-ID');
        host.querySelector('.dashboard-summary [data-view=streaks] strong').textContent = activitySummary(activity).streak;
        const max = Math.max(1, ...totals.week.map(day => day.count));
        chartBars.replaceChildren(window.OmniHtml.fragment(`<ol class="study-chart-bars${totals.week.length > 7 ? ' is-expanded' : ''}" role="list" aria-label="Aktivitas harian">${totals.week.map(day => {
          const label = dates.format(new Date(day.day + 'T00:00:00Z'));
          return `<li aria-label="${label}, ${day.count} aktivitas">
            <span class="study-chart-track" aria-hidden="true"><span style="--activity:${day.count / max}"></span></span>
            <strong aria-hidden="true">${day.count}</strong><time datetime="${day.day}" aria-hidden="true">${label}</time></li>`;
        }).join('')}</ol>`));
        const bars = chartBars.querySelector('ol');
        const canScroll = bars.scrollWidth > bars.clientWidth;
        chart.querySelector('[data-chart-hint]').hidden = !canScroll;
        if (canScroll) {
          bars.tabIndex = 0;
          bars.scrollLeft = bars.scrollWidth;
        }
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
      planning.append(timer, level);
      overview.append(collection, planning, chart, recent);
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
      host.querySelector('.master-heading p').textContent = 'Materi, bab, dan catatan belajarmu dalam satu koleksi.';
      host.querySelector('.master-heading').insertAdjacentHTML('beforeend', `<div class="panel-actions">${action('Tambah sumber','sources')}${sources.length ? action('Edit catatan aktif','note-editor') : ''}</div>`);
      library(false, 'Catatan tersimpan').classList.add('workspace-library');
    }
    if (view === "subjects") {
      const names = [
        ...new Set([
          ...subjectNames(profile.subjects),
          ...sources.map((s) => s.subject).filter(Boolean),
        ]),
      ];
      host.querySelector('.master-heading p').textContent = 'Kelompokkan materi dan lanjutkan belajar per pelajaran.';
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
            if (x.subject === old) x.subject = name;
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
        if (b && confirm("Hapus pelajaran ini? Materi tetap disimpan."))
          change(names[b.dataset.delete], "");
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
      const labels={lesson:'Bab dipelajari',quiz:'Jawaban kuis',review:'Ulangan flashcard',note:'Catatan disimpan',focus:'Sesi fokus selesai'};
      const history = section('Riwayat terbaru', window.OmniHtml.fragment(events.length ? `<ul class="study-history">${events.slice(-20).reverse().map(event=>`<li><div><strong>${escape(labels[event.type]||'Aktivitas belajar')}</strong><p>${escape(event.topic||'Tanpa topik')}</p></div><div><time datetime="${escape(event.day)}">${escape(event.day)}</time><span>${Number(event.points)||0} XP</span></div></li>`).join('')}</ul>` : `<div class="progress-empty"><h3>Mulai dari satu pelajaran</h3><p>Selesaikan bab, jawab kuis, atau ulangi flashcard. Aktivitasmu akan tercatat di sini.</p>${action('Buka materi','notes')}</div>`));
      const activityLayout = document.createElement('div');
      activityLayout.className = 'management-columns';
      activityLayout.append(calendar, history);
      host.append(activityLayout);
    }
    if (view === "leaderboard") {
      host.querySelector('.master-heading p').remove();
      const personal = section('Progres pribadi', window.OmniHtml.fragment(`<dl class="ranking-personal"><div><dt>Total XP</dt><dd>${metrics.xp.toLocaleString('id-ID')}</dd></div><div><dt>Hari beruntun</dt><dd>${summary.streak}</dd></div><div><dt>Level</dt><dd>${metrics.level}</dd></div></dl><div class="panel-actions">${action('Lihat progresku','streaks')}${action('Lanjutkan belajar','notes')}</div>`));
      const availability = section('Peringkat bersama belum tersedia', 'Aktivitas dan poin belajarmu tersimpan secara pribadi di perangkat ini.');
      const rankingLayout = document.createElement('div');
      rankingLayout.className = 'management-columns';
      rankingLayout.append(availability, personal);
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
          badge.textContent = name;
          badge.setAttribute('aria-label', `Profil ${name}, level ${metrics.level}`);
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
      profileLayout.append(profileSettings, host.querySelector('.profile-overview'));
      host.append(profileLayout);
      activateProfileTab(0);
      try {
        const response = await fetch("/api/account/me");
        const result = await response.json();
        if (identity.isConnected)
          identity.textContent = response.ok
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
    if (host.isConnected && host.dashboardRenderId === renderId) {
      const { enterView } = await import('./ui-motion.js');
      if (host.dashboardRenderId === renderId) enterView(host);
    }
  }
  window.OmniDashboard = { render };
})();
