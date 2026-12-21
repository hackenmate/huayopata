const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, 'dist');
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm'};
function resolveFile(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  let file = path.resolve(root, '.' + pathname);
  if(file !== root && !file.startsWith(root + path.sep)) return null;
  if(fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
  if(!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return file;
}
const server = http.createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  let file; try { file=resolveFile(req.url); } catch { return res.writeHead(400).end(); }
  const status = file ? 200 : 404;
  file ||= path.join(root,'404.html');
  const size = fs.statSync(file).size;
  const headers = {'Content-Type':mime[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
  let start=0,end=size-1,code=status;
  if(req.headers.range && status===200 && size>0) {
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(m && (m[1] || m[2])) {
      if(m[1]) { start=Number(m[1]); if(m[2]) end=Math.min(Number(m[2]),end); }
      else start=Math.max(size-Number(m[2]),0);
      if(start>end || start<0) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
      code=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;
    }
  }
  headers['Content-Length']=Math.max(0,end-start+1);
  res.writeHead(code,headers);
  if(req.method==='HEAD'||size===0) return res.end();
  fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
});
server.listen(0,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/';
  console.log('Huayopata Viva — '+url+'\nCierra esta ventana para finalizar.');
  if(process.platform==='win32') spawn('explorer.exe',[url],{detached:true,stdio:'ignore'}).unref();
});
