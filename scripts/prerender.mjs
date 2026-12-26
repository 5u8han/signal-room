// Fills each built page with the HTML React would render, so the content is in the file
// before any script runs. The browser then hydrates it. Run by `npm run build`.
import { createHash } from 'node:crypto'
import { readFile, rm, writeFile } from 'node:fs/promises'

const pages = { home: 'index.html', experience: 'experience.html', skills: 'skills.html', radio: 'music.html' }
const { render } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url).href)

for (const [page, file] of Object.entries(pages)) {
  const target = new URL(`../dist/${file}`, import.meta.url)
  const template = await readFile(target, 'utf8')
  if (!template.includes('<!--app-->')) throw new Error(`${file}: no <!--app--> marker to fill`)
  const html = render(page)
  await writeFile(target, template.replace('<!--app-->', () => html))
  console.log(`prerendered ${file} (${(html.length / 1024).toFixed(1)} kB of markup)`)
}

// Every page carries one inline script, the theme resolver that makes the right colors paint first.
// The site's Content-Security-Policy only trusts scripts from itself, so trust exactly that script by its hash.
const inline = new Set()
for (const file of Object.values(pages)) {
  const html = await readFile(new URL(`../dist/${file}`, import.meta.url), 'utf8')
  const found = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1])
  if (found.length !== 1) throw new Error(`${file}: expected one inline script, found ${found.length}`)
  inline.add(found[0])
}
if (inline.size !== 1) throw new Error('The pages carry different inline scripts, so one CSP hash cannot cover them')
const hash = createHash('sha256').update([...inline][0]).digest('base64')
const headersFile = new URL('../dist/_headers', import.meta.url)
const headers = await readFile(headersFile, 'utf8')
if (!headers.includes("script-src 'self'")) throw new Error("dist/_headers has no script-src 'self' to extend")
await writeFile(headersFile, headers.replace("script-src 'self'", () => `script-src 'self' 'sha256-${hash}'`))
console.log(`CSP now trusts the inline theme script (sha256-${hash.slice(0, 12)}…)`)

await rm(new URL('../dist-ssr', import.meta.url), { recursive: true, force: true })
