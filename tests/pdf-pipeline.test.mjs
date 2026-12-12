import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pdfFixture } from './fixtures/pdf-fixtures.mjs';
import JSZip from 'jszip';
import sharp from 'sharp';
let child, base;
before(async () => {
  child = spawn(
    process.execPath,
    [
      '--import',
      // href, not a path: Windows drive letters parse as URL schemes in --import
      new URL('./fixtures/provider-preload.mjs', import.meta.url).href,
      'server.js',
    ],
    {
      env: {
        ...process.env,
        PORT: '0',
        GEMINI_API_KEY: 'TEST_ONLY_FIXTURE_KEY',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  let logs = '';
  child.stderr.on('data', (chunk) => {
    logs += chunk;
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Fixture server did not start: ' + logs)),
      10000
    );
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Fixture server exited ' + code + ': ' + logs));
    });
    child.stdout.on('data', (chunk) => {
      const match = String(chunk).match(/listening on port (\d+)/);
      if (match) {
        base = `http://127.0.0.1:${match[1]}`;
        clearTimeout(timer);
        resolve();
      }
    });
  });
});
after(() => child?.kill());
test('chapter analysis and study share evidence only for the same identity, revision and content', async () => {
  const body = {sessionId:'chapter-evidence',materialId:'geometry',sourceVersion:2,
    studyScope:'chapter',chapterId:'first',chapterRevision:1,material:'Radius joins the centre to the boundary of a circle.'};
  async function post(path,extra={}) {
    const response = await fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,...extra})});
    return response.json();
  }
  assert.equal((await post('source/analyze')).cacheHit,false);
  const result=await post('study',{task:'summary',topic:'UNRELATED_TOPIC',subject:'UNRELATED_TOPIC'});
  assert.match(result.result,/Fixture summary/);
  assert.equal(result.sourceAnalysis.cacheHit,true);
  assert.deepEqual([result.materialId,result.sourceVersion,result.chapterId,result.chapterRevision],['geometry',2,'first',1]);
  for(const change of [{materialId:'another'},{sourceVersion:3},{chapterId:'second'},{chapterRevision:2},
    {material:body.material+' Extra context.'},{studyScope:'document',chapterId:undefined,chapterRevision:undefined}]) {
    assert.equal((await post('source/analyze',change)).cacheHit,false,JSON.stringify(change));
  }
  for (const invalid of [{material:''},{chapterId:''},{chapterRevision:0},{studyScope:'document'}])
    assert.equal((await post('study',{task:'summary',...invalid})).code,'INVALID_STUDY_CHAPTER');
});
async function upload(types) {
  const data = new FormData();
  data.append(
    'file',
    new Blob([await pdfFixture(types)], { type: 'application/pdf' }),
    'fixture.pdf'
  );
  const response = await fetch(base + '/api/upload?sync=1', {
    method: 'POST',
    body: data,
    headers: { 'X-Session-Id': 'pdf-fixture-user' },
  });
  const payload = await response.json();
  assert.equal(response.status, 200, JSON.stringify(payload));
  return payload;
}
test('native PDF extraction retains its actual text and avoids OCR', async () => {
  const result = await upload(['text']);
  assert.equal(result.ocrUsed, false);
  assert.match(result.text, /Native text/);
  assert.equal(result.pageCount, 1);
  assert.equal(result.actualModel, null);
});
test('scanned PDF routes through page preprocessing and official SDK transport fallback', async () => {
  const result = await upload(['scan']);
  assert.equal(result.ocrUsed, true);
  assert.equal(result.actualModel, 'gemini-3-flash-preview');
  assert.match(result.text, /deterministic test transport/);
  assert.match(result.text, /A radius joins the centre to the boundary/);
  assert.equal(result.preprocessing[0].page, 1);
  assert.equal(result.preprocessing[0].ocrConfidence, null);
  assert.ok(
    ['preprocessed', 'original-pdf-fallback'].includes(
      result.preprocessing[0].status
    )
  );
});
test('fixture blank OCR cannot erase short native text on a scanned page', async () => {
  const result = await upload(['sparse','scan']);
  assert.match(result.text,/\[Halaman 1\]\s+Circle geometry\s+\[unreadable\]\s+\[Halaman 2\]/);
  assert.equal(result.partialRead,true);
  assert.equal(result.pageQuality[0].status,'review-needed');
  assert.equal(result.pageQuality[0].method,'native-text');
});
test('mixed PDF keeps native page one and OCR page two in order', async () => {
  const result = await upload(['text', 'scan']);
  assert.equal(result.pageCount, 2);
  assert.equal(result.extractionMode, 'pdf-hybrid-ocr');
  assert.ok(
    result.text.indexOf('Native text') <
      result.text.indexOf('deterministic test transport')
  );
  assert.deepEqual(
    result.preprocessing.map((p) => p.page),
    [2]
  );
  assert.equal(result.pageQuality.length, 2);
});

