const ink = '1a2131'
const white = 'fffaf0'
const red = 'f14136'
const gold = 'ffcd36'

// Long feathers pivot at the rump. Stagger the two narrow streamers of a
// paradise-flycatcher so they trail the body instead of moving as one triangle.
function tail(b, { stroke, dot, poly }, s, cx, y) {
  const { id, back, dark, light } = b
  const { tailLift, flight } = s
  const base = cx - 5
  const end = y + (flight ? -1 : 4 - tailLift)
  if (id === 'paradise') {
    const kink = Math.round(tailLift / 3)
    poly(back, [10, end], [base, y - 4], [cx, y + 1], [10, end + 3])
    for (const off of [0, 3]) {
      const yy = end + off
      stroke(base, y, 11, yy - 1, back)
      stroke(11, yy - 1, 5, yy + 2 + kink, back)
      stroke(5, yy + 2 + kink, 1 + off, yy + 1 + kink, back)
      stroke(11, yy - 2, 5, yy + 1 + kink, light)
    }
    return
  }
  if (id === 'golden-pheasant') {
    const tip = end + (flight ? 0 : 2)
    poly('703e39', [1, tip], [base, y - 5], [cx, y + 2], [2, tip + 4])
    for (let x = 2; x < base; x += 3) {
      const h = Math.round(tip + ((y - 4 - tip) * (x - 1)) / (base - 1))
      stroke(x, h, x + 2, h + 3, 'e1a15f')
      dot(x, h + 2, ink)
      dot(x + 1, h + 4, ink)
    }
    return
  }
  if (id === 'bee-eater') {
    const blue = '256aba'
    poly(blue, [9, end - 1], [cx, y - 4], [cx, y + 1], [9, end + 4])
    stroke(1, end + 1, base, y - 2, blue)
    stroke(2, end + 3, base, y + 1, blue)
    stroke(5, end + 1, base, y - 1, light)
    return
  }
  const tip = id === 'capped-kingfisher' || id === 'nuthatch' ? 9 : id === 'leiothrix' ? 7 : 2
  const color = id === 'parrotbill' || id === 'capped-kingfisher' ? back : dark
  poly(color, [tip, end], [base, y - 4], [cx, y + 1], [tip + 2, end + 5])
  stroke(tip, end, base, y - 4, light)
  if (id === 'whiskered-bulbul' || id === 'waxwing') {
    for (const k of [0, 1]) stroke(tip + k, end, tip + 2 + k, end + 4, id === 'waxwing' ? gold : white)
  }
  if (id === 'leiothrix') {
    stroke(tip, end, tip - 2, end - 1, dark)
    stroke(tip + 2, end + 4, tip, end + 5, dark)
  }
  if (id === 'parrotbill') stroke(3, end + 1, base, y - 2, '754941')
}

