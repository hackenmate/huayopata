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
   const chapters=['abra','coffee','tea','wamanmarka','community'];
   const chapter=id=>page.locator('[data-chapter="'+id+'"]');
   const intro=page.locator('.hv-shield-intro');
   await intro.waitFor();
   assert.equal((await intro.innerText()).trim(),'Distrito de Huayopata');
   await page.waitForFunction(()=>document.querySelector('.hv-intro-mark')?.naturalWidth>0);
   const mark=await intro.locator('img').boundingBox();
   assert.ok(mark.width>=140&&mark.height>=140&&mark.x>=0&&mark.y>=0&&mark.x+mark.width<=width&&mark.y+mark.height<=900);
   assert.deepEqual(await page.locator('.film-chapter').evaluateAll(els=>els.map(el=>el.dataset.chapter)),chapters);
   assert.equal(await page.locator('h1').count(),1);
   await page.getByRole('heading',{name:'Huayopata',exact:true,level:1}).waitFor();
   assert.equal(await page.locator('.film-cover').count(),0);
   assert.equal(await chapter('abra').evaluate(e=>e.getBoundingClientRect().top),await page.locator("header.hv-tourism-nav").evaluate(e=>e.getBoundingClientRect().bottom));
   // The opening fades on top of the actual film instead of adding scroll height.
   await page.waitForFunction(()=>{const e=document.querySelector('.hv-shield-intro');if(!e)return false;const n=Number(getComputedStyle(e).opacity);return n>.1&&n<.9});
   await intro.waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>scrollY),0);
   assert.equal(await chapter('abra').evaluate(e=>e.dataset.inView),'true');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   console.log('PASS complete crest, sole district title, automatic dissolve onto first film '+width);
   assert.equal(await page.locator('.vista-base, .hv-tour, .hv-tour-routes').count(),0);
   await chapter('abra').getByRole('button',{name:'Reintentar video de fondo'}).waitFor({timeout:20000});
   assert.equal(await chapter('abra').locator('.vista-bg').evaluate(e=>getComputedStyle(e).opacity),'1');
   const scroll=async(id,portion=0)=>page.evaluate(({id,portion})=>{
    const el=document.querySelector('[data-slot="'+id+'"]');
    window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+el.querySelector('.film-chapter').offsetHeight*portion,behavior:'instant'});
   },{id,portion});
   assert.equal(await chapter('abra').evaluate(e=>getComputedStyle(e,'::before').content),'none');
   assert.match(await chapter('abra').locator('.vista-bg').evaluate(e=>getComputedStyle(e).filter),/brightness\(0\.98\)/);
   // At halfway the outgoing picture still fills the screen and the incoming
   // picture rises over it, with an actual feathered alpha blend at their edge.
   await scroll('abra',.5);
   await page.waitForFunction(()=>document.querySelector('header.hv-tourism-nav').getBoundingClientRect().bottom<1 && document.querySelector('.film-chapter').getBoundingClientRect().top<1);
   await page.evaluate(()=>window.scrollBy({top:-28,behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('header.hv-tourism-nav').getBoundingClientRect().top===0 && document.querySelector('.film-chapter').getBoundingClientRect().top>=63);
   await scroll('abra',.5);
   await page.waitForFunction(()=>document.querySelector('header.hv-tourism-nav').getBoundingClientRect().bottom<1);
   await page.waitForFunction(()=>[...document.querySelectorAll('.film-chapter[data-in-view=true]')].map(e=>e.dataset.chapter).join(',')==='abra,coffee');
   assert.ok(await chapter('abra').evaluate(e=>{const r=e.getBoundingClientRect();return Math.abs(r.top-document.querySelector("header.hv-tourism-nav").getBoundingClientRect().bottom)<3&&r.bottom>=innerHeight-3}));
   assert.ok(await chapter('coffee').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>100&&r.top<innerHeight-100}));
   assert.equal(await page.locator('.film-chapter[data-in-view=true] .film-surface').count(),2);
   await page.waitForFunction(()=>{const n=parseFloat(getComputedStyle(document.querySelector('[data-chapter="coffee"]')).getPropertyValue('--blend-edge'));return n>15&&n<36});
   assert.notEqual(await chapter('coffee').evaluate(e=>getComputedStyle(e).maskImage),'none');
   // Verify the composited output in Chromium, using two temporary solid-color
   // posters to sample a real mixture of the scenes (not a dark band).
   const palette=await page.addStyleTag({content:`
    .film-chapter .vista-body,.film-scroll-cue,.film-credit{visibility:hidden!important}
    .film-chapter .vista-bg{filter:none!important}
    [data-chapter="abra"] .vista-bg{background:#e66446!important}
    [data-chapter="coffee"] .vista-bg{background:#4682e6!important}
   `});
   const sample=await chapter('coffee').evaluate(e=>{
    const r=e.getBoundingClientRect(),edge=parseFloat(getComputedStyle(e).getPropertyValue('--blend-edge'))*r.height/100;
    return {x:Math.round(innerWidth*.82),ys:[Math.round(r.top-30),Math.round(r.top+edge*.55),Math.round(r.top+edge+30)]};
   });
   const screenshot=(await page.screenshot({scale:'css'})).toString('base64');
   const pixels=await page.evaluate(async({base64,x,ys})=>{
    const bytes=Uint8Array.from(atob(base64),s=>s.charCodeAt(0));
    const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close();
    return ys.map(y=>Array.from(ctx.getImageData(x,y,1,1).data).slice(0,3));
   },{base64:screenshot,...sample});
   await palette.evaluate(e=>e.remove());
   const perto=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<8);
   assert.ok(perto(pixels[0],[230,100,70]),'outgoing color '+JSON.stringify(pixels));
   assert.ok(perto(pixels[2],[70,130,230]),'incoming color '+JSON.stringify(pixels));
   assert.ok(pixels[1][0]>85&&pixels[1][0]<215&&pixels[1][2]>85&&pixels[1][2]<215,'visible crossfade '+JSON.stringify(pixels));
   console.log('PASS edge blends actual pixels with no dark seam at '+width+'px '+JSON.stringify(pixels));
   for(const i of [1,2,3,4,3,2,1,0]){
    await scroll(chapters[i]);
    await page.waitForFunction(id=>document.querySelector('[data-chapter="'+id+'"]')?.dataset.inView==='true',chapters[i],{timeout:5000});
    assert.ok(await page.locator('[data-slot="'+chapters[i]+'"]').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<3));
    assert.ok(await page.locator('.film-surface').count()<=2);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   }
   console.log('PASS scroll-linked feathered films, five full-bleed chapters, no thumbnails '+width);
   await page.goto(base+'#tea');
   assert.equal(await page.locator('.hv-shield-intro').count(),0);
   await page.waitForFunction(()=>Math.abs(document.querySelector('[data-slot="tea"]').getBoundingClientRect().top)<3);
   assert.equal(await chapter('tea').locator('.vista-actions a').count(),1);
   assert.equal(await chapter('coffee').locator('.vista-actions a').getAttribute('href'),prefix+'descubre/cafe/');
   await page.evaluate(()=>{location.hash='community'});
   await page.evaluate(()=>{location.hash='coffee'});
   await page.waitForFunction(()=>Math.abs(document.querySelector('[data-slot="coffee"]').getBoundingClientRect().top)<3);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto(base+'#inicio');
   await page.reload();
   await page.waitForFunction(()=>document.querySelector('[data-chapter="abra"]')?.dataset.paused==='true');
   assert.equal(await page.locator('.hv-shield-intro').count(),0);
   assert.equal(await page.locator('.valley-motion').count(),0,'reduced motion must not load a film');
   assert.equal(await chapter('abra').locator('.vista-body > div').evaluate(e=>e.style.opacity),'');
   assert.equal(await chapter('coffee').evaluate(e=>getComputedStyle(e).maskImage),'none');
   await page.goto(base+'#catalogo');
   await page.getByRole('heading',{name:'Qué ver y hacer'}).waitFor();
   assert.equal(await page.getByText('19 fichas',{exact:true}).count(),1);
   assert.match(await page.locator('.atlas-grid .atlas-item strong').first().innerText(),/Abra Málaga/);
   assert.equal(await page.locator('.atlas-tools a').count(),0);
   assert.ok(await page.locator('.atlas-card-copy').first().evaluate(e=>getComputedStyle(e).color==='rgb(23, 61, 49)'||getComputedStyle(e).color==='rgb(17, 61, 50)'));
   const photos=new Set();
   for(let n=0;n<4;n++){
    for(const img of await page.locator('.atlas-grid img').all())await img.scrollIntoViewIfNeeded();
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
   if(width<=650)await page.getByRole('combobox',{name:'Categoría del catálogo'}).selectOption('archivo');else await page.getByRole('button',{name:'Archivo histórico',exact:true}).click();
   assert.equal(await page.getByText(/28 fichas/).count(),1);
   if(width<=650)await page.getByRole('combobox',{name:'Categoría del catálogo'}).selectOption('todos');else await page.getByRole('button',{name:'Todo',exact:true}).click();
   await page.getByRole('searchbox').fill('Mirador San Luis');
   await page.locator('.atlas-item').click();
   await page.getByRole('dialog').waitFor();
   const source='https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=12465';
   assert.equal(await page.getByRole('dialog').locator('a[href="'+source+'"]').count(),1);
   await page.keyboard.press('Escape');
   await page.getByRole('button',{name:'Limpiar búsqueda'}).click();
   assert.equal(await page.getByRole('searchbox').inputValue(),'');
   await page.getByRole('searchbox').fill('cacao');
   await page.getByRole('button',{name:'Producción local Cacao de Huayopata'}).click();
   await page.getByRole('dialog').waitFor();
   assert.equal(await page.getByRole('link',{name:'Consultar contactos de cacao'}).getAttribute('href'),prefix+'?tema=cacao#mapa');
   await page.getByRole('button',{name:'Cerrar ficha'}).click();
   await page.getByRole('dialog').waitFor({state:'hidden'});
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.getByRole('searchbox').fill('');
   if(width<=650)await page.getByRole('combobox',{name:'Categoría del catálogo'}).selectOption('naturaleza');else await page.getByRole('button',{name:'Naturaleza',exact:true}).click();
   await page.waitForFunction(()=>[...document.querySelectorAll('.atlas-item')].every(e=>e.style.opacity===''));
   await page.locator('.atlas-item').first().click();
   await page.getByRole('dialog').waitFor();
   await page.keyboard.press('Escape');
   await page.getByRole('dialog').waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.goto(base+'#descubre');
   await page.getByRole('heading',{level:1,name:'De las cumbres al valle del Lucumayo'}).waitFor();
   assert.equal(await page.locator('.valley-sub a').count(),2);
   assert.equal(await page.locator('.hv-destination-stories .hv-story-card').count(),5);
   assert.equal(await page.locator('.hv-destination-facts a').count(),3);
   assert.equal(await page.locator('.hv-local-gallery a[href*=planifica]').count(),0);
   assert.equal(await page.locator('.hv-destination-cta').getAttribute('href'),'#historias');
   const nav=page.locator('.hv-tourism-nav');
   if(width<=1020)await nav.locator('.hv-global-menu>summary').click();
   const menu=width<=1020?nav.locator('.hv-global-menu>nav'):nav.locator('.hv-global-links');
   for(const name of ['El destino','Qué ver y hacer','Festividades','Guía de viaje'])assert.ok(await menu.getByRole('link',{name,exact:true}).isVisible());
   assert.equal(await menu.getByRole('link',{name:'El destino',exact:true}).getAttribute('aria-current'),'location');
   assert.equal(await menu.getByRole('link',{name:'Itinerarios',exact:true}).count(),0);
   if(width<=1020)await page.keyboard.press('Escape');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.equal(await page.locator('.hv-gallery-credit').count(),0);
   assert.equal(await page.locator('.hv-gallery-feature figcaption a').count(),2);
   await page.goto(base+'#naturaleza');
   await page.getByRole('heading',{level:1,name:'Bosques, aves y cascadas'}).waitFor();
   await page.goto(base+'#planifica');
   await page.getByRole('heading',{level:1,name:'Planifica tu viaje'}).waitFor();
   assert.equal(await page.locator('.hv-tourism-nav').count(),1);
   const planNav=page.getByRole('navigation',{name:'Opciones para planificar tu viaje'});
   assert.equal(await planNav.getByRole('link',{name:'Itinerarios'}).getAttribute('aria-current'),'location');
   await page.locator('.trail').getByRole('button',{name:'2 días'}).click();
   await planNav.getByRole('link',{name:'Antes de viajar'}).click();
   await page.getByRole('heading',{name:'Información práctica'}).waitFor();
   assert.equal(await page.locator('.trail').isVisible(),false);
   assert.equal(await page.locator('#guia-llegada').getAttribute('open'),'');
   await page.locator('#dudas-visita summary').click();
   await page.getByRole('link',{name:'Contactos de emergencia',exact:true}).waitFor();
   await page.locator('.hv-skip-link').focus();
   await page.keyboard.press('Enter');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'contenido-principal');
   await planNav.getByRole('link',{name:'Itinerarios'}).click();
   await page.locator('.trail').waitFor();
   assert.equal(await page.locator('.hv-tourism-nav').count(),1);
   assert.equal(await page.locator('.trail').getByRole('button',{name:'2 días'}).getAttribute('aria-pressed'),'true');
   console.log('PASS unified trip planning, persisted itinerary selection and practical guide '+width);
   await page.goto(base+'#rutas');
   await page.getByRole('heading',{level:1,name:'Planifica tu viaje'}).waitFor();
   const trail=page.locator('.trail');
   assert.equal(await trail.locator('.trail-plan li img').count(),0);
   for(const label of ['2 días','1 día','3 días'])await trail.getByRole('button',{name:label}).click();
   await trail.getByText('Bosques, pueblos y patrimonio',{exact:true}).waitFor();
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
   await page.waitForURL('**/#planifica/ruta/3/4');
   await page.getByRole('heading',{level:1,name:'Planifica tu viaje'}).waitFor();
   await trail.locator('.trail-caption strong').waitFor();
   assert.equal(await trail.locator('.trail-caption strong').innerText(),'Cascada de Pasto Grande');
   assert.equal(await trail.locator('.trail-more').count(),0);
   await page.locator('.hv-map-access').click();
   if(width<=760)await page.locator('.vd-trip-picker>summary').click();
   await page.locator('.trip-choices button').first().waitFor();
   assert.equal(await page.locator('.valley-sub').count(),0);
   assert.equal(await page.locator('.trip-choices img').count(),0);
   assert.equal(await page.locator('.vd-filter-context').count(),0);
   assert.equal(await page.locator('.hv-tourism-nav').count(),1);
   assert.equal(await page.locator('.hv-map-access').getAttribute('aria-current'),'location');
   await page.locator('.trip-choices button').first().click();
   await page.getByRole('button',{name:'Mapa libre'}).click();
   for(const [q,label] of [['hotel en Huyro','Huyro'],['banco nacional','Banco Nacional'],['salud huyro','Centro de Salud'],['huamanmarca','Wamanmarka'],['Pasto Grande cascada','Pasto Grande']]){
    await page.getByLabel('Buscar servicios',{exact:true}).fill(q);
    await page.locator('.vd-select').filter({hasText:label}).first().waitFor({timeout:4000});
   }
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
   assert.equal(await page.locator('.festival-strip img').count(),0);
   assert.equal(await page.getByRole('button',{name:'Limpiar filtros'}).count(),0);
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
   const day13=page.locator('.cal-day').nth(12);
   assert.match(await day13.getAttribute('aria-label'),/Huamanmarca Raymi/,await page.locator('.cal-month-announcement').innerText());
   await day13.click();
   const june=page.locator('.cal-cards .cal-card').filter({hasText:'Huamanmarca Raymi'});
   await june.waitFor();
   const expectedDate=await page.evaluate(()=>new Date(2027,5,13,12).toLocaleDateString('es-PE',{day:'numeric',month:'long',year:'numeric'}));
   assert.ok((await june.innerText()).includes(expectedDate));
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
   assert.equal(await page.locator('.cal-event-date').innerText(),expectedDate);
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
