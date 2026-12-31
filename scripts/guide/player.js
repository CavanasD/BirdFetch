// A small pixel landscape on its own canvas, drawn only once. Birds are
// composited above it at their native resolution, even when the page scales.
function paintMarsh(g) {
  function rect(color, ...bounds) {
    g.fillStyle = color
    g.fillRect(...bounds)
  }
  const sky = g.createLinearGradient(0, 0, 0, 55)
  sky.addColorStop(0, '#a5d1d0')
  sky.addColorStop(1, '#fff1cf')
  rect(sky, 0, 0, 144, 90)
  for (let y = -10; y <= 10; y++) {
    const half = Math.round(Math.sqrt(105 - y * y))
    rect('#ffe2a0', 109 - half, 21 + y, half * 2 + 1, 1)
  }
  for (const [x, y, w] of [[9,22,28],[21,20,10],[40,24,8],[96,26,19],[118,24,18],[60,13,11]])
    rect('#fdf5dc', x, y, w, 1)
  for (let x = 0; x < 144; x++) {
    const ridge = Math.round(38 + Math.sin(x * .11) * 4 + Math.cos(x * .24) * 1.6)
    const hill = Math.round(47 - Math.cos(x * .09) * 4 + Math.sin(x * .37) * 1.3)
    rect('#b2c7b8', x, ridge, 1, 20)
    rect('#8fafa1', x, hill, 1, 15)
    const bank = Math.round(52 - 3 * Math.cos(x * .04) + Math.sin(x * 23) * 2)
    rect('#668f7e', x, bank, 1, 14)
  }
  rect('#96bcb0', 0, 56, 144, 34)
  for (let i = 0; i < 65; i++) {
    const x = i * 59 % 144
    rect(x > 94 && x < 116 ? '#f6dd9e' : '#b4d2bf', x, 56 + (i * 17 % 31), 3 + i % 10, 1)
  }
  for (const [x, y] of [[2, 35],[8, 47],[13, 40],[19, 55],[125, 50],[132, 39],[141, 29]]) {
    rect('#426d57', x, y, 1, 90 - y)
    rect('#895f38', x - 1, y, 3, 9)
    rect('#bf8345', x, y, 1, 8)
    for (let i = 0; i < 9; i++) {
      rect('#426d57', x - i, y + 25 - i * 2, 2, 4)
      rect('#75945e', x + i, y + 30 - i * 2, 2, 4)
    }
  }
  rect('#503e31', 0, 67, 144, 6)
  rect('#94704a', 0, 66, 144, 5)
  rect('#dfb270', 0, 65, 144, 2)
  for (let i = 0; i < 24; i++) rect('#725136', i * 47 % 144, 68 + i % 4, 3 + i % 6, 1)
  for (const x of [15, 119]) {
    rect('#634f3a', x, 73, 10, 17)
    rect('#896b48', x + 1, 75, 6, 15)
    rect('#513f30', x + 3, 68, 2, 2)
  }
  for (let x = 0; x < 144; x++) {
    const y = Math.round(87 - Math.cos(.045 * x) * 6 + 3 * Math.sin(x * 1.8))
    rect('#315c4b', x, y, 1, 15)
    if (x % 2) rect('#567d51', x, y + 2, 1, 5)
  }
}

