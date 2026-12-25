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
   const chapters=['abra','tea','coffee','wamanmarka','community'];
   assert.equal(await page.locator('.hv-tour, .hv-tour-routes').count(),0);
   await page.getByRole('button',{name:'Recorrer el valle'}).click();
   await page.waitForFunction(()=>document.querySelector('.vista-bg.lit')?.getAttribute('data-landscape')==='tea',null,{timeout:5000});
   for(const i of [2,3,4,3,2,1,0]){
    await page.evaluate(i=>window.scrollTo({top:innerHeight*i,behavior:'instant'}),i);
    await page.waitForFunction(id=>document.querySelector('.vista-bg.lit')?.getAttribute('data-landscape')===id,chapters[i],{timeout:5000});
    assert.equal(await page.locator('.vista-base [aria-current]').count(),1);
    assert.ok(await page.locator('.vista').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<3));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   }
   console.log('PASS 5 single-stage stories, vertical scroll both directions, no duplicate gallery '+width);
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
   for(const label of ['2 días','1 día','3 días'])await trail.getByRole('button',{name:label}).click();
   await trail.getByText('Conocerlo sin prisa',{exact:true}).waitFor();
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
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.goto(base+'calendario/');
   await page.locator('.festival-cover h1').waitFor();
   const goodPhoto=async selector=>{
    await page.locator(selector).scrollIntoViewIfNeeded();
    await page.waitForFunction(s=>{const i=document.querySelector(s);return i&&i.complete&&i.naturalWidth>0},selector);
   };
   assert.equal(await page.locator('.festival-strip button').count(),4);
   await page.waitForFunction(()=>[...document.querySelectorAll('.festival-intro h1 > span')].every(e=>getComputedStyle(e).opacity==='1'));
   assert.match(await page.locator('.festival-caption').innerText(),/Segundo domingo de junio/);
   await goodPhoto('.festival-scene img');
   for(const [name,code] of [['Unu Raymi','13023'],['Virgen del Carmen','13004'],['Expoferia Huayopata','13024'],['Huamanmarca Raymi','12953']]){
    await page.getByRole('button',{name:new RegExp('Mostrar '+name)}).click();
    await goodPhoto('.festival-scene img');
    assert.ok((await page.locator('.festival-scene img').getAttribute('src')).endsWith(code+'.webp'));
    assert.ok((await page.locator('.festival-caption .festival-source').getAttribute('href')).endsWith(code));
    if(code==='13024')assert.match(await page.locator('.festival-caption').innerText(),/Fecha por confirmar/);
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.getByLabel('Solo programas confirmados').check();
   await page.getByRole('heading',{name:/Aún no hay programas confirmados/}).waitFor();
   await page.getByLabel('Solo programas confirmados').uncheck();
   await page.getByRole('button',{name:'Mes',exact:true}).click();
   await page.getByRole('combobox',{name:'Año',exact:true}).selectOption('2027');
   await page.getByRole('combobox',{name:'Mes',exact:true}).selectOption('5');
   await page.getByRole('button',{name:/13 de junio, .*Huamanmarca Raymi/}).click();
   const june=page.locator('.cal-cards .cal-card').filter({hasText:'Huamanmarca Raymi'});
   await june.waitFor();
   assert.match(await june.innerText(),/13 de junio de 2027/);
   assert.match(await june.locator('img').getAttribute('src'),/12953\.webp$/);
   await page.getByRole('button',{name:'Ver todo el mes'}).click();
   await page.getByRole('combobox',{name:'Categoría',exact:true}).selectOption('Cultura');
   await page.getByRole('button',{name:'Limpiar filtros'}).click();
   await page.getByRole('button',{name:'Próximas fechas',exact:true}).click();
   await page.locator('.cal-agenda-item').first().waitFor();
   await page.locator('.cal-pending summary').click();
   const expo=page.locator('.cal-pending .cal-card').filter({hasText:'Expoferia Huayopata'});
   await expo.waitFor();
   assert.match(await expo.innerText(),/Fecha por confirmar/);
   await expo.click();
   await page.getByRole('heading',{level:1,name:'Expoferia Huayopata'}).waitFor();
   await goodPhoto('.cal-event-hero img');
   assert.match(await page.locator('.cal-event-date').innerText(),/Fecha por confirmar/);
   await page.goto(base+'calendario/huamanmarca-raymi/');
   await page.getByRole('heading',{level:1,name:'Huamanmarca Raymi'}).waitFor();
   await goodPhoto('.cal-event-hero img');
   await page.getByLabel('Año del programa').selectOption('2027');
   assert.match(await page.locator('.cal-event-date').innerText(),/13 de junio de 2027/);
   const download=page.waitForEvent('download');
   await page.getByRole('button',{name:'Guardar fecha de referencia'}).click();
   const file=await download;
   assert.match(file.suggestedFilename(),/huamanmarca-raymi\.ics/);
   assert.match(fs.readFileSync(await file.path(),'utf8'),/DTSTART;VALUE=DATE:20270613/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto(base+'calendario/');
   await page.locator('.festival-scene img').waitFor();
   assert.equal(await page.locator('.festival-scene img').evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.getByRole('button',{name:/Mostrar Virgen del Carmen/}).click();
   await goodPhoto('.festival-scene img');
   console.log('PASS calendar real photos, documented dates, filters, month, agenda, event and ICS, reduced motion at '+width+'px');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS scenic transitions, interruptions, reduced motion, catalogue and dialog at '+width+'px');
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
