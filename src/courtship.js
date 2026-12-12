import { birds } from './species.js'
import { sprite } from './sprites.js'

// A perched display lasts four seconds. Each movement follows its own timing
// so the collar appears before the bow and the fan closes after the head rises.
export function courtship(i) {
  const id = birds[i].id
  if (id !== 'spotted-dove' && id !== 'turtle-dove') return []
  const spotted = id === 'spotted-dove'
  return Array.from({ length: 60 }, (_, j) => {
    const t = j / 15
    const pulse = (start, end) =>
      t > start && t < end ? Math.sin((Math.PI * (t - start)) / (end - start)) ** 2 : 0
    const bow = spotted
      ? pulse(0.5, 1.47) + pulse(1.56, 2.57) + 0.65 * pulse(2.6, 3.35)
      : pulse(0.7, 1.97) + pulse(2.05, 3.52)
    const hop = spotted ? 0 : pulse(0.06, 0.36) + pulse(0.38, 0.68)
    return sprite(i, {
      jump: Math.round(hop * 3),
      nod: Math.round(9 * bow - 1.5 * pulse(0.08, 0.54)),
      lean: Math.round(4 * bow + hop),
      crouch: Math.round(2 * bow),
      puff: Math.round((spotted ? 2 : 4) * Math.min(1, 3 * pulse(0, 3.7))),
      tailLift: Math.round(10 * bow + 3 * pulse(0.1, 3.6)),
      fan: Math.round(5 * (0.5 * pulse(0.55, 3.75) + 0.5 * bow)),
      sing: Math.round(3 * bow),
      blink: bow > 0.94,
      heart: t >= 2.6 && t < 3.86 ? (t - 2.6) / 1.26 : null,
    })
  })
}
