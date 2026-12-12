import AppKit

// Animation parameters in sprite pixels and seconds, deliberately exaggerated.
struct DropStyle {
  let reach, rise, thickness, delay, stream, transit: Double

  init(_ id: String) {
    switch id {
    case "night-heron":
      (reach, rise, thickness, delay, stream, transit) = (0, 0, 2.5, 0.24, 0.52, 0.35)
    case "cormorant":
      (reach, rise, thickness, delay, stream, transit) = (26, 1, 4, 0.21, 0.32, 0.31)
    case "kingfisher":
      (reach, rise, thickness, delay, stream, transit) = (20, 1, 1.8, 0.13, 0.11, 0.17)
    case "grey-heron":
      (reach, rise, thickness, delay, stream, transit) = (38, 0, 2.1, 0.23, 0.36, 0.39)
    case "egret": (reach, rise, thickness, delay, stream, transit) = (26, 0, 1.5, 0.2, 0.32, 0.34)
    case "kite": (reach, rise, thickness, delay, stream, transit) = (55, 5, 2, 0.18, 0.19, 0.41)
    case "owlet", "eagle-owl", "kestrel":
      (reach, rise, thickness, delay, stream, transit) = (0, 0, 2.6, 0.18, 0, 0.23)
    default: (reach, rise, thickness, delay, stream, transit) = (9, 0, 2.5, 0.14, 0, 0.24)
    }
  }

  func pose(_ elapsed: Double) -> Int? {
    if elapsed < delay { return min(3, Int(4 * elapsed / delay)) }
    let after = elapsed - delay - stream
    if after < 0.08 { return 3 }
    if after < 0.26 { return max(0, 2 - Int((after - 0.08) / 0.06)) }
    return nil
  }
}

private final class Splash: NSView {
  let style: DropStyle
  let unit, height, travel, impactX, transit: CGFloat
  var clock = -1.0

  init(style: DropStyle, scale: CGFloat, height: CGFloat, travel: CGFloat, transit: Double) {
    self.style = style
    self.transit = transit
    self.unit = scale.rounded()
    self.height = height
    self.travel = travel
    // Keep an empty margin for splash pixels on either side of the impact.
    let pad = 12 * unit
    impactX = pad + max(0, travel)
    super.init(
      frame: CGRect(
        x: 0, y: 0, width: ceil(abs(travel) + 2 * pad),
        height: ceil(height + pad + style.rise * unit)))
  }
  required init?(coder: NSCoder) { fatalError() }
  func advance(_ t: Double) {
    let end = transit + style.stream + 0.35
    if t != clock && (clock < end || t < end) { needsDisplay = true }
    clock = t
  }
  override func draw(_ rect: NSRect) {
    guard let ctx = NSGraphicsContext.current?.cgContext else { return }
    ctx.clear(bounds)
    guard clock >= 0 else { return }
    ctx.setShouldAntialias(false)
    ctx.translateBy(x: impactX, y: 0)
    ctx.scaleBy(x: unit, y: unit)
    let white = NSColor(calibratedRed: 1, green: 1, blue: 0.98, alpha: 1).cgColor
    let shade = NSColor(calibratedRed: 0.73, green: 0.81, blue: 0.89, alpha: 1).cgColor
    func block(_ x: Double, _ y: Double, _ w: Double, _ h: Double, _ color: CGColor) {
      ctx.setFillColor(color)
      ctx.fill(CGRect(x: x.rounded(), y: y.rounded(), width: w, height: h))
    }
    func bead(_ x: Double, _ y: Double, _ d: Double) {
      let w = max(1, d.rounded())
      let left = x - floor(w / 2)
      let bottom = y - floor(w / 2)
      if w > 1 { block(left, bottom, w, 1, shade) }
      block(left, bottom + (w > 1 ? 1 : 0), w, max(1, w - 1), white)
    }

    // Sample along the trajectory at sub-pixel intervals. Each sample was
    // emitted at a different instant. The last part separates into beads.
    let samples = max(1, Int(ceil(hypot(travel, height) / unit * 2)))
    let front = min(1, clock / transit)
    let back = max(0, (clock - style.stream) / transit)
    if back <= 1 {
      let steps = Int(ceil((front - back) * Double(samples)))
      for j in 0...steps {
        let t = front - (front - back) * Double(j) / Double(max(1, steps))
        let release = style.stream > 0 ? (clock - t * transit) / style.stream : 0
        let tail = max(0, (release - 0.56) / 0.44)
        if tail > 0 {
          let gaps = style.reach == 0 ? 3.0 : 5.0
          if sin(tail * gaps * Double.pi) < 0.2 { continue }
        }
        let x = (t - 1) * travel / unit
        let y = (1 - t * t) * height / unit + 4 * style.rise * t * (1 - t)
        let diameter =
          style.reach == 0 && style.stream > 0
          ? (tail > 0 ? 1.5 : (t > 0.78 ? 3 : 2)) : style.thickness * (1 - 0.58 * tail)
        bead(x, y, diameter)
      }
    }
    let age = clock - transit
    if age >= 0 {
      let r = (style.thickness * 1.8).rounded()
      block(-r, 0, 2 * r, 1, shade)
      block(1 - r, 1, 2 * r - 2, 1, white)
      if r >= 4 { block(-2, 2, 4, 1, white) }
      // Two waves of splash, with the last flecks settling on the ledge.
      for i in 0..<5 {
        let lag = Double(i % 2) * min(style.stream, 0.14)
        if age < lag { continue }
        let t = min(1, (age - lag) / (0.19 + 0.03 * Double(i)))
        let x = (i % 2 == 0 ? -1.0 : 1.0) * (r + Double(i)) * t
        let y = 4 * t * (1 - t) * Double(3 + i % 3)
        if t < 1 || i == 3 || i == 4 { block(x, y, 1, 1, white) }
      }
    }
  }
}