test('a failed native page read leaves later text on its original page', async () => {
  const result = await upload(['read-error', 'text']);
  assert.match(result.text, /\[Halaman 1\][\s\S]*deterministic test transport[\s\S]*\[Halaman 2\][\s\S]*Native text/);
  assert.deepEqual(result.pageQuality.map(({ page, method }) => [page, method]), [[1, 'ocr'], [2, 'native-text']]);
});

async function sendFile(name,buffer,{session='upload-fixture',id='upload-'+name,sync=false}={}) {
  const form=new FormData();form.append('file',new Blob([buffer]),name);form.append('sessionId',session);
  const response=await fetch(base+'/api/upload'+(sync?'?sync=1':''),{method:'POST',headers:{'X-Session-Id':session,'X-Upload-Id':id},body:form});
  return {status:response.status,data:await response.json()};
}
test('async acceptance is idempotent, polling is repeatable, and sessions cannot read or cancel each other', async()=>{
  const bytes=Buffer.from('A radius joins the centre to the circle boundary.');
  const first=await sendFile('identity.txt',bytes),second=await sendFile('identity.txt',bytes);
  assert.equal(first.status,202);assert.equal(second.data.jobId,first.data.jobId);
  assert.equal((await sendFile('identity.txt',Buffer.from('Different source'))).status,409);
  const route=base+'/api/upload/status/'+first.data.jobId;
  assert.equal((await fetch(route,{headers:{'X-Session-Id':'another'}})).status,403);
  assert.equal((await fetch(base+'/api/upload/cancel/'+first.data.jobId,{method:'POST',headers:{'X-Session-Id':'another'}})).status,404);
  let result;
  for(let i=0;i<50;i++) {result=await(await fetch(route,{headers:{'X-Session-Id':'upload-fixture'}})).json();if(result.status==='completed')break;await new Promise(r=>setTimeout(r,20));}
  assert.equal(result.status,'completed');
  const repeated=await(await fetch(route,{headers:{'X-Session-Id':'upload-fixture'}})).json();
  assert.equal(repeated.materialId,result.materialId);assert.equal(repeated.text,bytes.toString());
  assert.equal((await fetch(base+'/api/upload/status/job-expired',{headers:{'X-Session-Id':'upload-fixture'}})).status,404);
});
test('cancel an active OCR job without publishing a late result',async()=>{
  const uploaded=await sendFile('cancel.pdf',await pdfFixture(['scan','scan','scan','scan']));
  const cancelled=await fetch(base+'/api/upload/cancel/'+uploaded.data.jobId,{method:'POST',headers:{'X-Session-Id':'upload-fixture'}});
  assert.equal((await cancelled.json()).status,'cancelled');
  await new Promise(r=>setTimeout(r,60));
  const status=await(await fetch(base+'/api/upload/status/'+uploaded.data.jobId,{headers:{'X-Session-Id':'upload-fixture'}})).json();
  assert.equal(status.status,'cancelled');assert.equal(status.text,undefined);
});
test('Office documents, TXT, PNG and JPEG use the real ingestion routes',async()=>{
  const doc=new JSZip();doc.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  doc.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  doc.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Dokumen bahasa Indonesia: luas dan keliling.</w:t></w:r></w:p></w:body></w:document>');
  const slides=new JSZip();slides.file('ppt/slides/slide1.xml','<a:t>Slide pertama: rumus luas.</a:t>');slides.file('ppt/slides/slide2.xml','<a:t>Slide kedua: contoh tabel.</a:t>');
  const book=new JSZip();book.file('[Content_Types].xml','<Types/>');book.file('xl/workbook.xml','<workbook><sheets><sheet name="Nilai" r:id="r1"/></sheets></workbook>');book.file('xl/_rels/workbook.xml.rels','<Relationships><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');book.file('xl/worksheets/sheet1.xml','<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>Nilai siswa</t></is></c><c r="B1"><v>98</v></c></row></sheetData></worksheet>');
  const png=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="100"><rect width="600" height="100" fill="white"/><text x="20" y="50" font-size="18">A radius joins the centre to the boundary.</text></svg>')).png().toBuffer();
  for(const [name,bytes,pattern] of [
    ['lesson.docx',await doc.generateAsync({type:'nodebuffer'}),/Dokumen bahasa Indonesia/],
    ['lesson.pptx',await slides.generateAsync({type:'nodebuffer'}),/Slide kedua/],
    ['lesson.xlsx',await book.generateAsync({type:'nodebuffer'}),/Nilai siswa/],
    ['lesson.txt',Buffer.from('Materi teks tanpa layanan AI.'),/tanpa layanan AI/],
    ['lesson.png',png,/A radius joins the centre to the boundary.*deterministic test transport/],
    ['lesson.jpg',await sharp(png).jpeg().toBuffer(),/A radius joins the centre to the boundary.*deterministic test transport/],
  ]) {const result=await sendFile(name,bytes,{sync:true});assert.equal(result.status,200,JSON.stringify(result.data));assert.match(result.data.text,pattern);}
});
test('MP3, WAV, MP4 and MOV reach the multimodal adapter after signature validation',async()=>{
  // Minimal container-signature fixtures test routing, not decoder fidelity.
  for(const [name,bytes] of [['speech.mp3','ID3 fixture'],['speech.wav','RIFF0000WAVEfixture'],['video.mp4','0000ftypisomfixture'],['video.mov','0000ftypqt  fixture']]) {
    const result=await sendFile(name,Buffer.from(bytes),{sync:true});assert.equal(result.status,200,JSON.stringify(result.data));
    assert.match(result.data.extractionMode,/gemini-(?:audio|video)/);
  }
});