const labels = {
  guide: ['鸟类图鉴', 'Field guide'], prev: ['上一种', 'Previous bird'], next: ['下一种', 'Next bird'],
  query: ['搜索鸟名或动作', 'Search birds or actions'], empty: ['没有找到匹配的鸟。', 'No matching birds.'],
  reset: ['清除筛选', 'Clear filters'], 0: ['全部', 'All'], 12: ['小型', 'Small'], 16: ['中型', 'Medium'], 20: ['大型', 'Large'],
  main: ['招牌动作', 'Signature'], extra: ['日常动作', 'Everyday'], walk: ['步态', 'Gait'],
  fly: ['飞行', 'Flight'], display: ['求偶', 'Courtship'], neck: ['伸颈', 'Stretch'], hang: ['倒挂', 'Hang'],
  play: ['播放', 'Play'], pause: ['暂停', 'Pause'], time: ['动画进度', 'Playback position'],
  speed: ['播放速度', 'Playback speed'], still: ['静栖', 'Perch quietly'], stalk: ['缓步潜行', 'Stalk slowly'],
  run: ['碎步小跑', 'Run in short steps'], hop: ['双脚跳跃', 'Hop'], rock: ['摇摆踱步', 'Rock with each step'],
  waddle: ['左右摇摆', 'Waddle'], strut: ['点头踱步', 'Head-bobbing strut'], stride: ['交替迈步', 'Stride'],
  dart: ['低空疾飞', 'Low, rapid flight'], direct: ['直线飞行', 'Direct flight'], steady: ['平稳振翅', 'Steady wingbeats'],
  bound: ['波浪式飞行', 'Bounding flight'], glide: ['振翅滑翔', 'Flap and glide'], soar: ['展翅翱翔', 'Soar'],
}

