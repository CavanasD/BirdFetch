import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { directions, neckLevels } from '../src/night-heron.js'
import { courtship } from '../src/courtship.js'
import { sprite } from '../src/sprites.js'
import { birds } from '../src/species.js'
import { poses, profile } from '../src/habits.js'
import { extraPoses } from '../src/motion.js'
const dir = process.argv[2]
mkdirSync(dir, { recursive: true })
const atlas = new Map()
function pack(frame) {
  const pixels = encode(frame)
  if (!atlas.has(pixels)) atlas.set(pixels, atlas.size)
  return atlas.get(pixels)
}
const manifest = birds.map((b, i) => ({
  id: b.id,
  name: b.name,
  zh: b.zh,
  shape: b.shape,
  ...profile(b),
  indices: poses(i).map(pack),
  extraFrames: extraPoses(i, profile(b).accent).map(pack),
  displayFrames: courtship(i).map(pack),
}))
writeFileSync(join(dir, 'birds.json'), JSON.stringify(manifest))
writeFileSync(
  join(dir, 'birds.rgba'),
  Buffer.concat([...atlas.keys()].map((hex) => Buffer.from(hex, 'hex'))),
)

function encode(frame) {
  return frame
    .flat()
    .map((c) => (c ? c + 'ff' : '00000000'))
    .join('')
}

const heron = birds.findIndex((b) => b.id === 'night-heron')
const neck = Array.from({ length: neckLevels * directions }, (_, i) =>
  Buffer.from(
    encode(sprite(heron, { stretch: Math.floor(i / directions) + 1, turn: i % directions })),
    'hex',
  ),
)
writeFileSync(join(dir, 'neck.rgba'), Buffer.concat(neck))
