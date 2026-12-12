const $ = (id) => document.getElementById(id);
const aiStatus = $('aiStatus');
const chatMessages = $('chatMessages');
const chatFeedback = $('chatFeedback');
const toolOutput = $('toolOutput');
const chatInput = $('chatInput');
const sendButton = $('sendButton');
const taskOptions = $('taskOptions');
const quizOptions = $('quizOptions');
const uploadProgress = $('uploadProgress');
const uploadProgressLabel = $('uploadProgressLabel');
const dropzone = $('dropzone');

// Remove any legacy shared localStorage chat so conversations are strictly isolated per tab session
try { localStorage.removeItem('omnilearn-chat'); } catch (_) {}

const SESSION_ID_KEY = 'omnilearn-session-id';
const SESSION_CHAT_KEY = 'omnilearn-chat-session';
const SESSION_MATERIAL_KEY = 'omnilearn-material-session';

function getOrCreateSessionId() {
  try {
    let sid = sessionStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = 'sess-' + (window.crypto?.randomUUID
        ? window.crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 12) + Date.now().toString(36));
      sessionStorage.setItem(SESSION_ID_KEY, sid);
    }
    return sid;
  } catch (_) {
    return 'sess-ephemeral-' + Math.random().toString(36).slice(2, 10);
  }
}

function generateClientRequestId(prefix = 'req') {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36).slice(-4);
  return `${prefix}-${ts}-${rand}`;
}

function formatFileSize(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(num / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

const sessionId = getOrCreateSessionId();
let materialText = '';
let materialName = '';
let materialId = '';
let materialMeta = null;
let chatHistory = [];
let restoredChatScope;
let lastOutput = '';
let lastOutputHtml = '';
let activeTab = 'chat';
let busy = false;
let uploadInFlight = false;
let materialVersion = 1;
let activeRequestToken = 0;
let activeStudyAbortController = null;
const tabViewCache = new Map();
let pendingTool = null;

function interruptTool() {
  if (!pendingTool) return;
  pendingTool = null;
  cancelActiveStudyRequest();
  setBusy(false);
}

function cancelActiveStudyRequest() {
  if (activeStudyAbortController) {
    try { activeStudyAbortController.abort(); } catch (_) {}
    activeStudyAbortController = null;
  }
  activeRequestToken++;
}

// Obtain an un-shimmed native fetch from a hidden about:blank iframe so _aistudio-iframe.js
// does not stall on bootstrapChannel or consume FormData bodies in new Request()
let cleanNativeFetch = null;
function getCleanFetch() {
  if (cleanNativeFetch) return cleanNativeFetch;
  try {
    const frame = document.createElement('iframe');
    frame.style.display = 'none';
    frame.src = 'about:blank';
    document.body.appendChild(frame);
    if (frame.contentWindow && typeof frame.contentWindow.fetch === 'function') {
      cleanNativeFetch = frame.contentWindow.fetch.bind(window);
      return cleanNativeFetch;
    }
  } catch (_) {}
  return window.fetch.bind(window);
}

// Recover expired/cleared __SECURE-aistudio_auth_token cookie via a hidden navigation iframe
function refreshAuthBridgeViaHiddenFrame(signal) {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    const done = () => {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', done);
      frame.remove();
      resolve();
    };
    const timer = window.setTimeout(done, 3500);
    frame.onload = done;
    frame.onerror = done;
    frame.src = `/api/health?auth_warmup=${Date.now()}`;
    signal.addEventListener('abort', done, { once: true });
    document.body.appendChild(frame);
  });
}

if (window.marked && typeof window.marked.setOptions === 'function') {
  window.marked.setOptions({ gfm: true, breaks: true });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderMarkdownToSafeHtml(rawText) {
  let source = String(rawText ?? '').trim();
  if (!source) return '';

  // Unwrap if the entire response was accidentally wrapped in a single ```markdown ... ``` fence
  const outerFence = source.match(/^```(?:markdown|md|text)?\s*\n([\s\S]*?)\n```$/i);
  if (outerFence && outerFence[1]) {
    source = outerFence[1].trim();
  }
  // Unescape accidental double-escaped asterisks or dollar signs outside code blocks
  source = source.replace(/\\\*/g, '*');

  const codePlaceholders = [];
  let protectedText = source.replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const token = `@@OMNICODE_${codePlaceholders.length}@@`;
    codePlaceholders.push(match);
    return token;
  });

  const mathPlaceholders = [];
  const storeMath = (tex, displayMode) => {
    const token = `@@OMNIMATH_${mathPlaceholders.length}@@`;
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        mathPlaceholders.push(window.katex.renderToString(tex.trim(), { displayMode, throwOnError: false }));
        return token;
      } catch (_) {}
    }
    mathPlaceholders.push(displayMode ? `$$${tex}$$` : `$${tex}$`);
    return token;
  };

  protectedText = protectedText
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => storeMath(tex, true))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => storeMath(tex, true))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => storeMath(tex, false))
    .replace(/\$(?!\s)((?:\\.|[^$\n])+?)(?<!\s)\$/g, (_, tex) => storeMath(tex, false));

  protectedText = protectedText.replace(/@@OMNICODE_(\d+)@@/g, (_, idx) => codePlaceholders[Number(idx)] || '');

  let rawHtml = protectedText;
  if (window.marked && typeof window.marked.parse === 'function') {
    rawHtml = window.marked.parse(protectedText);
  } else {
    rawHtml = protectedText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

  rawHtml = rawHtml.replace(/@@OMNIMATH_(\d+)@@/g, (_, idx) => mathPlaceholders[Number(idx)] || '');

  rawHtml = rawHtml
    .replace(/<table>/g, '<div class="md-table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');

  if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
    return window.DOMPurify.sanitize(rawHtml, {
      ADD_TAGS: [
        'math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'msubsup',
        'mfrac', 'msqrt', 'mroot', 'mtable', 'mtr', 'mtd', 'mtext', 'mspace',
        'annotation', 'svg', 'path', 'line', 'g', 'rect', 'circle'
      ],
      ADD_ATTR: [
        'xmlns', 'encoding', 'mathvariant', 'stretchy', 'separator',
        'accent', 'accentunder', 'columnalign', 'rowalign', 'columnspacing',
        'rowspacing', 'frame', 'framespacing', 'equalrows', 'equalcolumns',
        'displaystyle', 'scriptlevel', 'aria-hidden', 'focusable', 'viewBox',
        'd', 'preserveAspectRatio', 'style', 'class', 'target', 'rel'
      ]
    });
  }
  return escapeHtml(rawText);
}

function setRenderedContent(el, role, text) {
  if (role === 'assistant') {
    el.classList.add('md-rendered');
    el.innerHTML = window.OmniHtml.sanitize(renderMarkdownToSafeHtml(text));
    el.querySelectorAll('a').forEach(link => {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  } else {
    el.classList.remove('md-rendered');
    el.textContent = text;
  }
}

function setToolOutputMarkdown(markdownText) {
  lastOutput = String(markdownText || '');
  lastOutputHtml = renderMarkdownToSafeHtml(lastOutput);
  toolOutput.classList.add('md-rendered');
  toolOutput.innerHTML = window.OmniHtml.sanitize(lastOutputHtml);
  toolOutput.querySelectorAll('a').forEach(link => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
}

function setStatus(state, label) {
  aiStatus.className = 'ai-status' + (state ? ' ' + state : '');
  aiStatus.textContent = '● ' + label;
}
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  window.setTimeout(() => el.classList.remove('show'), 3600);
}
function addMessage(role, text, extra = '') {
  const el = document.createElement('div');
  el.className = `chat-message ${role} ${extra}`.trim();
  if (extra.includes('pending') || role !== 'assistant') {
    el.textContent = text;
  } else {
    setRenderedContent(el, 'assistant', text);
  }
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}

function attachChatMaterialAction(messageNode, question, answer, chapterId) {
  if (!question?.trim() || !answer?.trim()) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chat-material-action';
  button.textContent = 'Jadikan Materi';
  button.onclick = async () => {
    const product = window.OmniProduct;
    if (!product || busy || uploadInFlight) return;
    const context = product.chatRequestContext();
    // Bind the derivative to the turn that was clicked, even after switching chapters.
    context.chapterId = chapterId;
    const chapter = context.materialId && chapterId
      ? product.getSource(context.materialId)?.journey?.chapters?.find(c => c.id === chapterId)
      : null;
    button.disabled = true;
    try {
      const {openChatMaterial} = await import('./chat-material.js');
      await openChatMaterial({
        trigger: button, question, answer, context, chapterTitle: chapter?.title,
        async generate(tutorConversation, externalSignal) {
          const {scope, material, materialId, materialName, sourceVersion, sourcePartial, acceptPartial} = context;
          if (scope === 'document' && !material.trim()) {
            throw new Error('Teks sumber belum tersedia. Tinjau hasil ekstraksi di Sumber.');
          }
          const response = await safeRequestJson('/api/study', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              task: 'journey', scope, tutorConversation, sessionId, material, materialId, materialName,
              sourceVersion, sourcePartial, acceptPartial, outputLanguage: $('outputLanguage').value,
            }),
          }, {timeoutMs:120000, stageContext:'chat-material', externalSignal});
          return response.structuredData;
        },
        save: (lesson, conversation) => product.saveChatLesson(lesson, conversation, context),
        open: source => product.selectSource(source.id) && product.navigate('journey'),
      });
    } catch (error) {
      toast(error.message || 'Pratinjau materi belum bisa dibuka.');
    } finally {
      button.disabled = false;
    }
  };
  messageNode.append(button);
}

function renderChatHistory(history) {
  chatMessages.replaceChildren();
  let question = '';
  for (const message of history) {
    const node = addMessage(message.role, message.content);
    if (message.role === 'user') question = message.content;
    else {
      attachChatMaterialAction(node, question, message.content, message.chapterId);
      question = '';
    }
  }
}

function saveSessionState() {
  window.OmniProduct?.capture();
  try {
    sessionStorage.setItem(SESSION_CHAT_KEY, JSON.stringify(chatHistory.slice(-24)));
    if (materialName && materialText) {
      sessionStorage.setItem(SESSION_MATERIAL_KEY, JSON.stringify({
        materialText,
        materialName,
        materialId,
        materialMeta,
        chatScope: window.OmniProduct?.getChatScope()
      }));
    } else {
      sessionStorage.removeItem(SESSION_MATERIAL_KEY);
    }
  } catch (_) {}
}

