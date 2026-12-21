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
const stories=[['abra','Huayopata'],['tea','Té de Huyro'],['coffee','Café'],['wamanmarka','Wamanmarka'],['community','Comunidades']];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 const failures=[];
 try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'no-preference'});
  await page.goto(base);
  const nav=page.getByRole('navigation',{name:'Cambiar paisaje'});
  for(const [id,label] of stories){
   await nav.getByRole('link',{name:label,exact:true}).click();
   try{
    await page.waitForFunction(id=>{const v=document.querySelector('.valley-motion');return document.querySelector('[data-landscape].lit')?.dataset.landscape===id&&v?.classList.contains('visible')&&v.videoWidth>0&&v.currentTime>.18&&!v.paused},id,{timeout:30000});
    const result=await page.locator('.valley-motion').evaluate(v=>({url:v.currentSrc,width:v.videoWidth,height:v.videoHeight,seconds:+v.duration.toFixed(2),time:v.currentTime}));
    const expectedMobile=width===390;
    assert.equal(result.url.includes('-mobile.mp4'),expectedMobile,'unexpected film encoding');
    assert.ok(result.seconds>=5);
    assert.equal(await page.locator('.valley-motion').count(),1);
    console.log('PASS LIVE '+width+'px '+id+' '+result.width+'x'+result.height+' '+result.seconds+'s '+result.url);
   }catch(error){failures.push(width+'px '+id+' '+error.message);console.log('FAIL LIVE '+width+'px '+id+' '+error.message)}
  }
  try{
   await nav.getByRole('link',{name:'Té de Huyro',exact:true}).click();
   await page.waitForFunction(()=>{const v=document.querySelector('.valley-motion');return document.querySelector('[data-landscape].lit')?.dataset.landscape==='tea'&&v?.currentTime>.1&&!v.paused},null,{timeout:30000});
   await page.getByRole('button',{name:'Pausar fondo'}).click();
   await page.waitForFunction(()=>document.querySelector('.valley-motion')?.paused);
   await page.getByRole('button',{name:'Reproducir fondo'}).click();
   await page.waitForFunction(()=>!document.querySelector('.valley-motion')?.paused);
   await page.getByRole('button',{name:'Ver video'}).click();
   await page.getByRole('dialog').waitFor();
   await page.waitForFunction(()=>{const v=document.querySelector('dialog video');return v?.videoWidth>0&&v.currentTime>.1},null,{timeout:35000});
   assert.equal(await page.locator('.valley-motion').evaluate(v=>v.paused),true);
   await page.getByRole('button',{name:'Cerrar video'}).click();
   await page.getByRole('dialog').waitFor({state:'hidden'});
   console.log('PASS live pause, resume, modal at '+width+'px');
   if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'hero-'+width+'.png'),animations:'disabled'});
  }catch(error){failures.push(width+'px controls '+error.message);console.log('FAIL controls '+width+'px '+error.message)}
  if(width===390){
   try{
    await page.route('**/coffee-process-mobile.mp4',r=>r.abort());
    await nav.getByRole('link',{name:'Café',exact:true}).click();
    await page.waitForFunction(()=>{const v=document.querySelector('.valley-motion');return v?.currentSrc.includes('coffee-process.mp4')&&v.currentTime>.1&&!v.paused},null,{timeout:35000});
    console.log('PASS mobile film failure, desktop encoding fallback');
   }catch(error){failures.push('fallback '+error.message);console.log('FAIL fallback '+error.message)}
  }
  await page.close();
 }
 assert.deepEqual(failures,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
