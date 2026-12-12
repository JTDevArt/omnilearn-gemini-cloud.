/* V4 lesson/quiz workspaces use the existing same-origin request helper. */
(() => {
  const safe = (value) => escapeHtml(String(value ?? ''));
  async function check(question, answer) {
    return safeRequestJson(
      '/api/quiz/check',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer })
      },
      { timeoutMs: 10000, stageContext: 'quiz-check' }
    );
  }
  function renderQuiz(host, data, state = { index: 0, answers: {} }) {
    const questions = data.questions;
    const index = state.index;
    const question = questions[index];
    if (!question) return;
    const checked = state.answers[index];
    const field =
      question.type === 'truefalse'
        ? '<label><input type="radio" name="v4answer" value="true"> Benar / True</label><label><input type="radio" name="v4answer" value="false"> Salah / False</label>'
        : question.type === 'blanks'
          ? '<label>Jawaban singkat<input name="v4answer" autocomplete="off" required></label>'
          : question.type === 'ordering'
            ? `<p>Pilih urutan, tanpa mengulang pilihan.</p>${question.items.map((_, i) => `<label>Posisi ${i + 1}<select name="position">${question.items.map((item) => `<option value="${safe(item.id)}">${safe(item.text)}</option>`).join('')}</select></label>`).join('')}`
            : question.left
                .map(
                  (item) =>
                    `<label>${safe(item.text)}<select name="pair" data-left="${safe(item.id)}">${question.right.map((right) => `<option value="${safe(right.id)}">${safe(right.text)}</option>`).join('')}</select></label>`
                )
                .join('');
    const answers = questions.map((_, position) => state.answers[position]).filter(Boolean);
    const correct = answers.filter(answer => answer.correct).length;
    host.innerHTML = window.OmniHtml.sanitize(`<section class="v4-quiz"><div class="panel-actions"><span>Soal ${index + 1} / ${questions.length}</span><span>${answers.length} dari ${questions.length} dijawab</span>${answers.length ? `<span>${correct} benar</span>` : ''}<button data-reset-quiz>Ulangi</button></div><h3>${safe(question.question)}</h3><form><fieldset ${checked ? 'disabled' : ''}>${field}</fieldset><div class="panel-actions"><button type="submit" ${checked ? 'disabled' : ''}>Periksa jawaban</button><button type="button" data-hint>Petunjuk</button></div><p data-check-status role="status"></p></form>${checked ? `<div class="quiz-feedback-box ${checked.correct ? 'is-correct' : 'is-wrong'}"><strong>${checked.correct ? '✓ Tepat' : 'Perlu diulang'}</strong><div>${renderMarkdownToSafeHtml(checked.explanation)}</div></div>` : ''}<div class="panel-actions"><button data-prev ${index === 0 ? 'disabled' : ''}>Sebelumnya</button><button data-next ${!checked || index === questions.length - 1 ? 'disabled' : ''}>Berikutnya</button></div></section>`);
    host.querySelector('[data-hint]').onclick = () =>
      (host.querySelector('[data-check-status]').textContent =
        question.hint || 'Baca kembali konsep terkait di sumber.');
    host.querySelector('[data-reset-quiz]').onclick = () => {
      state.index = 0;
      state.answers = {};
      window.OmniProduct?.persist();
      renderQuiz(host, data, state);
    };
    host.querySelector('[data-prev]').onclick = () => {
      state.index--;
      window.OmniProduct?.persist();
      renderQuiz(host, data, state);
    };
    host.querySelector('[data-next]').onclick = () => {
      state.index++;
      window.OmniProduct?.persist();
      renderQuiz(host, data, state);
    };
    host.querySelector('form').onsubmit = async (event) => {
      event.preventDefault();
      if (state.answers[index] || event.target.querySelector('[type=submit]').disabled) return;
      let answer;
      if (question.type === 'truefalse') {
        const selected = host.querySelector('[name=v4answer]:checked');
        if (!selected) return;
        answer = selected.value === 'true';
      } else if (question.type === 'blanks')
        answer = host.querySelector('[name=v4answer]').value;
      else if (question.type === 'ordering')
        answer = [...host.querySelectorAll('[name=position]')].map(
          (el) => el.value
        );
      else
        answer = [...host.querySelectorAll('[name=pair]')].map((el) => ({
          leftId: el.dataset.left,
          rightId: el.value
        }));
      const submit = event.target.querySelector('[type=submit]');
      submit.disabled = true;
      const key = getTabCacheKey('quiz');
      try {
        const result = await check(question, answer);
        if (!submit.isConnected || key !== getTabCacheKey('quiz') || state.answers[index]) return;
        if (!result.valid)
          throw new Error(
            'Pilihan tidak valid. Periksa urutan atau pasangan yang berulang.'
          );
        state.answers[index] = result;
        window.OmniProduct?.record({
          id: quizEventId(question.question),
          type: 'quiz',
          correct: result.correct,
          topic: question.question
        });
        window.OmniProduct?.persist();
        renderQuiz(host, data, state);
      } catch (error) {
        if (!submit.isConnected) return;
        submit.disabled = false;
        host.querySelector('[data-check-status]').textContent = error.message;
      }
    };
    return state;
  }
  async function renderJourney(panel, api) {
    const source = api.getCurrentSource();
    panel.innerHTML =
      '<h1>Jalur belajarmu</h1><p>Bab dibuat dari sumber aktif, dengan materi, latihan, dan progres yang kamu tandai sendiri.</p>';
    if (!source) {
      panel.insertAdjacentHTML(
        'beforeend',
        '<p>Pilih atau upload sumber terlebih dahulu.</p>'
      );
      return;
    }
    if (!source.journey?.chapters?.length) {
      const title = document.createElement('h2');
      title.textContent = api.lessonTitle(source);
      panel.append(title);
      const partial = (source.meta?.partialRead || source.meta?.truncated) && !source.acceptPartial;
      if (!source.text?.trim() || partial) {
        const review = document.createElement('button');
        review.className = 'primary';
        review.textContent = 'Tinjau hasil ekstraksi';
        review.onclick = () => {
          api.navigate('sources');
          if (partial) window.OmniSourceTools.showAnalysis(source,api);
        };
        const status = document.createElement('p');
        status.textContent = partial
          ? (source.meta.partialReadNotice || 'Teks sebagian.') + ' Periksa hasil atau revisi teks sebelum membuat bab.'
          : 'Teks sumber belum tersedia untuk membuat bab.';
        panel.append(status, review);
        return;
      }
      const button = document.createElement('button');
      button.className = 'primary';
      button.textContent = 'Susun jalur dari materi ini';
      const errorNotice = document.createElement('div');
      errorNotice.className = 'study-error';
      errorNotice.setAttribute('role', 'alert');
      errorNotice.hidden = true;
      panel.append(button, errorNotice);
      button.onclick = async () => {
        if (button.disabled || api.getCurrentSource() !== source) return;
        errorNotice.hidden = true;
        errorNotice.replaceChildren();
        button.disabled = true;
        button.textContent = 'Gemini sedang menyusun bab…';
        try {
          const request = api.sourceRequest();
          const current = () => button.isConnected && api.getCurrentSource() === source &&
            source.version === request.sourceVersion && !source.journey?.chapters?.length &&
            (!request.sourcePartial || source.acceptPartial);
          await api.ensureAnalysis();
          if (!current()) throw new Error('Sumber berubah. Buka ulang materi.');
          const result = await safeRequestJson(
            '/api/study',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                task: 'journey',
                material: source.text,
                materialId: source.id,
                sessionId,
                ...request,
                outputLanguage: $('outputLanguage').value
              })
            },
            { timeoutMs: 65000, stageContext: 'journey' }
          );
          const {validDocumentLesson} = await import('./lesson-editor.js');
          if (!current()) throw new Error('Sumber berubah. Buka ulang materi.');
          if (!validDocumentLesson(result.structuredData,source.text)) throw new Error('Gemini belum menghasilkan bab yang valid.');
          const journey = result.structuredData;
          journey.title = api.lessonTitle({journey,text:source.text});
          await api.saveSourceFields(source,{journey});
          if (button.isConnected) renderJourney(panel, api);
        } catch (error) {
          button.disabled = false;
          button.textContent = 'Coba susun kembali';
          const rejectedEvidence = error.kind === 'source' || /bukti analisis tidak cocok dengan teks sumber/i.test(error.message || '');
          const description = document.createElement('p');
          description.textContent = rejectedEvidence
            ? 'Kutipan hasil AI tidak cocok dengan teks PDF yang diekstrak. Hasil ditolak agar tidak menghasilkan bab palsu. Periksa hasil OCR atau revisi teks sumber sebelum mencoba lagi.'
            : error.message;
          const review = document.createElement('button');
          review.type = 'button';
          review.textContent = 'Periksa teks sumber';
          review.onclick = () => api.navigate('sources');
          errorNotice.replaceChildren(description, review);
          errorNotice.hidden = false;

        }
      };
      return;
    }
    const chapters = source.journey.chapters;
    if (!Array.isArray(chapters) || !chapters.length) {
      panel.insertAdjacentHTML('beforeend','<p>Jalur belum berisi bab yang valid. Periksa sumber atau pulihkan versi sebelumnya.</p>'); return;
    }
    source.completedChapters ||= [];
    const chapter = api.lessonChapter(source);
    const exercise = chapter.practice?.question
      ? `<form class="chapter-practice"><h3>Cek pemahaman</h3><p id="chapterPracticeQuestion">${safe(chapter.practice.question)}</p><textarea aria-label="Jawaban latihan" aria-describedby="chapterPracticeQuestion" placeholder="Tulis jawabanmu…" required></textarea><div class="panel-actions"><button type="submit">Bandingkan jawaban</button></div><p role="status"></p><div data-practice-feedback hidden tabindex="-1"><h4>Contoh jawaban dan pembahasan</h4><div class="md-rendered">${renderMarkdownToSafeHtml([chapter.practice.answer, chapter.practice.explanation].filter(Boolean).join('\n\n'))}</div></div></form>`
      : '';
    const chapterIndex = chapters.indexOf(chapter);
    panel.innerHTML = window.OmniHtml.sanitize(`
      <header class="journey-heading">
        <div class="panel-actions">
          <h1>${safe(api.lessonTitle(source))}</h1>
          <a class="journey-source" href="/dashboard?view=sources" data-view="sources">Lihat sumber</a>
        </div>
        <div class="chapter-meter"><p class="journey-progress">${source.completedChapters.length}/${chapters.length} bab ditandai selesai</p>
        <progress max="${chapters.length}" value="${source.completedChapters.length}" aria-label="Progres bab"></progress></div>
      </header>
      <div class="journey-workspace">
        <details class="journey-outline" ${matchMedia('(max-width: 900px)').matches ? '' : 'open'}>
          <summary>Bab ${chapterIndex + 1} dari ${chapters.length}</summary>
          <nav aria-label="Bab pembelajaran">
            <h2>Daftar bab</h2>
            ${chapters.map((c, i) => `<button type="button" data-chapter="${safe(c.id)}" ${c.id === chapter.id ? 'class="active" aria-current="step"' : ''}><span>${source.completedChapters.includes(c.id) ? '✓' : i + 1}</span> ${safe(c.title)}</button>`).join('')}
          </nav>
        </details>
        <article>
          <div class="chapter-kicker">Bab ${chapterIndex + 1} dari ${chapters.length}</div>
          <h2 tabindex="-1">${safe(chapter.title)}</h2>
          ${chapter.objective ? `<p class="chapter-objective">${safe(chapter.objective)}</p>` : ''}
          <div class="md-rendered">${renderMarkdownToSafeHtml(chapter.explanation)}</div>
          ${chapter.example ? `<h3>Contoh</h3><div class="md-rendered">${renderMarkdownToSafeHtml(chapter.example)}</div>` : ''}
          ${chapter.formula ? `<div class="md-rendered">${renderMarkdownToSafeHtml(chapter.formula)}</div>` : ''}
          ${Array.isArray(chapter.sourceReferences) && chapter.sourceReferences.length ? `<p class="note-status">${chapter.sourceReferences.map(safe).join(' · ')}</p>` : ''}
          ${chapter.recap ? `<h3>Rangkuman bab</h3><div class="md-rendered">${renderMarkdownToSafeHtml(chapter.recap)}</div>` : ''}
          <div class="panel-actions"><button data-edit-chapter>Edit bab</button>${source.journeyOriginal ? '<button data-original-journey>Lihat versi AI asli</button>' : ''}</div>
          ${exercise}
          <div class="panel-actions chapter-actions">
            <button data-complete aria-pressed="${source.completedChapters.includes(chapter.id)}">✓ Tandai sudah dipelajari</button>
            <button data-ask-chapter>Tanya tutor tentang bab ini</button>
            <button class="primary" data-next-chapter ${chapterIndex === chapters.length - 1 ? 'disabled' : ''}>Bab berikutnya →</button>
          </div>
          <p>Penanda selesai mencatat aktivitasmu; bukan penilaian otomatis atas penguasaan materi.</p>
        </article>
      </div>`);
    const tools = document.createElement('aside');
    tools.className = 'journey-tools';
    tools.setAttribute('aria-label', 'Alat belajar');
    tools.innerHTML = '<h2>Alat belajar</h2><button data-open="summary">Ringkas dengan AI</button><button data-open="note-editor">Buat catatan</button><button data-open="cards">Buat flashcard</button><button data-open="quiz">Latihan soal</button><button data-open="chat">Tanya AI</button>';
    panel.querySelector('.journey-workspace').append(tools);
    tools.addEventListener('click',event=>{
      if (!event.target.closest('[data-open]')) return;
      source.activeChapter = chapter.id;
      source.studyScope = 'chapter';
      api.persist();
    },true);
    window.OmniStudyShell.bindDisclosure(panel.querySelector('.journey-outline'));
    const answerBox = panel.querySelector('.chapter-practice textarea');
    if (answerBox) {
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.textContent = 'Ke latihan ↓';
      jump.onclick = () => answerBox.focus();
      panel.querySelector('.chapter-kicker').append(jump);
    }
    const title = panel.querySelector('h1');
    if (source.meta?.origin?.startsWith('tutor-')) {
      const origin = document.createElement('p');
      origin.className = 'note-status';
      origin.textContent = source.meta.origin === 'tutor-general'
        ? 'Dari percakapan AI umum'
        : 'Turunan percakapan dari sumber';
      title.parentElement.after(origin);
      const original = api.getSource(source.meta.parentSourceId);
      if (original) {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'secondary';
        link.textContent = 'Buka sumber asli';
        link.onclick = () => { if (api.selectSource(original.id)) api.navigate('sources'); };
        origin.after(link);
      }
    }
    const practice = panel.querySelector('.chapter-practice');
    if (practice) {
      const answer = practice.querySelector('textarea');
      const status = practice.querySelector('[role=status]');
      const feedback = practice.querySelector('[data-practice-feedback]');
      answer.value = source.practiceDrafts?.[chapter.id] || '';
      answer.oninput = () => {
        (source.practiceDrafts ||= {})[chapter.id] = answer.value;
        status.textContent = '';
        api.persist();
      };
      practice.onsubmit = event => {
        event.preventDefault();
        if (!answer.value.trim()) {
          status.textContent = 'Tulis jawabanmu sebelum melihat pembahasan.';
          answer.focus();
          return;
        }
        feedback.hidden = false;
        feedback.focus();
      };
    }
    const editButton = panel.querySelector('[data-edit-chapter]');
    editButton.onclick = async () => {
      const {openChapterEditor} = await import('./lesson-editor.js');
      if (editButton.isConnected) openChapterEditor(chapter, source, api, () => {
        if (editButton.isConnected) renderJourney(panel, api);
      });
    };
    panel.querySelector('[data-original-journey]')?.addEventListener('click', () => {
      const dialog = document.createElement('dialog');dialog.className='forge-dialog';
      const title=document.createElement('h2');title.textContent='Versi AI sebelum edit';
      const text=document.createElement('pre');text.textContent=JSON.stringify(source.journeyOriginal,null,2);text.style.whiteSpace='pre-wrap';
      const close=document.createElement('button');close.textContent='Tutup';close.onclick=()=>dialog.close();
      dialog.append(title,text,close);document.body.append(dialog);dialog.showModal();dialog.onclose=()=>dialog.remove();
    });
    function showChapter(id) {
      source.activeChapter = id;
      source.studyScope = 'chapter';
      api.persist();
      renderJourney(panel, api);
      panel.querySelector('.journey-workspace article h2').focus();
    }
    for (const button of panel.querySelectorAll('[data-chapter]')) {
      button.onclick = () => showChapter(button.dataset.chapter);
    }
    panel.querySelector('[data-complete]').onclick = () => {
      source.activeChapter = chapter.id;
      if (!source.completedChapters.includes(chapter.id))
        source.completedChapters.push(chapter.id);
      api.record({
        id: `lesson:${source.id}:${chapter.id}`,
        type: 'lesson',
        topic: chapter.title
      });
      api.persist();
      renderJourney(panel, api);
      panel.querySelector('[data-complete]').focus();
    };
    function askChapter(prefill) {
      if (api.getCurrentSource() !== source || !api.setChatScope('document')) return;
      source.activeChapter = chapter.id;
      source.studyScope = 'chapter';
      api.persist();
      api.navigate('chat');
      if (prefill) chatInput.value = `Jelaskan lagi konsep dalam bab ${chapter.title}.`;
      chatInput.focus();
    }
    panel.querySelector('[data-ask-chapter]').onclick = () => askChapter(true);
    tools.querySelector('[data-open="chat"]').onclick = event => {
      event.stopPropagation();
      askChapter(false);
    };
    panel.querySelector('[data-next-chapter]').onclick = () => {
      const next = chapters[chapterIndex + 1];
      if (next) showChapter(next.id);
    };
  }
  window.OmniJarvis = { renderQuiz, renderJourney };
})();