function renderMaterialBadgeAndSidebar() {
  const badgeIcon = (host, path) => {
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    for (const [name,value] of Object.entries({viewBox:'0 0 24 24',width:'20',height:'20',fill:'none',stroke:'currentColor','stroke-width':'1.5','aria-hidden':'true'})) icon.setAttribute(name,value);
    const shape = document.createElementNS('http://www.w3.org/2000/svg','path'); shape.setAttribute('d',path); icon.append(shape); host.append(icon);
  };
  const list = $('materialList');
  const langBadge = $('detectedLangBadge');
  list.innerHTML = '';
  if (!materialName || !materialText) {
    $('materialLabel').textContent = 'Belum ada materi · Mulai dengan pertanyaan bebas';
    if (langBadge) {
      const sel = $('outputLanguage')?.value || 'auto';
      langBadge.textContent = sel === 'auto'
        ? 'Bahasa materi: Mengikuti isi dokumen secara otomatis'
        : `Bahasa hasil dikunci ke: ${sel === 'en' ? 'Bahasa Inggris' : 'Bahasa Indonesia'}`;
    }
    const freeItem = document.createElement('div');
    freeItem.className = 'lesson active';
    const icon = document.createElement('span');
    icon.className = 'lesson-icon';
    badgeIcon(icon, 'M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 2H9z');
    freeItem.append(icon, document.createTextNode('Pertanyaan bebas'));
    list.append(freeItem);
    return;
  }

  const meta = materialMeta || {};
  const sizePart = meta.fileSize ? ` · ${formatFileSize(meta.fileSize)}` : '';
  const pagePart = meta.pageCount ? ` · ${meta.pageCount} halaman` : '';
  const charPart = ` · ${Number(meta.characters || materialText.length).toLocaleString('id-ID')} karakter`;
  const ocrPart = meta.ocrUsed ? ' · OCR: Digunakan' :
    meta.pageQuality?.some(page => page.flags?.includes('ocr-unavailable')) ? ' · OCR: Tidak tersedia' : ' · OCR: Tidak diperlukan';
  const truncPart = meta.truncated ? ' · teks dipotong' : '';
  const langPart = meta.detectedLanguage?.name ? ` · Bahasa: ${meta.detectedLanguage.name}` : '';
  const title = window.OmniProduct?.lessonTitle?.(window.OmniProduct.getCurrentSource()) || 'Materi belum diberi judul';
  $('materialLabel').textContent = `${title}${sizePart}${pagePart}${charPart}${ocrPart}${langPart}${truncPart}`;

  if (langBadge) {
    const sel = $('outputLanguage')?.value || 'auto';
    const detectedName = meta.detectedLanguage?.name || 'Otomatis';
    langBadge.textContent = sel === 'auto'
      ? `Bahasa dokumen terdeteksi: ${detectedName} (Digunakan otomatis)`
      : `Bahasa dokumen: ${detectedName} · Bahasa hasil: ${sel === 'en' ? 'Bahasa Inggris' : 'Bahasa Indonesia'}`;
  }

  const item = document.createElement('div');
  item.className = 'lesson active';
  const icon = document.createElement('span');
  icon.className = 'lesson-icon';
  badgeIcon(icon, meta.ocrUsed ? 'M15 15l6 6M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14' : 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6');
  const name = document.createElement('span');
  name.textContent = title;
  item.append(icon, name);
  list.append(item);
}

function restoreSessionState() {
  try {
    const savedMaterial = JSON.parse(sessionStorage.getItem(SESSION_MATERIAL_KEY) || 'null');
    if (savedMaterial && typeof savedMaterial.materialText === 'string' && savedMaterial.materialName) {
      materialText = savedMaterial.materialText;
      materialName = savedMaterial.materialName;
      materialId = savedMaterial.materialId || '';
      materialMeta = savedMaterial.materialMeta || null;
      restoredChatScope = savedMaterial.chatScope;
      renderMaterialBadgeAndSidebar();
    }
  } catch (_) {}

  try {
    const savedChat = JSON.parse(sessionStorage.getItem(SESSION_CHAT_KEY) || '[]');
    if (!Array.isArray(savedChat) || !savedChat.length) return;
    chatHistory = savedChat.slice(-24).filter(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string');
    if (chatHistory.length) {
      renderChatHistory(chatHistory);
    }
  } catch (_) {
    chatHistory = [];
  }
}

function setBusy(value) {
  busy = value;
  sendButton.disabled = value;
  $('uploadButton').disabled = value || uploadInFlight;
  $('materialFile').disabled = value || uploadInFlight;
  dropzone.classList.toggle('disabled', Boolean(value || uploadInFlight));
  dropzone.setAttribute('aria-disabled', (value || uploadInFlight) ? 'true' : 'false');
  document.querySelectorAll('.tab').forEach(button => { button.disabled = value || uploadInFlight; });
  refreshChatControls();
}

function refreshChatControls() {
  const blocked = busy || uploadInFlight;
  const source = window.OmniProduct?.getCurrentSource?.();
  const homeForm = $('homeQuestion')?.form;
  document.querySelectorAll('[data-chat-scope]').forEach(button => {
    const hasSource = button.form === homeForm ? Boolean(source?.text?.trim()) : Boolean(source);
    button.disabled = blocked || (button.dataset.chatScope === 'document' && !hasSource);
  });
  if (homeForm) homeForm.querySelector('[type="submit"]').disabled = blocked || homeForm.hasAttribute('data-submitting');
}

function setUploadProgress(labelText) {
  uploadProgress.classList.add('show');
  uploadProgressLabel.textContent = labelText;
}

// Pre-flight GET health check keeps container auth bridge token cache warm before POST requests
async function warmAuthAndHealthCheck(allowIframeRecovery = false, signal = AbortSignal.timeout(9000)) {
  const doCheck = async () => {
    try {
      const f = getCleanFetch();
      const res = await f(`/api/health?t=${Date.now()}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
        signal: AbortSignal.any([signal, AbortSignal.timeout(2500)])
      });
      if (!res.ok) return null;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return null;
      return await res.json().catch(() => null);
    } catch (_) {
      return null;
    }
  };

  let health = await doCheck();
  if (!health && allowIframeRecovery && !signal.aborted) {
    await refreshAuthBridgeViaHiddenFrame(signal);
    if (!signal.aborted) health = await doCheck();
  }
  return health;
}

async function checkAI() {
  const data = await warmAuthAndHealthCheck(true);
  setStatus(data?.ready ? 'ready' : 'error', data?.ready ? 'Tutor siap' : 'Tutor belum tersedia');
}

// Keep auth token cache warm every 25 seconds (under the 60s Lua public token TTL)
window.setInterval(() => {
  warmAuthAndHealthCheck(false);
}, 25000);

// XMLHttpRequest fallback immune to _aistudio-iframe.js window.fetch override
function requestViaXhr(url, { method = 'GET', headers = {}, body = null, timeoutMs = 45000, reqId = '', signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.withCredentials = true;
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader('Accept', 'application/json');
    if (reqId) xhr.setRequestHeader('X-Request-Id', reqId);
    xhr.setRequestHeader('X-Session-Id', sessionId);

    Object.entries(headers || {}).forEach(([k, v]) => {
      if (k.toLowerCase() !== 'content-type' || !(body instanceof FormData)) {
        xhr.setRequestHeader(k, v);
      }
    });

    xhr.onload = async () => {
      try {
        const response = {
          status: xhr.status,
          headers: {get: name => xhr.getResponseHeader(name)},
          text: async () => xhr.responseText || '',
          json: async () => JSON.parse(xhr.responseText || ''),
        };
        resolve(await window.OmniAIResponse.read(response, reqId, {url,method}));
      } catch (error) { reject(error); }
    };

    xhr.ontimeout = () => {
      const err = new Error(`Waktu koneksi habis setelah ${Math.round(timeoutMs / 1000)} detik. (ID: ${reqId})`);
      err.isTimeout = true;
      reject(err);
    };

    xhr.onerror = () => {
      const err = new Error(`NetworkError saat menghubungi ${url}`);
      err.isNetworkError = true;
      reject(err);
    };

    const abort = () => xhr.abort();
    xhr.onabort = () => reject(signal?.reason || new DOMException('Request aborted.', 'AbortError'));
    xhr.onloadend = () => signal?.removeEventListener('abort', abort);
    signal?.addEventListener('abort', abort, { once: true });
    xhr.send(body);
  });
}

async function safeRequestJson(url, options = {}, { timeoutMs = 45000, stageContext = 'request', externalSignal = null } = {}) {
  const reqId = generateClientRequestId(stageContext);
  const method = (options.method || 'GET').toUpperCase();

  const controller = new AbortController();
  const cancelled = () => Object.assign(new Error('Permintaan dibatalkan karena materi atau konteks berubah.'), {isCancelled:true});
  let abortedByCaller = false;
  const onExternalAbort = () => {
    abortedByCaller = true;
    controller.abort();
  };
  if (externalSignal) {
    if (externalSignal.aborted) throw cancelled();
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timeoutTimer = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  headers.set('X-Request-Id', reqId);
  headers.set('X-Session-Id', sessionId);

  try {
    if (method === 'POST') await warmAuthAndHealthCheck(true, controller.signal);
    controller.signal.throwIfAborted();
    const f = getCleanFetch();
    const response = await f(url, {
      ...options,
      headers,
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal
    });

    return await window.OmniAIResponse.read(response, reqId, {url,method});
  } catch (err) {
    if (abortedByCaller || err.isCancelled) throw cancelled();
    if (controller.signal.aborted) throw window.OmniAIResponse.transport(controller.signal.reason, reqId);

    // Separate HTTP errors from network/timeout errors
    if (err.isHttpError) {
      throw err;
    }

    if (err.name === 'AbortError' || err.isTimeout) {
      throw window.OmniAIResponse.transport(err, reqId);
    }

    // A failed response does not mean the server did not process a POST.
    if (method !== 'GET' && method !== 'HEAD') throw window.OmniAIResponse.transport(err, reqId);

    // If fetch failed due to iframe shim or expired auth bridge cookie, recover and retry via XMLHttpRequest
    await warmAuthAndHealthCheck(true, controller.signal);
    try {
      const plainHeaders = {};
      if (options.headers && typeof options.headers === 'object' && !(options.headers instanceof Headers)) {
        Object.assign(plainHeaders, options.headers);
      }
      return await requestViaXhr(url, {
        method,
        headers: plainHeaders,
        body: options.body || null,
        timeoutMs,
        reqId,
        signal: controller.signal
      });
    } catch (xhrErr) {
      if (abortedByCaller) throw cancelled();
      if (controller.signal.aborted) throw window.OmniAIResponse.transport(controller.signal.reason, reqId);
      if (xhrErr.isHttpError || xhrErr.isTimeout) throw xhrErr;
      const health = await warmAuthAndHealthCheck(false, controller.signal);
      if (abortedByCaller) throw cancelled();
      if (controller.signal.aborted) throw window.OmniAIResponse.transport(controller.signal.reason, reqId);
      if (!health) {
        throw new Error(`Layanan backend sedang tidak dapat dijangkau. Periksa koneksi jaringan Anda lalu coba lagi. (ID: ${reqId})`);
      }
      throw new Error(`Gagal terhubung ke server pada tahap ${stageContext}. Silakan muat ulang halaman dan coba lagi. (ID: ${reqId})`);
    }
  } finally {
    window.clearTimeout(timeoutTimer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

async function askAI(context, externalSignal, onProgress) {
  if (context.scope === 'document' && !context.material?.trim())
    throw new Error('Tinjau teks sumber sebelum bertanya.');
  onProgress('Menyusun penjelasan…');
  const data = await safeRequestJson('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...context, sessionId,
      teachingMode: document.querySelector('#teachingMode')?.value || 'standard',
    })
  }, { timeoutMs: 120000, stageContext: 'chat', externalSignal });
  if (typeof data.answer !== 'string' || !data.answer.trim())
    throw window.OmniAIResponse.failure({data:{code:'INVALID_AI_OUTPUT'},requestId:data.requestId || ''});
  window.OmniRecovery?.notice(data);
  return data;
}

function isConceptMapCommand(message) {
  return /^(?:(?:tolong|please|bisa(?:kah)?|boleh|can you|could you)\s+)*(?:bikin(?:kan)?|buat(?:kan)?|create|make|generate)\s+(?:(?:aku|saya|me|a|an|sebuah)\s+)*(?:peta\s+konsep|concept\s+map)\b/i.test(message.trim());
}

let quizMistakeDraft = null;

function discussQuizMistake(question, answer, source) {
  const product = window.OmniProduct;
  const current = product?.getCurrentSource();
  if (!product || busy || uploadInFlight ||
      current?.id !== source?.id || current?.version !== source?.version ||
      (source && product.studyContext('quiz').suffix !== source.suffix)) return;
  const scope = source ? 'document' : 'general';
  product.navigate('chat');
  if (document.body.dataset.appView !== 'chat') return;
  if (product.getChatScope() !== scope && !product.setChatScope(scope)) return;
  const choice = answer?.selected;
  const message = [
    'Bantu aku memahami kesalahan pada soal ini. Jelaskan konsepnya dan beri satu petunjuk untuk mencoba lagi.',
    'Soal: ' + question.question.slice(0, 3000),
    'Jawabanku: ' + (question.options[choice] || 'Belum dijawab').slice(0, 1500),
    'Kunci kuis: ' + (question.options[question.correctAnswer] || '').slice(0, 1500)
  ].join(' ');
  const {materialId, sourceVersion} = product.chatRequestContext();
  quizMistakeDraft = {materialId, sourceVersion, message, suffix:source?.suffix};
  chatInput.value = message;
  chatInput.focus();
}

async function sendChat(event) {
  event?.preventDefault();
  const message = chatInput.value.trim();
  if (!message || busy || uploadInFlight) return;
  if (quizMistakeDraft) {
    const context = window.OmniProduct?.chatRequestContext();
    if (message === quizMistakeDraft.message &&
        (context?.materialId !== quizMistakeDraft.materialId || context?.sourceVersion !== quizMistakeDraft.sourceVersion ||
          (quizMistakeDraft.materialId && window.OmniProduct.studyContext('quiz').suffix !== quizMistakeDraft.suffix))) {
      chatFeedback.textContent = 'Draf kuis ini memakai sumber berbeda. Pilih kembali sumber yang benar sebelum mengirim.';
      return;
    }
    quizMistakeDraft = null;
  }
  if (isConceptMapCommand(message)) {
    chatInput.value = '';
    addMessage('user', message);
    window.OmniProduct?.navigate('map');
    selectTab('map', message);
    return;
  }
  cancelActiveStudyRequest();
  const abortController = new AbortController();
  activeStudyAbortController = abortController;
  const capturedVersion = materialVersion;
  const product = window.OmniProduct;
  const context = product?.chatRequestContext() || {history: chatHistory.slice(-24), material: materialText, materialId, materialName};
  const request = {...context, message, outputLanguage: $('outputLanguage')?.value || 'auto'};
  if (chatRetry?.version === capturedVersion && chatRetry.message === message &&
      chatRetry.chapterId === context.chapterId && chatRetry.chapterRevision === context.chapterRevision) {
    if (chatRetry.retryAt > Date.now()) {
      chatFeedback.textContent = 'Tunggu hingga ' + new Date(chatRetry.retryAt).toLocaleTimeString('id-ID') + ' sebelum mencoba lagi.';
      activeStudyAbortController = null;
      return;
    }
    chatRetry.question.remove();
    chatRetry.answer.remove();
  }
  $('retryChat').hidden = true;
  $('cancelChat').hidden = false;
  chatInput.value = '';
  chatMessages.querySelectorAll('.ai-error').forEach(node => node.remove());
  const question = addMessage('user', message);
  const pending = addMessage('assistant', 'Menyiapkan jawaban…', 'pending');
  chatRetry = {message, version: capturedVersion, chapterId: context.chapterId, chapterRevision:context.chapterRevision, question, answer: pending};
  setBusy(true);
  chatFeedback.textContent = '';
  try {
    const data = await askAI(request, abortController.signal, message => { pending.textContent = message; });
    const answer = data.answer;
    if (capturedVersion !== materialVersion) return;
    abortController.signal.throwIfAborted();
    pending.classList.remove('pending');
    setRenderedContent(pending, 'assistant', answer);
    lastOutput = answer;
    lastOutputHtml = pending.innerHTML;
    attachChatMaterialAction(pending, message, answer, context.chapterId);
    chatRetry = null;
    if (product) {
      product.commitChatExchange(message, answer, context.chapterId);
      product.clearDeferredTask('/api/chat', request);
    }
    else {
      chatHistory.push({ role: 'user', content: message }, { role: 'assistant', content: answer });
      saveSessionState();
    }
    setStatus('ready', 'Tutor siap');
    chatFeedback.textContent = 'Jawaban siap. Periksa informasi penting dari sumber tepercaya.';
    return true;
  } catch (error) {
    pending.classList.remove('pending');
    if (capturedVersion !== materialVersion) return;
    if (error.isCancelled || abortController.signal.aborted) {
      pending.textContent = 'Jawaban dibatalkan. Pertanyaanmu tetap tersedia.'; chatFeedback.textContent = '';
      if (!chatInput.value) chatInput.value = message;
      $('retryChat').hidden = false; return;
    }
    $('retryChat').hidden = false;
    chatRetry.retryAt = error.retryAt;
    product?.deferTask('/api/chat',request,error);
    if (!chatInput.value) chatInput.value = message;
    window.OmniAIResponse.render(pending, error, {onScope: scope => {
      if (window.OmniProduct?.setChatScope(scope)) {
        chatInput.value = message;
        const homeInput = $('homeQuestion'); if (homeInput) homeInput.value = message;
        try { sessionStorage.setItem('omnilearn-home-draft', message); } catch {}
      }
    }});
    chatFeedback.textContent = '';
    if (/secret|API key|backend/i.test(error.message)) setStatus('error', 'Perlu pemeriksaan');
  } finally {
    if (activeStudyAbortController === abortController) {
      activeStudyAbortController = null;
      setBusy(false);
      $('cancelChat').hidden = true;
      if (!$('homeQuestion')) chatInput.focus();
    }
  }
}

const taskNames = {
  summary: 'Ringkasan materi',
  quiz: 'Kuis latihan interaktif',
  cards: 'Flashcard interaktif',
  map: 'Peta konsep hierarkis',
  plan: 'Rencana belajar 7 hari',
  translate: 'Terjemahan materi',
  research: 'Asisten riset akademik',
  explore: 'Eksplorasi bidang ilmu'
};

// Interactive Quiz State Machine
let quizState = {
  questions: [],
  difficulty: 'campuran',
  currentIndex: 0,
  selectedOption: null,
  submittedCurrent: false,
  answers: {}, // { [questionIdx]: { selected: 'A', isCorrect: true } }
  completed: false
};

// Interactive Flashcard State Machine (Active Recall & Spaced Repetition)
let flashcardState = {
  allCards: [], // [{ id, category, front, back, status: 'unseen'|'easy'|'hard', difficultCount: 0 }]
  deckOrder: [], // indices into allCards
  currentIndex: 0,
  isFlipped: false,
  reviewHardOnly: false
};

// Interactive Hierarchical Concept Map State
let conceptMapState = null;

function clearVisibleToolOutput() {
  lastOutput = '';
  lastOutputHtml = '';
  conceptMapState = null;
  quizState = { questions: [], answers: {}, completed: false };
  flashcardState = { allCards: [], deckOrder: [], currentIndex: 0, isFlipped: false, reviewHardOnly: false };
  toolOutput.classList.remove('md-rendered');
  toolOutput.innerHTML = '<h4>Pilih alat belajar untuk mulai.</h4><p class="placeholder">Hasil tiap materi akan tersimpan pada sumbernya masing-masing.</p>';
}
window.OmniProductSourceChange = clearVisibleToolOutput;

function quizEventId(question) {
  const context = window.OmniProduct.studyContext('quiz');
  return `quiz:${materialId}:r${window.OmniProduct.sourceRequest().sourceVersion}${context.suffix}:${question}`;
}
function renderInteractiveQuiz() {
  const practice = Array.isArray(quizState.mistakePractice?.questionIndexes) ? quizState.mistakePractice : null;
  const reviewing = Boolean(practice?.active);
  const attempt = reviewing ? practice : quizState;
  const source = window.OmniProduct?.getCurrentSource();
  const sourceRef = source && {id:source.id, version:source.version, suffix:window.OmniProduct.studyContext('quiz').suffix};
  const focusQuiz = () => {
    renderInteractiveQuiz();
    toolOutput.querySelector('[data-quiz-focus]')?.focus();
  };
  const backToResult = () => {
    practice.active = false;
    focusQuiz();
  };

  window.OmniProduct?.persist();
  const qs = reviewing ? quizState.questions.filter((_, index) => practice.questionIndexes.includes(index)) : quizState.questions;
  if (!Array.isArray(qs) || !qs.length) return;

  toolOutput.classList.remove('md-rendered');
  const total = qs.length;
  const answered = qs.map((_, index) => attempt.answers[index]).filter(Boolean);
  const answeredCount = answered.length;
  const correctSoFar = answered.filter(answer => answer.isCorrect).length;

  if (attempt.completed) {
    const accuracy = Math.round((correctSoFar / total) * 100);
    const wrongItems = qs
      .map((q, idx) => ({ q, idx, ans: attempt.answers[idx] }))
      .filter(item => !item.ans || !item.ans.isCorrect);

    const feedbackHeadline = accuracy >= 85
      ? 'Penguasaan Sangat Baik! Kamu memahami konsep inti hingga penerapan analitisnya.'
      : accuracy >= 65
        ? 'Pemahaman Cukup Kuat! Tinjau kembali beberapa konsep yang masih keliru di bawah ini.'
        : 'Mari Perkuat Fondasi! Pelajari pembahasan jawaban yang belum tepat lalu ulangi kuis.';

    let reviewHtml = '';
    if (wrongItems.length === 0) {
      reviewHtml = `<div class="quiz-feedback-box is-correct"><span class="quiz-feedback-title">Sempurna! Seluruh ${total} soal dijawab dengan benar.</span>Kamu dapat mencoba tingkat kesulitan yang lebih tinggi atau membuat soal baru.</div>`;
    } else {
      reviewHtml = `<h4 style="margin:16px 0 8px;font-size:15px">Tinjauan Jawaban yang Perlu Diperbaiki (${wrongItems.length} Soal)</h4><div class="quiz-review-list">` +
        wrongItems.map(({ q, idx, ans }) => {
          const picked = ans?.selected || '-';
          const pickedText = picked !== '-' && q.options[picked] ? q.options[picked] : 'Tidak dijawab';
          const wrongWhy = picked !== '-' && q.optionExplanations?.[picked]
            ? q.optionExplanations[picked]
            : 'Pilihan ini kurang sesuai dengan konsep materi.';
          return `<div class="quiz-review-item">
            <div style="font-weight:800;margin-bottom:6px">Soal ${idx + 1} [${q.difficulty}]: <span class="md-rendered">${renderMarkdownToSafeHtml(q.question)}</span></div>
            <div style="color:#9a4432;margin-bottom:4px"><strong>Jawaban kamu (${picked}):</strong> ${renderMarkdownToSafeHtml(pickedText)}<br><em>Mengapa kurang tepat:</em> ${renderMarkdownToSafeHtml(wrongWhy)}</div>
            <div style="color:#3b6944;margin-top:6px"><strong>Jawaban benar (${q.correctAnswer}):</strong> ${renderMarkdownToSafeHtml(q.options[q.correctAnswer] || '')}<br><em>Pembahasan:</em> ${renderMarkdownToSafeHtml(q.correctExplanation)}</div>
            <button type="button" class="btn btn-soft" data-discuss-mistake="${idx}" aria-label="Bahas kesalahan soal ${idx + 1}">Bahas kesalahan</button>
          </div>`;
        }).join('') +
      `</div>`;
    }

    toolOutput.innerHTML = window.OmniHtml.sanitize(`<div class="quiz-widget" data-testid="quiz-results">
      <div class="quiz-results-card">
        <div class="quiz-score-banner">
          <div>
            <h3 class="small-muted" tabindex="-1" data-quiz-focus>${reviewing ? 'Hasil latihan ulang' : 'Hasil Evaluasi Kuis'}</h3>
            ${reviewing ? `<p>Hasil kuis awal: ${Object.values(quizState.answers).filter(a => a.isCorrect).length} / ${quizState.questions.length} benar.</p>` : ''}
            <div class="quiz-score-big">${correctSoFar} / ${total} Benar (${accuracy}%)</div>
            <div style="font-size:12.5px;margin-top:4px">${feedbackHeadline}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${wrongItems.length ? '<button type="button" class="btn btn-primary" id="practiceMistakesBtn">Latih lagi</button>' : ''}
            ${reviewing ? '<button type="button" class="btn btn-soft" id="backToQuizResult">Kembali ke hasil awal</button>' : `
              ${practice ? `<button type="button" class="btn btn-soft" id="resumeMistakePractice">${practice.completed ? 'Lihat hasil latihan' : 'Lanjutkan latihan'}</button>` : ''}
              <button type="button" class="btn btn-soft" id="retryQuizBtn">${practice ? 'Mulai ulang seluruh kuis' : 'Ulangi Kuis Ini'}</button>
              <button type="button" class="btn btn-primary" id="newQuizFromResultBtn">Buat Soal Baru</button>`}
          </div>
        </div>
        ${reviewHtml}
      </div>
    </div>`);

    toolOutput.querySelectorAll('[data-discuss-mistake]').forEach(button => {
      const idx = Number(button.dataset.discussMistake);
      button.onclick = () => discussQuizMistake(qs[idx], attempt.answers[idx], sourceRef);
    });
    $('practiceMistakesBtn')?.addEventListener('click', () => {
      quizState.mistakePractice = {
        active: true,
        questionIndexes: wrongItems.map(({idx}) => reviewing ? practice.questionIndexes[idx] : idx),
        currentIndex: 0,
        answers: {},
        completed: false,
      };
      focusQuiz();
    });
    $('resumeMistakePractice')?.addEventListener('click', () => {
      practice.active = true;
      focusQuiz();
    });
    $('backToQuizResult')?.addEventListener('click', backToResult);
    $('retryQuizBtn')?.addEventListener('click', () => {
      delete quizState.mistakePractice;
      attempt.currentIndex = 0;
      attempt.selectedOption = null;
      attempt.submittedCurrent = false;
      attempt.answers = {};
      attempt.completed = false;
      renderInteractiveQuiz();
    });
    $('newQuizFromResultBtn')?.addEventListener('click', () => runTool('quiz', '', true));
    return;
  }

  const idx = attempt.currentIndex;
  const currentQ = qs[idx];
  const progressPct = Math.round((answeredCount / total) * 100);
  const diffClass = currentQ.difficulty.toLowerCase() === 'mudah'
    ? 'easy'
    : currentQ.difficulty.toLowerCase() === 'sulit'
      ? 'hard'
      : 'medium';

  const existingAns = attempt.answers[idx];
  const isSubmitted = Boolean(attempt.submittedCurrent || existingAns);
  const chosen = isSubmitted ? existingAns?.selected : attempt.selectedOption;

  const optionsHtml = ['A', 'B', 'C', 'D'].map(letter => {
    const optText = currentQ.options[letter] || '';
    let stateClass = '';
    if (!isSubmitted && chosen === letter) stateClass = 'selected';
    if (isSubmitted) {
      if (letter === currentQ.correctAnswer) stateClass = 'correct';
      else if (chosen === letter) stateClass = 'wrong';
    }
    return `<button type="button" class="quiz-opt-btn ${stateClass}" data-opt="${letter}" ${isSubmitted ? 'disabled' : ''} aria-label="Pilihan ${letter}">
      <span class="quiz-opt-letter">${letter}</span>
      <span class="quiz-opt-body md-rendered">${renderMarkdownToSafeHtml(optText)}</span>
    </button>`;
  }).join('');

  let feedbackHtml = '';
  if (isSubmitted) {
    const isRight = chosen === currentQ.correctAnswer;
    const chosenWrongReason = !isRight && chosen && currentQ.optionExplanations?.[chosen]
      ? `<div class="quiz-exp-block"><strong>Mengapa pilihan ${chosen} kurang tepat:</strong><div class="md-rendered">${renderMarkdownToSafeHtml(currentQ.optionExplanations[chosen])}</div></div>`
      : '';
    feedbackHtml = `<div class="quiz-feedback-box ${isRight ? 'is-correct' : 'is-wrong'}" role="region" aria-label="Pembahasan jawaban">
      <span class="quiz-feedback-title">${isRight ? `✓ Tepat sekali! Jawaban benar adalah ${currentQ.correctAnswer}.` : `✗ Belum tepat. Jawaban yang benar adalah ${currentQ.correctAnswer}.`}</span>
      <div><strong>Pembahasan Jawaban Benar (${currentQ.correctAnswer}):</strong><div class="md-rendered">${renderMarkdownToSafeHtml(currentQ.correctExplanation)}</div></div>
      ${chosenWrongReason}
    </div>`;
  }

  toolOutput.innerHTML = window.OmniHtml.sanitize(`<div class="quiz-widget" data-testid="quiz-interactive">
    <div class="quiz-topbar">
      <div class="quiz-meta">
        <span class="badge-pill">Soal ${idx + 1} dari ${total}</span>
        <span class="badge-pill ${diffClass}">Tingkat: ${currentQ.difficulty}</span>
        ${answeredCount ? `<span class="badge-pill">Skor sementara ${correctSoFar}/${answeredCount}</span>` : ''}
      </div>
      <span class="small-muted">${answeredCount} dari ${total} dijawab · ${progressPct}% selesai</span>
    </div>
    <div class="quiz-progress-track" role="progressbar" aria-label="Progres jawaban kuis" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answeredCount}"><div class="quiz-progress-fill" style="width:${progressPct}%"></div></div>
    ${reviewing ? '<div class="panel-actions"><strong>Latihan ulang</strong><button type="button" class="tool-action" id="backToQuizResult">Kembali ke hasil awal</button></div>' : ''}
    <div class="quiz-card">
      <div class="quiz-question-title md-rendered" tabindex="-1" data-quiz-focus>${renderMarkdownToSafeHtml(currentQ.question)}</div>
      <div class="quiz-options-grid">${optionsHtml}</div>
      ${feedbackHtml}
      <div class="quiz-actions-row">
        <button type="button" class="tool-action" id="quizPrevBtn" ${idx === 0 ? 'disabled' : ''}>← Soal Sebelumnya</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${!isSubmitted
            ? `<button type="button" class="btn btn-primary" id="quizSubmitBtn" ${!chosen ? 'disabled' : ''}>Periksa Jawaban ✓</button>`
            : `<button type="button" class="btn btn-primary" id="quizNextBtn">${idx + 1 < total ? 'Soal Berikutnya →' : 'Lihat Hasil Akhir →'}</button>`
          }
        </div>
      </div>
    </div>
  </div>`);

  $('backToQuizResult')?.addEventListener('click', backToResult);
  toolOutput.querySelectorAll('.quiz-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isSubmitted) return;
      attempt.selectedOption = btn.dataset.opt;
      renderInteractiveQuiz();
    });
  });

  $('quizPrevBtn')?.addEventListener('click', () => {
    if (attempt.currentIndex > 0) {
      attempt.currentIndex--;
      attempt.selectedOption = attempt.answers[attempt.currentIndex]?.selected || null;
      attempt.submittedCurrent = Boolean(attempt.answers[attempt.currentIndex]);
      renderInteractiveQuiz();
    }
  });

  $('quizSubmitBtn')?.addEventListener('click', () => {
    if (!attempt.selectedOption) return;
    const isCorrect = attempt.selectedOption === currentQ.correctAnswer;
    attempt.answers[idx] = {
      selected: attempt.selectedOption,
      isCorrect
    };
    attempt.submittedCurrent = true;
    if (!reviewing) window.OmniProduct?.record({id:quizEventId(currentQ.question),type:'quiz',correct:isCorrect,topic:currentQ.question});
    renderInteractiveQuiz();
  });

  $('quizNextBtn')?.addEventListener('click', () => {
    if (idx + 1 < total) {
      attempt.currentIndex++;
      attempt.selectedOption = attempt.answers[attempt.currentIndex]?.selected || null;
      attempt.submittedCurrent = Boolean(attempt.answers[attempt.currentIndex]);
      renderInteractiveQuiz();
    } else {
      attempt.completed = true;
      focusQuiz();
    }
  });
}

function renderInteractiveFlashcards(entry) {
  if(window.OmniProduct?.renderDeck?.(flashcardState.allCards,entry))return;
  const all = flashcardState.allCards;
  if (!Array.isArray(all) || !all.length) return;

  toolOutput.classList.remove('md-rendered');

  const easyCount = all.filter(c => c.status === 'easy').length;
  const hardCount = all.filter(c => c.status === 'hard').length;
  const unseenCount = all.length - easyCount - hardCount;

  let activeIndices = flashcardState.deckOrder;
  if (flashcardState.reviewHardOnly) {
    activeIndices = flashcardState.deckOrder
      .filter(i => all[i]?.status === 'hard')
      .sort((a, b) => (all[b].difficultCount || 0) - (all[a].difficultCount || 0));
    if (!activeIndices.length) {
      flashcardState.reviewHardOnly = false;
      activeIndices = flashcardState.deckOrder;
    }
  }

  if (flashcardState.currentIndex >= activeIndices.length) {
    flashcardState.currentIndex = 0;
  }
  const cardIdx = activeIndices[flashcardState.currentIndex] ?? 0;
  const card = all[cardIdx];
  const pos = flashcardState.currentIndex + 1;
  const totalInView = activeIndices.length;
  const progressPct = Math.round((pos / totalInView) * 100);

  const statusBadge = card.status === 'easy'
    ? '<span class="badge-pill ok">✓ Sudah paham</span>'
    : card.status === 'hard'
      ? `<span class="badge-pill warn">↺ Perlu diulang (${card.difficultCount}x)</span>`
      : '<span class="badge-pill">Belum dinilai</span>';

  toolOutput.innerHTML = window.OmniHtml.sanitize(`<div class="fc-widget" data-testid="flashcard-interactive">
    <div class="fc-topbar">
      <div class="fc-stats-row">
        <span class="badge-pill">Kartu ${pos} dari ${totalInView}</span>
        <span class="badge-pill ok">Sudah paham: ${easyCount}</span>
        <span class="badge-pill warn">Perlu diulang: ${hardCount}</span>
        <span class="badge-pill">Belum dinilai: ${unseenCount}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="tool-action" id="fcReviewHardBtn" ${hardCount === 0 && !flashcardState.reviewHardOnly ? 'disabled' : ''}>
          ${flashcardState.reviewHardOnly ? `Tampilkan Semua (${all.length})` : `Tinjau Kartu Sulit (${hardCount})`}
        </button>
        <button type="button" class="tool-action" id="fcShuffleBtn">Acak Kartu</button>
        <button type="button" class="tool-action" id="fcRestartBtn">Mulai Ulang Deck</button>
      </div>
    </div>
    <div class="fc-progress-track" aria-hidden="true"><div class="fc-progress-fill" style="width:${progressPct}%"></div></div>
    <div class="fc-stage">
      <button type="button" class="fc-card-btn" id="fcFlipCardArea" aria-label="Klik untuk membalik kartu flashcard">
        <div class="fc-card-inner ${flashcardState.isFlipped ? 'is-flipped' : ''}" id="fcCardInner">
          <div class="fc-face fc-front">
            <div class="fc-face-top">
              <span>DEPAN · ${escapeHtml(card.category || 'Konsep Inti')}</span>
              ${statusBadge}
            </div>
            <div class="fc-face-content md-rendered">${renderMarkdownToSafeHtml(card.front)}</div>
            <div class="fc-face-hint">
              <span>Coba ingat jawabannya sebelum membalik kartu (Active Recall)</span>
              <strong>Klik untuk balik ↻</strong>
            </div>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-face-top">
              <span>BELAKANG · Jawaban & Penjelasan Inti</span>
              ${statusBadge}
            </div>
            <div class="fc-face-content md-rendered">${renderMarkdownToSafeHtml(card.back)}</div>
            <div class="fc-face-hint">
              <span>Nilai pemahamanmu di bawah untuk menjadwalkan pengulangan</span>
              <strong>Klik untuk kembali ke depan ↺</strong>
            </div>
          </div>
        </div>
      </button>
    </div>
    <div class="fc-controls-bar">
      <div class="fc-nav-group">
        <button type="button" class="tool-action" id="fcPrevBtn" ${pos <= 1 ? 'disabled' : ''}>← Sebelumnya</button>
        <button type="button" class="tool-action" id="fcFlipBtn">Balik Kartu ↻</button>
        <button type="button" class="tool-action" id="fcNextBtn" ${pos >= totalInView ? 'disabled' : ''}>Berikutnya →</button>
      </div>
      <div class="fc-assess-group">
        <button type="button" class="tool-action" id="fcMarkHardBtn" style="border-color:#e2bfb3;background:var(--peach)">↺ Perlu diulang</button>
        <button type="button" class="tool-action" id="fcMarkEasyBtn" style="border-color:#c2dbc4;background:var(--green)">✓ Sudah paham</button>
      </div>
    </div>
  </div>`);

  const toggleFlip = () => {
    flashcardState.isFlipped = !flashcardState.isFlipped;
    renderInteractiveFlashcards();
  };

  $('fcFlipCardArea')?.addEventListener('click', toggleFlip);
  $('fcFlipBtn')?.addEventListener('click', toggleFlip);

  $('fcPrevBtn')?.addEventListener('click', () => {
    if (flashcardState.currentIndex > 0) {
      flashcardState.currentIndex--;
      flashcardState.isFlipped = false;
      renderInteractiveFlashcards();
    }
  });

  $('fcNextBtn')?.addEventListener('click', () => {
    if (flashcardState.currentIndex + 1 < totalInView) {
      flashcardState.currentIndex++;
      flashcardState.isFlipped = false;
      renderInteractiveFlashcards();
    }
  });

  $('fcMarkEasyBtn')?.addEventListener('click', () => {
    card.status = 'easy';
    flashcardState.isFlipped = false;
    if (flashcardState.currentIndex + 1 < totalInView) {
      flashcardState.currentIndex++;
    }
    renderInteractiveFlashcards();
  });

  $('fcMarkHardBtn')?.addEventListener('click', () => {
    card.status = 'hard';
    card.difficultCount = (card.difficultCount || 0) + 1;
    // Spaced repetition: re-queue difficult card toward the end of the active deck if not already at end
    if (!flashcardState.reviewHardOnly && flashcardState.deckOrder.length > 2) {
      const currentGlobalIdx = cardIdx;
      const insertPos = Math.min(flashcardState.deckOrder.length, flashcardState.currentIndex + 3);
      if (flashcardState.deckOrder[insertPos - 1] !== currentGlobalIdx) {
        flashcardState.deckOrder.splice(insertPos, 0, currentGlobalIdx);
      }
    }
    flashcardState.isFlipped = false;
    if (flashcardState.currentIndex + 1 < activeIndices.length) {
      flashcardState.currentIndex++;
    }
    renderInteractiveFlashcards();
  });

  $('fcShuffleBtn')?.addEventListener('click', () => {
    const indices = [...flashcardState.deckOrder];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    flashcardState.deckOrder = indices;
    flashcardState.currentIndex = 0;
    flashcardState.isFlipped = false;
    renderInteractiveFlashcards();
    toast('Urutan flashcard telah diacak.');
  });

  $('fcReviewHardBtn')?.addEventListener('click', () => {
    flashcardState.reviewHardOnly = !flashcardState.reviewHardOnly;
    flashcardState.currentIndex = 0;
    flashcardState.isFlipped = false;
    renderInteractiveFlashcards();
  });

  $('fcRestartBtn')?.addEventListener('click', () => {
    flashcardState.allCards.forEach(c => {
      c.status = 'unseen';
      c.difficultCount = 0;
    });
    flashcardState.deckOrder = flashcardState.allCards.map((_, i) => i);
    flashcardState.currentIndex = 0;
    flashcardState.isFlipped = false;
    flashcardState.reviewHardOnly = false;
    renderInteractiveFlashcards();
    toast('Deck flashcard dimulai ulang.');
  });
}

function renderInteractiveConceptMap() {
  if (!conceptMapState || !conceptMapState.centralTopic) return;
  if (conceptMapState.editorGraph && window.OmniMapWorkspace) { window.OmniMapWorkspace.render(toolOutput, conceptMapState); return; }
  toolOutput.classList.remove('md-rendered');

  const en = conceptMapState.language === 'en';
  const labels = en ? { example: 'Example', expand: 'Expand', collapse: 'Collapse' } : { example: 'Contoh', expand: 'Buka', collapse: 'Tutup' };
  const branchesHtml = (conceptMapState.branches || []).map((branch, bIdx) => {
    const isCollapsed = Boolean(branch.collapsed);
    const subsHtml = (branch.subconcepts || []).map(sub => `<div class="cmap-sub-node">
      <div class="cmap-sub-title">
        <span class="cmap-rel-badge">→ ${escapeHtml(sub.relation || 'meliputi')}</span>
        <span>${escapeHtml(sub.title)}</span>
      </div>
      <div class="md-rendered">${renderMarkdownToSafeHtml(sub.detail)}</div>
      ${sub.example ? `<div class="cmap-sub-meta"><strong>${labels.example}:</strong> ${renderMarkdownToSafeHtml(sub.example)}</div>` : ''}
    </div>`).join('');

    return `<div class="cmap-branch">
      <div class="cmap-branch-head">
        <div>
          <span class="cmap-rel-badge">── ${escapeHtml(branch.relationToCenter || 'mencakup')} ──►</span>
          <h4 class="cmap-branch-title" style="display:inline">${escapeHtml(branch.title)}</h4>
        </div>
        ${branch.subconcepts?.length ? `<button type="button" class="cmap-toggle-btn" data-branch-idx="${bIdx}">${isCollapsed ? `▸ ${labels.expand} (${branch.subconcepts.length})` : `▾ ${labels.collapse} (${branch.subconcepts.length})`}</button>` : ''}
      </div>
      <div class="cmap-branch-desc md-rendered">${renderMarkdownToSafeHtml(branch.explanation)}</div>
      ${branch.example ? `<div class="cmap-sub-meta"><strong>${labels.example}:</strong> ${renderMarkdownToSafeHtml(branch.example)}</div>` : ''}
      ${branch.subconcepts?.length ? `<div class="cmap-sub-list ${isCollapsed ? 'collapsed' : ''}">${subsHtml}</div>` : ''}
    </div>`;
  }).join('');

  const relTableMd = conceptMapState.relationships?.length
    ? [
      en ? '### Relationships' : '### Hubungan Antarkonsep',
      en ? '| Concept | Relationship | Concept | Explanation |' : '| Konsep Asal | Hubungan | Konsep Tujuan | Penjelasan |',
      '| :--- | :--- | :--- | :--- |',
      ...conceptMapState.relationships.map(r => `| **${r.from}** | ${r.relation} | **${r.to}** | ${r.explanation} |`)
    ].join('\n')
    : '';

  toolOutput.innerHTML = window.OmniHtml.sanitize(`<div class="cmap-widget" data-testid="concept-map-interactive">
    <div class="cmap-topbar">
      <div class="quiz-meta">
        <span class="badge-pill">${en ? 'Concept Map' : 'Peta Konsep'}</span>
        <span class="badge-pill">${conceptMapState.branches?.length || 0} ${en ? 'Branches' : 'Cabang'}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="tool-action" id="cmapExpandAllBtn">${en ? 'Expand All' : 'Buka Semua'}</button>
        <button type="button" class="tool-action" id="cmapCollapseAllBtn">${en ? 'Collapse All' : 'Ringkas Cabang'}</button>
      </div>
    </div>
    <div class="cmap-root-node">
      <div class="cmap-root-kicker">${en ? 'CENTRAL TOPIC' : 'TOPIK PUSAT'}</div>
      <div class="cmap-root-title">${escapeHtml(conceptMapState.centralTopic)}</div>
      ${conceptMapState.summary ? `<p class="cmap-root-summary">${escapeHtml(conceptMapState.summary)}</p>` : ''}
    </div>
    <div class="cmap-branches">${branchesHtml}</div>
    ${relTableMd ? `<div class="md-rendered" style="margin-top:8px">${renderMarkdownToSafeHtml(relTableMd)}</div>` : ''}
  </div>`);

  toolOutput.querySelectorAll('.cmap-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.branchIdx);
      if (conceptMapState.branches[idx]) {
        conceptMapState.branches[idx].collapsed = !conceptMapState.branches[idx].collapsed;
        window.OmniProduct.persist();
        renderInteractiveConceptMap();
      }
    });
  });

  $('cmapExpandAllBtn')?.addEventListener('click', () => {
    conceptMapState.branches.forEach(b => { b.collapsed = false; });
    window.OmniProduct.persist();
    renderInteractiveConceptMap();
  });

  $('cmapCollapseAllBtn')?.addEventListener('click', () => {
    conceptMapState.branches.forEach(b => { b.collapsed = true; });
    window.OmniProduct.persist();
    renderInteractiveConceptMap();
  });
}

function getTabCacheKey(task, customTopic = '') {
  const summaryStyle = $('summaryStyle') ? $('summaryStyle').value : 'ringkasan_lengkap';
  const quizDifficulty = $('quizDifficulty') ? $('quizDifficulty').value : 'campuran';
  const quizCount = $('quizCount') ? Number($('quizCount').value) || 10 : 10;
  const cardsCount = $('cardsCount') ? Number($('cardsCount').value) || 10 : 10;
  const targetLang = $('targetLanguage') ? $('targetLanguage').value : 'Bahasa Inggris';
  const outputLanguage = $('outputLanguage') ? $('outputLanguage').value : 'auto';
  const subjectText = $('subjectResult').textContent.startsWith('Bidang pilihan:') ? $('subjectResult').textContent.replace('Bidang pilihan:', '').trim() : '';
  const topicSig = materialText.trim() ? `mat:${materialId || materialName}:r${window.OmniProduct?.sourceRequest().sourceVersion || 1}:${materialText.length}` : `top:${customTopic || chatInput.value.trim() || subjectText || 'default'}`;

  const suffix = materialText.trim() ? window.OmniProduct?.studyContext(task).suffix || '' : '';
  let optSig = '';
  if (task === 'summary') optSig = summaryStyle;
  else if (task === 'quiz') optSig = `${quizDifficulty}:${quizCount}:${document.querySelector('#quizQuestionType')?.value||'multiple'}`;
  else if (task === 'cards') optSig = `${cardsCount}`;
  else if (task === 'translate') optSig = `${targetLang}:${chatInput.value.trim().slice(0, 80)}`;

  return `ai4-v${materialVersion}|${task}|${topicSig}${suffix}|${outputLanguage}|${optSig}`;
}

function restoreCachedTabView(cachedEntry, task) {
  if (!cachedEntry) return false;
  lastOutput = cachedEntry.markdown || '';
  lastOutputHtml = renderMarkdownToSafeHtml(lastOutput);
  window.OmniRecovery?.notice(cachedEntry.provider);

  if (task === 'quiz' && cachedEntry.quizV4) {
    window.OmniJarvis.renderQuiz(toolOutput,cachedEntry.quizV4,cachedEntry.quizV4State);
  } else if (task === 'quiz' && cachedEntry.quizState?.questions?.length) {
    quizState = cachedEntry.quizState;
    renderInteractiveQuiz();
  } else if (task === 'cards' && cachedEntry.flashcardState?.allCards?.length) {
    flashcardState = cachedEntry.flashcardState;
    renderInteractiveFlashcards(cachedEntry);
  } else if (task === 'map' && cachedEntry.conceptMapState?.centralTopic) {
    conceptMapState = cachedEntry.conceptMapState;
    renderInteractiveConceptMap();
  } else {
    setToolOutputMarkdown(lastOutput);
  }
  chatFeedback.textContent = `${taskNames[task]} ditampilkan dari hasil sesi saat ini.`;
  return true;
}

async function runTool(task, customTopic = '', forceRegenerate = false) {
  if (busy || uploadInFlight || !taskNames[task]) return;
  const typedText = chatInput.value.trim();
  if (task === 'translate' && !materialText.trim() && !typedText) {
    chatFeedback.textContent = 'Unggah materi atau tulis teks yang ingin diterjemahkan di kolom pertanyaan.';
    toast('Masukkan teks untuk diterjemahkan.');
    return;
  }

  const cacheKey = getTabCacheKey(task, customTopic);
  if(!forceRegenerate && !tabViewCache.has(cacheKey)){const saved=window.OmniProduct?.getSavedTool(cacheKey);if(saved)tabViewCache.set(cacheKey,saved);}
  if (!forceRegenerate && tabViewCache.has(cacheKey)) {
    restoreCachedTabView(tabViewCache.get(cacheKey), task);
    return;
  }

  const subjectText = $('subjectResult').textContent.startsWith('Bidang pilihan:') ? $('subjectResult').textContent.replace('Bidang pilihan:', '').trim() : '';
  const context = window.OmniProduct.studyContext(task);
  const scoped = ['cards','quiz','summary','map'].includes(task) && materialText.trim();
  const topic = scoped ? (context.title || '') : customTopic || typedText || subjectText || 'dasar-dasar ilmu pengetahuan umum';

  const summaryStyle = $('summaryStyle') ? $('summaryStyle').value : 'ringkasan_lengkap';
  const quizDifficulty = $('quizDifficulty') ? $('quizDifficulty').value : 'campuran';
  const quizCount = $('quizCount') ? Number($('quizCount').value) || 10 : 10;
  const cardsCount = $('cardsCount') ? Number($('cardsCount').value) || 10 : 10;
  const outputLanguage = $('outputLanguage') ? $('outputLanguage').value : 'auto';
  const count = task === 'quiz' ? quizCount : (task === 'cards' ? cardsCount : 10);
  const questionType = $('quizQuestionType')?.value || 'multiple';
  const request = {
    task, materialId, ...window.OmniProduct.sourceRequest(), ...context.fields,
    topic, summaryStyle, difficulty:quizDifficulty, questionType, outputLanguage,
    count, targetLanguage:$('targetLanguage').value
  };

  cancelActiveStudyRequest();
  const abortController = new AbortController();
  activeStudyAbortController = abortController;
  const requestToken = ++activeRequestToken;
  const capturedMaterialVersion = materialVersion;

  const loading = document.createElement('div');
  pendingTool = abortController;
  const currentRequest = () => requestToken === activeRequestToken && capturedMaterialVersion === materialVersion &&
    getTabCacheKey(task,customTopic) === cacheKey;
  loading.className = 'study-loading';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Batalkan pembuatan';
  cancel.onclick = () => abortController.abort();
  const initiator = document.activeElement;
  loading.append(status, cancel);
  toolOutput.classList.remove('md-rendered');
  toolOutput.replaceChildren(loading);
  chatFeedback.textContent = '';
  setBusy(true);
  try {
    if (materialText.trim() && task !== 'translate') {
      status.textContent = 'Memeriksa materi…';
      await window.OmniProduct.ensureAnalysis(abortController.signal,context);
      abortController.signal.throwIfAborted();
      if (!currentRequest()) return;
    }
    status.textContent = {
      quiz: 'Menyusun soal dan kunci jawaban…',
      cards: 'Memilih konsep dan menyusun kartu…',
      map: 'Menyusun konsep dan hubungannya…',
    }[task] || `Menyusun ${taskNames[task].toLowerCase()}…`;
    const data = await safeRequestJson('/api/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...request, sessionId,
        material: context.material ?? materialText,
        subject: scoped ? '' : customTopic || subjectText,
        materialName: context.title || materialName,
        forceRegenerate: Boolean(forceRegenerate)
      })
    }, { timeoutMs: 120000, stageContext: `study-${task}`, externalSignal: abortController.signal });

    // Ignore stale response if document or request changed while in-flight
    abortController.signal.throwIfAborted();
    if (!currentRequest()) return;

    const formattedMarkdown = typeof data.result === 'string' ? data.result.trim() : '';
    const mismatch = ['materialId','sourceVersion','chapterId','chapterRevision']
      .some(field=>data[field] !== undefined && data[field] !== request[field]);
    if (mismatch || !window.OmniProduct.validStudyOutput(task,data,questionType))
      throw window.OmniAIResponse.failure({
        status:422, requestId:data.requestId || '',
        data:{code:'INVALID_AI_OUTPUT',error:mismatch ? 'Hasil tidak cocok dengan materi atau bab aktif.' : ''}
      });
    if (data.outputLanguage && materialMeta && !materialMeta.detectedLanguage) {
      materialMeta.detectedLanguage = data.outputLanguage;
      renderMaterialBadgeAndSidebar();
    }
    lastOutput = formattedMarkdown;
    lastOutputHtml = renderMarkdownToSafeHtml(formattedMarkdown);

    const cacheEntry = { ...context.fields, markdown: formattedMarkdown, generatedAt:Date.now(),
      settings:{outputLanguage,count}, provider:{model:data.model,fallbackUsed:data.fallbackUsed} };
    window.OmniRecovery?.notice(data);

    if(task === 'quiz' && data.structuredData?.type === 'quiz-v4') {
      cacheEntry.quizV4=data.structuredData;cacheEntry.quizV4State={index:0,answers:{}};window.OmniJarvis.renderQuiz(toolOutput,data.structuredData,cacheEntry.quizV4State);
    } else if (task === 'quiz' && data.structuredData?.questions?.length) {
      quizState = {
        questions: data.structuredData.questions,
        difficulty: quizDifficulty,
        currentIndex: 0,
        selectedOption: null,
        submittedCurrent: false,
        answers: {},
        completed: false
      };
      cacheEntry.quizState = quizState;
      renderInteractiveQuiz();
    } else if (task === 'cards' && data.structuredData?.cards?.length) {
      cacheEntry.deck = data.structuredData.cards;
      cacheEntry.reviews = window.OmniProduct.getSavedTool(cacheKey)?.reviews || {};
      flashcardState = {
        allCards: data.structuredData.cards.map(c => ({
          ...c,
          status: 'unseen',
          difficultCount: 0
        })),
        deckOrder: data.structuredData.cards.map((_, i) => i),
        currentIndex: 0,
        isFlipped: false,
        reviewHardOnly: false
      };
      cacheEntry.flashcardState = flashcardState;
      renderInteractiveFlashcards(cacheEntry);
    } else if (task === 'map' && data.structuredData?.centralTopic) {
      conceptMapState = {
        ...data.structuredData,
        branches: (data.structuredData.branches || []).map(b => ({ ...b, collapsed: false }))
      };
      cacheEntry.conceptMapState = conceptMapState;
      renderInteractiveConceptMap();
    } else {
      setToolOutputMarkdown(formattedMarkdown);
    }

    tabViewCache.set(cacheKey, cacheEntry);
    window.OmniProduct?.saveTool(cacheKey,cacheEntry);

    window.OmniProduct.clearDeferredTask('/api/study',request);
    if (!data.cached && !context.fields.chapterId) {
      addMessage('assistant', formattedMarkdown);
      chatHistory.push({ role: 'assistant', content: formattedMarkdown });
      saveSessionState();
    }
    chatFeedback.textContent = `${taskNames[task]} selesai dibuat${data.outputLanguage?.name ? ` (${data.outputLanguage.name})` : ''}.`;
    return true;
  } catch (error) {
    if (!currentRequest()) return;
    if (error.isCancelled || abortController.signal.aborted) {
      setBusy(false);
      selectTab(task, customTopic);
      chatFeedback.textContent = 'Pembuatan dibatalkan. Materi tetap tersimpan.';
      if (initiator instanceof HTMLElement) initiator.focus({preventScroll:true});
      return;
    }
    window.OmniProduct.deferTask('/api/study',request,error);
    toolOutput.classList.remove('md-rendered');
    toolOutput.replaceChildren();
    const notice=document.createElement('section');notice.className='study-error';notice.setAttribute('role','alert');
    const title=document.createElement('h2');title.textContent='Hasil belum bisa digunakan';
    const reason=document.createElement('p');reason.textContent=error.message;
    const evidenceMismatch=error.kind === 'source' || /bukti analisis tidak cocok dengan teks sumber/i.test(error.message || '');
    const actions=document.createElement('div');actions.className='panel-actions';
    const retry=document.createElement('button');retry.type='button';retry.textContent='Coba buat kembali';
    retry.onclick=()=>{if (currentRequest()) runTool(task,customTopic,true);};
    const review=document.createElement('button');review.type='button';review.textContent='Tinjau sumber';review.onclick=()=>window.OmniProduct?.navigate('sources');
    actions.append(retry,review);
    if (evidenceMismatch) {
      const guidance=document.createElement('p');
      guidance.textContent='AI tidak berhasil membuktikan isi jawabannya dari dokumen ini. Periksa teks OCR pada Sumber. Jika pertanyaan tidak terkait PDF, gunakan Tanya tanpa dokumen. Materi asli tidak dihapus.';
      notice.append(title,reason,guidance,actions);
    } else notice.append(title,reason,actions);
    toolOutput.append(notice);
    chatFeedback.textContent = '';
    window.OmniRecovery?.notice(null);
  } finally {
    if (activeStudyAbortController === abortController) {
      activeStudyAbortController = null;
    }
    if (requestToken === activeRequestToken) {
      pendingTool = null;
      setBusy(false);
    }
  }
}

function selectTab(tab, customTopic = '') {
  if (busy || uploadInFlight) return;
  activeTab = tab;
  document.querySelectorAll('.tab').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
  $('summaryOptions')?.classList.toggle('show', tab === 'summary');
  quizOptions.classList.toggle('show', tab === 'quiz');
  $('cardsOptions')?.classList.toggle('show', tab === 'cards');
  taskOptions.classList.toggle('show', tab === 'translate');
  $('externalResearch')?.toggleAttribute('hidden', tab !== 'research');
  if (tab === 'chat') {
    if (!materialName && !lastOutput) {
      toolOutput.classList.remove('md-rendered');
      toolOutput.innerHTML = '<h4>Mulai dari rasa ingin tahu.</h4><p class="placeholder">Tanyakan apa saja pada tutor OmniLearn.</p>';
    }
    return;
  }
  lastOutput = lastOutputHtml = '';
  if(tab==='research'&&window.OmniResearch){window.OmniResearch.mount(document.querySelector('.workspace'),window.OmniProduct);toolOutput.replaceChildren();const button=document.createElement('button');button.textContent='Susun rancangan riset dari materi';button.onclick=()=>runTool('research',customTopic);toolOutput.append(button);return;}
  const cacheKey = getTabCacheKey(tab, customTopic);
  if (tabViewCache.has(cacheKey)) {
    restoreCachedTabView(tabViewCache.get(cacheKey), tab);
    return;
  }
  const saved = window.OmniProduct?.getSavedTool(cacheKey);
  if (saved) {
    tabViewCache.set(cacheKey, saved);
    restoreCachedTabView(saved, tab);
    return;
  }
  const savedDeck=window.OmniProduct?.studyContext(tab).fields.chapterId ? null : window.OmniProduct?.getCurrentSource()?.deck;
  if(tab==='cards' && Array.isArray(savedDeck) && savedDeck.length && window.OmniProduct.renderDeck(savedDeck))return;
  toolOutput.classList.remove('md-rendered');
  toolOutput.replaceChildren();
  const title=document.createElement('h2');title.textContent=({summary:'Ringkasan',cards:'Flashcard',quiz:'Latihan soal',map:'Mindmap',plan:'Rencana belajar',translate:'Terjemahan'})[tab] || 'Alat belajar';
  const text=document.createElement('p');text.textContent='Belum ada hasil untuk sumber dan pengaturan ini. Buat saat kamu siap; berpindah alat tidak menjalankan AI.';
  toolOutput.append(title,text);
  if(!['summary','cards','quiz','translate'].includes(tab)) {
    const generate=document.createElement('button');generate.className='primary';generate.textContent='Buat '+title.textContent.toLowerCase();
    generate.onclick=()=>runTool(tab,customTopic,false);toolOutput.append(generate);
  }
}
document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => selectTab(button.dataset.tab)));
document.addEventListener('change',event=>{
  if (pendingTool && event.target.matches('#summaryStyle,#quizDifficulty,#quizCount,#quizQuestionType,#cardsCount,#outputLanguage,#targetLanguage'))
    interruptTool();
},true);
$('outputLanguage')?.addEventListener('change', () => {
  renderMaterialBadgeAndSidebar();
  if (activeTab === 'research') { selectTab('research'); return; }
  if (activeTab !== 'chat' && activeTab !== 'translate' && !busy && !uploadInFlight) {
    selectTab(activeTab);
  }
});
$('summaryStyle')?.addEventListener('change', () => {
  if (activeTab === 'summary' && !busy && !uploadInFlight) selectTab('summary');
});
$('regenSummaryBtn')?.addEventListener('click', () => {
  if (!busy && !uploadInFlight) runTool('summary', '', true);
});
$('quizDifficulty').addEventListener('change', () => {
  if (activeTab === 'quiz' && !busy && !uploadInFlight) selectTab('quiz');
});
$('quizCount')?.addEventListener('change', () => {
  if (activeTab === 'quiz' && !busy && !uploadInFlight) selectTab('quiz');
});
$('regenQuizBtn')?.addEventListener('click', () => {
  if (!busy && !uploadInFlight) runTool('quiz', '', true);
});
$('cardsCount')?.addEventListener('change', () => {
  if (activeTab === 'cards' && !busy && !uploadInFlight) selectTab('cards');
});
$('regenCardsBtn')?.addEventListener('click', () => {
  if (!busy && !uploadInFlight) runTool('cards', '', true);
});
$('targetLanguage').addEventListener('change', () => {
  if (activeTab === 'translate' && !busy && !uploadInFlight) selectTab('translate');
});
$('regenTranslateBtn')?.addEventListener('click', () => {
  if (!busy && !uploadInFlight) runTool('translate', '', true);
});

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const chunks = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize)));
  }
  return btoa(chunks.join(''));
}

async function submitUploadInitialRequest(fileBuffer, fileName, mimeType, reqId, signal) {
  const form = new FormData();
  form.append('file', new Blob([fileBuffer], {type:mimeType || 'application/octet-stream'}), fileName);
  form.append('sessionId', sessionId);
  // A transport error is ambiguous. A manual retry reuses this idempotency key.
  return safeRequestJson('/api/upload', {method:'POST',headers:{'X-Upload-Mode':'async','X-Upload-Id':reqId},body:form},
    {timeoutMs:window.OmniCapabilities?.uploadMode === 'sync' ? 120000 : 45000,stageContext:'upload',externalSignal:signal});
}
async function pollUploadJobStatus(jobId, signal, onProgress) {
  const startTime=Date.now();
  while (Date.now()-startTime<150000) {
    signal?.throwIfAborted();
    const data=await safeRequestJson(`/api/upload/status/${encodeURIComponent(jobId)}?sessionId=${encodeURIComponent(sessionId)}`,
      {},{timeoutMs:20000,stageContext:'upload-poll',externalSignal:signal});
    if (data.status==='completed') return data;
    if (data.status==='cancelled') throw Object.assign(new Error('Unggahan dibatalkan.'),{isCancelled:true});
    if (data.status==='failed') throw Object.assign(new Error(data.error || 'Ekstraksi gagal.'),{isHttpError:true,code:data.code});
    onProgress(data);
    await new Promise(resolve=>setTimeout(resolve,950));
  }
  throw new Error('Pemrosesan belum selesai. Coba lagi untuk melanjutkan pemeriksaan pekerjaan yang sama.');
}

async function uploadFile(file, task = {}) {
  if (!file || busy || uploadInFlight) throw new Error('Tunggu proses saat ini selesai.');
  const reqId = task.requestId || generateClientRequestId('upload');
  const signal = task.signal;
  const allowed = window.OmniCapabilities?.extensions || ['.pdf', '.docx', '.pptx', '.xlsx', '.txt', '.png', '.jpg', '.jpeg', '.mp3', '.wav', '.m4a', '.mp4', '.mov', '.webm'];
  const fileName = String(file.name || 'dokumen');
  const dotIdx = fileName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx).toLowerCase() : '';

  if (!allowed.includes(ext)) {
    const msg = `Format file "${ext || 'tidak dikenal'}" tidak didukung. Gunakan PDF, DOCX, PPTX, TXT, MP3, WAV, MP4, atau MOV. (ID: ${reqId})`;
    throw new Error(msg);
  }
  if (file.size === 0) {
    const msg = `File "${fileName}" kosong (0 byte). Pilih dokumen yang berisi materi. (ID: ${reqId})`;
    throw new Error(msg);
  }
  const maxFileBytes = window.OmniCapabilities?.maxFileBytes || 15 * 1024 * 1024;
  if (file.size > maxFileBytes) {
    const msg = `Ukuran file (${formatFileSize(file.size)}) melebihi batas maksimal ${formatFileSize(maxFileBytes)}. (ID: ${reqId})`;
    throw new Error(msg);
  }

  uploadInFlight = true;
  setBusy(true);
  function reportUpload(stage, label) {
    if (task.onProgress) task.onProgress(stage, label);
    else setUploadProgress(label);
  }
  function reportExtraction(data) {
    const stage = Number(data.stageNumber) || 0;
    const status = {
      1: 'Mengunggah file…',
      2: 'Memeriksa file…',
      5: 'Mengenali teks dari gambar atau halaman pindai…',
      6: 'Memeriksa hasil pembacaan…',
    }[stage] || (stage ? 'Membaca isi file…' : 'Memeriksa status unggahan…');
    reportUpload(stage, status);
  }
  reportUpload(1, 'Menyiapkan file…');

  try {
    signal?.throwIfAborted();
    const fileBuffer = await file.arrayBuffer();
    signal?.throwIfAborted();
    reportUpload(1, task.jobId ? 'Memeriksa unggahan sebelumnya…' : 'Mengunggah file…');

    const initData = task.jobId ? {jobId:task.jobId,status:'accepted'} : await submitUploadInitialRequest(fileBuffer, fileName, file.type, reqId, signal);
    if(initData.jobId) task.onJob?.(initData.jobId);

    let finalData = initData;
    if (initData.jobId && initData.status !== 'completed') {
      reportExtraction(initData);
      finalData = await pollUploadJobStatus(initData.jobId, signal, reportExtraction);
    }

    signal?.throwIfAborted();
    if (!String(finalData.text || '').trim()) throw new Error('Tidak ada teks yang dapat diekstrak. File asli tetap tersedia.');
    reportUpload(6, 'Menyimpan hasil pembacaan…');
    if (task.sourceId) {
      await window.OmniProduct.finishUpload(task.sourceId, finalData);
      return finalData;
    }

    cancelActiveStudyRequest();
    materialVersion++;
    tabViewCache.clear();

    window.OmniProduct?.capture();
    window.OmniProductSourceChange?.();
    materialText = String(finalData.text || '').slice(0, 50000);
    materialName = finalData.filename || fileName;
    materialId = finalData.materialId || '';
    materialMeta = {
      fileSize: Number(finalData.fileSize || file.size || 0),
      pageCount: Number(finalData.pageCount) || 1,
      processedPages: Number(finalData.processedPages || finalData.pageCount || 1),
      characters: Number(finalData.characters || materialText.length),
      ocrUsed: Boolean(finalData.ocrUsed),
      extractionMode: finalData.extractionMode || 'text',
      truncated: Boolean(finalData.truncated),
      partialRead: Boolean(finalData.partialRead),
      partialReadNotice: finalData.partialReadNotice || null,
      detectedLanguage: finalData.detectedLanguage || null,
      transcriptSegments: finalData.transcriptSegments || [],
      preprocessing: finalData.preprocessing || [],
      pageQuality: finalData.pageQuality || []
    };

    if (!materialText.trim()) {
      throw new Error(`Tidak ada teks yang dapat diekstrak dari dokumen "${materialName}". (ID: ${finalData.requestId || reqId})`);
    }

    chatHistory = [];
    chatMessages.innerHTML = '';
    renderMaterialBadgeAndSidebar();
    saveSessionState();
    window.OmniProduct?.capture();
    await window.OmniProduct?.saveOriginal(file);

    const ocrStatusLabel = materialMeta.ocrUsed
      ? (materialMeta.extractionMode === 'pdf-hybrid-ocr' ? 'PDF campuran: teks asli dan OCR' : 'Teks dibaca dengan OCR')
      : 'Tidak diperlukan';
    const detectedLangLabel = materialMeta.detectedLanguage?.name || 'Otomatis';

    const summaryCardLines = [
      `### Dokumen Siap Dipelajari: ${materialName}`,
      `- **Nama File:** ${materialName}`,
      `- **Ukuran File:** ${formatFileSize(materialMeta.fileSize)}`,
      `- **Jumlah Halaman:** ${materialMeta.pageCount} halaman`,
      `- **Bahasa Dominan Materi:** ${detectedLangLabel}`,
      `- **Jumlah Karakter:** ${materialMeta.characters.toLocaleString('id-ID')} karakter${materialMeta.truncated ? ' *(hanya 50.000 karakter pertama tersedia; bagian akhir mungkin tidak lengkap)*' : ''}`,
      `- **Status OCR:** ${ocrStatusLabel}`
    ];
    if (materialMeta.partialReadNotice) {
      summaryCardLines.push(`- **Catatan Pembacaan:** ${materialMeta.partialReadNotice}`);
    }
    summaryCardLines.push(
      ``,
      `Pilih alat belajar di atas (**Ringkasan**, **Kuis**, **Flashcard**, **Peta konsep**, **Rencana 7 hari**, **Penerjemah**, **Asisten riset**) atau langsung tanyakan isi dokumen kepada Tutor AI di bawah.`
    );
    const summaryCardMd = summaryCardLines.join('\n');

    setToolOutputMarkdown(summaryCardMd);
    addMessage(
      'assistant',
      `Dokumen **${materialName}** (${formatFileSize(materialMeta.fileSize)}, ${materialMeta.pageCount} halaman, bahasa **${detectedLangLabel}**, ${materialMeta.characters.toLocaleString('id-ID')} karakter · Status OCR: **${ocrStatusLabel}**) sudah siap dipelajari di sesi ini.${materialMeta.partialReadNotice ? ` *(${materialMeta.partialReadNotice})*` : ''} Silakan ajukan pertanyaan atau pilih fitur belajar di atas.`
    );
    chatFeedback.textContent = `Pembacaan selesai. ${materialMeta.characters.toLocaleString('id-ID')} karakter tersedia untuk ditinjau.`;
    toast(materialMeta.ocrUsed ? 'Dokumen berhasil dibaca dengan OCR otomatis.' : 'Dokumen berhasil ditambahkan.');
  } catch (error) {
    if (!task.sourceId) updateUploadError(error.message || `Gagal mengunggah dokumen. (ID: ${reqId})`);
    throw error;
  } finally {
    uploadInFlight = false;
    setBusy(false);
    $('materialFile').value = '';
    uploadProgress.classList.remove('show');
  }
}

function updateUploadError(message) {
  uploadProgress.classList.remove('show');
  chatFeedback.textContent = message;
  toolOutput.classList.remove('md-rendered');
  toolOutput.textContent = message;
  toast(message);
}

$('uploadButton').addEventListener('click', () => {
  if (!busy && !uploadInFlight) $('materialFile').click();
});
function queueUploads(files) { return window.OmniUploads?.enqueue(files); }
$('materialFile').multiple=true;
$('materialFile').addEventListener('change', event => queueUploads(event.target.files));
dropzone.addEventListener('click', () => {
  if (!busy && !uploadInFlight) $('materialFile').click();
});
dropzone.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && !busy && !uploadInFlight) {
    event.preventDefault();
    $('materialFile').click();
  }
});
for (const name of ['dragenter', 'dragover']) {
  dropzone.addEventListener(name, event => {
    event.preventDefault();
    if (!busy && !uploadInFlight) dropzone.classList.add('dragover');
  });
}
for (const name of ['dragleave', 'drop']) {
  dropzone.addEventListener(name, event => {
    event.preventDefault();
    dropzone.classList.remove('dragover');
  });
}
dropzone.addEventListener('drop', event => {
  if (!busy && !uploadInFlight && event.dataTransfer?.files?.[0]) {
    queueUploads(event.dataTransfer.files);
  }
});
let chatRetry = null;
$('cancelChat').onclick = () => { activeStudyAbortController?.abort(); };
$('retryChat').onclick = () => {
  if (!chatRetry || chatRetry.version !== materialVersion || busy) return;
  const context = window.OmniProduct?.chatRequestContext();
  if (chatRetry.chapterId !== context?.chapterId || chatRetry.chapterRevision !== context?.chapterRevision) {
    chatFeedback.textContent = 'Bab berubah. Kembali ke bab sebelumnya untuk mencoba lagi.';
    return;
  }
  const home = $('homeQuestion');
  if (home && home.value.trim() === chatRetry.message) {
    home.form.requestSubmit();
    return;
  }
  chatInput.value = chatRetry.message; void sendChat();
};
chatInput.addEventListener('input', () => {
  const message = chatInput.value.trim();
  if (!message) quizMistakeDraft = null;
  else if (quizMistakeDraft) quizMistakeDraft.message = message;
});
$('chatForm').addEventListener('submit', sendChat);

