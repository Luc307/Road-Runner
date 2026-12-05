import {defineConfig} from 'vite'
import {attach} from './server.mjs'
const setup=s=>{attach(s.httpServer)}
export default defineConfig({base:'./',plugins:[{name:'race',configureServer:setup,configurePreviewServer:setup}]})
