import { birds } from './species.js'
import { wingFrames } from './wings.js'
import { sprite } from './sprites.js'
import { movement } from './motion.js'
import { newGesture, newHabits, newSizes } from './additions.js'

// English and Chinese actions, motion, amplitude, repetitions, duration (seconds), rest interval.
const habits = {
  ...newHabits,
  'night-heron': ['Tuck a foot and doze', '单脚打盹', 'rest', 3, 1, 3.8, 9],
  blackbird: ['Cock head and whistle', '歪头吹哨', 'call', 3, 3, 2.1, 6],
  'spotted-dove': ['Bow and coo', '鞠躬咕咕叫', 'bow', 5, 2, 2.6, 7],
  woodcock: ['Rock and probe', '摇摆探地', 'probe', 2, 3, 2.2, 3],
  sparrow: ['Hop twice', '连跳两下', 'hop', 5, 2, 1.1, 4],
  bulbul: ['Chatter', '叽喳叫', 'call', 2, 5, 1.8, 5],
  magpie: ['Sweep the tail', '摆动长尾', 'wag', 10, 1, 1.6, 6],
  'magpie-robin': ['Cock the tail', '翘起尾巴', 'wag', 17, 2, 1.9, 4],
  'azure-magpie': ['Flick a wing', '轻抖翅膀', 'wing', 9, 2, 1.5, 6],
  tit: ['Pick at a seed', '啄食种子', 'peck', 6, 3, 1.4, 4],
  'long-tailed-tit': ['Bounce and balance', '弹跳平衡', 'hop', 3, 3, 1.7, 5],
  hwamei: ['Sing a trill', '婉转啼鸣', 'call', 3, 6, 2.8, 7],
  'white-eye': ['Peek over the edge', '探头张望', 'scan', 4, 2, 1.9, 4],
  'blue-magpie': ['Fan the long tail', '展开长尾', 'wag', 14, 1, 2.4, 7],
  myna: ['Call and nod', '点头鸣叫', 'call', 4, 3, 1.8, 5],
  starling: ['Flutter and settle', '扑翅收拢', 'wing', 12, 3, 1.4, 5],
  'turtle-dove': ['Bow slowly', '缓缓鞠躬', 'bow', 6, 1, 2.5, 7],
  pigeon: ['Strut in place', '原地踱步', 'strut', 4, 4, 2.4, 5],
  oriole: ['Flute a duet', '鸣唱两声', 'call', 3, 2, 1.7, 8],
  swallow: ['Stretch a wing', '伸展翅膀', 'wing', 15, 1, 1.4, 4],
  swift: ['Beat the wings', '快速振翅', 'wing', 14, 5, 1.5, 3],
  wagtail: ['Double tail flick', '连翘两次尾巴', 'wag', 18, 2, 1.3, 1.8],
  'yellow-tit': ['Spring up', '纵身一跳', 'hop', 6, 1, 0.85, 4],
  mandarin: ['Show off the sails', '展示帆羽', 'wing', 10, 1, 2.1, 7],
  mallard: ['Dip and dabble', '低头觅食', 'bow', 7, 3, 2.9, 5],
  moorhen: ['Flash the tail', '露出尾羽', 'wag', 9, 3, 1.6, 4],
  coot: ['Pump the head', '前后点头', 'strut', 3, 3, 1.8, 5],
  spotbill: ['Tuck in for a nap', '缩头小睡', 'rest', 4, 1, 3, 8],
  cormorant: ['Dry the wings', '晾晒翅膀', 'wing', 15, 1, 3.8, 8],
  egret: ['Lift a foot', '抬起一只脚', 'rest', 1, 1, 2.4, 6],
  'grey-heron': ['Wait and strike', '静候出击', 'strike', 7, 1, 2.6, 9],
  'pond-heron': ['Stalk and jab', '悄悄出击', 'strike', 5, 2, 2.9, 8],
  kingfisher: ['Watch the water', '俯视水面', 'watch', 7, 1, 3.4, 11],
  hoopoe: ['Fan the crest', '展开羽冠', 'fan', 5, 2, 2, 6],
  woodpecker: ['Drum a roll', '连续敲啄', 'drum', 3, 7, 1.6, 6],
  kestrel: ['Watch the ground', '俯瞰地面', 'scan', 5, 2, 2.4, 6],
  kite: ['Stretch before soaring', '展翅欲飞', 'wing', 13, 1, 2.8, 9],
  owlet: ['Bob and peer', '探头起伏', 'scan', 4, 3, 2.6, 5],
  'eagle-owl': ['Look from side to side', '左右张望', 'scan', 3, 1, 3, 6],
  gull: ['Throw back the head', '仰头鸣叫', 'call', 5, 2, 2.5, 8],
  tern: ['Shake the wings', '抖动双翼', 'wing', 11, 4, 1.8, 5],
  plover: ['Run and stop', '小跑急停', 'strut', 2, 5, 1.9, 4],
  sandpiper: ['Teeter', '上下摇摆', 'bow', 4, 4, 2, 3],
  snipe: ['Probe the ground', '长喙探地', 'probe', 1, 2, 2.6, 5],
  pheasant: ['Shake the train', '抖动长尾', 'wag', 7, 4, 2.1, 7],
  munia: ['Crack a seed', '嗑开种子', 'peck', 4, 4, 1.6, 5],
  greenfinch: ['Nibble a bud', '轻啄嫩芽', 'peck', 5, 2, 1.7, 6],
  shrike: ['Survey the horizon', '眺望远方', 'scan', 2, 1, 2.3, 6],
  bluetail: ['Quiver the tail', '轻颤尾羽', 'wag', 8, 4, 1.6, 4],
  redstart: ['Flash the orange tail', '亮出橙尾', 'wag', 13, 3, 1.5, 3],
}

