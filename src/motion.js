import { sprite } from './sprites.js'
import { wingFrames } from './wings.js'

// Desktop animation timings, not measurements of wild birds. The same data
// drives both players. Durations are in seconds; distances are logical pixels.
// flight, ground gait, quiet gesture, stride, wing-frame time, speed, perch range
const rhythms = {
  'night-heron': ['steady', 'stalk', 'peer', .26, .056, 305, 115, 190],
  blackbird: ['direct', 'hop', 'listen', .13, .04, 470, 62, 110],
  'spotted-dove': ['direct', 'strut', 'settle', .14, .036, 520, 80, 130],
  woodcock: ['steady', 'rock', 'listen', .2, .05, 360, 90, 150],
  sparrow: ['bound', 'hop', 'look', .095, .033, 460, 46, 92],
  bulbul: ['bound', 'hop', 'flick', .11, .036, 430, 48, 95],
  magpie: ['steady', 'stride', 'listen', .15, .053, 370, 65, 125],
  'magpie-robin': ['direct', 'hop', 'sing', .112, .036, 455, 62, 118],
  'azure-magpie': ['glide', 'hop', 'flick', .14, .042, 425, 65, 118],
  tit: ['bound', 'hop', 'listen', .085, .034, 440, 38, 80],
  'long-tailed-tit': ['bound', 'hop', 'flick', .082, .033, 425, 32, 68],
  hwamei: ['direct', 'hop', 'look', .13, .042, 395, 75, 125],
  'white-eye': ['bound', 'hop', 'sing', .078, .032, 410, 38, 72],
  'blue-magpie': ['glide', 'hop', 'look', .155, .047, 395, 65, 130],
  myna: ['direct', 'stride', 'listen', .116, .038, 490, 54, 110],
  starling: ['glide', 'stride', 'pick', .105, .034, 545, 55, 115],
  'turtle-dove': ['direct', 'strut', 'pick', .14, .036, 505, 78, 130],
  pigeon: ['direct', 'strut', 'settle', .129, .033, 560, 72, 122],
  oriole: ['bound', 'hop', 'look', .12, .04, 450, 54, 115],
  swallow: ['glide', 'still', 'sing', .1, .034, 600, 32, 55],
  swift: ['glide', 'still', 'look', .1, .033, 715, 22, 39],
  wagtail: ['bound', 'run', 'pick', .093, .034, 510, 48, 96],
  'yellow-tit': ['bound', 'hop', 'listen', .087, .033, 420, 39, 74],
  mandarin: ['direct', 'waddle', 'settle', .17, .04, 475, 88, 160],
  mallard: ['direct', 'waddle', 'settle', .18, .039, 500, 85, 145],
  moorhen: ['steady', 'stride', 'pick', .14, .048, 335, 75, 120],
  coot: ['steady', 'stride', 'settle', .15, .047, 345, 82, 135],
  spotbill: ['direct', 'waddle', 'pick', .18, .039, 495, 90, 152],
  cormorant: ['direct', 'still', 'look', .19, .045, 420, 112, 190],
  egret: ['steady', 'stalk', 'peer', .23, .055, 315, 104, 165],
  'grey-heron': ['steady', 'stalk', 'settle', .32, .065, 290, 125, 210],
  'pond-heron': ['steady', 'stalk', 'peer', .25, .053, 335, 105, 178],
  kingfisher: ['dart', 'still', 'flick', .1, .034, 680, 100, 180],
  hoopoe: ['bound', 'stride', 'pick', .152, .049, 380, 65, 105],
  woodpecker: ['bound', 'hop', 'listen', .13, .039, 435, 68, 117],
  kestrel: ['glide', 'still', 'flick', .14, .044, 505, 92, 152],
  kite: ['soar', 'still', 'look', .16, .06, 385, 86, 158],
  owlet: ['bound', 'still', 'settle', .18, .047, 405, 95, 185],
  'eagle-owl': ['glide', 'still', 'settle', .22, .062, 325, 118, 205],
  gull: ['soar', 'stride', 'look', .155, .05, 385, 70, 126],
  tern: ['glide', 'stride', 'peer', .134, .042, 505, 40, 74],
  plover: ['direct', 'run', 'pick', .076, .035, 545, 49, 98],
  sandpiper: ['dart', 'run', 'peer', .105, .036, 535, 53, 103],
  snipe: ['direct', 'rock', 'look', .17, .036, 575, 72, 126],
  pheasant: ['direct', 'stride', 'pick', .175, .041, 485, 110, 190],
  munia: ['bound', 'hop', 'look', .09, .033, 435, 54, 97],
  greenfinch: ['bound', 'hop', 'sing', .102, .035, 450, 53, 102],
  shrike: ['bound', 'still', 'flick', .13, .038, 465, 95, 158],
  bluetail: ['direct', 'hop', 'listen', .106, .035, 430, 55, 110],
  redstart: ['direct', 'hop', 'look', .109, .036, 445, 52, 106],
  crane: ['soar', 'stalk', 'look', .31, .066, 345, 115, 195],
  spoonbill: ['steady', 'stalk', 'settle', .245, .054, 360, 110, 180],
  avocet: ['steady', 'stalk', 'look', .176, .043, 435, 82, 142],
  ibis: ['glide', 'stalk', 'peer', .235, .049, 385, 103, 178],
  grebe: ['direct', 'still', 'settle', .16, .04, 490, 110, 182],
  'golden-pheasant': ['direct', 'stride', 'pick', .162, .043, 465, 105, 175],
  paradise: ['glide', 'still', 'flick', .12, .037, 425, 60, 103],
  'capped-kingfisher': ['dart', 'still', 'look', .12, .037, 635, 104, 178],
  'bee-eater': ['glide', 'still', 'look', .11, .036, 565, 61, 114],
  leiothrix: ['bound', 'hop', 'listen', .1, .034, 435, 43, 83],
  'whiskered-bulbul': ['bound', 'hop', 'flick', .115, .036, 445, 57, 98],
  nuthatch: ['bound', 'hop', 'look', .091, .033, 455, 41, 89],
  jay: ['steady', 'hop', 'listen', .158, .048, 375, 78, 135],
  waxwing: ['direct', 'hop', 'look', .125, .036, 505, 60, 108],
  parrotbill: ['bound', 'hop', 'sing', .088, .033, 405, 40, 77],
}

