// Draw the tail before the torso, so the feather bases stay hidden as they tilt.
export function tailFeathers(b, pen, { y, flight, tailLift, fan, duck }) {
  const { id, shape, back, dark, light } = b
  const { stroke, dot, poly, glint, white, black } = pen
  const long = shape === 'longtail'
  const short = ['woodcock', 'heron', 'duck', 'king', 'owl'].includes(shape)
  const tips = { woodcock: 1, cormorant: 1, kingfisher: 9 }
  const tipX = tips[id] ?? (short ? 7 : shape === 'finch' ? 5 : 1)
  const colors = { redstart: 'e87936', shrike: black, 'blue-magpie': back, 'azure-magpie': back }
  const tailColor = colors[id] ?? dark
  const tail = flight ? y - 1 : y - tailLift + (long ? 6 : id === 'blackbird' ? -3 : duck ? -4 : 4)
  if (id === 'pheasant') {
    const end = flight ? tail : tail - 5
    poly('b17a50', [0, end], [22, y - 5], [22, y + 3])
    stroke(0, end, 21, y - 5, light)
    for (let i = 5; i < 20; i += 4) {
      const band = Math.round(end + ((y - 4 - end) * i) / 22)
      stroke(i, band, i + 2, band + Math.round(i / 4), '634237')
    }
  } else if (fan) {
    for (let f = -2; f <= 2; f++) {
      const t = tail + 1 + Math.round((f * fan) / 2)
      const u = 1 + Math.abs(f) * (id === 'blue-magpie' ? 3 : 1)
      const vane = id === 'redstart' && f ? tailColor : back
      stroke(u, t, 19, y - 1, vane)
      stroke(u, t + 1, 19, y, vane)
      stroke(u, t + 2, 19, y + 1, dark)
      if (id !== 'redstart') stroke(u, t, u + 2, t + 1, glint)
    }
  } else if (shape === 'fork' || id === 'kite') {
    const depth = id === 'kite' ? 4 : id === 'swift' ? 7 : 12
    const outer = id === 'swift' ? 3 : 6
    const tip = y - tailLift
    const notch = y + 1 - Math.round(tailLift * (1 - depth / 20))
    poly(
      id === 'tern' ? light : dark,
      [0, tip - outer],
      [19, y - 2],
      [20, y + 3],
      [1, tip + outer + 2],
      [depth, notch],
    )
    stroke(0, tip - outer, 17, y - 2, id === 'tern' ? light : dark)
    stroke(1, tip + outer + 2, 17, y + 2, id === 'tern' ? white : dark)
    if (id === 'swallow') {
      stroke(7, notch - 4, 10, notch - 3, white)
      stroke(8, notch + 3, 11, notch + 2, white)
    }
  } else {
    poly(tailColor, [tipX, tail], [21, y - 4], [21, y + 2], [tipX + 2, tail + 4])
    stroke(tipX, tail, 18, y - 3, id === 'shrike' ? dark : light)
    if (id === 'wagtail') stroke(3, tail + 3, 19, y + 1, white)
    if (shape === 'dove' || id === 'myna' || id === 'starling') stroke(2, tail, 4, tail + 3, glint)
    if (id === 'hoopoe') {
      stroke(5, tail, 7, tail + 3, glint)
      stroke(6, tail, 8, tail + 3, glint)
    }
    if (id === 'blue-magpie' || id === 'azure-magpie' || id === 'magpie-robin') {
      stroke(2, tail, 4, tail + 3, white)
      stroke(3, tail, 5, tail + 3, white)
      stroke(5, tail, 6, tail + 2, dark)
    }
    if (id === 'magpie') stroke(3, tail + 2, 20, y, '42788a')
    if (id === 'redstart') stroke(1, tail, 15, y - 2, dark)
    if (id === 'bluetail') stroke(2, tail + 2, 15, y, '2064b2')
    if (id === 'moorhen') {
      stroke(8, tail + 2, 15, y + 2, white)
      stroke(9, tail + 3, 16, y + 3, white)
    }
    if (id === 'oriole') stroke(2, tail + 2, 17, y, black)
    if (id === 'greenfinch') stroke(6, tail + 2, 17, y, 'fee24c')
    if (id === 'kestrel') {
      stroke(3, tail, 5, tail + 3, black)
      stroke(4, tail, 6, tail + 3, black)
    }
    if (id === 'mallard') {
      stroke(11, tail + 1, 6, tail - 2, black)
      stroke(6, tail - 2, 9, tail - 3, black)
      dot(9, tail - 2, black)
    }
  }
}

