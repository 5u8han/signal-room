// Renders the scroll sprites to public/assets/sprites/<name>/{atlas.webp,poster.webp,manifest.json}.
//
//   npm i --no-save three playwright      (once, outside package.json; this tool is optional)
//   node tools/sprites/render.mjs plug key sled                 the three built-in props
//   node tools/sprites/render.mjs --glb model.glb --name robot  any GLB (Higgsfield Rodin / Tripo / Meshy output, say)
//        optional: --frames 48  --size 480x480  --spin y|x|z
//
// Nothing here runs during the site build. The finished atlases are committed, so most people never need this.
import { createServer } from 'node:http'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..')
// "three" does not export its package.json, so find the package folders by looking for them on disk.
const bases = [process.cwd(), root]
const extra = (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)
function findPackage(name) {
  for (const base of bases) {
    for (let dir = base; ; dir = path.dirname(dir)) {
      const candidate = path.join(dir, 'node_modules', name)
      if (existsSync(path.join(candidate, 'package.json'))) return candidate
      if (path.dirname(dir) === dir) break
    }
  }
  for (const entry of extra) {
    const candidate = path.join(entry, name)
    if (existsSync(path.join(candidate, 'package.json'))) return candidate
  }
  throw new Error(`Cannot find "${name}". Run: npm i --no-save three playwright`)
}
const threeDir = findPackage('three')
const playwrightDir = findPackage('playwright')
const { chromium } = createRequire(path.join(playwrightDir, 'noop.js'))(playwrightDir)

const args = process.argv.slice(2)
const flag = (name) => { const at = args.indexOf(`--${name}`); return at >= 0 ? args.splice(at, 2)[1] : undefined }
const glbFile = flag('glb')
const glbName = flag('name') || (glbFile ? path.basename(glbFile, path.extname(glbFile)).toLowerCase().replace(/[^a-z0-9]+/g, '-') : '')
const glbFrames = Number(flag('frames') || 48)
const glbSize = (flag('size') || '480x480').split('x').map(Number)
const glbSpin = flag('spin') || 'y'
const names = glbFile ? [glbName] : args.length ? args : ['plug', 'key', 'sled']
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary' }
const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x')
    const file = pathname === '/model.glb' && glbFile ? path.resolve(glbFile) : pathname.startsWith('/three/') ? path.join(threeDir, pathname.slice(7)) : path.join(here, pathname === '/' ? 'scene.html' : pathname)
    if (!(await stat(file)).isFile()) throw new Error('nf')
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
    createReadStream(file).pipe(res)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = `http://127.0.0.1:${server.address().port}/`

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  for (const name of names) {
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.error('page error:', e.message))
    page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()))
    await page.goto(url)
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 })
    const t0 = Date.now()
    const out = await page.evaluate(([n, opts]) => window.renderSprite(n, opts), [name, glbFile ? { glb: '/model.glb', glbOptions: { frame: { w: glbSize[0], h: glbSize[1] }, count: glbFrames, spin: glbSpin } } : {}])
    const dir = path.join(root, 'public', 'assets', 'sprites', name)
    await mkdir(dir, { recursive: true })
    const bytes = (data) => Buffer.from(data.split(',')[1], 'base64')
    await writeFile(path.join(dir, 'atlas.webp'), bytes(out.atlas))
    await writeFile(path.join(dir, 'poster.webp'), bytes(out.poster))
    const { atlas, poster, ...manifest } = out
    await writeFile(path.join(dir, 'manifest.json'), JSON.stringify({ ...manifest, atlas: 'atlas.webp', poster: 'poster.webp' }, null, 2) + '\n')
    const registry = path.join(root, 'src', 'lib', 'sprites.json')
    const all = await readFile(registry, 'utf8').then(JSON.parse, () => ({}))
    all[name] = { ...manifest, atlas: `sprites/${name}/atlas.webp`, poster: `sprites/${name}/poster.webp` }
    await writeFile(registry, JSON.stringify(all, null, 2) + '\n')
    console.log(`${name}: ${out.count} frames of ${out.frame.w}x${out.frame.h} in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${dir}`)
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