const gestures = {
  listen: ['Pause and listen', '侧头细听', 1.7],
  look: ['Quick double take', '两次探头', 1.55],
  flick: ['Flick the tail lightly', '轻摆尾羽', 1.25],
  peer: ['Lean over the edge', '俯身探看', 2.1],
  pick: ['Dip the bill twice', '低头轻啄', 1.4],
  settle: ['Settle and blink', '收身慢眨眼', 2.35],
  sing: ['Chirp softly', '轻声短鸣', 1.35],
}

export function movement(bird) {
  const [flight, gait, accent, stride, flap, speed, perchMin, perchMax] = rhythms[bird.id]
  const [extraTitle, extraZh, extraDuration] = gestures[accent]
  const arc = { dart: 24, direct: 66, steady: 105, bound: 82, glide: 115, soar: 155 }[flight]
  // After the downstroke, hold the outstretched wing through the glide.
  const hold = { glide: 9, soar: 22, bound: 4 }[flight] ?? 0
  const beats = Array.from({ length: wingFrames }, (_, i) => i)
  beats.splice(5, 0, ...Array(hold).fill(4))
  const ripple = flight === 'bound' ? 15 : flight === 'glide' ? 5 : 0
  const cycles = { still: 0, stalk: 1, run: 2, hop: 1, rock: 1, waddle: 2, strut: 2, stride: 2 }[gait]
  // Cumulative travel at the four frame boundaries. Feet stay planted
  // between hops. A stalking bird commits its weight in two slow steps.
  const track = {
    hop: [0, 0, 6, 6, 12], stalk: [0, 0, 4, 4, 8], rock: [0, 1, 5, 6, 10],
    waddle: [0, 2, 5, 7, 10], run: [0, 4, 8, 12, 16], still: [0, 0, 0, 0, 0],
  }[gait] ?? [0, 3, 6, 9, 12]
  return { flight, gait, accent, stride, flap, speed, perchMin, perchMax, arc, beats, ripple,
    cycles, track, extraTitle, extraZh, extraDuration }
}

export function extraPoses(i, accent) {
  return Array.from({ length: 24 }, (_, j) => {
    const t = j / 23
    const pulse = (a, z) => t > a && t < z ? Math.sin(Math.PI * (t - a) / (z - a)) ** 2 : 0
    const hold = Math.min(1, t * 5, (1 - t) * 4)
    const one = pulse(0, .47), two = pulse(.48, 1)
    const round = Math.round
    switch (accent) {
      case 'listen':
        return sprite(i, { lean: round(2 * hold), nod: round(2 * hold - two), blink: j === 17 })
      case 'look':
        return sprite(i, { lean: round(2 * one - 2 * two), nod: round(2 * two), blink: j === 11 })
      case 'flick':
        return sprite(i, { tailLift: round(6 * one + 3 * two), lean: round(one), nod: round(two) })
      case 'peer':
        return sprite(i, { lean: round(2 * hold), nod: round(4 * hold - one), tailLift: round(3 * hold) })
      case 'pick':
        return sprite(i, { nod: round(5 * one + 3 * two), lean: round(2 * one + two), tailLift: round(4 * one) })
      case 'settle':
        return sprite(i, { nod: round(2 * hold), crouch: round(hold), blink: j > 6 && j < 18 })
      case 'sing':
        return sprite(i, { sing: round(3 * one + 2 * two), nod: -round(one + two), lean: -round(one) })
      default:
        throw Error(accent)
    }
  })
}