// Primaries and coverts overlap the breast and, on doves, the neck patch.
export function foldedWing(b, pen, { cx, y, x, head, tiny, sail }) {
  const { id, back, dark, light } = b
  const { oval, stroke, dot, poly, bars, glint, white, black } = pen
  const wood = b.shape === 'woodcock'
  const fisher = id === 'kingfisher'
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
    stroke(wx - 7, y - 4, wx - 2, y - 5, '55f3ef')
    stroke(wx - 7, y - 3, wx - 3, y - 4, '10c5dc')
  }
  if (wood) {
    for (let j = 0; j < 5; j++) {
      const sx = wx - 8 + j * 3
      stroke(sx, y - 3, sx + 4, y + 2, j % 2 ? dark : light)
      stroke(sx, y, sx + 2, y + 2, dark)
      dot(sx + 3, y - 2, glint)
    }
    if (id === 'snipe') stroke(wx - 10, y - 2, wx + 4, y - 5, glint)
    else {
      stroke(9, y + 4, 13, y + 3, '68382b')
      stroke(12, y + 5, 16, y + 4, light)
      stroke(16, y + 5, 20, y + 3, dark)
    }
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
  if (id === 'munia') {
    for (let k = 0; k < 3; k++) {
      const feather = 22 + 3 * k
      for (let v = 0; v <= 4; v += 2) {
        stroke(feather, y + v, feather + 1, y + v + 1, back)
        dot(feather + 2, y + v, back)
      }
    }
  }
  if (
    [
      'woodpecker',
      'tit',
      'yellow-tit',
      'starling',
      'shrike',
    ].includes(id)
  )
    stroke(wx - 5, y - 3, wx + 4, y, white)
  if (id === 'magpie' || id === 'magpie-robin') {
    poly(white, [wx - 8, y - 2], [wx - 3, y - 6], [wx + 4, y - 5], [wx + 6, y - 2], [wx - 2, y - 2])
    if (id === 'magpie') stroke(wx - 9, y + 2, wx - 2, y, '4eb6ac')
    else stroke(wx - 10, y + 2, wx - 4, y, white)
  }
  if (id === 'shrike') {
    poly(black, [wx - 12, y + 4], [wx - 5, y - 3], [wx + 3, y + 1], [wx - 3, y + 3])
    stroke(wx - 8, y, wx - 4, y + 1, white)
  }
  if (id === 'redstart') oval(wx, y - 1, 4, 2, white)
  if (id === 'turtle-dove') {
    for (let j = -1; j <= 1; j++) {
      const root = wx + j * 4
      stroke(root - 2, y - 4, root, y, 'e39553')
      stroke(root, y, root + 2, y - 1, light)
    }
  }
  if (id === 'sandpiper') {
    poly(white, [wx + 4, y - 4], [wx + 9, y + 2], [wx + 5, y + 3])
    stroke(wx + 10, y - 3, wx + 13, y - 1, back)
  }
  if (id === 'sparrow' || id === 'yellow-tit') {
    stroke(wx - 5, y - 2, wx + 2, y - 3, white)
    stroke(wx - 4, y + 1, wx + 3, y, white)
  }
  if (id === 'kestrel' || id === 'kite' || id === 'pheasant') {
    for (let j = 0; j < 3; j++) {
      const spot = wx + 5 + 2 * j
      stroke(spot, y + 1, spot - 1, y + 3, id === 'kite' ? light : '683729')
      dot(spot - 1, y + 5, dark)
    }
  }
  if (['pigeon', 'hoopoe', 'woodpecker'].includes(id))
    for (let j = 0; j < 2; j++) {
      stroke(wx - 9 + j * 5, y - 3, wx - 4 + j * 5, y + 3, id === 'pigeon' ? dark : glint)
      stroke(wx - 8 + j * 5, y - 3, wx - 3 + j * 5, y + 3, id === 'pigeon' ? dark : glint)
    }
  if (id === 'greenfinch' || id === 'oriole') {
    stroke(wx - 8, y + 1, wx + 3, y - 3, 'ffdf26')
    stroke(wx - 8, y + 2, wx + 3, y - 2, 'ffdf26')
  }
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
  if (id === 'mandarin') {
    // Tertial feathers stand above the folded wing. The rear sail is smaller.
    const top = y - 10 - sail
    const edge = 5 + Math.round(sail / 2)
    poly('c05a28', [edge + 5, top + 2], [22, y - 5], [20, y - 1], [16, y - 3])
    poly('fb9136', [edge, top], [17, y - 8], [18, y - 3], [15, y + 1], [11, y - 2])
    stroke(edge, top, 17, y - 8, 'ffdc80')
    stroke(edge, top, 12, y - 2, 'b14822')
    stroke(edge + 2, top + 3, 14, y - 2, 'ffbc4d')
    stroke(12, y + 2, 22, y + 1, '275268')
  }
  if (id === 'mallard' || id === 'spotbill') {
    stroke(12, y, 21, y - 1, white)
    stroke(12, y + 1, 21, y, '434fa5')
    stroke(13, y + 2, 22, y + 1, '495abf')
    stroke(13, y + 3, 22, y + 2, white)
  }
  if (id === 'plover') {
    stroke(26, y + 5, 32, y, black)
    stroke(27, y + 5, 33, y, black)
  }
  if (id === 'swift') poly(back, [2, y + 7], [18, y - 4], [24, y - 4], [19, y + 2])
}
