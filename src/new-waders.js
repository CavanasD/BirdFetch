const ink = '182137'
const white = 'fffefe'
const gold = 'eab455'

// Waders share the same standing height, but the length, curvature and reach of
// their bills are independent of the neck. Keep those silhouettes even in flight.
export function wader(b, { dot, stroke, poly, oval, eye }, s) {
  const { back, light, belly, dark, bill, id } = b
  const { flight, raise, y, nod, lean, gaze, turn, tailLift, crest } = s
  const crane = id === 'crane'
  const ibis = id === 'ibis'
  const avocet = id === 'avocet'
  const x = flight ? 33 : (avocet ? 30 : 29) + lean
  const h = flight ? 15 : (crane ? 6 : avocet ? 9 : 7) + nod
  const tail = y + (flight ? -2 : 2 - tailLift)
  const edge = crane || avocet ? dark : back

  poly(edge, [5, tail], [15, y - 4], [18, y + 4], [6, tail + 4])
  stroke(6, tail, 16, y - 4, light)
  oval(21, y + 1, avocet ? 10 : 12, avocet ? 5 : 6, back)
  oval(23, y + 1, avocet ? 9 : 11, avocet ? 4 : 5, belly)
  if (!flight && !raise) {
    const end = crane ? y + 7 : y + 4
    poly(edge, [5, end], [12, y - 4], [21, y - 5], [25, y], [20, y + 5], [9, end + 1])
    poly(light, [8, y + 2], [14, y - 4], [23, y - 5], [27, y - 2], [23, y + 2], [14, y + 3])
    if (avocet) {
      poly(dark, [8, y + 1], [14, y - 4], [23, y + 2], [19, y + 3], [14, y - 1])
      stroke(20, y - 4, 25, y - 1, dark)
    } else {
      for (let k = 0; k < 3; k++)
        stroke(9 + k * 3, end - 2, 15 + k * 3, y + 1, crane ? '45506a' : back)
      stroke(13, y - 3, 19, y - 5, white)
      stroke(19, y - 5, 24, y - 4, white)
    }
  }

  // A tapered neck extends forwards in flight and folds into the breast as
  // the bird leans down. The white nape stays behind the dark throat.
  poly(crane ? ink : belly, [24, y - 2], [x - 3, h], [x + 2, h], [31, y + 3], [27, y + 4])
  stroke(25, y - 2, x - 3, h, light)
  stroke(26, y - 1, x - 2, h, light)
  if (avocet) stroke(x - 4, h, 25, y - 2, dark)
  if (id === 'spoonbill') {
    stroke(x - 3, h - 3, x - 10, h - 1, gold)
    stroke(x - 4, h - 2, x - 11, h + 1, 'ffda76')
    stroke(x - 3, h - 1, x - 10, h + 2, 'ffebaa')
    stroke(27, y - 4, 30, y - 3, gold)
  }
  if (ibis) {
    for (let k = 0; k < 3; k++) {
      stroke(x - 2, h - 3 + k, x - 11 + k, h + 2 * k - crest, k === 1 ? back : light)
    }
  }
  oval(x, h, 5, 4, light)
  oval(x, h + 1, 5, 3, belly)
  if (crane) {
    poly(ink, [x, h - 2], [x + 4, h - 1], [x + 4, h + 2], [x, h + 5], [x - 2, h + 3])
    stroke(x - 2, h - 3, x + 3, h - 3, 'cf3549')
    stroke(x - 1, h - 4, x + 2, h - 4, 'ff593b')
    const tx = x + 12
    poly(bill, [x + 4, h], [tx, h + 1 + gaze], [x + 4, h + 3])
    stroke(x + 4, h, tx, h + 1 + gaze, 'a79968')
  } else if (avocet) {
    poly(dark, [x - 5, h + 2], [x - 5, h - 2], [x - 1, h - 4], [x + 3, h - 3],
      [x + 5, h + 1], [x, h + 1])
    // The tip curves away from the surface even when the bill points down.
    const tx = Math.min(46, x + (flight ? 13 : 15) - Math.round(gaze / 3) + turn)
    const mid = h + 2 + gaze - Math.round(gaze / 5)
    stroke(x + 4, h + 1, tx - 5, mid - 1, bill)
    stroke(x + 4, h + 2, tx - 5, mid, bill)
    stroke(tx - 5, mid, tx - 2, mid - 1, bill)
    stroke(tx - 2, mid - 1, tx, mid - 3, bill)
  } else if (ibis) {
    oval(x + 2, h, 4, 3, 'eb4739')
    stroke(x - 1, h - 2, x + 3, h - 2, 'fc7657')
    const tx = x + (flight ? 13 : 15) - gaze
    const ty = h + (flight ? 4 : 6) + gaze
    for (const k of [0, 1]) {
      stroke(x + 4, h + k, tx - 3, ty - 5 + k, bill)
      stroke(tx - 3, ty - 5 + k, tx, ty - 1 + k, bill)
    }
    dot(tx, ty, 'e95c59')
  } else {
    oval(x + 2, h + 1, 5, 3, dark)
    const tx = Math.min(43, x + (flight ? 11 : 14) - Math.round(gaze * 0.73) + turn)
    const ty = h + (flight ? 2 : 3) + Math.round(0.78 * gaze)
    for (const k of [0, 1, 2]) stroke(x + 5, h + k, tx, ty - 1 + k, bill)
    oval(tx, ty, gaze > 4 ? 2 : 3, 2, bill)
    stroke(tx - 1, ty - 1, tx + 1, ty, '697791')
    dot(x + 5, h - 1, gold)
  }
  eye(x + 2, h)
}

