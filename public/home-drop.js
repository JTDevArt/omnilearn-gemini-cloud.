export function bindHomeDrop(form, onFiles) {
  let depth = 0;
  const isFileDrag = event => Array.from(event.dataTransfer?.types || []).includes('Files');
  const reset = () => {
    depth = 0;
    form.classList.remove('is-file-drop-active');
  };
  form.addEventListener('dragenter', event => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    depth += 1;
    form.classList.add('is-file-drop-active');
  });
  form.addEventListener('dragover', event => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  });
  form.addEventListener('dragleave', () => {
    if (depth <= 1) reset();
    else depth -= 1;
  });
  form.addEventListener('drop', event => {
    reset();
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    onFiles(event.dataTransfer.files);
  });
}

export async function mountHomeFiles(form, uploads, capabilities = {}) {
  const picker = form.querySelector('#homeFilePicker');
  const browse = form.querySelector('[data-home-picker]');
  const confirm = form.querySelector('[data-confirm-files]');
  const list = form.querySelector('.home-staged-files');
  const status = form.querySelector('[data-file-status]');
  const library = window.OmniLocalLibrary;
  let restored;
  try {
    restored = await library.homeAttachments(sessionId);
  } catch {
    status.textContent = 'Penyimpanan lampiran tidak tersedia. Jangan muat ulang sebelum mengunggah.';
  }
  const selected = restored?.files || [];
  let needsChoice = Boolean(restored?.needsChoice);
  const chooseMessage = 'Pilih materi untuk tutor atau pilih Tanya umum tanpa lampiran.';
  function remember() {
    library.homeAttachments(sessionId, {files: selected.slice(), needsChoice}).catch(() => {
      status.textContent = 'Lampiran belum tersimpan. Jangan muat ulang sebelum mengunggah.';
    });
  }
  let pending = false;
  if (capabilities.extensions?.length) picker.accept = capabilities.extensions.join(',');
  const limit = capabilities.maxFilesPerQueue || 5;

  const rows = new Map();
  function createRow(file) {
    const row = document.createElement('li');
    const details = document.createElement('div');
    const name = document.createElement('span');
    name.textContent = file.name;
    const size = document.createElement('small');
    size.textContent = formatFileSize(file.size);
    details.append(name, size);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Lepas ' + file.name);
    remove.onclick = () => {
      const index = selected.indexOf(file);
      selected.splice(index, 1);
      remember();
      draw();
      (list.children[index]?.querySelector('button') || list.lastElementChild?.querySelector('button') || browse).focus();
      status.classList.remove('file-error');
      status.textContent = file.name + ' dilepas.';
    };
    row.append(window.OmniHtml.fragment(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2h8l5 5v15H5V2zM14 2v6h5M8 12h8M8 16h6"/>
    </svg>`), details, remove);
    return row;
  }

  function draw() {
    const previousHeight = list.offsetHeight;
    const offsets = new Map();
    for (const row of rows.values()) offsets.set(row, row.offsetTop);
    for (const [file, row] of rows) {
      if (!selected.includes(file)) {
        row.remove();
        rows.delete(file);
      }
    }
    for (const file of selected) {
      if (!rows.has(file)) {
        const row = createRow(file);
        rows.set(file, row);
        list.append(row);
      }
      rows.get(file).querySelector('button').disabled = pending;
    }
    list.hidden = !selected.length;
    const nextHeight = list.offsetHeight;
    if (previousHeight > nextHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      list.hidden = false;
      const timing = {duration: 160, easing: 'ease-out'};
      for (const row of rows.values()) {
        const distance = offsets.get(row) - row.offsetTop;
        if (distance) row.animate([{transform: 'translateY(' + distance + 'px)'}, {transform: 'none'}], timing);
      }
      const collapse = list.animate([{height: previousHeight + 'px'}, {height: nextHeight + 'px'}], timing);
      collapse.onfinish = () => { list.hidden = !selected.length; };
    }
    confirm.hidden = !selected.length;
    confirm.disabled = pending;
    confirm.textContent = pending ? 'Mengunggah…' : `Unggah ${selected.length} file`;
    browse.disabled = pending;
  }

  function stage(files) {
    if (pending) return;
    const errors = [];
    let added = 0;
    for (const file of files) {
      const error = uploads.fileError(file);
      if (error) errors.push(error);
      else if (selected.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified))
        errors.push(file.name + ': sudah dipilih.');
      else if (selected.length >= limit)
        errors.push(file.name + ': batas ' + limit + ' file.');
      else {
        selected.push(file);
        added += 1;
      }
    }
    if (added) remember();
    draw();
    status.classList.toggle('file-error', errors.length > 0);
    status.textContent = [added ? `${added} file siap diunggah.` : '', ...errors].filter(Boolean).join(' ');
  }

  browse.onclick = () => picker.click();
  picker.onchange = () => {
    stage(picker.files);
    picker.value = '';
  };
  confirm.onclick = async () => {
    if (!selected.length || pending) return;
    pending = true;
    draw();
    status.classList.remove('file-error');
    status.textContent = 'Memproses file di antrean unggahan…';
    try {
      const queued = await uploads.enqueue(selected, accepted => {
        for (const file of accepted) {
          const index = selected.indexOf(file);
          if (index !== -1) selected.splice(index, 1);
        }
        needsChoice = true;
        remember();
      });
      status.textContent = queued.length && !selected.length
        ? chooseMessage
        : 'File masih siap diunggah. Periksa pesan antrean.';
    } catch {
      status.classList.add('file-error');
      status.textContent = 'Antrean unggahan belum tersedia. Coba lagi.';
    } finally {
      pending = false;
      draw();
      if (browse.isConnected) (selected.length ? confirm : browse).focus();
    }
  };
  bindHomeDrop(form, stage);
  draw();
  if (selected.length) status.textContent = 'Lampiran dipulihkan. Unggah atau lepas sebelum mengirim.';
  else if (needsChoice) status.textContent = chooseMessage;
  return {
    choose() {
      if (!needsChoice || pending) return;
      needsChoice = false;
      remember();
      status.textContent = '';
    },
    canSend() {
      if (pending || selected.length) {
        status.textContent = pending ? 'Tunggu unggahan selesai.' : 'Unggah atau lepas lampiran sebelum mengirim.';
        confirm.focus();
        return false;
      }
      if (!needsChoice) return true;
      status.textContent = chooseMessage;
      form.querySelector('[data-choose-source]').focus();
      return false;
    },
  };
}
