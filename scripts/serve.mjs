import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {attach} from '../server.mjs'

const mime={html:'text/html',css:'text/css',js:'text/javascript',woff:'font/woff',woff2:'font/woff2'}
const files=new Map(['index.html',...readdirSync('dist/assets').map(f=>'assets/'+f)].map(path=>
 ['/'+path,{type:mime[path.split('.').pop()],body:readFileSync('dist/'+path)}]))
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0],file=files.get(path==='/'?'/index.html':path)
 if(!file)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':file.type||'application/octet-stream'}).end(file.body)
})
attach(server)
server.listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1')