$('clearChat').addEventListener('click', async () => {
  if (uploadInFlight) return;
  if (window.OmniProduct?.clearVisibleChat) {
    cancelActiveStudyRequest(); materialVersion++; setBusy(false);
    chatRetry = null;
    $('retryChat').hidden = $('cancelChat').hidden = true;
    window.OmniProduct.clearVisibleChat();
    chatFeedback.textContent = 'Percakapan ini dihapus. Materi tetap tersimpan.';
    return;
  }
  cancelActiveStudyRequest();
  materialVersion++;
  tabViewCache.clear();
  setBusy(false);
  chatHistory = [];
  materialText = '';
  materialName = '';
  materialId = '';
  materialMeta = null;
  lastOutput = '';
  lastOutputHtml = '';
  try {
    sessionStorage.removeItem(SESSION_CHAT_KEY);
    sessionStorage.removeItem(SESSION_MATERIAL_KEY);
    localStorage.removeItem('omnilearn-chat');
  } catch (_) {}

  chatMessages.innerHTML = '';
  renderMaterialBadgeAndSidebar();
  toolOutput.classList.remove('md-rendered');
  toolOutput.innerHTML = '<h4>Kita mulai dari yang kamu butuhkan.</h4><p class="placeholder">Tulis pertanyaanmu atau unggah materi untuk memulai sesi baru.</p>';
  addMessage('assistant', 'Percakapan dan konteks materi pada sesi tab ini telah dihapus. Kamu bisa memulai topik baru atau mengunggah dokumen baru kapan saja.');
  chatFeedback.textContent = 'Sesi percakapan dan konteks materi tab ini telah dibersihkan.';

  try {
    const f = getCleanFetch();
    await f('/api/session/clear', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Session-Id': sessionId },
      body: JSON.stringify({ sessionId }),
      credentials: 'same-origin'
    });
  } catch (_) {}
});

