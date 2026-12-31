import { wader, grebe } from './new-waders.js'
import { percher } from './new-perchers.js'
export { newGesture } from './new-gestures.js'

// Keep palette order and size groups compatible with species.js and habits.js.
export const additions = [
  ['crane', 'Red-crowned Crane', '丹顶鹤', 'heron', 'cad9e3 fdfdfc f6f3eb 21263b c7bb83 455064 98442f'],
  ['spoonbill', 'Black-faced Spoonbill', '黑脸琵鹭', 'heron', 'bacfe3 fffff5 f7f4e7 202534 333849 3c4758 db573b'],
  ['avocet', 'Pied Avocet', '反嘴鹬', 'shore', 'c6d6e3 fffffb f8f6ec 20283e 182131 76a4bc 9a8174'],
  ['ibis', 'Crested Ibis', '朱鹮', 'heron', 'f1a397 ffe3d8 fff3eb b97977 33303f c45a4c f4a944'],
  ['grebe', 'Great Crested Grebe', '凤头䴙䴘', 'duck', '81645c c6a48b fff4df 292738 de9180 737c70 eb4337'],
  ['golden-pheasant', 'Golden Pheasant', '红腹锦鸡', 'longtail', '286a57 f9cb37 e1322e 2a2c49 f7b734 f2b74e ffd84b'],
  ['paradise', 'Amur Paradise-Flycatcher', '绶带', 'longtail', 'b05c36 f6ae69 f7f2e9 192941 5896b3 596473 4ac9fc'],
  ['capped-kingfisher', 'Black-capped Kingfisher', '蓝翡翠', 'king', '3548a0 52bdff fff7e8 1d243a d83337 e85846 796983'],
  ['bee-eater', 'Blue-throated Bee-eater', '蓝喉蜂虎', 'longtail', '489655 4fcee8 a6ce55 883e2e 2a2332 534545 c55232'],
  ['leiothrix', 'Red-billed Leiothrix', '红嘴相思鸟', 'song', '798455 ffd837 fbe2ab 282f40 ee4334 d79966 91614a'],
  ['whiskered-bulbul', 'Red-whiskered Bulbul', '红耳鹎', 'song', '805944 c89a79 fff6ec 232236 3e3742 595263 865346'],
  ['nuthatch', 'Eurasian Nuthatch', '普通鳾', 'song', '6585a7 a4bed6 f3b475 263141 41455a 876968 79574c'],
  ['jay', 'Eurasian Jay', '松鸦', 'thrush', 'b9816c dfb8a5 e8c5b0 2b2a39 434251 916856 bcd6ed'],
  ['waxwing', 'Bohemian Waxwing', '太平鸟', 'thrush', '8e8490 eeb592 c9b9b0 282638 373044 64576b 8a5137'],
  ['parrotbill', 'Vinous-throated Parrotbill', '棕头鸦雀', 'finch', '94633f dba36c edb995 9d4d2a 715044 b87a64 ce824d'],
]
export const newSizes = {
  crane: 20, spoonbill: 20, avocet: 16, ibis: 20, grebe: 16,
  'golden-pheasant': 20, paradise: 12, 'capped-kingfisher': 16, 'bee-eater': 16,
  leiothrix: 12, 'whiskered-bulbul': 12, nuthatch: 12, jay: 16, waxwing: 16, parrotbill: 12,
}

export const newHabits = {
  crane: ['Bow and leap', '鞠躬跃舞', 'dance', 3, 1, 3.2, 12],
  spoonbill: ['Sweep the spoon', '摆喙扫水', 'sweep', 4, 2, 3.4, 8],
  avocet: ['Wade and scythe', '踏步撇水', 'scythe', 3, 2, 2.5, 5],
  ibis: ['Probe the mud', '弯喙探泥', 'probe', 4, 3, 3.1, 6],
  grebe: ['Raise the ruff and shake', '展领摇头', 'shake', 4, 3, 3.4, 10],
  'golden-pheasant': ['Spread the cape', '展开金披肩', 'cape', 7, 1, 3.2, 10],
  paradise: ['Spring after a fly', '跃起捕虫', 'sally', 4, 1, 2.1, 6],
  'capped-kingfisher': ['Track a crab', '俯身盯蟹', 'watch', 11, 1, 3.4, 9],
  'bee-eater': ['Follow a dragonfly', '仰头追望蜻蜓', 'track', 6, 1, 2.6, 7],
  leiothrix: ['Sing three notes', '连鸣三声', 'call', 4, 3, 2.1, 5],
  'whiskered-bulbul': ['Crest up and chatter', '竖冠急鸣', 'call', 4, 4, 1.9, 6],
  nuthatch: ['Hammer a nut', '敲开坚果', 'hammer', 4, 3, 2.3, 7],
  jay: ['Cache an acorn', '藏起橡子', 'cache', 12, 1, 3.1, 10],
  waxwing: ['Swallow a berry', '仰吞浆果', 'gulp', 6, 1, 2.4, 9],
  parrotbill: ['Strip a reed', '撕开苇秆', 'tug', 3, 2, 2.4, 6],
}

export function paintNew(b, pen, state) {
  if (!Object.hasOwn(newSizes, b.id)) return false
  const ink = '121a2a'
  const eye = (x, y) => {
    if (state.blink) {
      pen.stroke(x - 1, y, x + 1, y, ink)
    } else {
      pen.oval(x, y, 2, 2, b.eye)
      pen.oval(x, y, 1, 1, ink)
      pen.dot(x + 1, y - 1, 'fffcf4')
    }
  }
  const draw = b.id === 'grebe' ? grebe : ['heron', 'shore'].includes(b.shape) ? wader : percher
  draw(b, { ...pen, eye }, state)
  return true
}