// Rise, hold, release. The still parts matter just as much as the movement:
// e.g. a hunting heron spends most of this cycle waiting to strike.
function hold(t, start, up, down, end) {
  const a = Math.max(0, Math.min(1, (t - start) / (up - start), (end - t) / (end - down)))
  return a * a * (3 - 2 * a)
}

function gesture(id, kind, amplitude, reps, t) {
  if (t === 0 || t >= 35 / 36) return {}
  const round = Math.round
  const phase = (t * reps) % 1
  const wave = Math.sin(phase * Math.PI) ** 2
  const power = round(amplitude * wave)
  const swing = round(Math.sin(phase * 2 * Math.PI) * 3)
  const snap = round(amplitude * hold(phase, 0, 0.22, 0.26, 0.84))
  const held = hold(t, 0.04, 0.28, 0.72, 0.96)
  const sustained = round(amplitude * held)
  switch (kind) {
    case 'rest':
      if (id === 'egret') {
        return { tuck: held > 0.3, nod: round(2 * held), lean: round(2 * wave) }
      }
      return {
        tuck: id === 'night-heron' && held > 0.3,
        nod: sustained,
        lean: -round((id === 'spotbill' ? 5 : 2) * held),
        blink: held > 0.82 && !(t > 0.64 && t < 0.7),
      }
    case 'call': {
      // Separate the throat's sustained movement from the individual syllables.
      const breath = round(2 * held)
      const sing = round(amplitude * hold(phase, 0.02, 0.22, 0.5, 0.78))
      if (id === 'gull') return { sing, lean: -breath, nod: -round(power / 3), pitch: -power - 1 }
      if (id === 'myna') return { sing, nod: power - round(held), lean: round(power / 2), crest: breath }
      if (id === 'blackbird') return { sing, lean: swing, nod: -breath, pitch: -power, tailLift: sing }
      if (id === 'bulbul') return { sing, nod: -power, tailLift: 2 * sing, puff: breath }
      if (id === 'oriole') return { sing, nod: -power, pitch: -power, lean: -breath, tailLift: breath }
      return { sing, nod: -breath, pitch: -sing, puff: breath, tailLift: power }
    }
    case 'bow':
      if (id === 'sandpiper') return { nod: power, lean: 1, tailLift: power * 2 }
      if (id === 'mallard') return { nod: power, lean: round(power / 2), pitch: power, tailLift: power }
      return {
        nod: power,
        lean: round(3 * wave),
        tailLift: power,
        puff: round(2 * wave),
        sing: round(2 * wave),
      }
    case 'probe': {
      const dip = id === 'snipe' ? hold(phase, 0.08, 0.32, 0.65, 0.9) : hold(t, 0.62, 0.74, 0.86, 0.96)
      return { bob: power, dip: dip > 0.7, pitch: round(dip * 14), lean: round(wave * 2) }
    }
    case 'hop': {
      // Both feet push off together. Crouch on either side of the airborne arc.
      const u = (phase - 0.16) / 0.62
      const jump = round(amplitude * Math.max(0, 4 * u * (1 - u)))
      const crouch = !jump && phase > 0.04 && phase < 0.92 ? 1 : 0
      const tailLift = id === 'long-tailed-tit' ? 3 * snap : 2 * jump
      return { jump, crouch, nod: crouch + (jump >= amplitude - 1 ? 1 : 0), tailLift }
    }
    case 'wag':
      if (id === 'blue-magpie') return { fan: round(7 * held), tailLift: power, nod: round(2 * held) }
      if (id === 'magpie') return { tailLift: power, lean: swing }
      if (id === 'magpie-robin') {
        const tailLift = round(amplitude * hold(phase, 0, 0.2, 0.67, 0.98))
        return { tailLift, nod: round(3 * wave) }
      }
      if (id === 'pheasant') return { tailLift: power, puff: round(2 * held), lean: -round(2 * held) }
      if (id === 'moorhen') return { tailLift: snap, lean: round(2 * wave) }
      if (id === 'bluetail') return { tailLift: power, nod: round(2 * held), lean: round(held) }
      if (id === 'redstart') return { tailLift: snap, fan: round(4 * wave), nod: round(2 * wave) }
      return { tailLift: snap, nod: round(snap / 9) }
    case 'wing':
      if (id === 'mandarin') return { sail: sustained, nod: -round(2 * wave), lean: -round(2 * wave) }
      if (id === 'cormorant') return { raise: sustained, lean: -round(2 * held), pitch: -round(5 * wave) }
      if (id === 'kite') return { raise: sustained, nod: round(3 * wave), tuck: held > 0.6 }
      if (id === 'swallow') return { raise: sustained, lean: round(3 * wave) }
      if (id === 'tern') return { raise: power, pitch: -round(4 * held), lean: -round(2 * held) }
      if (id === 'starling') return { raise: power, crouch: round(2 * held), nod: round(2 * held) }
      if (id === 'azure-magpie') return { raise: snap, tailLift: power }
      return { raise: power, lean: round(wave) }
    case 'peck':
      if (id === 'munia') return { sing: round(snap / 2), nod: sustained, pitch: snap, lean: round(held) }
      if (id === 'greenfinch') return { nod: snap, lean: round(3 * wave), pitch: snap, sing: round(2 * wave) }
      return { nod: snap, pitch: snap, lean: round(snap / 2), tailLift: snap }
    case 'watch':
      return { gaze: round(amplitude * hold(t, 0.1, 0.32, 0.68, 0.88)), blink: t > 0.88 && t < 0.93 }
    case 'scan':
      if (id === 'kestrel') return { nod: sustained, pitch: round(3 * held), lean: swing }
      if (id === 'white-eye') return { lean: power, nod: power, pitch: power, tailLift: power }
      if (id === 'shrike') return { lean: swing, nod: -power, pitch: -power }
      if (id === 'eagle-owl') {
        const look = hold(t, 0, 0.15, 0.36, 0.49) - hold(t, 0.49, 0.6, 0.81, 0.97)
        return { lean: round(4 * look), nod: round(2 * wave), blink: t > 0.46 && t < 0.52 }
      }
      return { lean: swing, nod: power, blink: t > 0.78 && t < 0.86 }
    case 'strut': {
      if (id === 'plover' && t > 0.6) return { nod: round(3 * hold(t, 0.66, 0.73, 0.8, 0.93)) }
      const step = Math.floor(phase * 4)
      if (id === 'coot') return { lean: power, nod: snap, step }
      return { lean: snap, nod: round(power / 2), step }
    }
    case 'strike': {
      const strike = hold(phase, 0.47, 0.59, 0.64, 0.92)
      const reach = round(amplitude * strike)
      return { nod: reach, lean: reach - round(2 * wave), pitch: reach * 2, crouch: round(2 * strike) }
    }
    case 'fan':
      return { crest: round(amplitude * hold(phase, 0, 0.22, 0.63, 0.96)), nod: round(power * 0.67) }
    case 'drum':
      return { lean: snap - round(2 * held), nod: snap, pitch: snap, tailLift: round(2 * held) }
    default:
      throw Error(kind)
  }
}