$('copyOutput').addEventListener('click', async () => {
  if (!lastOutput) { toast('Belum ada hasil untuk disalin.'); return; }
  try {
    if (window.ClipboardItem && navigator.clipboard?.write && lastOutputHtml) {
      const htmlBlob = new Blob([lastOutputHtml], { type: 'text/html' });
      const textBlob = new Blob([lastOutput], { type: 'text/plain' });
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob })]);
    } else {
      await navigator.clipboard.writeText(lastOutput);
    }
    toast('Hasil berhasil disalin.');
  } catch (_) {
    try {
      await navigator.clipboard.writeText(lastOutput);
      toast('Hasil berhasil disalin.');
    } catch (__) {
      toast('Browser tidak mengizinkan salin otomatis.');
    }
  }
});

const SUBJECT_BLUEPRINTS = {
  'Sains': {
    intro: 'Mempelajari mekanisme kerja alam semesta melalui observasi, eksperimen terukur, serta hukum fisika, kimia, dan biologi.',
    prereq: 'Rasa ingin tahu terhadap fenomena alam, aritmetika dasar, dan logika sebab-akibat.',
    concepts: 'Metode Ilmiah, Konservasi Energi & Materi, Struktur Atom & Ikatan Kimia, Biologi Sel & Genetika, Sistem Ekologi.',
    beginner: 'Memahami metode ilmiah, wujud zat, gaya dan gerak sehari-hari, serta struktur dasar sel makhluk hidup.',
    intermediate: 'Menganalisis termodinamika, reaksi kimia & stoikiometri, gelombang elektromagnetik, serta metabolisme seluler.',
    advanced: 'Mengintegrasikan mekanika kuantum, relativitas, biologi molekuler lanjut, dan pemodelan sistem iklim kompleks.',
    example: 'Hamburan Rayleigh yang membuat langit berwarna biru di siang hari dan kemerahan saat matahari terbenam.',
    exercise: 'Jelaskan perubahan energi dari cahaya matahari hingga menjadi gerak otot manusia melalui rantai makanan.',
    further: 'Astrobiologi, Fisika Kuantum, Bioteknologi CRISPR, dan Energi Terbarukan.'
  },
  'Matematika': {
    intro: 'Ilmu tentang pola, struktur, kuantitas, ruang, dan penalaran deduktif yang menjadi bahasa universal sains dan teknologi.',
    prereq: 'Operasi bilangan dasar, pemahaman proporsi/pecahan, dan ketelitian logika.',
    concepts: 'Aljabar & Fungsi, Geometri & Ruang, Kalkulus (Laju Perubahan & Akumulasi), Probabilitas & Statistika, Logika Diskrit.',
    beginner: 'Menguasai konsep bilangan, perbandingan, persamaan linear satu variabel, serta geometri bangun datar dan ruang.',
    intermediate: 'Memahami fungsi kuadrat, trigonometri, matriks, peluang bersyarat, serta konsep limit dan turunan dasar.',
    advanced: 'Menganalisis persamaan diferensial, aljabar linear ruang vektor, analisis real/kompleks, dan optimasi matematis.',
    example: 'Penggunaan teorema Pythagoras dan trigonometri dalam navigasi GPS serta arsitektur jembatan.',
    exercise: 'Buktikan mengapa jumlah sudut dalam segitiga pada bidang datar selalu 180° dan hitung diagonal ruang balok.',
    further: 'Teori Graf, Kriptografi Matematika, Kalkulus Multivariabel, dan Pemodelan Stokastik.'
  },
  'Sejarah': {
    intro: 'Kajian kritis tentang peristiwa masa lalu, perubahan peradaban manusia, serta rangkaian sebab-akibat yang membentuk dunia modern.',
    prereq: 'Kemampuan membaca kronologi waktu, membedakan fakta dari opini, dan memahami konteks geografis.',
    concepts: 'Kronologi & Periodisasi, Kausalitas Sejarah, Sumber Primer vs Sekunder, Historiografi, Perubahan Sosial-Politik.',
    beginner: 'Mengenal garis waktu peradaban kuno, sejarah Nusantara, dan peristiwa kunci yang mengubah tatanan masyarakat.',
    intermediate: 'Menganalisis faktor ekonomi, teknologi, dan ideologi di balik revolusi industri, kolonialisme, dan kemerdekaan bangsa.',
    advanced: 'Melakukan kritik sumber primer, membandingkan perspektif historiografi, dan menganalisis pola geopolitik jangka panjang.',
    example: 'Bagaimana penemuan mesin cetak dan jalur perdagangan rempah mengubah peta ekonomi dan ilmu pengetahuan global.',
    exercise: 'Bandingkan faktor internal dan eksternal yang mendorong lahirnya pergerakan nasional di awal abad ke-20.',
    further: 'Sejarah Ekonomi Global, Arkeologi Maritim, Sejarah Sains, dan Studi Peradaban Kuno.'
  },
  'Geografi': {
    intro: 'Ilmu yang mempelajari interaksi antara sistem fisik bumi (litosfer, atmosfer, hidrosfer) dengan aktivitas ruang manusia.',
    prereq: 'Membaca peta dasar, memahami arah mata angin, dan mengenal siklus air serta cuaca.',
    concepts: 'Lempeng Tektonik, Dinamika Atmosfer & Iklim, Hidrologi, Demografi & Urbanisasi, Sistem Informasi Geografis (SIG).',
    beginner: 'Memahami peta, zona iklim bumi, siklus hidrologi, dan bentuk muka bumi daratan serta lautan.',
    intermediate: 'Menganalisis pergerakan lempeng tektonik, pola cuaca ekstrem, daya dukung lingkungan, dan tata ruang wilayah.',
    advanced: 'Pemodelan spasial berbasis penginderaan jauh, mitigasi bencana geologi, dan geopolitik sumber daya alam.',
    example: 'Cincin Api Pasifik (Ring of Fire) yang menyebabkan tingginya aktivitas vulkanik sekaligus kesuburan tanah di Indonesia.',
    exercise: 'Analisis bagaimana topografi pegunungan memengaruhi curah hujan orografis dan pola pertanian penduduk.',
    further: 'Klimatologi Terapan, Oseanografi, Kartografi Digital (GIS), dan Perencanaan Wilayah Berkelanjutan.'
  },
  'Ekonomi': {
    intro: 'Ilmu sosial yang menganalisis bagaimana individu, perusahaan, dan negara mengelola sumber daya terbatas untuk memenuhi kebutuhan.',
    prereq: 'Aritmetika dasar, membaca grafik sederhana, dan memahami konsep transaksi serta nilai tukar.',
    concepts: 'Kelangkaan & Biaya Peluang, Permintaan & Penawaran, Struktur Pasar, Inflasi & Kebijakan Moneter, Perdagangan Internasional.',
    beginner: 'Memahami kelangkaan (scarcity), biaya peluang (opportunity cost), serta mekanisme harga pasar.',
    intermediate: 'Menganalisis elastisitas, perilaku konsumen-produsen, PDB, inflasi, suku bunga bank sentral, dan kebijakan fiskal.',
    advanced: 'Mengevaluasi model ekonometrika, teori permainan (game theory), siklus bisnis makro, dan ekonomi pembangunan.',
    example: 'Bagaimana kenaikan suku bunga acuan memengaruhi cicilan kredit, investasi bisnis, dan laju inflasi harga barang.',
    exercise: 'Gambarkan pergeseran kurva permintaan dan penawaran ketika terjadi inovasi teknologi produksi.',
    further: 'Ekonomi Perilaku (Behavioral Economics), Ekonometrika, Ekonomi Hijau, dan Keuangan Internasional.'
  },
  'Teknologi': {
    intro: 'Penerapan ilmu pengetahuan dan rekayasa sistem untuk memecahkan masalah manusia melalui perangkat keras, jaringan, dan komputasi.',
    prereq: 'Logika berpikir sistematis dan pemahaman dasar penggunaan perangkat digital.',
    concepts: 'Arsitektur Komputer, Jaringan & Internet, Algoritma & Data, Keamanan Siber, Sistem Terdistribusi & Cloud.',
    beginner: 'Memahami cara kerja komputer (CPU, memori, penyimpanan), cara paket data mengalir di internet, dan keamanan akun.',
    intermediate: 'Mempelajari protokol HTTP/TCP-IP, basis data, komputasi awan, serta alur pengembangan perangkat lunak.',
    advanced: 'Merancang arsitektur sistem berskala besar, kriptografi modern, kecerdasan buatan, dan sistem tertanam (IoT).',
    example: 'Proses yang terjadi dalam hitungan milidetik sejak kamu mengetik alamat situs web hingga halaman tampil di layar.',
    exercise: 'Susun diagram alur bagaimana sistem autentikasi mengamankan kata sandi pengguna menggunakan fungsi hash.',
    further: 'Keamanan Siber (Cybersecurity), Komputasi Awan, Arsitektur Sistem, dan Robotika.'
  },
  'Filsafat': {
    intro: 'Penyelidikan rasional dan kritis mengenai hakikat keberadaan (ontologi), pengetahuan (epistemologi), logika, dan nilai moral (etika).',
    prereq: 'Keterbukaan pikiran, kebiasaan membaca reflektif, dan kemauan menguji asumsi sendiri.',
    concepts: 'Logika & Penalaran Valid, Epistemologi, Etika & Filsafat Moral, Metafisika, Filsafat Ilmu.',
    beginner: 'Mengenal struktur argumen logis (premis dan kesimpulan), sesat pikir (logical fallacies), serta pertanyaan dasar etika.',
    intermediate: 'Membandingkan rasionalisme vs empirisme, etika deontologi vs utilitarianisme, dan metode falsifikasi ilmiah.',
    advanced: 'Menganalisis filsafat pikiran (kesadaran), epistemologi kontemporer, serta dilema etika teknologi modern.',
    example: 'Mengidentifikasi sesat pikir *ad hominem* atau *straw man* dalam perdebatan publik sehari-hari.',
    exercise: 'Analisis sebuah dilema pengambilan keputusan menggunakan sudut pandang utilitarianisme dan deontologi.',
    further: 'Filsafat Sains, Etika Kecerdasan Buatan, Logika Formal, dan Fenomenologi.'
  },
  'Bahasa': {
    intro: 'Kajian sistematis tentang struktur bahasa (linguistik), makna, retorika, dan seni berkomunikasi efektif lintas budaya.',
    prereq: 'Kemampuan membaca aktif dan kepekaan terhadap konteks kalimat.',
    concepts: 'Fonologi & Morfologi, Sintaksis (Struktur Kalimat), Semantik & Pragmatik, Retorika & Penulisan Akademik.',
    beginner: 'Memahami kelas kata, struktur kalimat efektif (S-P-O-K), ejaan baku, dan koherensi paragraf.',
    intermediate: 'Menganalisis makna kontekstual (pragmatik), gaya bahasa, struktur esai argumentatif, dan penerjemahan.',
    advanced: 'Mengkaji linguistik komparatif, sosiolinguistik, analisis wacana kritis, dan pemrosesan bahasa alami.',
    example: 'Bagaimana perubahan intonasi dan konteks sosial mengubah makna kalimat yang secara harfiah sama.',
    exercise: 'Sunting satu paragraf yang bertele-tele menjadi paragraf akademik yang padat, logis, dan efektif.',
    further: 'Sosiolinguistik, Penulisan Ilmiah, Neurolinguistik, dan Sastra Bandingan.'
  },
  'Ilmu Sosial': {
    intro: 'Kajian ilmiah tentang struktur masyarakat, interaksi antarmanusia, institusi sosial, budaya, dan perilaku kolektif.',
    prereq: 'Empati sosial, kemampuan mengamati pola perilaku masyarakat, dan berpikir objektif.',
    concepts: 'Struktur & Stratifikasi Sosial, Norma & Institusi, Perubahan Sosial, Psikologi Sosial, Metode Riset Sosial.',
    beginner: 'Memahami proses sosialisasi, nilai dan norma masyarakat, kelompok sosial, serta dinamika budaya.',
    intermediate: 'Menganalisis mobilitas sosial, konflik dan integrasi, opini publik, serta dampak media terhadap perilaku.',
    advanced: 'Merancang penelitian sosial kuantitatif/kualitatif, analisis jaringan sosial, dan evaluasi kebijakan publik.',
    example: 'Bagaimana algoritma media sosial membentuk ruang gema (echo chamber) dan memengaruhi polarisasi opini.',
    exercise: 'Identifikasi variabel independen dan dependen untuk meneliti dampak kerja jarak jauh terhadap kohesi tim.',
    further: 'Sosiologi Digital, Antropologi Budaya, Psikologi Kognitif, dan Kebijakan Publik.'
  },
  'Seni dan desain': {
    intro: 'Eksplorasi ekspresi visual, estetika, komposisi, dan perancangan solusi yang memadukan fungsi dengan pengalaman manusia.',
    prereq: 'Kepekaan visual, pengamatan proporsi, dan empati terhadap pengguna.',
    concepts: 'Elemen & Prinsip Desain, Teori Warna, Tipografi & Hierarki Visual, Desain Berpusat pada Pengguna (UI/UX).',
    beginner: 'Menguasai keseimbangan (balance), kontras, ritme, ruang kosong (whitespace), dan roda warna dasar.',
    intermediate: 'Menerapkan sistem grid, tipografi fungsional, psikologi warna, dan alur interaksi pengguna.',
    advanced: 'Merancang Design System berskala produk, aksesibilitas inklusif, dan kritik sejarah seni visual.',
    example: 'Mengapa tata letak dengan ruang kosong yang tepat dan kontras tipografi yang jelas membuat pembaca tidak cepat lelah.',
    exercise: 'Evaluasi satu halaman aplikasi sehari-hari dan temukan 3 perbaikan pada hierarki visualnya.',
    further: 'Desain Interaksi (IxD), Sejarah Seni Modern, Arsitektur Informasi, dan Tipografi Eksperimental.'
  }
};