function wing(b, { stroke, dot, poly, oval }, cx, y) {
  const { id, back, light, dark } = b
  const x = cx - 3
  const edge = id === 'paradise' ? x - 8 : x - 11
  poly(dark, [edge, y + 4], [x - 5, y - 4], [x + 6, y - 3], [x + 3, y + 2], [edge + 4, y + 5])
  poly(back, [edge, y + 3], [x - 4, y - 5], [x + 4, y - 4], [x + 6, y], [x, y + 3])
  oval(x, y - 2, 6, 3, back)
  stroke(x - 6, y - 3, x - 2, y - 5, light)
  stroke(x - 2, y - 5, x + 3, y - 5, light)
  stroke(edge + 2, y + 3, x - 1, y, light)
  stroke(edge + 5, y + 3, x + 1, y + 1, dark)
  switch (id) {
    case 'jay':
      poly(ink, [edge, y + 4], [x - 3, y - 3], [x + 6, y - 1], [x + 1, y + 3])
      stroke(x - 9, y + 3, x - 5, y, white)
      stroke(x - 8, y + 3, x - 4, y, white)
      for (let k = 0; k < 4; k++) {
        const a = x - 3 + 2 * k
        stroke(a, y - 3, a + 1, y + 1, '359beb')
        stroke(a, y - 3, a + 1, y - 3, '87d7ff')
        dot(a + 1, y + 2, '82d4f8')
      }
      break
    case 'waxwing':
      for (const k of [-6, -2]) {
        stroke(x + k, y - 2, x + k + 1, y, white)
        stroke(x + k + 1, y - 2, x + k + 2, y, white)
      }
      for (const k of [-5, -2, 1]) {
        stroke(x + k, y + 1, x + k + 1, y + 2, red)
        dot(x + k + 1, y + 1, 'ff8775')
      }
      stroke(edge, y + 4, x - 6, y + 3, gold)
      break
    case 'leiothrix':
      poly(dark, [x - 10, y + 3], [x - 3, y - 3], [x + 3, y], [x - 4, y + 4])
      stroke(x - 9, y + 3, x - 2, y - 2, gold)
      stroke(x - 4, y, x - 2, y + 2, red)
      stroke(x - 3, y - 1, x - 1, y + 1, red)
      oval(x + 2, y - 1, 2, 1, gold)
      break
    case 'golden-pheasant':
      poly('264a96', [edge, y + 3], [x - 5, y - 2], [x + 3, y + 1], [x, y + 4])
      for (const k of [-5, -2, 1]) stroke(x + k, y - 4, x + k + 1, y - 2, '53ab76')
      break
    case 'capped-kingfisher':
      oval(x + 2, y - 2, 5, 3, dark)
      stroke(x - 8, y + 1, x - 3, y - 4, light)
      stroke(x - 6, y + 2, x - 1, y - 1, '4760dd')
      break
    case 'bee-eater':
      stroke(x - 4, y - 4, x + 4, y - 4, dark)
      stroke(x - 8, y + 1, x - 2, y - 2, light)
      break
    default:
      for (const k of [-4, -1, 2]) stroke(x + k, y, x + k + 1, y - 1, light)
  }
}

