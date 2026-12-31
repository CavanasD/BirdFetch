import assert from 'node:assert/strict'
import test from 'node:test'
import { additions } from '../src/additions.js'
import { poses, releaseFrames } from '../src/habits.js'
import { birds } from '../src/species.js'
import { wingFrames } from '../src/wings.js'

const cycles = new Map()
for (const [id] of additions) {
  const i = birds.findIndex((b) => b.id === id)
  const frames = poses(i)
  cycles.set(id, {
    bird: birds[i],
    rest: frames[0],
    act: frames.slice(6 + wingFrames, -releaseFrames),
    release: frames.slice(-releaseFrames),
  })
}

const count = (frame, color) => frame.flat().filter((c) => c === color).length
const episodes = (states) => states.filter((on, i) => on && !states[i - 1]).length

test('new gestures start and end at rest, fit the atlas and retain distinct release poses', () => {
  for (const [id, { rest, act, release }] of cycles) {
    assert.deepEqual(act[0], rest, id)
    assert.deepEqual(act.at(-1), rest, id)
    assert.ok(new Set(act.map((f) => f.join())).size >= 12, id)
    assert.ok(act.every((f) => !f[0].some(Boolean) && !f[31].some(Boolean)), id)
    assert.ok(act.every((f) => f.every((row) => !row[0] && !row[47])), id)
    assert.equal(new Set(release.map((f) => f.join())).size, releaseFrames, id)
  }
})

test('spoonbill sweeps at a constant depth, avocet upturns its tip and ibis probes three times', () => {
  const spoon = cycles.get('spoonbill')
  const rightmost = (f, color) => Math.max(...f.map((row) => row.lastIndexOf(color)))
  const sweep = spoon.act.filter((f) => f[30].includes(spoon.bird.bill))
  const tips = sweep.map((f) => rightmost(f, spoon.bird.bill))
  assert.ok(sweep.length >= 18)
  assert.ok(Math.max(...tips) - Math.min(...tips) >= 8)
  assert.ok(sweep.every((f) => f[30][20] && f[30][26]))
  const { bird, act } = cycles.get('avocet')
  const low = act.filter((f) => f[30].includes(bird.bill))
  assert.ok(low.length > 10)
  for (const frame of low) {
    const end = rightmost(frame, bird.bill)
    assert.ok(end > frame[30].lastIndexOf(bird.bill) && frame[27][end] === bird.bill)
  }
  const ibis = cycles.get('ibis')
  assert.equal(episodes(ibis.act.map((f) => f[30].includes('e95c59'))), 3)
})

test('dance, aerial catch and displays have different foot and feather movement', () => {
  for (const id of ['crane', 'paradise']) {
    const { act } = cycles.get(id)
    assert.equal(episodes(act.map((f) => !f[30].some(Boolean))), 1)
  }
  const grebe = cycles.get('grebe')
  assert.ok([...grebe.act, ...grebe.release].every((f) => f[30].includes('619bbc')))
  for (const [id, plumage] of [['golden-pheasant', 'ee7a20'], ['grebe', 'c16332']]) {
    const { bird, rest, act } = cycles.get(id)
    assert.ok(count(act[16], plumage) > 2 * count(rest, plumage))
    assert.ok(act.every((f) => count(f, bird.eye) > 0))
  }
})

test('prey and food appear at the intended stages, then leave the ledge', () => {
  for (const [id, color, start, end] of [
    ['capped-kingfisher', 'f47a4f', 2, 32],
    ['bee-eater', '277874', 2, 32],
    ['nuthatch', 'f4ce80', 22, 32],
    ['jay', 'af652f', 2, 17],
    ['waxwing', 'c52d45', 2, 21],
    ['parrotbill', 'e9b56f', 20, 32],
  ]) {
    const { act } = cycles.get(id)
    act.forEach((f, i) => assert.equal(count(f, color) > 0, i >= start && i <= end, id))
  }
})

test('leiothrix sings in three pulses while the bulbul raises its spiky crest', () => {
  const song = cycles.get('leiothrix')
  const elevated = song.act.map((f) => f.slice(0, 10).some((row) => row.includes(song.bird.bill)))
  assert.equal(episodes(elevated), 3)
  const bulbul = cycles.get('whiskered-bulbul')
  const top = (frame) => frame.findIndex((row) => row.some(Boolean))
  assert.ok(top(bulbul.rest) >= top(bulbul.act[8]) + 3)
})