const $ = (id) => document.getElementById(id)
const { birds, neckOffset, pixels } = JSON.parse($('data').textContent)
const stage = $('bird').getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const norm = (s) => s.toLowerCase().replace(/[\s’'\-]/g, '')
const find = (id) => birds.find(b => b.id === id)
const serial = (b) => String(birds.indexOf(b) + 1).padStart(2, '0')
let lang = 0, size = 0, matches = birds
let bird = find(location.hash.slice(1)) ?? find('kingfisher') ?? birds[0]
let mode = 'main', playing = !reduced, speed = 1, elapsed = 0, lastTime, raf
const tr = (key) => labels[key][lang]

// Use an offscreen canvas for mirroring. Limit the cache to frames in the
// current selection so visiting all species doesn't retain thousands of canvases.
const cache = new Map()
let buffer
function frame(index, neck = false) {
  const key = neck ? -index - 1 : index
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = 48
  canvas.height = neck ? 64 : 32
  const length = 48 * canvas.height * 4
  const offset = (neck ? neckOffset : 0) + index * length
  const data = new ImageData(new Uint8ClampedArray(buffer, offset, length), 48)
  canvas.getContext('2d').putImageData(data, 0, 0)
  cache.set(key, canvas)
  return canvas
}

function draw(image, x = 72, ground = 65, left = false, upsideDown = false) {
  stage.save()
  stage.translate(Math.round(x), Math.round(ground))
  stage.scale(left ? -1 : 1, upsideDown ? -1 : 1)
  stage.drawImage(image, -24, 1 - image.height)
  stage.restore()
}

function drawNeck(t) {
  const keys = [[0,0],[.17,3],[.37,3],[.47,1],[.66,10],[.84,10],[1.12,28],[1.26,26],
    [2.32,26],[2.62,9],[2.81,9],[2.96,16],[3.1,16],[3.52,0]]
  const i = keys.findIndex(([time]) => time > t)
  if (i < 1) return draw(frame(bird.indices[0]))
  const [a, y] = keys[i - 1], [b, z] = keys[i]
  const u = (t - a) / (b - a)
  const h = Math.round(y + (z - y) * u * u * (3 - 2 * u))
  const turn = [[1.14,1],[1.23,2],[1.56,3],[1.66,4],[2.16,3],[2.26,2],[2.35,1],[2.44,0],
    [2.87,1],[2.97,2],[3.22,1],[3.31,0]].findLast(([time]) => time <= t)?.[1] ?? 0
  draw(h ? frame((h - 1) * 5 + turn, true) : frame(bird.indices[0]))
}

function period() {
  return {
    main: bird.duration, extra: bird.extraDuration, neck: bird.duration, hang: bird.duration, still: 3.5,
    walk: 2 * (4 * bird.cycles * bird.stride + .5),
    fly: 2 * (600 / bird.speed + .35), display: bird.displayFrames.length / 15 + .85,
  }[mode]
}

function render() {
  const { indices, wingFrames, beats, stride, cycles, flap, displayFrames } = bird
  const t = Math.min(elapsed / period(), .999999)
  const left = t >= .5, leg = 2 * t % 1
  stage.clearRect(0, 0, 144, 90)
  if (mode === 'still') return draw(frame(indices[t > .65 && t < .69 ? 1 : 0]))
  if (mode === 'fly') {
    const x = 28 + 88 * leg * leg * (3 - 2 * leg)
    const arch = Math.sin(Math.PI * leg)
    const lift = arch * (bird.arc / 6 + bird.ripple / 3 * Math.sin(leg * Math.PI * 6))
    const beat = beats[Math.floor(elapsed / flap) % beats.length]
    return draw(frame(indices[6 + beat]), left ? 144 - x : x, 62 - lift, left)
  }
  if (mode === 'walk') {
    const step = Math.min(leg * period() / (2 * stride), 4 * cycles)
    const i = Math.floor(step) % 4, track = bird.track
    const x = 72 + (Math.floor(step / 4) - cycles / 2) * track[4]
      + track[i] + (track[i + 1] - track[i]) * (step % 1)
    const index = step >= 4 * cycles ? 0 : 2 + (Math.floor(step) % 4)
    return draw(frame(indices[index]), left ? 144 - x : x, 65, left)
  }
  if (mode === 'display') {
    const bow = (s) => frame(displayFrames[Math.max(0, Math.min(displayFrames.length - 1, Math.floor(s * 15)))])
    draw(bow(elapsed), 45)
    return draw(bow(elapsed - .85), 99, 65, true)
  }
  if (mode === 'neck') return drawNeck(elapsed)
  const action = mode === 'extra' ? bird.extraFrames : indices.slice(6 + wingFrames, -4)
  const image = frame(action[Math.floor(t * action.length)])
  if (mode === 'hang') {
    stage.fillStyle = '#75523b'
    stage.fillRect(0, 20, 144, 5)
    return draw(image, 72, 25, false, true)
  }
  draw(image)
}

function animate(time) {
  if (lastTime != null) elapsed = (elapsed + Math.min(time - lastTime, 100) * speed / 1000) % period()
  lastTime = time
  $('time').value = Math.round(1000 * elapsed / period())
  render()
  raf = requestAnimationFrame(animate)
}

function playback(value) {
  playing = value
  cancelAnimationFrame(raf)
  lastTime = null
  $('symbol').setAttribute('d', playing ? 'M5 4h5v16H5z M14 4h5v16h-5z' : 'M6 3l15 9-15 9z')
  $('play').ariaLabel = $('play').title = tr(playing ? 'pause' : 'play')
  if (playing) raf = requestAnimationFrame(animate)
  else render()
}

function choices(id, keys, current, choose) {
  $(id).replaceChildren(...keys.map(key => {
    const button = document.createElement('button')
    button.textContent = tr(key)
    button.setAttribute('aria-pressed', key === current)
    button.onclick = () => {
      choose(key)
      $(id).querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    }
    return button
  }))
}

function present() {
  const names = [bird.zh, bird.name]
  $('number').textContent = '№ ' + serial(bird) + '  /  ' + tr(bird.size)
  $('primary').textContent = names[lang]
  $('secondary').textContent = names[1 - lang]
  $('note').textContent = bird.notes[lang]
  $('refs').replaceChildren(...bird.links.map((url, i) => {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = (lang ? 'Source' : '资料') + (bird.links.length > 1 ? ' ' + (i + 1) : '') + ' ↗'
    link.title = link.hostname
    return link
  }))
  const modes = ['main', 'extra', bird.cycles ? 'walk' : 'still', 'fly']
  if (bird.displayFrames.length) modes.push('display')
  if (bird.id === 'night-heron') modes.push('neck')
  if (bird.shape === 'owl') modes.push('hang')
  if (!modes.includes(mode)) mode = 'main'
  choices('modes', modes, mode, key => {
    mode = key
    elapsed = 0
    present()
    if (!reduced) playback(true)
  })
  const description = {
    main: [bird.titleZh, bird.title], extra: [bird.extraZh, bird.extraTitle],
    fly: labels[bird.flight], walk: labels[bird.gait], still: labels.still,
    neck: ['伸颈回望', 'Stretch and look back'], display: ['双鸟求偶', 'Paired courtship'],
    hang: ['倒挂张望', 'Look around upside down'],
  }[mode]
  $('action').textContent = description[lang]
  $('translation').textContent = description[1 - lang]
  $('time').value = Math.round(1000 * elapsed / period())
  for (const b of birds) b.tile.setAttribute('aria-pressed', b === bird)
  $('prev').disabled = $('next').disabled = matches.length < 2
  render()
}

function select(b, scroll) {
  bird = b
  cache.clear()
  elapsed = 0
  present()
  if (scroll && getComputedStyle(document.querySelector('article')).position === 'static')
    document.querySelector('article').scrollIntoView()
}

function filter() {
  const query = norm($('query').value)
  matches = birds.filter(b => (!size || b.size === size) && b.search.includes(query))
  $('count').textContent = matches.length + ' / ' + birds.length + (lang ? ' species' : ' 种')
  $('empty').hidden = matches.length > 0
  $('index').replaceChildren(...matches.map(b => b.tile))
  choices('sizes', [0, 12, 16, 20], size, key => { size = key; filter() })
  if (matches.length && !matches.includes(bird)) select(matches[0], false)
  else present()
}

function localize() {
  document.documentElement.lang = lang ? 'en' : 'zh-Hans'
  document.title = 'BirdFetch · ' + tr('guide')
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = tr(el.dataset.i) })
  $('language').textContent = lang ? '简体中文' : 'English'
  $('query').placeholder = tr('query')
  for (const id of ['query', 'prev', 'next', 'speed', 'time']) $(id).ariaLabel = $(id).title = tr(id)
  for (const b of birds) {
    const names = [b.zh, b.name]
    b.tile.querySelector('strong').textContent = names[lang]
    b.tile.querySelector('small').textContent = names[1 - lang]
  }
  filter()
  playback(playing)
}

