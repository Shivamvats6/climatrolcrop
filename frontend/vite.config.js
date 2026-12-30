import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
const experienceFiles=['phase-five.js','page-content.js','backend.js','admin-studio.js','career-gallery.js','app.js','motion.js'];
// All seven experience modules share the original scope. Compile them into a
// single Vite module; this retains the tested motion/interaction algorithms.
const experiencePlugin={
  name:'climatrol-experience',
  resolveId(id){if(id==='virtual:climatrol-experience')return '\0'+id},
  load(id){
    if(id!=='\0virtual:climatrol-experience')return;
    const parts=experienceFiles.map(f=>{const file=path.resolve('src/experience',f);this.addWatchFile(file);return fs.readFileSync(file,'utf8')});
    return 'export function startExperience({mountPage,mountOverlay}){\n'+parts.join('\n;\n')+'\n}\n';
  }
};
export default defineConfig({
  plugins:[experiencePlugin,react()],
  server:{host:'127.0.0.1',port:5173,strictPort:true,fs:{allow:['..']},proxy:{'/api':{target:'http://127.0.0.1:8000',changeOrigin:false},'/media':{target:'http://127.0.0.1:8000',changeOrigin:false}}},
  build:{outDir:'dist',emptyOutDir:true},
});
