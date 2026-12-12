import { birds } from './species.js'
import { wingFrames } from './wings.js'
import { sprite } from './sprites.js'

// English and Chinese actions, motion, amplitude, repetitions, duration (seconds), rest interval.
const habits = {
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

function gesture(kind, amplitude, reps, t) {
  const phase = (t * reps) % 1
  const wave = Math.sin(phase * Math.PI) ** 2
  const power = Math.round(amplitude * wave)
  const swing = Math.round(Math.sin(phase * 2 * Math.PI) * 3)
  const snap = Math.round(amplitude * (phase < 0.24 ? phase / 0.24 : ((1 - phase) / 0.76) ** 2))
  switch (kind) {
    case 'rest':
      return { tuck: wave > 0.1, nod: power, blink: power >= 2 }
    case 'call':
      return { sing: power, nod: -Math.round(power / 2), lean: -Math.round(wave * 2) }
    case 'bow':
      return { nod: power, lean: Math.round(3 * wave), tailLift: power }
    case 'probe':
      return { bob: power, dip: t > 0.67 && t < 0.94, lean: Math.round(wave * 2) }
    case 'hop':
      return { jump: power, tailLift: power * 2 }
    case 'wag':
      return { tailLift: snap, nod: Math.round(snap / 9) }
    case 'wing':
      return { raise: power, lean: Math.round(wave) }
    case 'peck':
      return { nod: snap, lean: Math.round(snap / 2), tailLift: snap }
    case 'watch': {
      const tilt = Math.max(0, Math.min(1, (t - 0.1) / 0.22, (0.88 - t) / 0.2))
      return { gaze: Math.round(amplitude * tilt * tilt * (3 - 2 * tilt)), blink: t > 0.88 && t < 0.93 }
    }
    case 'scan':
      return { lean: swing, nod: power, blink: t > 0.78 && t < 0.86 }
    case 'strut':
      return { lean: power, nod: Math.round(power / 2), step: Math.floor(phase * 4) }
    case 'strike':
      return { nod: snap, lean: Math.round(snap * 0.65) }
    case 'fan':
      return { crest: power, nod: Math.round(power * 0.67) }
    case 'drum':
      return { lean: power, nod: power }
    default:
      throw Error(kind)
  }
}

// Three relative sizes independent of the user's overall zoom.
function sizeFor(id, shape) {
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
  const heavy = ['heron', 'woodcock', 'duck', 'owl', 'raptor'].includes(shape)
  const tiny = ['finch', 'song', 'fork'].includes(shape)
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
    flap: id === 'kingfisher' ? 0.034 : heavy ? 0.054 : tiny ? 0.034 : 0.042,
    speed: id === 'kingfisher' ? 680 : shape === 'fork' ? 600 : heavy ? 310 : 430,
    stride: heavy ? 0.19 : tiny ? 0.097 : 0.134,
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
  const { kind, amplitude, reps } = profile(b)
  const sequence = (n, fn) => Array.from({ length: n }, (_, j) => sprite(i, fn(j)))
  return [
    sprite(i),
    sprite(i, { blink: true }),
    ...sequence(4, (step) => ({
      step,
      bob: b.shape === 'woodcock' ? [0, 1, 2, 1][step] : 0,
      lean: b.shape === 'dove' ? [0, 2, 3, 1][step] : 0,
      tailLift: b.id === 'wagtail' ? [3, 15, 9, 4][step] : 0,
    })),
    ...sequence(wingFrames, (pose) => ({ flight: true, pose })),
    ...sequence(36, (j) => gesture(kind, amplitude, reps, j / 36)),
    ...sequence(releaseFrames, (j) => releasePose(b, j)),
  ]
}