function renderSubjectExplorerCard(subject) {
  const cardEl = $('subjectExplorerCard');
  if (!cardEl) return;

  const info = SUBJECT_BLUEPRINTS[subject] || {
    intro: `Bidang ilmu ${subject} mempelajari prinsip fundamental, metode analisis, dan penerapan praktis untuk memecahkan persoalan nyata.`,
    prereq: 'Pemahaman konsep dasar, penalaran logis, dan ketekunan berlatih secara bertahap.',
    concepts: `Prinsip Dasar ${subject}, Metodologi & Kerangka Analisis, Terminologi Inti, Studi Kasus & Aplikasi.`,
    beginner: `Mengenal definisi inti, ruang lingkup, dan intuisi dasar dalam bidang ${subject}.`,
    intermediate: `Memahami mekanisme kerja, hubungan antarkonsep, serta penerapan metode ${subject} pada persoalan standar.`,
    advanced: `Menganalisis kasus kompleks, mengevaluasi batasan teori, dan merancang solusi inovatif di bidang ${subject}.`,
    example: `Penerapan langsung prinsip ${subject} dalam teknologi, profesi, dan pengambilan keputusan sehari-hari.`,
    exercise: `Pilih satu subtopik utama dalam ${subject}, jelaskan cara kerjanya dengan bahasamu sendiri, lalu uji dengan 5 soal latihan.`,
    further: `Riset mutakhir, aplikasi lintas-disiplin, dan studi kasus lanjutan dalam ${subject}.`
  };

  cardEl.classList.add('show');
  cardEl.innerHTML = window.OmniHtml.sanitize(`<div class="subject-explorer-head">
      <div>
        <div class="kicker">Jalur Eksplorasi Bidang Ilmu</div>
        <h3 style="margin:4px 0 0;font-size:21px">${subject}</h3>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-soft" id="exploreWithAiBtn">Buat Jalur Belajar Lengkap (AI)</button>
        <button type="button" class="btn btn-primary" id="askTutorSubjectBtn">💬 Belajar Bersama Tutor AI ↗</button>
      </div>
    </div>
    <p style="margin:0 0 12px;font-size:13.5px;color:var(--ink)"><strong>Pengantar:</strong> ${info.intro}</p>
    <div class="subject-levels-grid">
      <div class="subject-level-box lvl-1">
        <strong>1. Tingkat Pemula (Beginner)</strong>
        <span>${info.beginner}</span>
      </div>
      <div class="subject-level-box lvl-2">
        <strong>2. Tingkat Menengah (Intermediate)</strong>
        <span>${info.intermediate}</span>
      </div>
      <div class="subject-level-box lvl-3">
        <strong>3. Tingkat Lanjut (Advanced)</strong>
        <span>${info.advanced}</span>
      </div>
    </div>
    <div class="subject-meta-grid">
      <div class="subject-meta-item"><strong>Pengetahuan Prasyarat</strong>${info.prereq}</div>
      <div class="subject-meta-item"><strong>Konsep-Konsep Utama</strong>${info.concepts}</div>
      <div class="subject-meta-item"><strong>Contoh Praktis Nyata</strong>${info.example}</div>
      <div class="subject-meta-item"><strong>Latihan & Eksplorasi Lanjutan</strong><em>Latihan:</em> ${info.exercise}<br><em>Topik Lanjutan:</em> ${info.further}</div>
    </div>`);

  $('askTutorSubjectBtn')?.addEventListener('click', () => {
    chatInput.value = `Ajari aku bidang ${subject} secara bertahap mulai dari tingkat Pemula (Beginner) hingga Menengah dengan contoh nyata.`;
    document.querySelector('#ruang-belajar').scrollIntoView({ behavior: 'smooth' });
    chatInput.focus();
  });

  $('exploreWithAiBtn')?.addEventListener('click', () => {
    document.querySelector('#ruang-belajar').scrollIntoView({ behavior: 'smooth' });
    runTool('explore', subject);
  });
}

document.querySelectorAll('.subject').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.subject').forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  const subject = button.dataset.name;
  $('subjectResult').textContent = `Bidang pilihan: ${subject} · Lihat jalur belajar Pemula → Menengah → Lanjut di bawah.`;
  chatInput.value = `Ajari aku dasar-dasar ${subject} dari awal dengan contoh sederhana.`;
  renderSubjectExplorerCard(subject);
}));
$('menuBtn').addEventListener('click', () => $('nav').classList.toggle('open'));
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => $('nav').classList.remove('open')));
$('themeToggle').addEventListener('click', () => {
  window.OmniTheme?.cycle();
});
restoreSessionState();
checkAI();
