const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist'),prefix='/huayopata/';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 let file=path.resolve(root,pathname.slice(prefix.length));
 if(!pathname.startsWith(prefix)||!file.startsWith(root+path.sep)&&file!==root){res.writeHead(404);return res.end()}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
const stories=[['abra','Huayopata'],['coffee','Café'],['tea','Té de Huyro'],['wamanmarka','Wamanmarka'],['community','Comunidades']];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 const failures=[];
 try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'no-preference',hasTouch:width===390});
  await page.goto(base);
  const chapter=id=>page.locator('[data-chapter="'+id+'"]');
  await page.locator('.film-chapter').first().waitFor();
  // The short title curtain intentionally consumes taps until it dissolves.
  await page.locator('.hv-shield-intro').waitFor({state:'detached',timeout:6000});
  assert.equal(await page.locator('.vista-base').count(),0);
  const go=async(id,portion=0)=>{
   await page.evaluate(({id,portion})=>{const e=document.querySelector('[data-slot="'+id+'"]');window.scrollTo({top:scrollY+e.getBoundingClientRect().top+e.querySelector('.film-chapter').offsetHeight*portion,behavior:'instant'})},{id,portion});
   await page.waitForFunction(id=>document.querySelector('[data-chapter="'+id+'"]')?.dataset.inView==='true',id,{timeout:5000});
  };
  const playing=async id=>page.waitForFunction(id=>{const v=document.querySelector('[data-chapter="'+id+'"] .valley-motion');return v?.classList.contains('visible')&&v.videoWidth>0&&v.currentTime>.18&&!v.paused},id,{timeout:30000});
  for(const [id] of stories){
   await go(id);
   try{
    await playing(id);
    const result=await chapter(id).locator('.valley-motion').evaluate(v=>({url:v.currentSrc,width:v.videoWidth,height:v.videoHeight,seconds:+v.duration.toFixed(2),time:v.currentTime}));
    const expectedMobile=width===390;
    assert.equal(result.url.includes('-mobile.mp4'),expectedMobile,'unexpected film encoding');
    assert.ok(result.seconds>=5);
    assert.ok(await page.locator('.valley-motion').count()<=2,'keep only visible and adjacent films loaded');
    console.log('PASS LIVE '+width+'px '+id+' '+result.width+'x'+result.height+' '+result.seconds+'s '+result.url);
   }catch(error){failures.push(width+'px '+id+' '+error.message);console.log('FAIL LIVE '+width+'px '+id+' '+error.message)}
  }
  try{
   await go('abra',.5);
   await playing('abra');
   await playing('coffee');
   assert.equal(await page.locator('.film-chapter[data-in-view=true] .valley-motion.visible').count(),2);
   assert.match(await chapter('coffee').locator('video').evaluate(e=>getComputedStyle(e).filter),/brightness\(0\.98\)/);
   await page.waitForFunction(()=>{const n=parseFloat(getComputedStyle(document.querySelector('[data-chapter="coffee"]')).getPropertyValue('--blend-edge'));return n>15&&n<36});
   console.log('PASS both adjacent films playing during the scroll at '+width+'px');
   await go('tea');
   await playing('tea');
   const tapFilm=async()=>{const x=Math.round(width*.85),y=230;if(width===390)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)};
   assert.equal(await page.locator('.vista video[controls]').count(),0);
   assert.equal(await page.getByRole('button',{name:'Ver video',exact:true}).count(),0);
   const tea=chapter('tea');
   const teaPaused=async status=>page.waitForFunction(status=>document.querySelector('[data-chapter="tea"] .valley-motion')?.paused===status,status);
   await tapFilm();
   await teaPaused(true);
   assert.equal(await tea.locator('.film-surface').getAttribute('data-film-state'),'paused');
   await tapFilm();
   await teaPaused(false);
   await tea.locator('.film-surface').focus();
   await page.keyboard.press('Space');
   await teaPaused(true);
   await page.keyboard.press('Enter');
   await teaPaused(false);
   await go('community');
   await playing('community');
   assert.equal(await chapter('community').getAttribute('data-paused'),'false');
   console.log('PASS video surface click/tap, keyboard pause/resume, natural scrolling '+width+'px');
   if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'hero-'+width+'.png'),animations:'disabled'});
  }catch(error){failures.push(width+'px controls '+error.message);console.log('FAIL controls '+width+'px '+error.message)}
  if(width===390){
   try{
    await page.route('**/coffee-process-mobile.mp4',r=>r.abort());
    await go('coffee');
    await page.waitForFunction(()=>{const v=document.querySelector('[data-chapter="coffee"] .valley-motion');return v?.currentSrc.includes('coffee-process.mp4')&&v.currentTime>.1&&!v.paused},null,{timeout:35000});
    console.log('PASS mobile film failure, desktop encoding fallback');
   }catch(error){failures.push('fallback '+error.message);console.log('FAIL fallback '+error.message)}
  }
  if(width===390){
   try{
    await page.goto(base+'descubre/comunidades/');
    const bird=page.locator('.hv-bird-video video');
    await bird.scrollIntoViewIfNeeded();
    assert.equal(await bird.evaluate(v=>v.controls),false);
    await bird.tap();
    await page.waitForFunction(()=>{const v=document.querySelector('.hv-bird-video video');return v?.currentTime>.1&&!v.paused},null,{timeout:15000});
    await bird.tap();
    await page.waitForFunction(()=>document.querySelector('.hv-bird-video video')?.paused);
    console.log('PASS inline bird video tap to play/pause');
   }catch(error){failures.push('inline '+error.message);console.log('FAIL inline '+error.message)}
  }
  await page.close();
 }
 assert.deepEqual(failures,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