// Three relative sizes independent of the user's overall zoom.
function sizeFor(id, shape) {
  if (newSizes[id]) return newSizes[id]
  if (
    [
      'sparrow',
      'kingfisher',
      'redstart',
      'bluetail',
      'greenfinch',
      'swallow',
      'swift',
      'plover',
      'tit',
      'white-eye',
      'long-tailed-tit',
      'yellow-tit',
      'munia',
      'wagtail',
      'magpie-robin',
      'bulbul',
      'sandpiper',
    ].includes(id)
  )
    return 12
  if (
    shape === 'heron' ||
    ['eagle-owl', 'kite', 'pheasant', 'spotbill', 'mallard', 'mandarin'].includes(id)
  )
    return 20
  return 16
}

export function profile({ id, shape }) {
  const [title, titleZh, kind, amplitude, reps, duration, rest] = habits[id]
  return {
    title,
    titleZh,
    kind,
    amplitude,
    reps,
    duration,
    rest,
    size: sizeFor(id, shape),
    wingFrames,
    ...movement({ id }),
  }
}

// Feet stay planted as the torso lowers and the tail comes up.
// The four poses play forwards into the release and back out to rest.
export const releaseFrames = 4
function releasePose(b, level) {
  if (b.shape === 'heron') {
    return {
      crouch: [1, 2, 2, 1][level],
      lean: [1, 1, 2, 2][level],
      nod: [1, 2, 3, 2][level],
      tailLift: [0, 2, 6, 11][level],
    }
  }
  if (b.id === 'kingfisher') {
    return {
      crouch: [0, 1, 0, 1][level],
      lean: [-1, 1, -1, 1][level],
      nod: [0, 1, 0, 1][level],
      tailLift: [1, 3, 2, 7][level],
    }
  }
  if (b.shape === 'owl') return { nod: [1, 2, 3, 2][level], blink: level === 3 }
  return {
    tailLift: [1, 3, 6, 9][level],
    nod: [1, 1, 2, 2][level],
    lean: level > 1 ? 1 : 0,
    blink: level === 3,
  }
}

export function poses(i) {
  const b = birds[i]
  const { kind, amplitude, reps, gait } = profile(b)
  const sequence = (n, fn) => Array.from({ length: n }, (_, j) => sprite(i, fn(j)))
  return [
    sprite(i),
    sprite(i, { blink: true }),
    ...sequence(4, (step) => ({
      step,
      bob: gait === 'rock' ? [0, 1, 2, 1][step] : 0,
      lean: gait === 'strut' ? [0, 2, 3, 1][step] : gait === 'stalk' ? [0, 1, 2, 1][step] : 0,
      crouch: gait === 'waddle' ? step % 2 : 0,
      jump: gait === 'hop' && !['song', 'finch'].includes(b.shape) && b.id !== 'blackbird'
        ? (step % 2) * 2 : 0,
      tailLift: b.id === 'wagtail' ? [3, 15, 9, 4][step] : gait === 'hop' ? [0, 4, 1, 3][step] : 0,
    })),
    ...sequence(wingFrames, (pose) => ({ flight: true, pose })),
    ...sequence(36, (j) => newGesture(b.id, j / 36) ?? gesture(b.id, kind, amplitude, reps, j / 36)),
    ...sequence(releaseFrames, (j) => releasePose(b, j)),
  ]
}
