import assert from 'node:assert/strict'
import test from 'node:test'
import { poses, releaseFrames } from '../src/habits.js'
import { birds } from '../src/species.js'
import { wingFrames, wings } from '../src/wings.js'

const cycles = new Map()
for (const [i, bird] of birds.slice(0, 50).entries()) {
  const frames = poses(i)
  cycles.set(bird.id, {
    bird,
    rest: frames[0],
    flight: frames.slice(6, 6 + wingFrames),
    act: frames.slice(6 + wingFrames, -releaseFrames),
    release: frames.slice(-releaseFrames),
  })
}

const episodes = (a) => a.filter((v, j) => v && !a[j - 1]).length

test('the original signatures settle back at rest and clear the atlas margins', () => {
  for (const [id, { rest, act, release }] of cycles) {
    assert.deepEqual(act[0], rest, id)
    assert.deepEqual(act.at(-1), rest, id)
    assert.ok(act.every((f) => !f[0].some(Boolean) && !f[31].some(Boolean)), id)
    assert.ok(new Set(act.map((f) => f.join())).size >= 5, id)
    assert.equal(new Set(release.map((f) => f.join())).size, releaseFrames, id)
  }
})

test('wing paths, including the outermost primary feathers, stay inside the flight cell', () => {
  // Check drawing commands before sprite's pixel clipping would hide overshoots.
  for (const bird of birds) {
    function dot(x, y) {
      assert.ok(x >= 0 && x < 48 && y >= 0 && y < 32, bird.id + ' (' + x + ', ' + y + ')')
    }
    const pen = {
      dot,
      stroke(x, y, u, v) {
        dot(x, y)
        dot(u, v)
      },
      poly(color, ...points) {
        for (const p of points) dot(...p)
      },
    }
    for (let pose = 0; pose < wingFrames; pose++) {
      const wing = wings(bird, pen, 17, pose, 0)
      wing.far()
      wing.near()
    }
  }
})

test('sandpiper teeters while plover sprints and stops on both feet', () => {
  const { rest, act } = cycles.get('sandpiper')
  assert.equal(episodes(act.map((f) => f.findIndex((r) => r[1]) < 14)), 4)
  assert.ok(act.every((f) => f[30].join() === rest[30].join()))
  const plover = cycles.get('plover')
  const steps = plover.act.map((f) => f[30].join() !== plover.rest[30].join())
  assert.ok(steps.slice(0, 20).some(Boolean))
  assert.ok(!steps.slice(22).some(Boolean))
})

test('herons wait before jabbing, snipe probes twice and woodpecker drums seven beats', () => {
  for (const [id, depth, hits] of [
    ['grey-heron', 26, 1],
    ['pond-heron', 21, 2],
    ['snipe', 28, 2],
    ['woodpecker', 16, 7],
  ]) {
    const { bird, act } = cycles.get(id)
    const extended = act.map((f) => f.slice(depth).some((row) => row.slice(36).includes(bird.bill)))
    assert.equal(episodes(extended), hits, id)
    if (bird.shape === 'heron') assert.ok(extended.indexOf(true) >= 9, id)
  }
})

test('mandarin raises sails without losing them, cormorant holds spread wings', () => {
  const { rest, act } = cycles.get('mandarin')
  const sail = (f) => f.findIndex((r) => r.includes('fb9136'))
  assert.ok(act.every((f) => sail(f) >= 0))
  assert.ok(sail(rest) - sail(act[18]) >= 8)
  assert.ok(act.slice(12, 24).every((f) => sail(f) === sail(act[18])))
  const drying = cycles.get('cormorant')
  const wing = (f) => f.slice(0, 17).map((r) => r.slice(0, 18)).join()
  assert.notEqual(wing(drying.act[18]), wing(drying.rest))
  assert.ok(drying.act.slice(11, 26).every((f) => wing(f) === wing(drying.act[18])))
})

test('raised wings reveal field marks hidden at rest', () => {
  for (const [id, marking] of [['pond-heron', 'f9faf4'], ['myna', 'f5f6ef']]) {
    const { rest, flight } = cycles.get(id)
    const marked = (frame) => frame.flat().filter((c) => c === marking).length
    assert.equal(marked(rest), 0, id)
    assert.ok(marked(flight[0]) >= 8, id)
  }
})
