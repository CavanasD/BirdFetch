import { nightHeron } from './night-heron.js'
import { wings } from './wings.js'
import { birds } from './species.js'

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
    raise = 0,
    jump = 0,
    gaze = 0,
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
  const wing = flight || raise ? wings(b, { poly, stroke, dot }, y, pose, raise) : null
  wing?.far()
  if (!flight) {
    for (const f of [-1, 1]) {
      if (tuck && f === -1) continue
      const foot = (wood ? 19 : 23) + f * (fisher ? 2 : 3)
      const reach = foot + (step === 1 ? 3 : step === 3 ? -2 : 0) * f
      const ground = 30 - hop - ((f === -1 && step === 1) || (f === 1 && step === 3) ? 2 : 0)
      stroke(foot, y + 2, reach, ground, leg)
      const feet = id === 'egret' ? 'ffcc45' : leg
      stroke(reach - 1, ground, reach + 3, ground, feet)
      if (duck || raptor || owl) stroke(reach, ground - 1, reach + 2, ground - 1, feet)
    }
  } else if (heron || shore) {
    stroke(3, 21, 16, 19, leg)
    stroke(1, 22, 7, 22, leg)
  }
  if (id === 'night-heron') {
    nightHeron(
      b,
      { dot, stroke, poly, oval },
      { stretch, turn, nod, blink, lean, crouch, tailLift, flight },
    )
    wing?.near()
    return img
  }
  const tail = flight ? y - 1 : y - tailLift + (long ? 6 : id === 'blackbird' ? -3 : duck ? -4 : 4)
  const tipX = woodcock ? 1 : cormorant ? 1 : fisher ? 9 : wood || heron || duck || king || owl ? 7 : 1
  const tailColor =
    id === 'redstart' ? 'e87936' : id === 'blue-magpie' || id === 'azure-magpie' ? back : dark
  if (fan) {
    for (let f = -2; f <= 2; f++) {
      const t = tail + 1 + Math.round((f * fan) / 2)
      const u = 1 + Math.abs(f)
      stroke(u, t, 19, y, back)
      stroke(u, t + 1, 19, y + 1, dark)
      stroke(u, t, u + 2, t, glint)
    }
  } else if (fork || id === 'kite') {
    const depth = id === 'kite' ? 4 : id === 'swift' ? 6 : 12
    const outer = id === 'swift' ? 3 : 6
    poly(
      id === 'tern' ? light : dark,
      [0, y - outer],
      [19, y - 2],
      [20, y + 3],
      [1, y + outer + 2],
      [depth, y + 1],
    )
  } else {
    poly(tailColor, [tipX, tail], [21, y - 4], [21, y + 2], [tipX + 2, tail + 4])
    stroke(tipX, tail, 18, y - 3, light)
    if (id === 'wagtail') stroke(3, tail + 3, 19, y + 1, white)
    if (shape === 'dove' || long) stroke(2, tail, 4, tail + 3, glint)
  }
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
    } else oval(x - 2, head + 6, heron ? 4 : 6, 7, neck)
    if (id === 'grey-heron') bars(x - 2, head + 5, dark)
    if (id === 'mallard' || id === 'pheasant') stroke(x - 7, head + 6, x + 2, head + 6, white)
    if (id === 'egret' || id === 'grey-heron') {
      stroke(x - 8, head - 2, x - 18, head - 4, id === 'grey-heron' ? dark : glint)
      stroke(x - 6, head - 3, x - 15, head - 6, id === 'grey-heron' ? dark : glint)
    }
  }
  if (snipe && !flight) oval(20, y + 1, 11, 6, belly)
  if (owl && !flight) {
    oval(22, 19, 10, 10, belly)
    bars(19, 19, dark, 4)
    oval(14, 20, 4, 7, back)
    oval(30, 20, 4, 7, back)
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
    const drop = flight ? 2 : dip ? 29 - head : (snipe ? 6 : 9) + bob
    stroke(x + 4, head + 1, 46, head + drop, bill)
    stroke(x + 4, head + 2, 46, head + drop + 1, '7c4935')
    stroke(44, head + drop, 46, head + drop + 1, dark)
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
    const tip = Math.min(47, x + len)
    const dy = fisher ? 2 + gaze : shape === 'hoopoe' ? 6 : 2
    if (fisher) {
      poly(bill, [x + 4, head], [tip, head + dy], [x + 5, head + 4])
      stroke(x + 5, head, tip, head + dy, '8295a7')
      stroke(x + 5, head + 3, tip, head + dy, '202738')
    } else {
      poly(bill, [x + 5, head], [tip, head + dy], [duck ? tip : x + 6, head + 4], [x + 5, head + 4])
      stroke(x + 6, head, tip, head + dy, id === 'blackbird' ? 'ffe185' : bill)
    }
    if (sing) {
      stroke(x + 7, head + 2, tip, head + dy, black)
      stroke(x + 6, head + 3, tip - 1, head + dy + sing, bill)
    }
    if (raptor || cormorant) {
      stroke(tip, head + dy, tip - 1, head + 5, bill)
      stroke(x + 6, head + 1, x + 7, head + 2, leg)
    }
    if (id === 'spotbill' || id === 'moorhen') stroke(tip - 2, head + 2, tip, head + 2, 'ffda44')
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
    case 'sparrow':
      oval(x - 2, head + 2, 2, 2, black)
      oval(x + 3, head + 5, 2, 2, black)
      break
    case 'bulbul':
      oval(x - 5, head - 2, 3, 3, white)
      break
    case 'white-eye':
      oval(x + 3, head, 3, 3, white)
      oval(x + 2, head + 5, 4, 2, 'f2d53f')
      break
    case 'hwamei':
      stroke(x - 7, head - 2, x + 2, head, white)
      break
    case 'myna':
      poly(
        dark,
        [x, head - 4],
        [x + 3, head - 9],
        [x + 4, head - 5],
        [x + 7, head - 7],
        [x + 5, head - 2],
      )
      break
    case 'long-tailed-tit':
      oval(x + 2, head, 5, 5, white)
      break
    case 'magpie-robin':
    case 'magpie':
      oval(x - 3, head + 6, 6, 4, dark)
      break
    case 'bluetail':
      oval(x - 2, head + 6, 4, 4, 'fa8725')
      stroke(x - 3, head - 2, x + 4, head - 3, white)
      break
    case 'redstart':
      oval(x, head - 4, 6, 3, light)
      break
    case 'oriole':
    case 'shrike':
    case 'plover':
    case 'spotbill':
      stroke(x - 7, head, x + 6, head, black)
      stroke(x - 6, head + 1, x + 5, head + 1, black)
      break
    case 'kestrel':
      stroke(x + 3, head, x + 2, head + 5, black)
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
      dot(Math.min(47, x + 15), head + 2, black)
      break
    case 'swallow':
      oval(x + 2, head + 3, 4, 3, 'b64428')
      break
    case 'coot':
    case 'moorhen':
      oval(x + 5, head - 1, 2, 4, bill)
      if (id === 'moorhen') stroke(12, y + 5, 20, y + 4, white)
      break
    case 'mandarin':
      stroke(x - 9, head + 2, x + 4, head - 3, white)
      oval(x - 1, head + 4, 4, 3, 'e68a32')
      break
    case 'cormorant':
      oval(x + 3, head + 4, 3, 2, 'f5b949')
      break
    case 'hoopoe':
      for (let j = 0; j < 7; j++) {
        const u = x - 15 + j * 2,
          v = head - 2 - Math.round((Math.min(j, 4) * crest) / 3)
        stroke(x, head - 2, u, v, belly)
        stroke(u, v, u + 2, v + 1, dark)
      }
      break
  }
  if (owl && !flight) {
    if (id === 'eagle-owl')
      for (const f of [-1, 1]) poly(dark, [x + f * 10, 1], [x + f * 4, head - 5], [x + f * 8, head])
    oval(x, head, 10, 7, back)
    for (const f of [-1, 1]) oval(x + f * 4, head, 4, 4, light)
    poly(bill, [x - 1, head + 2], [x + 1, head + 2], [x, head + 6])
  }
  for (const off of owl && !flight ? [-4, 4] : [wood ? -2 : 3]) {
    const ex = x + off,
      ey = head - (wood ? 1 : 0)
    if (blink) stroke(ex - 1, ey + 1, ex + 1, ey + 1, id === 'blackbird' ? light : black)
    else {
      oval(ex, ey, owl || id === 'pheasant' ? 3 : 2, owl ? 3 : 2, b.eye)
      if (wood || owl) {
        stroke(ex - 1, ey - 1, ex + 1, ey - 1, black)
        stroke(ex - 1, ey, ex + 1, ey, black)
        stroke(ex - 1, ey + 1, ex + 1, ey + 1, black)
      } else oval(ex, ey, 1, 1, black)
      dot(ex + 1, ey - 1, glint)
    }
  }
  if (!flight && !owl && !raise) {
    const wx = cx - 3
    // Tapered folded primaries under two overlapping rows of coverts.
    const tip = wx - (tiny || fisher ? 10 : wood ? 11 : 13)
    const shoulder = wx + (tiny ? 6 : 8)
    poly(dark, [tip, y + 5], [wx - 6, y - 4], [shoulder, y - 2], [wx + 2, y + 4], [wx - 5, y + 5])
    poly(
      back,
      [tip, y + 4],
      [wx - 6, y - 5],
      [wx + 3, y - 6],
      [shoulder, y - 1],
      [wx + 1, y + 3],
      [wx - 6, y + 4],
    )
    stroke(tip, y + 4, wx - 2, y, light)
    stroke(tip + 4, y + 4, wx + 1, y + 1, dark)
    oval(wx + 1, y - 2, tiny ? 6 : 7, 4, back)
    stroke(wx - 6, y - 4, wx - 2, y - 6, light)
    stroke(wx - 2, y - 6, wx + 3, y - 6, light)
    stroke(wx + 3, y - 6, shoulder - 1, y - 4, light)
    for (let j = 0; j < 3; j++) {
      stroke(wx - 5 + 3 * j, y + 1, wx - 4 + 3 * j, y + 1, dark)
      stroke(wx - 4 + 3 * j, y + 1, wx - 3 + 3 * j, y, dark)
    }
    if (fisher) {
      for (let j = 0; j < 4; j++) {
        dot(wx - 4 + 3 * j, y - 2, light)
        dot(wx - 5 + 3 * j, y, light)
      }
      stroke(wx - 8, y + 3, wx - 3, y + 2, '0baecb')
    }
    if (wood) {
      for (let j = 0; j < 5; j++) {
        const sx = wx - 8 + j * 3
        stroke(sx, y - 3, sx + 4, y + 2, j % 2 ? dark : light)
        stroke(sx, y, sx + 2, y + 2, dark)
        dot(sx + 3, y - 2, glint)
      }
      if (id === 'snipe') stroke(wx - 10, y - 2, wx + 4, y - 5, glint)
    }
    if (
      [
        'kestrel',
        'kite',
        'turtle-dove',
        'spotted-dove',
        'pheasant',
        'sandpiper',
        'spotbill',
        'sparrow',
      ].includes(id)
    )
      bars(wx - 4, y - 4, dark, 2)
    if (id === 'munia') bars(wx + 5, y + 1, back)
    if (
      [
        'magpie-robin',
        'magpie',
        'redstart',
        'myna',
        'woodpecker',
        'tit',
        'yellow-tit',
        'starling',
        'shrike',
      ].includes(id)
    )
      stroke(wx - 5, y - 3, wx + 4, y, white)
    if (['pigeon', 'hoopoe', 'woodpecker'].includes(id))
      for (let j = 0; j < 2; j++) {
        stroke(wx - 9 + j * 5, y - 3, wx - 4 + j * 5, y + 3, id === 'pigeon' ? dark : glint)
        stroke(wx - 8 + j * 5, y - 3, wx - 3 + j * 5, y + 3, id === 'pigeon' ? dark : glint)
      }
    if (id === 'greenfinch' || id === 'oriole') stroke(wx - 8, y + 1, wx + 3, y - 3, 'ffdf26')
    if (id === 'spotted-dove') {
      oval(x - 5, head + 5, 3, 3, dark)
      for (const [a, c] of [
        [-7, 4],
        [-4, 4],
        [-6, 6],
        [-3, 6],
        [-5, 3],
      ])
        dot(x + a, head + c, glint)
    }
    if (id === 'mandarin') poly('ee892c', [7, 8], [18, 14], [15, 21], [11, 18])
    if (id === 'mallard' || id === 'spotbill') stroke(12, y + 1, 21, y + 1, '434fa5')
    if (id === 'plover') {
      stroke(26, y + 5, 32, y, black)
      stroke(27, y + 5, 33, y, black)
    }
    if (id === 'swift') poly(back, [2, y + 7], [18, y - 4], [24, y - 4], [19, y + 2])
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
