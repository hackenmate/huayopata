const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist'),prefix='/huayopata/';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 let pathname=new URL(req.url,'http://localhost').pathname;
 if(!pathname.startsWith(prefix)){res.writeHead(404);return res.end()}
 let file=path.resolve(root,pathname.slice(prefix.length));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
const blankTile=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aJ3sAAAAASUVORK5CYII=','base64');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 const noOverflow=async(page,label)=>{
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  const data=await page.locator('header.hv-tourism-nav').evaluate(e=>{
   const bounds=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,w:r.width,h:r.height}};
   return {width:innerWidth,brand:bounds(e.querySelector('.hv-brand')),map:bounds(e.querySelector('.hv-map-access')),menu:bounds(e.querySelector('.hv-global-menu>summary'))};
  });
  for(const key of ['brand','map','menu'])assert.ok(data[key].left>=-1&&data[key].right<=data.width+1,key+' clipped '+label+' '+JSON.stringify(data));
  assert.ok(data.map.w>=44&&data.map.h>=44&&data.menu.w>=44&&data.menu.h>=44,'small control '+label);
 };
 try{
  for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[768,1024],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.request().url().startsWith('https://tile.openstreetmap.org/')?route.fulfill({contentType:'image/png',body:blankTile}):route.abort());
   await page.goto(base);await page.locator('.hv-shield-intro').waitFor();
   await page.waitForFunction(()=>document.querySelector('.hv-intro-mark')?.naturalWidth>0);
   const intro=page.locator('.hv-shield-intro'),mark=await intro.locator('img').boundingBox();
   assert.equal((await intro.innerText()).trim(),'Distrito de Huayopata');
   assert.ok(mark.x>=0&&mark.y>=0&&mark.x+mark.width<=width+1&&mark.y+mark.height<=height+1,'crest clipped '+width);
   await intro.tap();
   await intro.waitFor({state:'detached'});
   await page.getByRole('heading',{name:'Huayopata',exact:true,level:1}).waitFor();
   await noOverflow(page,'first film '+width);
   assert.ok(await page.locator('.film-chapter').evaluateAll(list=>list.every(chapter=>{
    const panel=chapter.querySelector('.vista-body');
    const title=panel.querySelector('h1,h2');
    return getComputedStyle(panel,'::before').content==='none'&&getComputedStyle(title).textShadow==='none';
   })),'no film shade or title shadows');
   assert.equal(await page.locator('.film-chapter').count(),5);
   assert.ok(await page.evaluate(()=>{
    const bar=document.querySelector('header.hv-tourism-nav').getBoundingClientRect();
    const scene=document.querySelector('.film-chapter .vista-bg').getBoundingClientRect();
    return Math.abs(scene.top-bar.bottom)<1 && Math.abs(scene.bottom-innerHeight)<2;
   }),'landscape must fit below toolbar '+width);
   const menu=page.locator('.hv-global-menu');
   await menu.locator(':scope>summary').tap();
   await menu.getByRole('navigation',{name:'Navegación móvil'}).waitFor();
   assert.equal(await menu.locator('nav>a').count(),5);
   const menuBounds=await menu.locator(':scope>nav').boundingBox();
   assert.ok(menuBounds.x>=0&&menuBounds.x+menuBounds.width<=width+1&&menuBounds.y+menuBounds.height<=height+1,'menu bounds '+width);
   await menu.locator('.hv-mobile-group>summary').tap();
   await menu.getByRole('link',{name:'Té de Huyro',exact:true}).tap();
   await page.waitForURL('**/descubre/te/');
   await page.locator('.hv-story-hero h1').waitFor();
   await noOverflow(page,'story '+width);
   assert.equal(await page.locator('.hv-global-menu[open]').count(),0);
   await menu.locator(':scope>summary').tap();await page.keyboard.press('Escape');
   assert.equal(await menu.getAttribute('open'),null);
   for(const [fragment,heading] of [['#descubre','De las cumbres al valle del Lucumayo'],['#naturaleza','Bosques, aves y cascadas'],['#catalogo','Qué ver y hacer'],['#planifica','Planifica tu viaje'],['#planifica/preparativos','Planifica tu viaje'],['#mapa','Mapa y servicios'],['calendario/','Huayopata celebra']]){
    await page.goto(base+fragment);
    await page.getByRole('heading',{level:1,name:heading}).waitFor();
    await noOverflow(page,fragment+' '+width);
    if(fragment==='#mapa')await page.locator('.vd-map.leaflet-container').waitFor();
   }
   await page.getByRole('link',{name:'Ver fechas y celebraciones'}).click();
   await page.getByRole('button',{name:'Mes',exact:true}).tap();
   await page.locator('.cal-day').first().waitFor();await noOverflow(page,'calendar month '+width);
   await page.getByRole('button',{name:'Mes siguiente'}).tap();
   assert.ok(await page.locator('.cal-day').count()>=28);
   await page.getByRole('button',{name:'Próximas fechas'}).tap();
   await page.locator('.cal-agenda-item').first().tap();
   await page.locator('.cal-event-heading h1').waitFor();
   await noOverflow(page,'event '+width);
   if(width<=650){
    await page.goto(base+'#catalogo');await page.getByRole('combobox',{name:'Categoría del catálogo'}).selectOption('naturaleza');
    await page.locator('.atlas-item').first().tap();
    await page.getByRole('dialog').waitFor();
    await page.locator('dialog').evaluate(e=>e.scrollTop=e.scrollHeight);
    const close=page.getByRole('button',{name:'Cerrar ficha'});
    await close.tap();await page.getByRole('dialog').waitFor({state:'hidden'});
    await page.goto(base+'#mapa');await page.locator('.vd-map.leaflet-container').waitFor();
    await page.getByRole('button',{name:'Mover mapa',exact:true}).tap();
    await page.locator('.vd-map-moving').waitFor();
    assert.ok(await page.locator('.vd-map').evaluate(e=>e.classList.contains('leaflet-touch-drag')));
    await page.getByRole('button',{name:'Soltar mapa',exact:true}).tap();
    assert.equal(await page.locator('.vd-map').evaluate(e=>e.classList.contains('leaflet-touch-drag')),false);
    await page.getByLabel('Buscar servicios').fill('Wamanmarka');
    await page.locator('.vd-heart').first().tap();
    await page.locator('.vd-mobile-tabs').getByRole('button',{name:/Guardados/}).tap();
    await page.locator('.vd-select').first().tap();
    assert.equal(await page.locator('.vd-mobile-tabs').getByRole('button',{name:/Guardados/}).getAttribute('aria-pressed'),'true');
    await page.getByRole('button',{name:'Ver en el mapa',exact:true}).tap();
    await page.locator('.vd-mobile-mapa .vd-map').waitFor();
    await noOverflow(page,'map detail '+width);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS touch navigation, all main sections, month and event, responsive header '+width+'x'+height);
   await page.close();
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
