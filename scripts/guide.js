// Build a standalone guide. Keep both the manifest and pixel bytes in the
// page so opening it directly does not need a server, a network or Node.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { notes } from './guide/notes.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const input = process.argv[2] ?? join(root, 'dist/assets')
const output = process.argv[3] ?? join(root, 'dist/field-guide.html')
const source = (name) => readFileSync(new URL('guide/' + name, import.meta.url), 'utf8')
const load = (name) => readFileSync(join(input, name))
const birds = JSON.parse(load('birds.json'))
// Keep the Chinese field notes and their references in the documentation.
const observations = new Map()
for (const file of ['originals.md', 'new-birds.md']) {
  for (const line of readFileSync(join(root, 'docs', file), 'utf8').split('\n')) {
    if (!line.startsWith('| [')) continue
    const refs = [...line.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)]
    const text = line.split('|').slice(2, -1).join('').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    observations.set(refs[0][1], [text.replaceAll(' ', ''), refs.map(m => m[2])])
  }
}
const frames = load('birds.rgba')
const neck = load('neck.rgba')
const count = frames.length / (48 * 32 * 4)
if (!Number.isInteger(count) || neck.length !== 28 * 5 * 48 * 64 * 4)
  throw new Error('Incomplete bird atlas')
for (const b of birds) {
  const [zh, links] = observations.get(b.zh) ?? []
  if (!zh || !notes[b.id]) throw new Error('Missing field note for ' + b.id)
  b.notes = [zh, notes[b.id]]
  b.links = links
  if (b.indices.length !== 46 + b.wingFrames || !b.extraFrames?.length ||
      [...b.indices, ...b.extraFrames, ...b.displayFrames].some(i => !Number.isInteger(i) || i < 0 || i >= count))
    throw new Error('Invalid frames for ' + b.id)
}
const data = JSON.stringify({
  birds, neckOffset: frames.length,
  pixels: deflateSync(Buffer.concat([frames, neck]), { level: 9 }).toString('base64'),
}).replaceAll('<', '\\u003c')

const html = source('index.html')
  .replace('/* style */', () => source('style.css'))
  .replace('/* data */', () => data)
  .replace('/* player */', () => source('player.js'))
writeFileSync(output, html)
console.log(`BirdFetch · ${birds.length} species · ${output}`)
