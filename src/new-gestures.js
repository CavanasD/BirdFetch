// One signature action spans 36 atlas frames, including rest at either end.
// Hold a posture while another part moves, e.g. reach down before sweeping a bill.
// "turn" is the angle of a sweep, or a prop's animation frame for feeding gestures.
export function newGesture(id, t) {
  const j = t * 36
  const round = Math.round
  const ease = (a, b) => {
    const k = Math.max(0, Math.min(1, (j - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  const hold = (a, b, c, d) => ease(a, b) - ease(c, d)
  const beat = (a, b, c) => hold(a, b, b, c)
  const sway = (start, period) => Math.sin((2 * Math.PI * (j - start)) / period)
  const prop = j >= 2 && j < 33 ? round(j) : 0
  switch (id) {
    case 'crane': {
      const bow = beat(0, 7, 13) + 0.4 * beat(21, 24, 32)
      const spring = beat(10, 16, 22)
      return {
        lean: round(5 * bow - 2 * spring),
        nod: round(7 * bow - spring),
        crouch: round(2 * bow),
        jump: round(3 * spring),
        raise: round(10 * hold(7, 14, 18, 30)),
        gaze: round(6 * bow - 4 * spring),
      }
    }
    case 'spoonbill': {
      const low = hold(0, 7, 27, 34)
      const sweep = low * sway(7, 10)
      return {
        nod: round(11 * low),
        lean: round(3 * low + 2 * sweep),
        gaze: round(9 * low),
        turn: round(sweep * 4),
        tailLift: round(4 * low),
      }
    }
    case 'avocet': {
      const low = hold(3, 10, 24, 31)
      const sweep = low * sway(10, 7)
      return {
        step: j > 0 && j < 5 ? 1 : j > 26 && j < 31 ? 3 : 0,
        lean: round(2 * low + sweep),
        nod: round(10 * low),
        gaze: round(11 * low),
        turn: round(3 * sweep),
        tailLift: round(7 * low),
      }
    }
    case 'ibis': {
      const probe = beat(6, 10, 13) + beat(13, 16, 20) + beat(20, 24, 29)
      const low = hold(0, 7, 25, 35)
      return {
        lean: round(3 * low + probe),
        nod: round(7 * low + 4 * probe),
        gaze: round(4 * low + 2 * probe),
        tailLift: round(3 * low),
        crest: round(probe * 2),
      }
    }
    case 'grebe': {
      const lift = hold(2, 8, 26, 34)
      const shake = hold(6, 9, 24, 29) * sway(7, 6)
      return {
        nod: round(2 * beat(0, 3, 7) - 4 * lift),
        lean: round(-3 * lift + 3 * shake),
        turn: round(4 * shake),
        crest: round(3 * lift),
        puff: round(3 * lift),
      }
    }
    case 'golden-pheasant': {
      const spread = hold(4, 12, 23, 32)
      const quiver = spread * sway(11, 4)
      return {
        fan: round(7 * spread),
        nod: round(3 * spread + quiver),
        lean: round(2 * beat(0, 7, 14) - spread),
        tailLift: round(10 * spread + 2 * quiver),
        crest: round(2 * spread),
      }
    }
    case 'paradise': {
      const leap = beat(7, 14, 22)
      return {
        nod: round(-2 * beat(2, 6, 11) + 2 * beat(19, 23, 28)),
        lean: round(3 * leap),
        jump: round(4 * leap),
        raise: round(11 * (beat(6, 11, 15) + beat(15, 18, 24))),
        sing: round(3 * beat(8, 13, 16)),
        tailLift: round(-3 * leap + 12 * beat(15, 22, 34)),
        turn: prop,
      }
    }
    case 'capped-kingfisher': {
      const look = hold(3, 10, 25, 33)
      const track = beat(13, 19, 26)
      return {
        nod: round(3 * look + 2 * track),
        lean: round(2 * look + track),
        gaze: round(8 * look + 3 * track),
        crouch: round(2 * track),
        tailLift: round(4 * track),
        turn: prop,
      }
    }
    case 'bee-eater': {
      const follow = beat(2, 9, 18) - 0.65 * beat(16, 23, 30)
      return {
        nod: round(-2 * follow),
        lean: round(-2 * follow),
        gaze: round(-6 * follow),
        tailLift: round(5 * beat(16, 23, 34)),
        turn: prop,
      }
    }
    case 'leiothrix': {
      const note = beat(3, 7, 11) + beat(12, 15, 19) + beat(20, 25, 30)
      return {
        sing: round(4 * note),
        nod: round(-3 * note),
        puff: round(2 * note),
        lean: round(-2 * hold(2, 8, 24, 32)),
        tailLift: round(5 * beat(23, 28, 35)),
      }
    }
    case 'whiskered-bulbul': {
      const call = hold(5, 7, 24, 27) * (0.5 + 0.5 * sway(6, 5))
      return {
        crest: round(3 * hold(0, 5, 25, 34)),
        sing: round(4 * call),
        nod: round(-1.4 * call),
        lean: round(-2 * call),
        tailLift: round(8 * beat(0, 6, 15) + 4 * beat(20, 25, 32)),
      }
    }
    case 'nuthatch': {
      const tap = beat(5, 9, 12) + beat(12, 15, 18) + beat(18, 21, 25)
      const bend = hold(1, 6, 26, 34)
      return {
        nod: round(3 * bend + 4 * tap),
        lean: round(bend + tap),
        gaze: round(5 * bend + 2 * tap),
        tailLift: round(6 * bend + 3 * tap),
        turn: prop,
      }
    }
    case 'jay': {
      const bend = hold(6, 14, 18, 25) + 0.75 * beat(22, 26, 34)
      return {
        lean: round(3 * bend),
        nod: round(12 * bend),
        gaze: round(6 * bend),
        tailLift: round(10 * bend),
        turn: prop,
      }
    }
    case 'waxwing': {
      const pluck = beat(2, 8, 15)
      const gulp = hold(12, 17, 21, 29)
      return {
        lean: round(3 * pluck - 3 * gulp),
        nod: round(6 * pluck - 2 * gulp),
        gaze: round(3 * pluck - 5 * gulp),
        sing: round(3 * beat(14, 18, 23)),
        puff: round(2 * beat(19, 23, 29)),
        turn: prop,
      }
    }
    case 'parrotbill': {
      const tug = beat(7, 10, 15) + beat(17, 21, 27)
      const bite = hold(1, 6, 23, 32)
      return {
        lean: round(3 * bite - 3 * tug),
        nod: round(2 * bite - 3 * tug),
        sing: round(2 * (beat(1, 4, 7) + beat(12, 15, 18))),
        tailLift: round(6 * tug),
        turn: prop,
      }
    }
  }
}
