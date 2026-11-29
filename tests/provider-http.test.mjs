import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const material = '[Page 1]\nA radius joins the centre to the circle boundary.';

function post(fixture, route, body) {
  return fetch(fixture.base + route, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: 'v19-study-fixture', ...body }),
  });
}
async function fixture(mode) {
  let output='';
  const child=spawn(process.execPath,['--import',new URL('./fixtures/reliability-preload.mjs',import.meta.url).href,'server.js'], {
    env:{...process.env,PORT:'0',GEMINI_API_KEY:'TEST_ONLY_FIXTURE_KEY',OMNILEARN_TEST_PROVIDER_MODE:mode},stdio:['ignore','pipe','pipe'],
  });
  child.stdout.on('data',chunk=>{output+=chunk;});
  child.stderr.on('data',()=>{});
  try {
    const base=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Fixture startup timed out')),15000);
      child.once('exit',()=>{clearTimeout(timer);reject(new Error('Fixture exited'));});
      child.stdout.on('data',chunk=>{const port=String(chunk).match(/listening on port (\d+)/)?.[1];if(port){clearTimeout(timer);resolve(`http://127.0.0.1:${port}`);}});
    });
    return {child,base,calls:()=>output.split('[reliability-fixture] invocation').length-1};
  } catch(error){child.kill();throw error;}
}
test('real routes and official SDK preserve safe failure classification and bounded transport calls', async t=>{
  for (const [mode,status,code,kind,calls] of [
    ['auth',500,'GEMINI_AUTH_ERROR','authentication',1],
    ['permission',500,'GEMINI_AUTH_ERROR','authentication',1],
    ['daily',429,'GEMINI_DAILY_QUOTA','daily-quota',1],
    ['rate',429,'GEMINI_RATE_LIMIT','rate-limit',1],
    ['network',500,'GEMINI_NETWORK_ERROR','network',2],
    ['empty',422,'INVALID_AI_OUTPUT','invalid-response',2],
    ['citation',422,'INVALID_AI_OUTPUT','invalid-response',2],
    ['malformed',422,'INVALID_AI_OUTPUT',null,4],
    ['success',200,null,null,2],
  ]) await t.test(mode,async()=>{
    const f=await fixture(mode);
    try {
      if (mode === 'success') {
        const oversized = await post(f, '/api/chat', { message: 'a'.repeat(8001) });
        assert.equal(oversized.status, 413);
        assert.equal((await oversized.json()).code, 'MESSAGE_TOO_LONG');
        assert.equal(f.calls(), 0);
      }
      const route=mode==='malformed'?'/api/study':'/api/chat';
      const body=mode==='malformed'?{task:'cards',count:1,topic:'Geometry',sessionId:'http-test'}:{message:'Explain a radius',sessionId:'http-test',...(mode==='citation'?{material,scope:'document'}:{})};
      for(let i=0;i<2;i++) {
        const response=await fetch(f.base+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        const data=await response.json();
        assert.equal(response.status,status,JSON.stringify(data));
        assert.ok(!JSON.stringify(data).includes('DO_NOT_LEAK_PROVIDER_DETAIL'));
        assert.ok(!JSON.stringify(data).includes('TEST_ONLY_FIXTURE_KEY'));
        if(code) assert.equal(data.code,code);
        if(kind) assert.equal(data.failureKind,kind);
        if(['daily','rate'].includes(mode)) assert.ok(data.retryAt>Date.now());
        if(mode==='success') {assert.equal(data.model,'gemini-3.1-flash-lite');assert.equal(data.fallbackUsed,true);assert.equal(data.cacheHit,i===1);}
      }
      assert.equal(f.calls(),calls);
    } finally {f.child.kill();}
  });
});

test('JSON syntax and schema failures use exactly one fallback, then return INVALID_AI_OUTPUT', async () => {
  for (const mode of ['json-syntax','json-schema','json-both']) {
    const f=await fixture(mode);
    try {
      const response=await fetch(f.base+'/api/study',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({task:'cards',count:5,topic:'Geometry',sessionId:'json-test'})});
      const data=await response.json();
      assert.equal(response.status,mode==='json-both'?422:200,JSON.stringify(data));
      if (mode==='json-both') assert.equal(data.code,'INVALID_AI_OUTPUT');
      else { assert.equal(data.fallbackUsed,true); assert.equal(data.structuredData.cards.length,5); }
      assert.equal(f.calls(),2);
    } finally {f.child.kill();}
  }
});


test('a valid deck with unescaped LaTeX in its JSON survives using the existing parser', async () => {
  const f = await fixture('latex-cards');
  try {
    const response = await fetch(f.base+'/api/study', {
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({task:'cards',count:5,topic:'Geometry',sessionId:'latex-test'})
    });
    const payload = await response.json();
    assert.equal(response.status,200,JSON.stringify(payload));
    assert.equal(payload.structuredData.cards.length,5);
    assert.match(payload.structuredData.cards[0].back,/\\Delta/);
    assert.equal(f.calls(),1);
  } finally {f.child.kill();}
});

test('structured output accepts a JSON fence and rejects decoded fabricated page markers', async () => {
  for (const [mode, status] of [['fenced-cards',200], ['encoded-citation',422]]) {
    const f = await fixture(mode);
    try {
      const response = await post(f, '/api/study', { task:'cards', count:5, topic:'Geometry',
        ...(mode === 'encoded-citation' ? { material, scope:'document' } : {}),
      });
      const payload = await response.json();
      assert.equal(response.status,status,JSON.stringify(payload));
      if (status === 200) assert.equal(payload.structuredData.cards.length,5);
      else assert.equal(payload.code,'INVALID_AI_OUTPUT');
      assert.equal(f.calls(), status === 200 ? 1 : 2);
    } finally { f.child.kill(); }
  }
});

