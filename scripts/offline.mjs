import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=path=>readFileSync('dist/'+path,'utf8')
const html=read('index.html')
 .replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+read(path).replaceAll('</script','<\\/script')+'</script>')
 .replace(/<link[^>]+href="([^"]+)"[^>]*>/,(_,path)=>'<style>'+read(path).replace(/url\(["']?(?:\.\/)?([^)"']+\.woff2?)["']?\)/g,(_,font)=>'url(data:font/'+font.split('.').pop()+';base64,'+readFileSync('dist/assets/'+font).toString('base64')+')')+'</style>')
mkdirSync('release',{recursive:true})
writeFileSync('release/Road Runner.html',html)

