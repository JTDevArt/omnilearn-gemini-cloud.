const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function run() {
  const server = spawn(process.execPath,['server.js'],{
    env:{...process.env,PORT:'0',NODE_ENV:'test',GEMINI_API_KEY:'',FIREBASE_PROJECT_ID:'',FIREBASE_WEB_API_KEY:''},
    stdio:['ignore','pipe','inherit'],
  });
  let browser;
  try {
    const base = await new Promise((resolve,reject)=>{
      const timer = setTimeout(()=>reject(Error('Startup timeout')),15000);
      server.once('exit',()=>{clearTimeout(timer);reject(Error('Server exited'));});
      server.stdout.on('data',chunk=>{
        const port = String(chunk).match(/listening on port (\d+)/)?.[1];
        if (port) {clearTimeout(timer);resolve('http://127.0.0.1:'+port);}
      });
    });
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
    await verify(await browser.newPage(),base);

  } finally {
    await browser?.close();
    server.kill();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});

async function verify(page,base){
 const hits=[], errors=[];
 page.on('response',r=>{if(r.url().includes('/api/account/'))hits.push([new URL(r.url()).pathname,r.status()])});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/dashboard?view=profile');
 await page.locator('#profile-tab-2').click(); await page.getByText(/Akun cloud belum dikonfigurasi/).waitFor({timeout:7000});
 assert.ok(hits.length && hits.every(([path,status])=>path==='/api/account/status'&&status===200));
 assert.deepEqual(errors,[]);
 console.log('Profile local',hits);
 for(let i=1;i<=81;i++){
 const r=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
 if(i<81)assert.equal(r.status,400);
 else {assert.equal(r.status,429);assert.ok(Number(r.headers.get("retry-after"))>0);const d=await r.json();console.log(i,r.status,d.code,r.headers.get('retry-after'));assert.equal(d.code,'AI_RATE_LIMIT')}
 }
}
