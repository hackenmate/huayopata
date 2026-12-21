const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist'),prefix='/huayopata-viva/',seed=JSON.parse(fs.readFileSync('supabase/seed-content.json'));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(!pathname.startsWith(prefix)){res.writeHead(404);return res.end()}
 let file=path.resolve(root,pathname.slice(prefix.length));if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(404);return res.end()}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){file=path.join(root,'404.html');res.statusCode=404}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
   await page.goto(base);await page.locator('.scroll-scrub').waitFor();
   assert.equal(await page.locator('[data-scroll-scrub-band]').count(),5);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.locator('#celebra').scrollIntoViewIfNeeded();await page.locator('.hv-event-edition').first().waitFor();
   await page.locator('#servicios-del-valle>summary').click();await page.locator('.vd-result').first().waitFor({state:'attached'});
   assert.equal(await page.locator('.vd-emergency-call').count(),7);
   await page.goto(base+'descubre/te/');await page.locator('#story-title').waitFor();
   assert.match(await page.locator('#story-title').textContent(),/Té/i);
   assert.equal(await page.locator('iframe[title*="revelado dorado"]').count(),1);
   await page.goto(base+'calendario/');await page.locator('.cal-agenda').waitFor();
   assert.ok(await page.locator('.cal-agenda-item').count()>0);
   await page.goto(base+'calendario/unu-raymi/');await page.locator('h1').waitFor();
   assert.match(await page.locator('h1').textContent(),/Unu Raymi/);
   await page.goto(base+'descubre/__proto__/');await page.getByRole('heading',{name:'Página no encontrada'}).waitFor();
   assert.deepEqual(errors,[]);await page.close();console.log('PASS offline home, map, tea, calendar, event and safe 404 at '+width+'px');
  }
  const page=await browser.newPage({reducedMotion:'reduce'});const malicious=structuredClone(seed.places);
  malicious[0].data.category='servicios" onclick="bad"';
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(route.request().url().startsWith(base))return route.continue();
   if(url.pathname.endsWith('/places'))return route.fulfill({json:malicious});
   if(url.pathname.endsWith('/chapters'))return route.fulfill({json:seed.chapters});
   return route.abort();
  });
  await page.goto(base+'#mapa');await page.getByText('Mostrando la copia guardada de los servicios',{exact:false}).waitFor();
  assert.equal(await page.locator('.vd-emergency-call').count(),7);await page.close();
  console.log('PASS rejected malformed live data without damaging fallback');
  const live=await browser.newPage({reducedMotion:'reduce'});const verified=structuredClone(seed.places);
  verified[0].data.name='Ficha de prueba validada';
  await live.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(route.request().url().startsWith(base))return route.continue();
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey','access-control-allow-methods':'GET, OPTIONS'};
   if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(url.pathname.endsWith('/places'))return route.fulfill({json:verified,headers});
   if(url.pathname.endsWith('/chapters'))return route.fulfill({json:seed.chapters,headers});
   return route.abort();
  });
  await live.goto(base+'#mapa');
  await live.locator('.vd-result').getByText('Ficha de prueba validada',{exact:true}).waitFor({state:'attached'});
  assert.equal(await live.getByText('Mostrando la copia guardada de los servicios',{exact:false}).count(),0);
  await live.close();console.log('PASS valid live data replaces the local snapshot');

 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
