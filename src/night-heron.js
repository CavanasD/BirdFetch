// Facing is relative to the body. Only the head and neck turn.
export const directions = 5
export const neckLevels = 28
export function nightHeron(
  b,
  { dot, stroke, poly, oval },
  { stretch, turn, nod, blink, lean, crouch, tailLift, flight },
) {
  const { light, dark, belly, back, bill } = b
  const shadow = 'abbdd1',
    tip = '526786',
    black = '121c32'
  const y = flight ? 17 : 16 + crouch
  // Short tail, dark mantle, long wedge-shaped folded wing.
  const tail = flight ? 15 : y + 5 - Math.round(tailLift * 0.88)
  poly(tip, [4, tail], [18, y - 5], [21, y + 3], [6, tail + 3])
  poly(
    belly,
    [8, y + 4],
    [15, y - 3],
    [24, y - 6],
    [32, y - 4],
    [35, y + 2],
    [33, y + 6],
    [26, y + 9],
    [17, y + 7],
  )
  poly(dark, [6, y + 3], [14, y - 5], [20, y - 7], [29, y - 7], [28, y + 1], [13, y + 5])
  stroke(14, y - 5, 21, y - 7, '3c5071')
  const amount = Math.min(1, stretch / 14)
  const flip = turn > 2 ? -1 : 1
  const front = turn === 2
  const side = Math.abs(turn - 2)
  const x = flight ? 31 : 30 + lean + Math.round(amount * [0, -3, -7, -10, -13][turn])
  const h = flight ? 13 : 8 + nod - stretch
  // The S bend changes sides as the bill swings through the front.
  const start = x - (front ? 0 : 2 * flip)
  const endY = y + 5
  for (let row = h + 1; row <= endY; row++) {
    const t = (row - h - 1) / (endY - h - 1)
    const bend =
      amount * (Math.sin(t * 2 * Math.PI) * (front ? 1 : 3.5) * flip + Math.sin(t * Math.PI) * 2)
    const mid = Math.round(start + (29 - start) * t - bend * (1 - Math.pow(t, 3)))
    const w = Math.round(5 - amount * (2.2 * Math.sin(t * Math.PI)) + (t > 0.6 ? (t - 0.6) * 2 : 0))
    stroke(mid - w, row, mid + w, row, belly)
    stroke(mid - w, row, mid - w + 1, row, light)
    dot(mid - w, row, shadow)
    if (t > 0.56) dot(mid + w - 1, row, 'f0e7d2')
  }
  if (!flight) {
    poly(tip, [4, y + 5], [16, y - 3], [27, y - 1], [24, y + 4], [12, y + 6])
    poly(back, [5, y + 4], [13, y - 2], [19, y - 5], [25, y - 5], [28, y - 2], [26, y + 2], [20, y + 4])
    stroke(12, y - 1, 19, y - 5, shadow)
    stroke(19, y - 5, 24, y - 5, shadow)
    for (let j = 0; j < 3; j++) stroke(8 + 3 * j, y + 4, 15 + 3 * j, y + 1, tip)
    stroke(18, y + 1, 22, y, shadow)
  }
  function eye(ex) {
    if (blink) {
      stroke(ex - 2, h + 1, ex + 1, h, black)
      return
    }
    oval(ex, h, 2, 2, b.eye)
    oval(ex, h, 1, 1, black)
    dot(ex + 1, h - 1, 'ffffff')
  }
  if (front) {
    poly(belly, [x - 6, h - 2], [x + 6, h - 2], [x + 5, h + 3], [x, h + 6], [x - 5, h + 3])
    poly(dark, [x - 7, h - 1], [x - 4, h - 5], [x + 4, h - 5], [x + 7, h - 1], [x, h - 2])
    eye(x - 4)
    eye(x + 4)
    poly(bill, [x - 2, h + 1], [x + 2, h + 1], [x, h + 8])
    stroke(x, h + 2, x, h + 7, black)
    return
  }
  const p = (a, v) => [x + flip * a, h + v]
  const length = side === 2 ? Math.min(17, flip > 0 ? 47 - x : x) : 12
  // The long white nape feathers settle as the head tucks in to roost.
  const fall = flight ? 4 : Math.min(4, Math.max(0, 2 * nod))
  stroke(...p(-6, -2), ...p(-12, -5 + fall), belly)
  stroke(...p(-12, -5 + fall), ...p(-17, -4 + fall), belly)
  stroke(...p(-6, -3), ...p(-15, -7 + fall), belly)
  poly(light, p(-8, 1), p(-6, -3), p(5, -3), p(7, 2), p(4, 5), p(-4, 6))
  poly(belly, p(-6, 0), p(5, -2), p(7, 2), p(3, 6), p(-4, 6))
  poly(dark, p(-9, 1), p(-7, -3), p(-3, -5), p(4, -5), p(7, -2), p(6, -1), p(-3, 0))
  stroke(...p(-4, -5), ...p(3, -5), '435978')
  stroke(...p(3, 0), ...p(6, 0), 'eab85c')
  stroke(...p(-4, 2), ...p(-2, 3), light)
  const dy = side === 2 ? 2 : 4
  poly(bill, p(4, -1), p(length, dy), p(6, 3), p(4, 2))
  stroke(...p(6, 0), ...p(length, dy), black)
  stroke(...p(5, -1), ...p(length - 3, dy - 1), '697a90')
  eye(x + flip * 3)
}