// Ephemeral, click-through pixels only. Their clock keeps running during Pause.
final class Dropping {
  let panel = NSPanel(
    contentRect: .zero, styleMask: [.nonactivatingPanel, .borderless], backing: .buffered,
    defer: false)
  private let view: Splash
  let start = ProcessInfo.processInfo.systemUptime
  let anchor: Anchor?
  let size: CGFloat
  let duration: Double
  private(set) var pose: Int? = 0

  init(from bird: Pet) {
    let direction: CGFloat = bird.facingLeft ? 1 : -1
    let s = bird.scale
    let style = DropStyle(bird.species.id)
    size = s.rounded() / 3
    let hang = bird.canvas.upsideDown
    let perched = !hang && !bird.flying
    let originY = bird.point.y + (hang ? -10 : bird.species.shape == "heron" ? 8 : 7) * s
    let originX =
      bird.point.x + direction * (bird.species.owl || bird.species.nightHeron ? 12 : 10) * s
    let landingX: CGFloat = originX + direction * style.reach * s
    let below = bird.flock.world.ledges(size).filter { !$0.inverted && $0.y <= originY }
    // Shorten a perched jet at the edge rather than aiming for a distant Dock.
    let current =
      perched ? below.first { $0.key == bird.target?.key && $0.range.contains(bird.point.x) } : nil
    let shelf =
      current ?? below.filter { $0.range.contains(landingX) }.max { $0.y < $1.y }
      ?? below.filter { $0.kind == .dock || $0.kind == .desktop }.min {
        abs($0.clamp(landingX) - landingX) < abs($1.clamp(landingX) - landingX)
      }
    anchor = shelf?.anchor(landingX)
    let height = max(0, originY - (shelf?.y ?? originY))
    let travel: CGFloat = style.reach == 0 ? 0 : (shelf?.clamp(landingX) ?? landingX) - originX
    let transit = max(style.transit, sqrt(height / 800))
    duration = style.delay + transit
    view = Splash(style: style, scale: s, height: height, travel: travel, transit: transit)
    panel.isOpaque = false
    panel.hasShadow = false
    panel.backgroundColor = .clear
    panel.level = .floating
    panel.hidesOnDeactivate = false
    panel.ignoresMouseEvents = true
    panel.collectionBehavior = [
      .canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle, .stationary,
    ]
    panel.animationBehavior = .none
    panel.setContentSize(view.frame.size)
    panel.contentView = view
    if !update(start, world: bird.flock.world) && !bird.flock.testing {
      panel.orderFrontRegardless()
    }
  }
  @discardableResult func update(_ now: Double, world: World) -> Bool {
    let elapsed = max(0, now - start)
    let age = elapsed - duration
    guard age < 5, let anchor, let shelf = anchor.resolve(in: world.ledges(size)) else {
      pose = nil
      panel.orderOut(nil)
      return true
    }
    pose = view.style.pose(elapsed)
    let position = CGPoint(x: (anchor.x(on: shelf) - view.impactX).rounded(), y: shelf.y.rounded())
    if position != panel.frame.origin { panel.setFrameOrigin(position) }
    view.advance(elapsed - view.style.delay)
    panel.alphaValue = min(1, 5 - age)
    return false
  }
}
