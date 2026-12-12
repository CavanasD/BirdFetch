// One wingbeat, clockwise from the top. The wrist leads the tips on the
// downstroke and folds towards the shoulder on recovery. Offsets from body y.
const beats = [
  // wrist    leading tip    trailing tip    inner edge
  [22, -11, 15, -16, 5, -11, 13, -3],
  [23, -10, 13, -15, 4, -10, 12, -3],
  [24, -7, 8, -12, 2, -7, 11, -2],
  [24, -3, 4, -6, 1, -2, 12, 1],
  [24, 0, 2, 1, 5, -2, 12, -2],
  [24, 4, 4, 7, 3, 3, 12, 0],
  [25, 8, 9, 13, 3, 8, 12, 2],
  [25, 10, 16, 14, 6, 11, 13, 4],
  [22, 8, 15, 14, 7, 10, 14, 3],
  [20, 4, 9, 11, 5, 7, 13, 1],
  [18, -1, 4, 4, 4, 1, 13, -1],
  [18, -3, 5, 0, 6, 2, 13, 0],
  [18, -6, 6, -5, 4, -2, 13, -2],
  [20, -10, 10, -13, 5, -8, 14, -3],
]
export const wingFrames = beats.length

export function wings(bird, pen, y, pose, raise) {
  const { poly, stroke, dot } = pen
  const { id, shape, light, back, dark } = bird
  const pointed = shape === 'fork' || shape === 'gull' || id === 'kite'
  const broad = ['owl', 'heron', 'raptor'].includes(shape)
  const compact = id === 'kingfisher' || shape === 'finch'
  const spread = raise ? Math.min(1, raise / 15) : 1
  const [wx, wy, tx, ty, ex, ey, hx, hy] = beats[raise ? 0 : pose]
  const factor = spread * (compact ? 0.82 : 1)
  const point = (x, v) => [Math.round(x), y + Math.round(v * factor)]
  const W = point(wx, wy),
    T = point(tx - (pointed ? 3 : 0), ty),
    E = point(ex, ey),
    H = point(hx, hy)
  const P = [26, y - 2],
    B = [16, y + 1]
  const mix = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * t))
  const line = (a, b, c) => stroke(...a, ...b, c)
  const arc = ty < 0 ? -1 : 1
  function far() {
    if (raise) return
    const base = [26, y - 1]
    const wrist = point(29, wy * 0.91)
    const tip = point(26 + (tx - 12) * 0.42, ty * 0.96)
    const outer = point(17, ey * 0.94)
    const shade = dark
      .match(/../g)
      .map((v, i) =>
        Math.round(0.52 * parseInt(v, 16) + 0.48 * parseInt(back.slice(i * 2, i * 2 + 2), 16))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
    poly(shade, base, wrist, tip, outer, [17, y])
    line(wrist, tip, back)
    if (Math.abs(ty) > 8) {
      line(mix(tip, outer, 0.38), [26, y], dark)
      line(mix(tip, outer, 0.7), [23, y], dark)
    }
  }
  function near() {
    // Separate the long outer primaries from the rounded coverts.
    const elbow = mix(H, B, 0.5)
    const shoulder = mix(P, W, 0.52)
    shoulder[0] += 1
    const bend = mix(W, T, 0.55)
    bend[1] += arc
    const trailing = mix(E, H, 0.57)
    trailing[0] -= 2
    const fanEnd = pointed ? mix(T, E, 0.36) : E
    poly(dark, P, shoulder, W, bend, T, fanEnd, trailing, H, elbow, B)
    const feathers = pointed ? 3 : broad ? 5 : 4
    for (let i = 0; i < feathers; i++) {
      const a = (i + 0.28) / feathers
      const outer = mix(T, fanEnd, a)
      const root = mix(W, H, a * 0.8)
      const end = mix(root, outer, 1.12)
      end[1] = Math.min(31, Math.max(0, end[1]))
      const next = mix(T, fanEnd, (i + 1) / feathers)
      poly(back, root, end, next, mix(W, H, (i + 1) / feathers))
      line(end, root, back)
      line(next, mix(next, root, 0.55), dark)
      if (broad || id === 'kingfisher') line(end, mix(end, root, 0.29), light)
    }
    const cap = mix(W, T, 0.38),
      mid = mix(H, W, 0.38)
    poly(back, P, shoulder, W, cap, mid, H, B, [23, y + 2])
    line(P, shoulder, light)
    line(shoulder, W, light)
    line(W, bend, light)
    line(bend, T, light)
    line(mix(H, B, 0.25), mix(mid, W, 0.22), id === 'magpie' || id === 'tit' ? 'f4f3ee' : dark)
    if (id === 'kingfisher' || id === 'woodcock' || broad) {
      for (let j = 0; j < 3; j++) {
        const q = mix(mid, shoulder, 0.15 + j * 0.28)
        dot(...q, id === 'woodcock' ? 'fff4d4' : light)
      }
    }
  }
  return { far, near }
}