export function percher(b, pen, s) {
  const { stroke, dot, poly, oval, eye } = pen
  const { id, dark, belly, back, light, bill } = b
  const { flight, raise, puff, gaze, sing, fan, crest } = s
  const fisher = id === 'capped-kingfisher'
  const bee = id === 'bee-eater'
  const paradise = id === 'paradise'
  const nut = id === 'nuthatch'
  const golden = id === 'golden-pheasant'
  const cx = flight ? 22 : golden ? 26 : paradise || bee ? 25 : 23
  const y = s.y + (!flight && fisher ? 1 : 0)
  const x = s.x - (bee ? 2 : fisher ? 1 : 0)
  const h = s.head + (flight ? 0 : nut ? 2 : fisher || paradise ? 1 : 0)
  tail(b, pen, s, cx, y)
  const r = flight ? 12 : paradise ? 8 : golden ? 11 : 10
  const height = flight ? 5 : bee || nut ? 6 : 8
  oval(cx, y, r, height, back)
  oval(cx + 2, y + 1, r - 1, height, belly)
  oval(cx + 5, y - 2, 6, height - 1, belly)
  if (fisher) oval(cx - 2, y + 3, 8, 5, 'e18a47')
  if (id === 'jay') oval(cx - 8, y - 2, 4, 3, white)
  if (id === 'waxwing' || id === 'whiskered-bulbul')
    oval(cx - 6, y + 4, 4, 2, id === 'waxwing' ? 'ad5738' : red)
  if (nut) oval(cx - 4, y + 4, 3, 2, 'c56132')
  if (!flight && !raise) wing(b, pen, cx, y)

  // The throat bridges head and breast, including large downward movements.
  poly(belly, [cx + 1, y - 4], [x - 5, h], [x + 4, h + 1], [cx + 9, y + 3])
  if (golden) oval(x - 2, h + 5, 6, 6, belly)
  const radius = fisher ? 8 : paradise || bee || nut ? 6 : 7
  oval(x, h, radius, radius - 1, dark)
  switch (id) {
    case 'golden-pheasant':
      oval(x, h + 1, 6, 5, 'e79a36')
      poly(light, [x - 13, h + 1 - crest], [x - 3, h - 6], [x + 4, h - 5], [x + 6, h - 2],
        [x - 2, h - 2], [x - 7, h + 1])
      stroke(x - 10, h - crest, x - 3, h - 5, 'fff188')
      break
    case 'paradise':
      poly(dark, [x - 11, h - 2], [x - 3, h - 5], [x + 2, h - 5], [x - 4, h])
      stroke(x - 6, h - 3, x - 1, h - 5, '43629a')
      oval(x, h + 3, 5, 4, dark)
      break
    case 'capped-kingfisher':
      oval(x, h + 5, 7, 3, white)
      poly(dark, [x - 8, h - 2], [x + 6, h - 1], [x + 6, h + 3], [x, h + 4], [x - 7, h + 1])
      stroke(x - 6, h - 5, x, h - 7, '3c4262')
      break
    case 'bee-eater':
      oval(x, h + 3, 5, 4, light)
      stroke(x - 6, h, x + 5, h, ink)
      stroke(x - 5, h + 1, x + 5, h + 1, ink)
      stroke(x - 3, h + 5, x + 3, h + 6, '337dd9')
      break
    case 'leiothrix':
      oval(x, h, 7, 6, '939f3d')
      oval(x, h + 5, 5 + puff, 4 + puff, 'f79829')
      oval(x + 1, h + 4, 5, 3, light)
      oval(x, h, 5, 3, 'fff9d2')
      stroke(x - 4, h + 3, x, h + 2, dark)
      stroke(x - 5, h + 2, x, h + 1, dark)
      break
    case 'whiskered-bulbul':
      poly(dark, [x - 6, h - 2], [x + 1, h - 7 - crest], [x + 3, h - 4], [x + 5, h - 2])
      oval(x - 2, h + 2, 4, 2, white)
      oval(x - 2, h, 2, 1, red)
      stroke(x - 5, h + 3, x + 1, h + 5, dark)
      oval(x + 3, h + 5, 3, 2, white)
      break
    case 'nuthatch':
      oval(x, h, 6, 5, back)
      oval(x + 1, h + 3, 5, 3, white)
      stroke(x - 6, h + 1, x + 5, h, ink)
      stroke(x - 6, h + 2, x + 5, h + 1, ink)
      break
    case 'jay':
      oval(x, h, 7, 6, light)
      for (const k of [-4, -1, 2]) stroke(x + k, h - 5, x + k + 1, h - 3, dark)
      stroke(x + 4, h + 2, x - 1, h + 6, ink)
      stroke(x + 3, h + 2, x - 2, h + 6, ink)
      break
    case 'waxwing':
      oval(x, h, 7, 6, light)
      poly('d39470', [x - 12, h - 6], [x - 2, h - 6], [x + 4, h - 4], [x - 5, h])
      oval(x + 2, h + 5, 3 + puff, 3 + puff, ink)
      poly(ink, [x - 7, h + 2], [x, h - 2], [x + 6, h - 2], [x + 6, h + 2], [x, h + 1])
      stroke(x - 3, h + 2, x + 2, h + 2, white)
      break
    case 'parrotbill':
      oval(x, h + 2, 7, 5, 'f1b28c')
      oval(x - 3, h + 2, 3, 2, 'd48764')
      stroke(x - 5, h - 3, x + 3, h - 4, light)
      break
  }

  // Short, deep seed bill, curved insect bill, and broad kingfisher dagger
  // use different profiles at every head angle.
  const reach = fisher ? 18 - Math.round(gaze / 2) : bee ? 14 : nut || id === 'jay' ? 11 : 10
  const tx = Math.min(46, x + reach)
  const ty = h + 2 + gaze
  if (id === 'parrotbill') {
    poly(bill, [x + 5, h - 1], [tx, h], [tx - 1, h + 3], [x + 5, h + 4])
    stroke(x + 6, h - 1, tx - 1, h, 'eec267')
    stroke(tx, h, tx - 1, h + 3, 'd6ac66')
  } else if (bee) {
    const midY = h + Math.round(gaze / 2)
    stroke(x + 5, h, tx - 4, midY, bill)
    stroke(x + 5, h + 1, tx - 4, midY + 1, bill)
    stroke(tx - 4, midY, tx, ty + 1, bill)
  } else {
    const root = x + (fisher ? 6 : 5)
    poly(bill, [root, h - 1], [tx, ty], [root, h + (fisher ? 5 : 4)])
    stroke(root, h, tx, ty, fisher ? 'ff7253' : bill)
    if (fisher) stroke(root, h + 4, tx, ty, '982345')
    if (paradise) dot(tx, ty, ink)
  }
  if (sing) {
    stroke(x + 6, h + 2, tx, ty, ink)
    stroke(x + 6, h + 3, tx - 1, ty + sing, bill)
  }
  if (golden) {
    // The ruff grows across the cheek, leaving the yellow eye exposed.
    const end = x - 4 + fan
    const left = x - 10 - Math.round(fan / 2)
    poly('ee7a20', [x - 4, h - 1], [end, h + 1], [end, h + 7], [left + 2, h + 10], [left, h + 3])
    for (let k = 0; k < 3; k++) {
      stroke(x - 5 + Math.round(k * fan / 3), h + 2 * k, left + 2 + k, h + 4 + 2 * k, ink)
    }
    stroke(end, h + 1, end, h + 6, gold)
  }
  eye(x + 3, h)
  if (s.turn) foraging(id, pen, s.turn, tx, ty)
}

