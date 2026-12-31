import { courtship } from '../src/courtship.js'
import { sprite } from '../src/sprites.js'
import { directions, neckLevels } from '../src/night-heron.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { birds } from '../src/species.js'
import { wingFrames } from '../src/wings.js'
import { poses, profile, releaseFrames } from '../src/habits.js'

const frames = (id) => poses(birds.findIndex((b) => b.id === id))

test('65 unique species have complete and animated poses', () => {
  assert.equal(birds.length, 65)
  assert.equal(new Set(birds.map((b) => b.id)).size, birds.length)
  assert.equal(new Set(birds.map((b) => profile(b).title)).size, birds.length)
  for (const [index, b] of birds.entries()) {
    const sequence = poses(index)
    assert.equal(sequence.length, 42 + wingFrames + releaseFrames)
    assert.equal(
      new Set(sequence.slice(6, 6 + wingFrames).map((frame) => frame.join())).size,
      wingFrames,
      b.id,
    )
    assert.ok(
      new Set(sequence.slice(6 + wingFrames, -releaseFrames).map((frame) => frame.join())).size >= 3,
      b.id,
    )
    assert.notDeepEqual(sequence[0], sequence[1], b.id)
    for (const frame of sequence) {
      assert.equal(frame.length, 32)
      for (const row of frame) {
        assert.equal(row.length, 48)
        for (const c of row) if (c !== null) assert.match(c, /^[0-9a-f]{6}$/i)
      }
    }
  }
})
test('wagtail lifts the tail twice and keeps its feet on the perch', () => {
  const cycle = frames('wagtail').slice(6 + wingFrames, -releaseFrames)
  const heights = cycle.map((frame) => frame.findIndex((row) => row[1]))
  assert.equal(heights.filter((h, j) => h < 12 && heights[j - 1] >= 12).length, 2)
  assert.ok(cycle.every((f) => f[30].some(Boolean)))
})
test('woodcock probes the ground and the heron retracts one foot', () => {
  const woodcock = frames('woodcock')
  assert.ok(woodcock.slice(6 + wingFrames, -releaseFrames).some((f) => f[30][46]))
  const heron = frames('night-heron')
  assert.ok(heron[0][30][20] && !heron[6 + wingFrames + 18][30][20])
})

test('kingfisher holds a steady perch, tilts its bill and looks up again', () => {
  const frameset = frames('kingfisher')
  const cycle = frameset.slice(6 + wingFrames, -releaseFrames)
  assert.ok(cycle.every((frame) => frame[30].join() === frameset[0][30].join()))
  const tip = (frame) =>
    frame.findIndex((row) => row[Math.max(...frame.map((r) => r.lastIndexOf('202738')))] === '202738')
  assert.ok(tip(cycle[18]) >= tip(cycle[0]) + 6)
  assert.deepEqual(cycle.at(-1), cycle[0])
  assert.deepEqual(cycle[15], cycle[21])
})

test('night heron crouches and raises the tail while keeping its feet and red eye visible', () => {
  const bird = birds.find((b) => b.id === 'night-heron')
  const frameset = frames(bird.id)
  const sequence = frameset.slice(-releaseFrames)
  assert.equal(new Set(sequence.map((frame) => frame.join())).size, releaseFrames)
  for (const frame of sequence) {
    assert.deepEqual(frame[30], frameset[0][30])
    assert.ok(frame.flat().includes(bird.eye))
  }
  const tail = (f) => f.findIndex((row) => row[4])
  assert.ok(tail(sequence.at(-1)) < tail(frameset[0]) - 6)
})

test('all entries have a name and gesture in both languages, in three size classes', () => {
  assert.deepEqual([...new Set(birds.map((b) => profile(b).size))].sort(), [12, 16, 20])
  assert.equal(new Set(birds.map((b) => b.zh)).size, birds.length)
  for (const bird of birds) {
    assert.match(bird.zh, /\p{Script=Han}/u)
    assert.match(profile(bird).titleZh, /\p{Script=Han}/u)
    assert.match(profile(bird).title, /[a-z]/i)
  }
})

test('woodcock has a compact crown, a broader body and a long bill', () => {
  const f = frames('woodcock')[0]
  const width = (row) => row.filter(Boolean).length
  assert.ok(width(f[10]) <= 11)
  assert.ok(width(f[18].slice(0, 35)) >= 26)
  assert.ok(f[21][46])
  assert.ok(f[10][25] && f[30][16])
})

test('turning the neck keeps the feet and folded wing planted at every height', () => {
  const i = birds.findIndex((b) => b.id === 'night-heron')
  const rest = sprite(i)
  for (let stretch = 1; stretch <= neckLevels; stretch++) {
    const frames = Array.from({ length: directions }, (_, turn) => sprite(i, { stretch, turn }))
    assert.equal(new Set(frames.map((f) => f.join())).size, directions)
    for (const frame of frames) {
      assert.deepEqual(frame[62], rest[30])
      assert.deepEqual(frame[50].slice(0, 14), rest[18].slice(0, 14))
      assert.ok(frame.slice(0, 32 - stretch).every((row) => row.every((c) => !c)))
      assert.ok(frame[40 - stretch].includes(birds[i].eye))
    }
  }
})

test('long-tailed magpies and black-headed gulls stay in the middle size group', () => {
  for (const id of ['magpie', 'blue-magpie', 'azure-magpie', 'gull']) {
    assert.equal(profile(birds.find((b) => b.id === id)).size, 16)
  }
})

test('only the two doves display, with a perched bow or two short hops', () => {
  for (const [i, bird] of birds.entries()) {
    const sequence = courtship(i)
    if (!['spotted-dove', 'turtle-dove'].includes(bird.id)) {
      assert.equal(sequence.length, 0)
      continue
    }
    assert.equal(sequence.length, 60)
    assert.deepEqual(sequence[0], sprite(i))
    assert.deepEqual(sequence.at(-1), sprite(i))
    assert.ok(sequence.some((frame) => frame.flat().includes('ff8d9b')))
    const airborne = sequence.map((frame) => !frame[30].some(Boolean))
    assert.equal(
      airborne.filter((up, i) => up && !airborne[i - 1]).length,
      bird.id === 'turtle-dove' ? 2 : 0,
    )
    assert.ok(
      sequence.every(
        (frame) =>
          frame.length === 32 && frame.every((row) => row.length === 48) && !frame[31].some(Boolean),
      ),
    )
  }
})
