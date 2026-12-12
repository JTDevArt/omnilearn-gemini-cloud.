import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { resolveOutputLanguage } from '../lib/output-language.js';
import { pdfFixture } from './fixtures/pdf-fixtures.mjs';
let child;
let base;
before(async () => {
  child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: '0', GEMINI_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stderr.on('data', (b) => {
    logs += b;
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Startup timeout: ' + logs)),
      10000
    );
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited ${code}: ${logs}`));
    });
    child.stdout.on('data', (b) => {
      const match = String(b).match(/listening on port (\d+)/);
      if (match) {
        base = `http://127.0.0.1:${match[1]}`;
        clearTimeout(timer);
        resolve();
      }
    });
  });
});
after(() => child?.kill());
async function uploadWithoutProvider(name, bytes) {
  const body = new FormData();
  body.append('file', new Blob([bytes]), name);
  const response = await fetch(base + '/api/upload?sync=1', {
    method:'POST', headers:{'X-Session-Id':'keyless-documents'}, body,
  });
  return {status:response.status, data:await response.json()};
}
test('keyless mixed PDF preserves native page and flags missing OCR without claiming a model', async () => {
  const {status,data} = await uploadWithoutProvider('mixed.pdf', await pdfFixture(['text','scan']));
  assert.equal(status,200);
  assert.match(data.text,/\[Halaman 1\][\s\S]+Native text[\s\S]+\[Halaman 2\]\s+\[unreadable\]/);
  assert.equal(data.actualModel,null);
  assert.equal(data.ocrUsed,false);
  assert.equal(data.partialRead,true);
  assert.match(data.partialReadNotice,/OCR.*2/);
  assert.equal(data.pageQuality[1].status,'review-needed');
});
test('scan-only PDF without provider returns a failure and no text', async () => {
  const {status,data} = await uploadWithoutProvider('scan.pdf', await pdfFixture(['scan']));
  assert.equal(status,500);
  assert.equal(data.stage,'pdf-ocr');
  assert.equal(data.code,'MISSING_SECRET');
  assert.equal(data.failureKind,'configuration');
  assert.equal(data.text,undefined);
});
test('retain repeated lines and warn at the existing extraction limit',async()=>{
  const bytes = 'Carbon cycle\nCarbon cycle\n' + 'z'.repeat(50000);
  const {status,data} = await uploadWithoutProvider('opaque.txt',bytes);
  assert.equal(status,200);
  assert.equal(data.text,bytes.slice(0,50000));
  assert.equal(data.characters,bytes.length);
  assert.equal(data.truncated,true);
  assert.equal(data.partialRead,true);
  assert.match(data.partialReadNotice,/50000/);
});
test('reject empty, corrupt, spoofed and oversized files before generation', async () => {
  const invalid = await post('/api/upload?sync=1',{fileBase64:'invalid!',filename:'notes.txt'});
  assert.equal((await invalid.json()).code,'INVALID_BASE64');
  const form = new FormData();
  for (const name of ['one.txt','two.txt']) form.append('file',new Blob(['sample']),name);
  assert.equal((await fetch(base+'/api/upload',{method:'POST',body:form})).status,400);
  for(const [name,bytes,status,code] of [
    ['binary.txt',Buffer.from([0,255]),415,'INVALID_TEXT'],
    ['empty.txt','',400,'EMPTY_FILE'], ['broken.pdf','bad',422,'CORRUPTED_PDF'],
    ['fake.png','bad',415,'INVALID_IMAGE'], ['huge.txt',Buffer.alloc(15*1024*1024+1),413,'FILE_TOO_LARGE'],
  ]) {
    const result = await uploadWithoutProvider(name,bytes);
    assert.deepEqual([result.status,result.data.code],[status,code],name);
    assert.equal(result.data.text,undefined);
  }
});
const post = (route, body, headers = {}) =>
  fetch(base + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
test('language override reaches the shared resolver', () => {
  assert.equal(
    resolveOutputLanguage({
      requestedLanguage: 'en',
      materialText: 'Materi ini adalah tentang segitiga.',
    }).code,
    'en'
  );
});
test('serves application with MIME protection', async () => {
  const r = await fetch(base);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /OmniLearn/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
});
test('CSP uses a fresh nonce and blocks inline script attributes; private files stay unavailable', async () => {
  const first = await fetch(base + '/dashboard'),
    policy = first.headers.get('content-security-policy'),
    html = await first.text();
  const nonce = policy.match(/'nonce-([^']+)'/)[1];
  assert.ok(html.includes(`nonce="${nonce}"`));
  assert.match(policy, /script-src-attr 'none'/);
  assert.match(policy, /object-src 'none'/);
  assert.doesNotMatch(policy, /script-src[^;]*'unsafe-inline'/);
  const second = await fetch(base + '/dashboard');
  assert.notEqual(second.headers.get('content-security-policy'), policy);
  assert.equal((await fetch(base + '/.env')).status, 404);
  assert.equal((await fetch(base + '/server.js')).status, 404);
});
test('cross-site mutation and missing cloud configuration are explicit', async () => {
  assert.equal(
    (
      await post(
        '/api/session/clear',
        { sessionId: 'other' },
        { 'Sec-Fetch-Site': 'cross-site' }
      )
    ).status,
    403
  );
  assert.equal(
    (
      await post(
        '/api/session/clear',
        { sessionId: 'other' },
        { 'Sec-Fetch-Site': 'same-site', Origin: 'https://untrusted.example' }
      )
    ).status,
    403
  );
  assert.equal(
    (
      await post(
        '/api/session/clear',
        { sessionId: 'same-origin' },
        { Origin: base }
      )
    ).status,
    200
  );
  assert.equal(
    (await (await fetch(base + '/api/account/status')).json()).configured,
    false
  );
  assert.equal(
    (
      await post('/api/youtube/transcript', {
        url: 'https://youtube.com.evil.test/watch?v=abcdefghijk',
      })
    ).status,
    400
  );
});
test('subtitle uploads preserve timestamps without requiring Gemini', async () => {
  const body = new FormData();
  body.append(
    'file',
    new Blob(
      ['WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nA radius joins the centre.\n'],
      { type: 'text/vtt' }
    ),
    'lesson.vtt'
  );
  const result = await fetch(base + '/api/upload?sync=1', {
    method: 'POST',
    body,
  });
  assert.equal(result.status, 200);
  const data = await result.json();
  assert.equal(data.transcriptSegments[0].start, 1);
  assert.equal(data.ocrUsed, false);
});
test('health reports missing credentials honestly', async () => {
  const r = await fetch(base + '/api/health');
  const health = await r.json();
  assert.equal(health.ready, false);
  assert.equal(health.version, 'concise-ai-v4');
  assert.match(r.headers.get('cache-control'), /no-store/);
});
test('invalid requests and missing provider credentials are rejected', async () => {
  assert.equal((await post('/api/study', { task: '__proto__' })).status, 400);
  assert.equal((await post('/api/chat', { message: '' })).status, 400);
  const answer = await post('/api/chat', { message: 'hello' });
  assert.equal(answer.status,500);
  assert.equal((await answer.json()).code,'MISSING_SECRET');
});
test('TXT upload extracts content; unsupported files fail', async () => {
  const form = new FormData();
  form.append('file', new Blob(['Triangles have three sides.']), 'lesson.txt');
  const r = await fetch(base + '/api/upload?sync=1', {
    method: 'POST',
    body: form,
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).text, 'Triangles have three sides.');
  const bad = new FormData();
  bad.append('file', new Blob(['evil']), 'file.exe');
  assert.equal(
    (await fetch(base + '/api/upload?sync=1', { method: 'POST', body: bad }))
      .status,
    415
  );
});
test('non-upload JSON has a smaller independent request budget', async () => {
  const response = await post('/api/chat', { message: 'x'.repeat(1100000) });
  assert.equal(response.status, 413);
});
test('learning routes reject oversized material rather than silently analyzing a prefix', async () => {
  for (const [route, body] of [
    ['/api/chat', { message: 'Explain the source' }],
    ['/api/study', { task: 'summary' }],
  ]) {
    const response = await post(route, {
      ...body,
      material: 'x'.repeat(50001),
    });
    assert.equal(response.status, 413);
    assert.equal((await response.json()).code, 'SOURCE_TOO_LONG');
  }
});