function foraging(id, { stroke, dot, oval, poly }, j, x, y) {
  switch (id) {
    case 'paradise':
      if (j <= 13) {
        const u = 44 - Math.round((13 - j) / 2)
        const v = Math.round(3 + (5 * j) / 13)
        stroke(u, v, u + 1, v, ink)
        dot(u, v + (j % 2 ? -1 : 1), 'b2d7ff')
      }
      break
    case 'capped-kingfisher': {
      const u = 42 - Math.round(4 * Math.sin((Math.PI * (j - 2)) / 30))
      const v = 28 - (j % 2)
      for (const dir of [-1, 1]) {
        stroke(u + 2 * dir, 28, u + 4 * dir, v - 2, 'af4d42')
        stroke(u + dir, 29, u + 3 * dir, 30, 'af4d42')
        dot(u + dir, 26, ink)
      }
      oval(u, 28, 3, 1, 'f47a4f')
      break
    }
    case 'bee-eater': {
      const v = 3 + Math.round((j - 9) ** 2 / 25)
      stroke(41, v, 46, v, '277874')
      stroke(42, v, 44, v + (j % 2 ? -2 : 2), '81cde0')
      stroke(42, v, 40, v + (j % 2 ? -2 : 2), '81cde0')
      dot(41, v, ink)
      break
    }
    case 'nuthatch':
      if (j <= 21) {
        oval(44, 29, 2, 1, '905637')
        stroke(43, 28, 45, 28, 'e4ac5d')
      } else {
        stroke(40, 28, 41, 30, '905637')
        stroke(45, 30, 46, 28, '905637')
        oval(44, 29, 1, 1, 'f4ce80')
      }
      break
    case 'jay':
      if (j < 18) {
        const v = Math.min(28, y + 2)
        oval(x - 1, v, 2, 2, 'af652f')
        stroke(x - 3, v - 1, x + 1, v - 1, '6e5236')
        dot(x, v, 'ffbb63')
      }
      break
    case 'waxwing':
      if (j <= 21) {
        const u = j < 8 ? 44 : x - Math.max(0, j - 17)
        const v = j < 8 ? 20 : y + (j > 15 ? 1 : 0)
        oval(u, v, 2, 2, 'c52d45')
        dot(u + 1, v - 1, 'ff998a')
        if (j < 10) stroke(45, 21, 46, 23, '607c50')
      }
      break
    case 'parrotbill': {
      const tip = j < 6 ? 44 : j > 23 ? 43 : x
      const v = j < 6 ? 16 : j > 23 ? 18 : y
      stroke(45, 30, 44, 17, 'bb9756')
      stroke(44, 21, tip, v, 'edcd85')
      poly('9ba154', [45, 28], [41, 23], [45, 26])
      if (j > 19) stroke(44, 21, 40, 19, 'e9b56f')
      break
    }
  }
}