async function start() {
  const bytes = Uint8Array.from(atob(pixels), c => c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  buffer = await new Response(stream).arrayBuffer()
  paintMarsh($('scene').getContext('2d'))
  $('mark').getContext('2d').drawImage(frame(find('wagtail').indices[0]), 0, 0)
  for (const b of birds) {
    b.search = [b.zh, b.name, b.id, b.titleZh, b.title, b.extraTitle, b.extraZh,
      ...labels[b.gait], ...labels[b.flight]].map(norm).join(' ')
    b.tile = document.createElement('button')
    b.tile.className = 'entry'
    b.tile.innerHTML = '<span class="number"></span><strong></strong><small></small>'
    b.tile.firstChild.textContent = serial(b)
    b.tile.querySelector('strong').before(frame(b.indices[0]))
    b.tile.onclick = () => { select(b, true); if (!reduced) playback(true) }
  }
  function move(delta) {
    if (matches.length < 2) return
    select(matches[(matches.indexOf(bird) + delta + matches.length) % matches.length], false)
  }
  $('prev').onclick = () => move(-1)
  $('next').onclick = () => move(1)
  $('language').onclick = () => { lang = 1 - lang; localize() }
  $('reset').onclick = () => { $('query').value = ''; size = 0; filter() }
  $('query').oninput = filter
  $('play').onclick = () => playback(!playing)
  $('speed').onclick = () => {
    speed = speed === 1 ? .5 : speed === .5 ? .25 : 1
    $('speed').textContent = speed + '×'
  }
  $('time').oninput = () => {
    elapsed = period() * Number($('time').value) / 1000
    playback(false)
  }
  localize()
}

start().catch(error => {
  document.body.textContent = '请使用新版浏览器打开图鉴。 Open this guide in a current browser.'
  console.error(error)
})
