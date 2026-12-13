import { build } from 'esbuild'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
const demo = !process.argv.includes('--local')
await build({
  entryPoints: ['updated-Frontend/src/index.js'],
  outfile: 'dist/app.js', bundle: true, minify: true,
  loader: { '.js': 'jsx' },
  alias: Object.fromEntries(['react','react-dom','react-router-dom','axios','web-vitals']
    .map(name => [name, resolve('node_modules', name)])),
  define: { 'process.env.DEMO': String(demo) }
})
for (const file of ['index.html','favicon.svg'])
  copyFileSync('updated-Frontend/public/' + file, 'dist/' + file)
