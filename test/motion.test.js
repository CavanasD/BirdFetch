import assert from 'node:assert/strict'
import test from 'node:test'
import { birds } from '../src/species.js'
import { poses, profile } from '../src/habits.js'
import { extraPoses } from '../src/motion.js'
import { sprite } from '../src/sprites.js'

test('every secondary gesture starts and ends at rest with distinct visible motion', () => {
  for (const [i, bird] of birds.entries()) {
    const p = profile(bird)
    const frames = extraPoses(i, p.accent)
    assert.equal(frames.length, 24)
    assert.ok(new Set(frames.map((f) => f.join())).size >= 3, bird.id)
    assert.deepEqual(frames[0], sprite(i), bird.id)
    assert.deepEqual(frames.at(-1), sprite(i), bird.id)
    assert.match(p.extraZh, /\p{Script=Han}/u)
    assert.ok(p.extraDuration > 0 && p.extraTitle && p.extraTitle !== p.title)
  }
})

test('flight and perch rhythms cover all birds, including sit-and-wait hunters', () => {
  const byId = new Map(birds.map((b) => [b.id, profile(b)]))
  for (const p of byId.values()) {
    assert.ok(p.perchMax > p.perchMin && p.speed > 0 && p.stride > 0 && p.flap > 0)
    assert.equal(new Set(p.beats).size, p.wingFrames)
    assert.ok(p.beats.every((n) => n >= 0 && n < p.wingFrames))
    assert.equal(p.gait === 'still', p.cycles === 0)
  }
  for (const id of ['kingfisher', 'capped-kingfisher', 'swift', 'grebe', 'bee-eater'])
    assert.equal(byId.get(id).cycles, 0)
  assert.ok(byId.get('kite').beats.length > byId.get('gull').wingFrames)
  assert.ok(byId.get('woodpecker').ripple > byId.get('grey-heron').ripple)
  assert.ok(byId.get('plover').stride < byId.get('crane').stride)
  assert.ok(byId.get('kingfisher').arc < byId.get('crane').arc)
})

test('hoppers only advance when both feet have left the ledge', () => {
  for (const [i, b] of birds.entries()) {
    const { track, gait } = profile(b)
    assert.equal(track.length, 5)
    assert.ok(track.every((x, j) => j === 0 ? x === 0 : x >= track[j - 1]))
    if (gait !== 'hop') continue
    const walk = poses(i).slice(2, 6)
    for (const [j, frame] of walk.entries()) {
      assert.equal(frame[30].includes(b.leg), track[j] === track[j + 1], b.id)
    }
  }
})