export function grebe(b, { stroke, poly, oval, eye }, s) {
  const { back, light, belly, dark, bill } = b
  const { flight, puff, turn, tailLift, crest, lean, nod } = s
  const y = s.y + (flight ? 0 : 2) - puff
  const x = flight ? 33 : 31 + lean
  const h = flight ? 14 : 12 + nod
  if (flight) {
    stroke(3, 19, 16, 18, b.leg)
    stroke(3, 21, 16, 19, b.leg)
  } else {
    // The waterline is anchored to the ledge as the breast rises.
    stroke(4 + puff, 30, 38 - puff, 30, '619bbc')
    stroke(10 - puff, 29, 34 + puff, 29, 'abdeed')
    stroke(40 - puff, 29, 43 - puff, 29, '93c5e4')
  }
  oval(21, y, 14, 6, back)
  oval(24, y + 2, 11, flight ? 4 : 4 + puff, belly)
  poly(back, [23, y], [x - 5, h + 1], [x + 3, h + 2], [34, y], [30, y + 4])
  poly(belly, [26, y], [x - 2, h + 1], [x + 3, h + 2], [34, y + 1], [30, y + 5])
  if (!flight) {
    poly(dark, [5, y - 2 - tailLift], [15, y - 4], [24, y - 5], [28, y], [16, y + 3], [8, y + 1])
    oval(18, y - 2, 8, 3, back)
    for (let k = 0; k < 3; k++) stroke(10 + k * 4, y, 14 + k * 4, y - 2, light)
  }
  // Black ear tufts and a chestnut ruff open before the head starts shaking.
  const width = 7 + crest
  oval(x - 2, h + 2, width, 4 + crest, dark)
  oval(x - 1, h + 2, width - 2, 4 + Math.round(crest / 2), 'c16332')
  oval(x + 1, h, 5, 4, belly)
  poly(dark, [x - 5, h], [x - 10, h - 3 - crest], [x - 4, h - 3], [x - 6, h - 4 - crest],
    [x + 3, h - 4], [x + 6, h], [x + 2, h - 1])
  stroke(x - 3, h + 1, x + 3, h, dark)
  const tip = x + 13 - Math.abs(turn)
  poly(bill, [x + 4, h], [tip, h + 2 + turn], [x + 4, h + 3])
  stroke(x + 5, h, tip, h + 2 + turn, 'd76f66')
  eye(x + 2, h)
}