test('OCR retains explicit blank pages without re-reading them and rejects a wholly blank document', async () => {
  const mixed = await upload(['scan', 'scan']);
  assert.equal(mixed.pageQuality[0].status, 'blank-page');
  assert.match(mixed.text, /\[Halaman 1\][\s\S]+\[blank page\][\s\S]+\[Halaman 2\]/);
  assert.equal(mixed.ocrRetried, false);
  const blank = await sendFile('blank.pdf', await pdfFixture(['scan','scan','scan']), {sync:true});
  assert.equal(blank.status, 422);
  assert.equal(blank.data.code, 'EXTRACTION_FAILED');
});

test('tutor journeys retain only document citations and label general provenance', async () => {
  const tutorConversation = 'Murid: Jelaskan jari-jari. Tutor: A radius joins the centre to the boundary, escaped <boundary>.';
  const request = body => fetch(base+'/api/study', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({task:'journey',sessionId:'tutor-journey-test',...body})
  });
  for (const [material, provenance, references] of [
    ['', 'general-tutor', []],
    ['[Page 1] A radius joins the centre to the boundary of a circle. Diameter is twice the radius.', 'source-tutor', ['[Page 1]']]
  ]) {
    const response = await request({tutorConversation, material});
    const payload = await response.json();
    assert.equal(response.status, 200, JSON.stringify(payload));
    assert.equal(payload.structuredData.provenance, provenance);
    assert.deepEqual(payload.structuredData.chapters[0].sourceReferences, references);
    assert.equal(Boolean(payload.sourceAnalysis), Boolean(material));
  }
  const rejected = await request({tutorConversation:'a'.repeat(12001)});
  assert.equal(rejected.status, 400);
  assert.equal((await rejected.json()).code, 'INVALID_TUTOR_CONVERSATION');
});

test('serverless uploads complete on the same request and expose the platform limit', async () => {
  const child = spawn(process.execPath, ['--input-type=module', '-e', `
    import app from './server.js';
    const server = app.listen(0,'127.0.0.1',()=>console.log(server.address().port));
  `], {
    env:{...process.env, VERCEL:'1', GEMINI_API_KEY:'TEST_ONLY_FIXTURE_KEY'},
    stdio:['ignore','pipe','ignore']
  });
  try {
    const serverlessBase = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Serverless fixture did not start')),10000);
      child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Serverless fixture exited: '+code));});
      child.stdout.on('data',data=>{
        const port = String(data).match(/^\d+$/m)?.[0];
        if (port) {clearTimeout(timeout);resolve('http://127.0.0.1:'+port);}
      });
    });
    const capabilities = await (await fetch(serverlessBase+'/api/capabilities')).json();
    assert.equal(capabilities.uploadMode,'sync');
    assert.equal(capabilities.maxFileBytes,4*1024*1024);
    const data = new FormData();
    data.append('file',new Blob(['A diagram explains circle geometry.']),'sample.txt');
    const response = await fetch(serverlessBase+'/api/upload',{
      method:'POST',body:data,headers:{'X-Upload-Mode':'async','X-Session-Id':'fixture-serverless'}
    });
    const result = await response.json();
    assert.equal(response.status,200,JSON.stringify(result));
    assert.equal(result.status,'completed');
    assert.equal(result.jobId,undefined);
    assert.equal(result.text,'A diagram explains circle geometry.');
  } finally {child.kill();}
});
