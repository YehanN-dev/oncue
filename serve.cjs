const http=require('node:http'),fs=require('node:fs')
const data=fs.readFileSync(__dirname+'/index.html')
http.createServer((req,res)=>{
 if(req.url!=='/'&&req.url!=='/index.html'){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(data)
}).listen(4174,'127.0.0.1',()=>console.log('http://127.0.0.1:4174/'))
