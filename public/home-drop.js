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

export function mountHomeFiles(form, uploads, capabilities = {}) {
  const picker = form.querySelector('#homeFilePicker');
  const browse = form.querySelector('[data-home-picker]');
  const confirm = form.querySelector('[data-confirm-files]');
  const list = form.querySelector('.home-staged-files');
  const status = form.querySelector('[data-file-status]');
  const selected = [];
  let pending = false;
  if (capabilities.extensions?.length) picker.accept = capabilities.extensions.join(',');
  const limit = capabilities.maxFilesPerQueue || 5;

  function draw() {
    list.replaceChildren(...selected.map((file, index) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = file.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Lepas';
      remove.setAttribute('aria-label', 'Lepas ' + file.name);
      remove.disabled = pending;
      remove.onclick = () => {
        selected.splice(index, 1);
        draw();
        (list.children[index]?.querySelector('button') || list.lastElementChild?.querySelector('button') || browse).focus();
        status.textContent = file.name + ' dilepas.';
      };
      row.append(name, remove);
      return row;
    }));
    list.hidden = !selected.length;
    confirm.hidden = list.hidden;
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
    draw();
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
    status.textContent = 'Memasukkan file ke antrean…';
    try {
      const queued = await uploads.enqueue(selected);
      for (const file of queued) {
        const index = selected.indexOf(file);
        if (index !== -1) selected.splice(index, 1);
      }
      status.textContent = queued.length
        ? 'Periksa hasil unggahan di antrean. Pilih materi yang tersimpan untuk dipakai di tutor.'
        : 'File masih siap diunggah. Periksa pesan antrean.';
    } catch {
      status.textContent = 'Antrean unggahan belum tersedia. Coba lagi.';
    } finally {
      pending = false;
      draw();
      if (browse.isConnected) (selected.length ? confirm : browse).focus();
    }
  };
  bindHomeDrop(form, stage);
  draw();
}
