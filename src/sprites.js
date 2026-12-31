import { nightHeron } from './night-heron.js'
import { wings } from './wings.js'
import { birds } from './species.js'
import { paintNew } from './additions.js'
import { tailFeathers, foldedWing } from './plumage.js'

// Coordinates are source pixels. The feet touch row 30 in every resting pose.
export function sprite(
  i,
  {
    flight = false,
    pose = 0,
    step = 0,
    blink = false,
    dip = false,
    bob = 0,
    tailLift = 0,
    puff = 0,
    fan = 0,
    heart = null,
    nod = 0,
    lean = 0,
    tuck = false,
    sing = 0,
    crest = 0,
    sail = 0,
    raise = 0,
    jump = 0,
    gaze = 0,
    pitch = 0,
    crouch = 0,
    stretch = 0,
    turn = 0,
  } = {},
) {
  const b = birds[i]
  const { id, shape } = b
  const tiny = ['song', 'finch', 'fork'].includes(shape)
  const extra = stretch ? 32 : 0
  const img = Array.from({ length: 32 + extra }, () => Array(48).fill(null))
  const { back, light, belly, dark, bill, leg } = b
  const glint = 'fffbe7',
    black = '111522'
  const dot = (x, y, c) => {
    y += extra
    if (img[y] && x >= 0 && x < 48) img[y][x] = c
  }
  function stroke(x, y, u, v, c) {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let j = 0; j <= n; j++)
      dot(Math.round(x + ((u - x) * j) / n), Math.round(y + ((v - y) * j) / n), c)
  }
  function oval(x, y, a, h, c) {
    for (let j = -h; j <= h; j++) {
      const d = Math.round(a * Math.sqrt(1 - (j / h) ** 2))
      stroke(x - d, y + j, x + d, y + j, c)
    }
  }
  function poly(c, ...points) {
    for (let y = -extra; y < 32; y++) {
      const xs = []
      for (let j = 0; j < points.length; j++) {
        const [x1, y1] = points[j],
          [x2, y2] = points[(j + 1) % points.length]
        if (y1 > y !== y2 > y) xs.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)))
      }
      xs.sort((a, b) => a - b)
      for (let j = 0; j < xs.length; j += 2) stroke(xs[j], y, xs[j + 1], y, c)
    }
  }
  const fisher = id === 'kingfisher'
  const woodcock = id === 'woodcock'
  const snipe = id === 'snipe',
    rail = id === 'coot' || id === 'moorhen',
    cormorant = id === 'cormorant'
  const wood = shape === 'woodcock',
    shore = shape === 'shore',
    heron = shape === 'heron'
  const duck = shape === 'duck' && !rail,
    long = shape === 'longtail',
    owl = shape === 'owl',
    fork = shape === 'fork'
  const raptor = shape === 'raptor',
    finch = shape === 'finch',
    king = shape === 'king'
  const hop = jump + ((tiny || id === 'blackbird') && step % 2 ? 2 : 0)
  // A woodcock takes short, rocking steps, keeping its bill pointed down.
  const y = flight
    ? 17
    : fisher
      ? 20 + crouch
      : crouch +
        (duck
          ? 21
          : rail
            ? 17
            : shore
              ? 15
              : wood
                ? (snipe ? 15 : 18) + bob
                : cormorant
                  ? 19
                  : heron
                    ? 15
                    : tiny
                      ? 20
                      : 18) -
        hop
  const x =
    lean +
    (fisher
      ? flight
        ? 29
        : 26 + Math.round(gaze / 4)
      : wood
        ? (woodcock && !flight ? 27 : 25) + (bob === 1 ? 1 : 0)
        : heron || king || shape === 'hoopoe'
          ? 29
          : long
            ? 33
            : owl
              ? 23
              : 31) +
    (flight && wood ? 6 : flight && !heron && !king ? 2 : 0)
  const head = flight
    ? 14
    : fisher
      ? 10 + Math.round(gaze / 4) + nod
      : (owl ? 10 : heron ? 7 : wood ? (snipe ? 8 : 11) : duck ? 12 : tiny ? 12 : 9) -
        hop +
        (dip ? 2 : 0) +
        bob +
        nod
  const white = 'f4f3ee',
    scarlet = 'eb473f'
  function bars(cx, cy, c, rows = 3) {
    for (let j = 0; j < rows; j++)
      for (let k = 0; k < 3; k++) stroke(cx + 3 * k, cy + 2 * j, cx + 3 * k + 1, cy + 2 * j + 1, c)
  }
  const pen = { dot, stroke, oval, poly, bars, white, black, glint }
  const wing = flight || raise ? wings(b, pen, y, pose, raise) : null
  wing?.far()
  if (!flight && id !== 'grebe') {
    for (const f of [-1, 1]) {
      if (tuck && f === -1) {
        if (id === 'egret') {
          // The far ankle folds backwards as the yellow toes swing forward.
          stroke(20, y + 3, 16, y + 8, leg)
          stroke(16, y + 8, 20, y + 10, leg)
          stroke(20, y + 10, 24, y + 10, 'ffcc45')
          stroke(20, y + 10, 23, y + 12, 'ffcc45')
        }
        continue
      }
      const foot = (wood ? 19 : 23) + f * (fisher ? 2 : 3)
      const reach = foot + (step === 1 ? 3 : step === 3 ? -2 : 0) * f
      const ground = 30 - hop - ((f === -1 && step === 1) || (f === 1 && step === 3) ? 2 : 0)
      stroke(foot, y + 2, reach, ground, leg)
      const feet = id === 'egret' ? 'ffcc45' : leg
      stroke(reach - 1, ground, reach + (rail ? 5 : 3), ground, feet)
      if (rail) {
        stroke(reach, ground, reach - 3, ground - 1, feet)
        if (id === 'coot') stroke(reach + 2, ground - 1, reach + 4, ground - 1, 'b2bfa4')
      }
      if (duck || raptor || owl) stroke(reach, ground - 1, reach + 2, ground - 1, feet)
    }
  } else if (heron || shore) {
    const heel = id === 'night-heron' ? 7 : 3
    stroke(heel, 21, 16, 19, leg)
    stroke(heel - 2, 22, heel + 4, 22, id === 'egret' ? 'ffcc45' : leg)
  }
  if (paintNew(b, pen, {
    x, y, head, flight, pose, step, blink, dip, bob, tailLift, puff, fan, nod, lean,
    tuck, sing, crest, raise, jump, gaze, crouch, turn,
  })) {
    wing?.near()
    return img
  }
  if (id === 'night-heron') {
    nightHeron(b, pen, { stretch, turn, nod, blink, lean, crouch, tailLift, flight })
    wing?.near()
    return img
  }
  tailFeathers(b, pen, { y, flight, tailLift, fan, duck })
  const cx = fisher && !flight ? 23 : wood ? 18 : long ? 26 : 22
  const r = fisher && !flight ? 10 : wood ? (snipe ? 12 : 14) : tiny ? 10 : long ? 10 : duck ? 15 : 12
  if (woodcock && !flight) {
    // A continuous sloping back, a broad breast and a short projecting tail.
    poly(
      back,
      [2, y + 3],
      [9, y - 5],
      [17, y - 6],
      [23, y - 6],
      [27, y - 4],
      [32, y + 1],
      [30, y + 5],
      [24, y + 9],
      [13, y + 8],
      [7, y + 5],
    )
    poly(belly, [8, y + 3], [21, y - 6], [28, y - 5], [32, y], [31, y + 5], [24, y + 9], [14, y + 8])
    stroke(7, y - 2, 14, y - 6, light)
    stroke(14, y - 6, 21, y - 6, light)
    for (let j = 0; j < 4; j++) stroke(24 - j, y + 2 + 2 * j, 31 - j, y + 1 + 2 * j, '985834')
  } else {
    oval(cx, y, r, flight ? 6 : 7, light)
    oval(cx + 1, y + 1, r - 1, flight ? 5 : 7, belly)
    oval(cx + 5, y - 2, wood ? 6 : 8, wood ? 5 : 7, belly)
  }
  if (fisher) {
    oval(x - 1, head + 5, 7, 5, belly)
    if (flight) poly(back, [10, 17], [18, 11], [25, 10], [28, 16], [21, 18])
    oval(x + 3, head + 5, 4, 3, white)
    stroke(cx - 10, y - 2, cx - 5, y - 6, light)
  }
  if (heron || duck || rail || id === 'pheasant') {
    const neck = id === 'pond-heron' || id === 'mallard' ? dark : belly
    if (cormorant) {
      poly(belly, [x - 5, head + 2], [x + 3, head + 2], [x + 1, y + 3], [x - 9, y + 3])
      stroke(x - 5, head + 3, x - 8, y, back)
    } else oval(x - 2, Math.min(y - 1, head + 6), heron ? 4 : 6, 7, neck)
    if (id === 'grey-heron') bars(x - 2, Math.min(y - 2, head + 5), dark)
    if (id === 'pond-heron') stroke(14, y - 6, x - 2, head + 3, '653c45')
    if (id === 'mallard') oval(31, y - 1, 6, 5, '894537')
    if (id === 'mandarin') {
      oval(31, y - 1, 6, 5, '5f3961')
      stroke(27, y - 5, 29, y + 2, white)
      stroke(25, y - 4, 27, y + 2, '24253a')
    }
    if (id === 'mallard' || id === 'pheasant') {
      const collar = Math.min(y - 1, head + 6)
      stroke(x - 7, collar - 1, x - 2, collar + 1, white)
      stroke(x - 2, collar + 1, x + 4, collar, white)
    }
    if (id === 'egret' || id === 'grey-heron') {
      stroke(x - 4, head - 2, x - 18, head - 4, id === 'grey-heron' ? dark : glint)
      stroke(x - 4, head - 3, x - 15, head - 6, id === 'grey-heron' ? dark : glint)
    }
  }
  if (snipe && !flight) oval(20, y + 1, 11, 6, belly)
  if (owl && !flight) {
    oval(22, 19, 10, 10, belly)
    bars(19, 19, dark, 4)
    oval(14, 20, 4, 7, back)
    oval(30, 20, 4, 7, back)
    for (const side of [-1, 1]) {
      const edge = 22 + side * 8
      for (let j = 0; j < 3; j++) {
        const spot = edge + (j % 2) * side
        stroke(spot, 18 + j * 3, spot + side, 18 + j * 3, id === 'owlet' ? glint : light)
        if (id === 'eagle-owl') stroke(spot - side, 19 + j * 3, spot + side, 20 + j * 3, dark)
      }
    }
  }
  const crown = ['egret', 'gull', 'tern', 'pond-heron', 'oriole', 'shrike', 'kestrel'].includes(id)
    ? dark
    : light
  const face = [
    'egret',
    'grey-heron',
    'spotted-dove',
    'turtle-dove',
    'tern',
    'plover',
    'sandpiper',
    'woodcock',
    'snipe',
  ].includes(id)
    ? belly
    : dark
  if (puff) {
    oval(30, y, 6 + puff, 6 + puff, belly)
    stroke(31, y + 4 + puff, 34, y + 3 + puff, light)
  }
  if (!wood) {
    const radius = shore || fork || (heron && !cormorant) || raptor ? 6 : 7
    oval(x, head, radius, radius - 1, crown)
    stroke(x - 2, head - radius + 1, x + 2, head - radius + 1, crown)
    oval(x, head + 1, radius, radius - 2, face)
  }
  if (wood) {
    // Use a single, low crown. Leave a high rear eye clear of the wing.
    if (woodcock) {
      // 11 × 9 crown against a 30-pixel torso, including in the rocking poses.
      poly(
        belly,
        [x - 6, head + 4],
        [x - 3, head + 1],
        [x + 4, head + 1],
        [x + 3, head + 7],
        [x - 3, head + 8],
      )
      poly(
        light,
        [x - 5, head - 1],
        [x - 3, head - 4],
        [x + 2, head - 4],
        [x + 5, head - 1],
        [x + 5, head + 2],
        [x + 2, head + 5],
        [x - 4, head + 3],
      )
      for (const off of [-4, -1, 2]) {
        const cap = off === -4 ? -3 : -4
        stroke(x + off, head + cap, x + off + 1, head - 2, dark)
        dot(x + off + 1, head + cap, back)
      }
      stroke(x, head, x + 4, head + 1, dark)
      stroke(x - 2, head + 2, x + 1, head + 3, back)
      stroke(x - 5, head + 1, x - 4, head + 2, dark)
    } else {
      oval(x - 2, head + 4, 5, 4, belly)
      oval(x, head, 6, 5, light)
      stroke(x - 5, head - 3, x + 3, head - 4, dark)
      stroke(x - 6, head, x + 5, head + 1, dark)
      stroke(x - 5, head + 2, x + 3, head + 3, back)
    }
    const drop = flight ? 2 : dip ? 29 - head : Math.min(29 - head, (snipe ? 6 : 9) + bob + pitch)
    const tip = snipe ? 46 - Math.round(pitch / 2) : 46
    stroke(x + 4, head + 1, tip, head + drop, bill)
    stroke(x + 4, head + 2, tip, head + drop + 1, '7c4935')
    stroke(tip - 2, head + drop, tip, head + drop + 1, dark)
  } else if (!owl || flight) {
    const len = cormorant
      ? 14
      : rail
        ? 11
        : id === 'tern'
          ? 15
          : id === 'plover'
            ? 10
            : heron || king || shape === 'hoopoe'
              ? 18
              : shore || duck || shape === 'gull'
                ? 15
                : finch || raptor || tiny
                  ? 10
                  : 12
    const tip = Math.min(47, x + len - Math.round(Math.abs(pitch) * 0.4))
    const dy = fisher ? 2 + gaze : shape === 'hoopoe' ? 6 : 2 + pitch
    if (fisher) {
      poly(bill, [x + 4, head], [tip, head + dy], [x + 5, head + 4])
      stroke(x + 5, head, tip, head + dy, '8295a7')
      stroke(x + 5, head + 3, tip, head + dy, '202738')
    } else if (shape === 'hoopoe') {
      stroke(x + 5, head, tip - 6, head + 2, bill)
      stroke(x + 5, head + 1, tip - 6, head + 3, bill)
      stroke(tip - 6, head + 2, tip, head + dy, bill)
    } else {
      poly(bill, [x + 5, head], [tip, head + dy], [duck ? tip : x + 6, head + (duck ? dy + 2 : 4)], [x + 5, head + 4])
      stroke(x + 6, head, tip, head + dy, id === 'blackbird' ? 'ffe185' : bill)
      if (duck) stroke(x + 6, head + 3, tip, head + dy + 2, '935d46')
      if (finch) {
        stroke(x + 5, head - 1, tip, head + dy, bill)
        stroke(x + 5, head + 4, tip, head + dy, dark)
      }
    }
    if (sing) {
      stroke(x + 6, head + 2, tip - 1, head + dy + 1, black)
      stroke(x + 6, head + 3, tip - 1, head + dy + sing + 1, bill)
      stroke(x + 6, head, tip, head + dy, bill)
    }
    if (raptor || cormorant || id === 'shrike') {
      stroke(tip, head + dy, tip - 1, head + dy + 3, bill)
      stroke(x + 6, head + 1, x + 7, head + 2, leg)
    }
    if (id === 'spotbill' || id === 'moorhen') stroke(tip - 2, head + 2, tip, head + 2, 'ffda44')
    if (id === 'pond-heron') stroke(tip - 2, head + dy - Math.round(dy / 6), tip, head + dy, black)
    if (id === 'tern') dot(tip, head + dy, black)
  }
  if (id === 'grey-heron')
    poly(
      dark,
      [x - 8, head],
      [x - 5, head - 5],
      [x + 1, head - 6],
      [x + 6, head - 4],
      [x + 7, head],
      [x + 2, head - 1],
    )
  if (shape === 'dove') {
    if (id !== 'pigeon') stroke(x - 4, head - 4, x + 3, head - 5, id === 'spotted-dove' ? 'a3929b' : 'a59181')
    if (id === 'pigeon') stroke(x + 5, head, x + 7, head, white)
    oval(x - 5, head + 5, 4, 3, id === 'pigeon' ? '338373' : dark)
    if (id === 'pigeon') stroke(x - 6, head + 7, x - 2, head + 6, '9349a5')
    if (id === 'spotted-dove')
      for (const [a, c] of [
        [-7, 4],
        [-4, 4],
        [-6, 6],
        [-3, 6],
        [-5, 3],
      ])
        dot(x + a, head + c, glint)
    if (id === 'turtle-dove')
      for (let j = 0; j < 3; j++) stroke(x - 8 + 2 * j, head + 4, x - 7 + 2 * j, head + 6, 'b5d3df')
  }
  if (
    [
      'tit',
      'yellow-tit',
      'starling',
      'sparrow',
      'wagtail',
      'woodpecker',
      'long-tailed-tit',
      'kingfisher',
      'bulbul',
    ].includes(id)
  )
    oval(x - 1, head + 2, 5, 3, white)
  switch (id) {
    case 'blackbird':
      // Glossy midnight feathers never quite reach a uniform black.
      stroke(x - 3, head - 4, x + 2, head - 5, back)
      stroke(x - 2, head + 5, x + 3, head + 5, '263049')
      break
    case 'sparrow':
      oval(x - 2, head + 2, 2, 2, black)
      oval(x + 3, head + 5, 2, 2, black)
      break
    case 'bulbul':
      oval(x - 5, head - 2, 3, 3, white)
      stroke(x - 4, head + 1, x - 2, head + 3, black)
      stroke(x - 1, head - 4, x + 5, head - 3, dark)
      break
    case 'tit':
      poly(dark, [x - 3, head + 5], [x + 4, head + 4], [x + 1, y + 3], [x - 4, y + 7])
      break
    case 'yellow-tit':
      stroke(x - 5, head + 4, x + 3, head + 6, black)
      stroke(x - 7, head - 1, x - 6, head + 2, white)
      break
    case 'white-eye':
      oval(x + 3, head, 3, 3, white)
      oval(x + 2, head + 5, 4, 2, 'f2d53f')
      break
    case 'hwamei':
      stroke(x - 7, head - 2, x + 2, head, white)
      stroke(x - 7, head - 2, x - 4, head - 3, white)
      for (let k = -1; k <= 1; k++) stroke(x + k * 2, head + 4, x + k * 2 - 1, head + 6, back)
      break
    case 'myna':
      poly(
        dark,
        [x, head - 4],
        [x + 3, Math.max(1, head - 7 - Math.min(1, crest))],
        [x + 4, head - 5],
        [x + 7, head - 6],
        [x + 5, head - 2],
      )
      break
    case 'starling':
      stroke(x - 6, head, x - 4, head + 4, white)
      stroke(x - 1, head, x + 1, head + 3, back)
      stroke(x + 2, head + 5, x, head + 7, dark)
      break
    case 'long-tailed-tit':
      oval(x + 2, head, 5, 5, white)
      stroke(x - 7, head - 1, x, head - 4, black)
      stroke(x, head - 4, x + 3, head - 3, black)
      break
    case 'wagtail':
      stroke(x - 1, head - 3, x + 4, head - 4, white)
      poly(black, [x - 5, head + 5], [x + 5, head + 4], [x + 1, head + 9], [x - 5, head + 8])
      break
    case 'blue-magpie':
      stroke(x - 7, head - 2, x - 2, head - 5, white)
      stroke(x - 7, head - 1, x - 4, head - 2, white)
      oval(x - 2, head + 5, 6, 3, dark)
      break
    case 'azure-magpie':
      oval(x - 1, head + 5, 5, 2, white)
      stroke(x - 7, head - 2, x - 5, head + 3, dark)
      break
    case 'magpie-robin':
    case 'magpie':
      oval(x - 3, head + 6, 6, 4, dark)
      break
    case 'bluetail':
      oval(x, head + 4, 4, 2, white)
      oval(cx + 6, y + 3, 4, 3, 'fa8725')
      stroke(x - 3, head - 2, x + 4, head - 3, white)
      break
    case 'redstart':
      oval(x, head - 4, 6, 3, light)
      stroke(x - 5, head - 1, x - 4, head + 3, light)
      break
    case 'greenfinch':
      oval(x - 1, head - 3, 5, 3, '878885')
      stroke(x - 3, head + 4, x + 2, head + 3, back)
      break
    case 'munia':
      stroke(x + 6, head + 1, x + 9, head + 2, '9aa3b0')
      break
    case 'pheasant':
      oval(x + 1, head, 5, 3, scarlet)
      stroke(x - 5, head - 3, x - 8, head - 7, dark)
      break
    case 'sandpiper':
      stroke(x - 5, head - 2, x + 5, head - 2, white)
      stroke(x - 5, head + 1, x + 5, head, dark)
      break
    case 'oriole':
    case 'shrike':
    case 'plover':
    case 'spotbill':
      if (id === 'spotbill') {
        oval(x, head + 1, 6, 4, belly)
        stroke(x - 5, head + 3, x, head + 3, dark)
      }
      if (id === 'plover') stroke(x - 2, head - 3, x + 5, head - 3, white)
      if (id === 'shrike') oval(x, head + 4, 5, 2, white)
      stroke(x - 7, head, x + 6, head, black)
      stroke(x - 6, head + 1, x + 5, head + 1, black)
      break
    case 'kestrel':
      oval(x, head + 4, 4, 2, 'fee8be')
      stroke(x + 3, head, x + 2, head + 5, black)
      break
    case 'kite':
      stroke(x - 4, head, x + 3, head + 1, '422d28')
      stroke(x - 5, head - 3, x + 1, head - 4, light)
      break
    case 'kingfisher':
      poly(
        back,
        [x - 11, head - 2],
        [x - 4, head - 6],
        [x + 4, head - 5],
        [x + 6, head - 2],
        [x - 6, head + 1],
      )
      stroke(x - 9, head - 2, x - 1, head - 6, light)
      for (let j = 0; j < 4; j++)
        stroke(x - 6 + j * 3, head - 2 - (j % 2), x - 5 + j * 3, head - 3 - (j % 2), light)
      oval(x - 2, head + 2, 4, 2, 'e5762c')
      stroke(x - 7, head + 2, x - 5, head + 4, white)
      stroke(x - 6, head, x + 5, head, dark)
      break
    case 'woodpecker':
      oval(x - 6, head - 3, 3, 2, scarlet)
      stroke(x - 2, head + 1, x + 2, head + 6, dark)
      oval(16, y + 5, 5, 2, scarlet)
      break
    case 'gull':
      stroke(x, head - 2, x + 3, head - 3, white)
      stroke(x + 1, head + 2, x + 3, head + 3, white)
      break
    case 'tern':
      poly(
        dark,
        [x - 7, head],
        [x - 4, head - 4],
        [x + 3, head - 5],
        [x + 6, head - 1],
        [x + 4, head + 1],
      )
      break
    case 'swallow':
      oval(x + 2, head + 3, 4, 3, 'b64428')
      stroke(x + 3, head - 3, x + 5, head - 2, 'c76240')
      stroke(x - 4, head + 5, x + 3, head + 7, dark)
      break
    case 'swift':
      oval(x + 2, head + 4, 3, 2, 'c5b8af')
      break
    case 'coot':
    case 'moorhen':
      oval(x + 5, head - 1, 2, 4, bill)
      if (id === 'moorhen') stroke(12, y + 5, 20, y + 4, white)
      break
    case 'mandarin':
      poly('723940', [x - 11, head + 4], [x - 5, head - 4], [x + 3, head - 5], [x - 3, head + 3])
      stroke(x - 9, head + 2, x + 4, head - 3, white)
      stroke(x - 10, head + 3, x + 4, head - 2, white)
      oval(x - 1, head + 4, 4, 3, 'e68a32')
      stroke(x - 4, head + 6, x, head + 3, 'ffca62')
      break
    case 'cormorant':
      oval(x + 2, head + 4, 5, 3, white)
      oval(x + 3, head + 4, 3, 2, 'f5b949')
      break
    case 'hoopoe':
      for (let j = 0; j < 7; j++) {
        // The rear feathers rotate through a smaller arc than the front ones.
        const u = x - 16 + j * 2 + Math.round(j * crest / 5)
        const v = head - 3 - Math.round((head - 4) * (crest / 5) * Math.min(1, (j + 1) / 5))
        stroke(x - 2, head - 2, u, v, belly)
        stroke(x - 1, head - 2, u + 1, v, belly)
        if (crest > 1 || j < 2) {
          stroke(u, v, u + 1, v, black)
          if (crest > 2) dot(u + 1, v + 1, glint)
        }
      }
      break
  }
  if (owl && !flight) {
    if (id === 'eagle-owl')
      for (const f of [-1, 1]) poly(dark, [x + f * 10, head - 9], [x + f * 4, head - 5], [x + f * 8, head])
    oval(x, head, 10, 7, back)
    for (const f of [-1, 1]) {
      oval(x + f * 4, head, 4, 4, light)
      const brow = id === 'owlet' ? glint : dark
      stroke(x, head - 2, x + f * 8, head - 4, brow)
      stroke(x + f * 3, head - 4, x + f * 8, head - 5, brow)
      stroke(x + f * 4, head + 5, x + f * 8, head + 2, dark)
    }
    poly(bill, [x - 1, head + 2], [x + 1, head + 2], [x, head + 6])
  }
  for (const off of owl && !flight ? [-4, 4] : [wood ? -2 : 3]) {
    const ex = x + off,
      ey = head - (wood ? 1 : 0)
    if (blink) stroke(ex - 1, ey + 1, ex + 1, ey + 1, id === 'blackbird' ? light : black)
    else {
      oval(ex, ey, owl || id === 'pheasant' ? 3 : 2, owl ? 3 : 2, b.eye)
      const pupil = ex + (owl && !flight ? Math.sign(lean) : 0)
      if (wood || owl) {
        for (let v = -1; v <= 1; v++) stroke(pupil - 1, ey + v, pupil + 1, ey + v, black)
      } else oval(pupil, ey, 1, 1, black)
      dot(pupil + 1, ey - 1, glint)
    }
  }
  if (!flight && !owl && !raise) {
    foldedWing(b, pen, { cx, y, x, head, tiny, sail })
  } else {
    wing?.near()
  }
  if (heart !== null) {
    const pattern =
      heart < 0.12 || heart > 0.84
        ? ['.#.#.', '#####', '.###.', '..#..']
        : ['.##.##.', '#*#####', '#######', '.#####.', '..###..', '...#...']
    const top = Math.round(6 - 6 * heart)
    const left = 12 - Math.floor(pattern[0].length / 2)
    pattern.forEach((line, r) =>
      [...line].forEach((c, col) => {
        if (c !== '.') dot(left + col, top + r, c === '*' ? 'ffe7e9' : r > 2 ? 'ed5772' : 'ff8d9b')
      }),
    )
  }
  return img
}
