const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist'),prefix='/huayopata/';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(!pathname.startsWith(prefix)){res.writeHead(404);return res.end()}
 let file=path.resolve(root,pathname.slice(prefix.length));
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(404);return res.end()}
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
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   // Test with local content and failed external services, without touching public endpoints.
   await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
   await page.goto(base);
   await page.getByRole('heading',{name:'Huayopata',exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('.vista h1').style.opacity==='');
   assert.equal(await page.locator('.vista-bg.lit').count(),1);
   await page.getByRole('button',{name:'Reintentar video de fondo'}).waitFor({timeout:20000});
   assert.equal(await page.locator('.vista-bg.lit').evaluate(e=>getComputedStyle(e).opacity),'1');
   await page.getByRole('button',{name:'Recorrer el valle'}).click();
   await page.waitForFunction(()=>document.querySelector('#recorrido').getBoundingClientRect().top<110);
   assert.equal(await page.locator('.hv-tour article').count(),4);
   for(const card of await page.locator('.hv-tour article').all()){
    await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const pic=width<801?card.locator('img'):page.locator('.hv-tour-photo .selected');
    const src=await card.locator('img').getAttribute('src');
    await page.waitForFunction(src=>Array.from(document.querySelectorAll('.hv-tour img')).some(img=>img.getAttribute('src')===src&&img.offsetWidth>0&&img.naturalWidth>0&&(img.closest('article')||img.classList.contains('selected'))),src);
    assert.ok(await pic.isVisible());
   }
   const planner=page.locator('.hv-tour-routes');
   await planner.getByRole('button',{name:'3 días'}).click();
   await planner.getByText('Conocerlo sin prisa',{exact:true}).waitFor();
   await planner.getByRole('button',{name:'2 días'}).click();
   await planner.getByRole('button',{name:'1 día'}).click();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   console.log('PASS continuous journey, four local photos and trip lengths at '+width+'px');
   const links=page.getByRole('navigation',{name:'Cambiar paisaje'});
   await links.getByRole('link',{name:'Té de Huyro'}).click();
   await page.getByRole('heading',{name:'Té de Huyro',exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('[data-landscape="tea"]').style.opacity==='');
   assert.equal(await page.locator('[data-landscape="tea"]').evaluate(e=>getComputedStyle(e).opacity),'1');
   assert.equal(await page.locator('[data-landscape="abra"]').evaluate(e=>getComputedStyle(e).opacity),'0');
   // Interrupt animations with rapid changes. The final selected scene owns the visible poster.
   await links.getByRole('link',{name:'Café',exact:true}).click();
   await links.getByRole('link',{name:'Wamanmarka',exact:true}).click();
   await links.getByRole('link',{name:'Comunidades',exact:true}).click();
   await page.getByRole('heading',{name:'Comunidades',exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('[data-landscape="community"]').style.opacity==='');
   assert.equal(await page.locator('.vista-bg.lit').getAttribute('data-landscape'),'community');
   await page.emulateMedia({reducedMotion:'reduce'});
   await links.getByRole('link',{name:'Huayopata',exact:true}).click();
   await page.getByRole('heading',{name:'Huayopata',exact:true}).waitFor();
   assert.equal(await page.locator('.vista-bg.lit').evaluate(e=>getComputedStyle(e).opacity),'1');
   assert.equal(await page.locator('.vista h1').evaluate(e=>e.style.opacity),'');
   assert.equal(await page.locator('.valley-motion').count(),0,'reduced motion must not load a film');
   await page.goto(base+'#catalogo');
   await page.getByRole('heading',{name:'Catálogo del valle'}).waitFor();
   assert.equal(await page.getByText('19 fichas',{exact:true}).count(),1);
   const photos=new Set();
   for(let n=0;n<4;n++){
    await page.waitForFunction(n=>{
     const cards=[...document.querySelectorAll('.atlas-grid .atlas-item')];
     return cards.length===(n===3?1:6)&&cards.every(c=>c.querySelector('img')?.naturalWidth>0);
    },n,{timeout:9000});
    const urls=await page.locator('.atlas-grid img').evaluateAll(list=>list.map(el=>el.src));
    urls.forEach(url=>photos.add(url));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(n<3)await page.getByRole('button',{name:'Página siguiente'}).click();
   }
   assert.equal(photos.size,19);
   await page.getByRole('button',{name:'Página anterior'}).click();
   await page.getByRole('searchbox').fill('Calquiña');
   await page.locator('.atlas-item').click();
   await page.getByRole('dialog').getByText('Calquiña',{exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('dialog[open] figure img')?.naturalWidth>0,null,{timeout:9000});
   await page.keyboard.press('Escape');
   console.log('PASS 19 photo cards, 4 pages, location search and photo details at '+width+'px');
   await page.getByRole('button',{name:'Archivo histórico',exact:true}).click();
   assert.equal(await page.getByText(/28 fichas/).count(),1);
   await page.getByRole('button',{name:'Todo',exact:true}).click();
   await page.getByRole('searchbox').fill('cacao');
   await page.getByRole('button',{name:'Producción local Cacao de Huayopata'}).click();
   await page.getByRole('dialog').waitFor();
   assert.equal(await page.getByRole('link',{name:'Consultar contactos de cacao'}).getAttribute('href'),prefix+'?tema=cacao#mapa');
   await page.getByRole('button',{name:'Cerrar ficha'}).click();
   await page.getByRole('dialog').waitFor({state:'hidden'});
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.getByRole('searchbox').fill('');
   await page.getByRole('button',{name:'Naturaleza',exact:true}).click();
   await page.waitForFunction(()=>[...document.querySelectorAll('.atlas-item')].every(e=>e.style.opacity===''));
   await page.locator('.atlas-item').first().click();
   await page.getByRole('dialog').waitFor();
   await page.keyboard.press('Escape');
   await page.getByRole('dialog').waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.goto(base+'#rutas');
   const trail=page.locator('.trail');
   await trail.getByRole('button',{name:'3 días'}).click();
   await trail.getByRole('button',{name:'Reproducir recorrido'}).click();
   await trail.getByRole('button',{name:'Pausar recorrido'}).click();
   await trail.getByRole('button',{name:'Parada siguiente'}).click();
   await trail.getByRole('button',{name:'Parada siguiente'}).click();
   assert.equal(await trail.locator('.trail-caption strong').innerText(),'Wamanmarka');
   await trail.getByRole('link',{name:'Ver en el mapa'}).click();
   await page.locator('.trip-guide strong').waitFor({timeout:10000});
   assert.equal(await page.locator('.trip-guide strong').innerText(),'Wamanmarka');
   await page.locator('.vd-map.leaflet-container .trip-halo').waitFor({state:'attached',timeout:15000});
   await page.getByRole('button',{name:'Parada siguiente en el mapa'}).click();
   await page.locator('.trip-guide').getByText(/sin inicio de sendero/).waitFor({timeout:6000});
   await page.locator('.trip-halo').waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.getByRole('link',{name:'Ver itinerario'}).click();
   await trail.locator('.trail-caption strong').waitFor();
   assert.equal(await trail.locator('.trail-caption strong').innerText(),'Cascada de Pasto Grande');
   await trail.getByRole('link',{name:'Consultar mapa y servicios'}).click();
   await page.locator('.trip-choices button').first().click();
   await page.getByRole('button',{name:'Mapa libre'}).click();
   await page.getByLabel('Buscar servicios',{exact:true}).fill('Wamanmarka');
   await page.locator('.vd-heart').first().click();
   await page.locator(width===390?'.vd-mobile-tabs button:last-child':'.vd-saved').click();
   await page.locator('.vd-download-link').waitFor({timeout:5000});
   await page.locator('.vd-select').first().click();
   await page.locator('.vd-detail-photo').waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   console.log('PASS route player, Leaflet focus, missing coordinates, return trip, search, save and place photo '+width);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS scenic transitions, interruptions, reduced motion, catalogue and dialog at '+width+'px');
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