test('only a real document constrains tutor page references', async () => {
  const general = await fixture('general-marker');
  const document = await fixture('blueprint-citation');
  try {
    const unbound = await post(general, '/api/chat', { scope:'general', material, message:'Explain the literal label [Page 999].' });
    const answer = await unbound.json();
    assert.equal(unbound.status, 200, JSON.stringify(answer));
    assert.match(answer.answer, /literal notation/);
    assert.equal(answer.sourceAnalysis, null);
    assert.equal(general.calls(), 1);

    const bound = await post(document, '/api/chat', { scope:'document', material, message:'Explain the radius in this source.' });
    assert.equal(bound.status, 422);
    assert.equal((await bound.json()).code, 'INVALID_AI_OUTPUT');
  } finally {
    general.child.kill();
    document.child.kill();
  }
});

test('grounded chat proceeds when the provider adds an unsupported optional formula', async () => {
  const f = await fixture('blueprint-formula');
  const source = {
    material: '[Page 1]\nDiameter adalah dua kali jari-jari. Contoh: jari-jari 7 cm menghasilkan diameter 14 cm.',
    materialId: 'circle-prose', sourceVersion: 1, scope: 'document', outputLanguage: 'id',
  };
  try {
    const analyze = await post(f, '/api/source/analyze', source);
    const analysis = await analyze.json();
    assert.equal(analyze.status, 200, JSON.stringify(analysis));
    assert.equal(analysis.blueprint.concepts[0].formula, '');
    assert.equal(analysis.blueprint.concepts[0].evidence.reference, '[Page 1]');
    assert.match(analysis.blueprint.limitations.join(' '), /Rumus.*diabaikan/);
    const chat = await post(f, '/api/chat', { ...source, message: 'Berapa diameter pada contoh?' });
    assert.equal(chat.status, 200);
    const answer = await chat.json();
    assert.match(answer.answer, /14 cm.*\[Page 1\]/);
    assert.equal(answer.sourceAnalysis.cacheHit, true);
    assert.equal(f.calls(), 2);

    const changed = await post(f, '/api/source/analyze', { ...source, material: '[Page 1]\nSumber tanpa kutipan pendukung.', sourceVersion: 2 });
    assert.equal(changed.status, 422);
    assert.equal((await changed.json()).code, 'INVALID_BLUEPRINT');
  } finally { f.child.kill(); }
});

test('grounded tutor answers from the supplied excerpt without a separate analysis call', async () => {
  const f = await fixture('direct-source-chat');
  try {
    const payload = { scope: 'document', material, message: 'Explain the radius in this source.' };
    const rejected = await post(f, '/api/chat', { ...payload, sourcePartial: true });
    assert.equal(rejected.status, 422);
    assert.equal((await rejected.json()).code, 'PARTIAL_SOURCE');
    const response = await post(f, '/api/chat', payload);
    const answer = await response.json();
    assert.equal(response.status, 200, JSON.stringify(answer));
    assert.match(answer.answer, /circle boundary.*\[Page 1\]/);
    assert.equal(answer.sourceAnalysis, null);
    assert.equal(f.calls(), 1);
  } finally { f.child.kill(); }
});

test('cards, mindmap and lessons use the outer JSON object even when its text contains a code block', async t => {
  for (const task of ['cards', 'map', 'journey']) await t.test(task, async () => {
    const f = await fixture(`nested-${task}`);
    try {
      const response = await post(f, '/api/study', { task, count:5, topic:'JSON values' });
      const data = await response.json();
      assert.equal(response.status, 200, JSON.stringify(data));
      assert.equal(data.structuredData.type, task);
      assert.match(JSON.stringify(data.structuredData), /```json \[1, 2\]```/);
      assert.equal(f.calls(), 1);
    } finally { f.child.kill(); }
  });
});

test('a summary that normalizes to empty uses one fallback', async () => {
  const f = await fixture('empty-summary');
  try {
    const response = await post(f, '/api/study', { task:'summary', topic:'Radius' });
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    assert.match(data.result, /joins the centre/);
    assert.equal(data.fallbackUsed, true);
    assert.equal(f.calls(), 2);
  } finally { f.child.kill(); }
});

test('safety and truncation stop at the original candidate with the corresponding error', async t => {
  for (const [mode, code] of [['safety', 'GEMINI_SAFETY_BLOCKED'], ['truncated', 'OUTPUT_TRUNCATED']]) await t.test(mode, async () => {
    const f = await fixture(mode);
    try {
      const response = await post(f, '/api/study', { task:'cards', count:5, topic:'Geometry' });
      assert.equal(response.status, 422);
      assert.equal((await response.json()).code, code);
      assert.equal(f.calls(), 1);
    } finally { f.child.kill(); }
  });
});

test('document chat and material generation require source text before calling Gemini', async () => {
  const f = await fixture('success');
  try {
    for (const [route, body] of [
      ['/api/chat',{message:'Explain this source'}],
      ['/api/study',{task:'journey',tutorConversation:'Explain this source.'}],
    ]) {
      const response = await fetch(f.base + route,{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...body, scope:'document', materialId:'unavailable', material:''}),
      });
      assert.equal(response.status,422);
      assert.equal((await response.json()).code,'SOURCE_TEXT_REQUIRED');
    }
    assert.equal(f.calls(),0);
  } finally { f.child.kill(); }
});
