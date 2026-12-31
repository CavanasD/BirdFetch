import AppKit

struct Species: Decodable {
  let id, name, zh, shape, title, titleZh: String
  let duration, rest, flap, speed, stride: Double
  let indices, displayFrames: [Int]
  let extraTitle, extraZh: String
  let extraDuration, perchMin, perchMax, arc, ripple: Double
  let beats, extraFrames: [Int]
  let track: [Double]
  let cycles: Int
  func walkingOffset(_ elapsed: Double) -> Double {
    let step = max(0, elapsed / stride)
    let i = Int(step) % 4
    return floor(step / 4) * track[4] + track[i] + (track[i + 1] - track[i]) * (step - floor(step))
  }
  var dove: Bool { !displayFrames.isEmpty }
  let size, wingFrames: Int
  var nightHeron: Bool { id == "night-heron" }
  var watchful: Bool { id == "kingfisher" }
  var perchTime: ClosedRange<Double> { perchMin...perchMax }
  var owl: Bool { shape == "owl" }
}

final class Atlas {
  let birds: [Species]
  let images: [CGImage]
  static let directions = 5
  let neck: [CGImage]
  init() throws {
    let folder = Bundle.main.resourceURL!
    birds = try JSONDecoder().decode(
      [Species].self, from: Data(contentsOf: folder.appendingPathComponent("birds.json")))
    func load(_ file: String, height: Int) throws -> [CGImage] {
      let bytes = try Data(contentsOf: folder.appendingPathComponent(file))
      let size = 48 * height * 4
      let rgb = CGColorSpaceCreateDeviceRGB()
      return stride(from: 0, to: bytes.count, by: size).map { offset in
        let data = bytes.subdata(in: offset..<(offset + size))
        return CGImage(
          width: 48, height: height, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: 48 * 4,
          space: rgb,
          bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
          provider: CGDataProvider(data: data as CFData)!, decode: nil, shouldInterpolate: false,
          intent: .defaultIntent)!
      }
    }
    images = try load("birds.rgba", height: 32)
    neck = try load("neck.rgba", height: 64).enumerated().map { index, image in
      let h = 33 + index / Self.directions
      return image.cropping(to: CGRect(x: 0, y: 64 - h, width: 48, height: h))!
    }
  }
  func icon(_ bird: Species) -> NSImage {
    NSImage(cgImage: images[bird.indices[0]], size: NSSize(width: 30, height: 20))
  }
}

final class Canvas: NSView {
  var image: CGImage?
  var mirrored = false, upsideDown = false
  weak var pet: Pet?
  override func draw(_ rect: NSRect) {
    guard let ctx = NSGraphicsContext.current?.cgContext, let image else { return }
    ctx.clear(bounds)
    ctx.interpolationQuality = .none
    ctx.setShouldAntialias(false)
    ctx.translateBy(x: mirrored ? bounds.width : 0, y: upsideDown ? bounds.height : 0)
    ctx.scaleBy(x: mirrored ? -1 : 1, y: upsideDown ? -1 : 1)
    ctx.draw(image, in: bounds)
  }
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
  var grabOffset: CGPoint?
  var dragged = false
  override func mouseDown(with event: NSEvent) {
    if event.modifierFlags.contains(.control) {
      rightMouseDown(with: event)
      return
    }
    guard let pet else { return }
    let mouse = NSEvent.mouseLocation
    grabOffset = CGPoint(x: pet.point.x - mouse.x, y: pet.point.y - mouse.y)
    dragged = false
  }
  override func mouseDragged(with event: NSEvent) {
    drag(to: NSEvent.mouseLocation)
  }
  func drag(to mouse: CGPoint) {
    guard let grabOffset, let pet else { return }
    pet.dragging = true
    dragged = true
    let p = CGPoint(x: mouse.x + grabOffset.x, y: mouse.y + grabOffset.y)
    let position = pet.clearOfDock(p, below: upsideDown ? 31 * pet.scale : 0, cursor: mouse)
    pet.move(position, frame: 0, hang: upsideDown)
  }
  override func mouseUp(with event: NSEvent) {
    guard grabOffset != nil, let pet else { return }
    grabOffset = nil
    pet.dragging = false
    if dragged {
      pet.travel(.nearby, immediately: pet.flock.paused)
    } else if event.clickCount == 2 {
      pet.poop()
    } else if !pet.flock.paused {
      pet.perform(stretch: pet.species.nightHeron)
    }
  }
  override func rightMouseDown(with event: NSEvent) {
    guard let pet else { return }
    NSMenu.popUpContextMenu(pet.flock.actions(pet), with: event, for: self)
  }
}

extension CGPoint {
  func distance(to b: CGPoint) -> CGFloat { hypot(x - b.x, y - b.y) }
}

enum Destination { case any, arrival, floor, window, hang, nearby }

final class Pet {
  unowned let flock: Flock
  let canvas = Canvas()
  let panel = NSPanel(
    contentRect: .zero, styleMask: [.nonactivatingPanel, .borderless], backing: .buffered,
    defer: false)
  var species: Species {
    didSet {
      courtStart = nil
      nextCourt = 0
      checkPairAt = 0
    }
  }
  var point = CGPoint.zero
  var target: Anchor?
  var departure = CGPoint.zero
  var flightStart = 0.0, flightDuration = 0.0
  var flying: Bool { flightDuration > 0 }
  var facingLeft = false, dragging = false
  var actStart = -100.0, nextAct = 0.0, nextWalk = 0.0, nextFlight = 0.0, walkStart = 0.0,
    walkEnd = 0.0
  var blinkAt = Double.random(in: 1...4)
  var shown = -1
  var scale: CGFloat { flock.scale * CGFloat(species.size) / 16 }
  var ledges: [Ledge] { flock.world.ledges(scale) }
  var lostSince: Double?
  var nextPoop = 0.0
  private weak var release: Dropping?
  private var courtStart: Double?
  private var nextCourt = 0.0, checkPairAt = 0.0
  var courting: Bool { courtStart != nil }
  var canCourt: Bool { species.dove && !dragging && !flying && release?.pose == nil }
  private var stretching = false
  private var extra = false
  private var actionDuration: Double { extra ? species.extraDuration : species.duration }
  var time: Double { flock.time }
  init(_ bird: Species, _ owner: Flock) {
    species = bird
    flock = owner
    canvas.pet = self
    panel.isOpaque = false
    panel.backgroundColor = .clear
    panel.hasShadow = false
    panel.level = .floating
    panel.hidesOnDeactivate = false
    panel.collectionBehavior = [
      .canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle, .stationary,
    ]
    panel.animationBehavior = .none
    panel.contentView = canvas
    panel.ignoresMouseEvents = owner.clickThrough
    resize()
    planDrop()
  }
  func resize() {
    panel.setContentSize(NSSize(width: 48 * scale, height: 32 * scale))
    canvas.needsDisplay = true
  }
  // A dragged bird's feet can be offscreen even while the cursor is still on that display.
  func clearOfDock(_ point: CGPoint, below: CGFloat, cursor: CGPoint? = nil) -> CGPoint {
    guard let display = flock.world.displays.first(where: { $0.frame.contains(cursor ?? point) })
    else { return point }
    let safe = display.safe
    var p = point
    if safe.minY > display.frame.minY { p.y = max(p.y, safe.minY + below) }
    if safe.minX > display.frame.minX { p.x = max(p.x, safe.minX + 24 * scale) }
    if safe.maxX < display.frame.maxX { p.x = min(p.x, safe.maxX - 24 * scale) }
    return p
  }
  func move(
    _ p: CGPoint, frame: Int, hang: Bool, neck: Int = 0, turn: Int = 0, displayIndex: Int? = nil
  ) {
    point = p
    let origin = CGPoint(
      x: (p.x - 24 * scale).rounded(), y: (p.y - (hang ? 31 : 1) * scale).rounded())
    let height = ((32 + CGFloat(neck)) * scale).rounded(.down)
    if panel.frame.height != height {
      panel.setFrame(
        CGRect(origin: origin, size: NSSize(width: 48 * scale, height: height)), display: false)
    } else if panel.frame.origin != origin {
      panel.setFrameOrigin(origin)
    }
    let pose = (neck - 1) * Atlas.directions + turn
    let index = neck > 0 ? -pose - 2 : (displayIndex ?? species.indices[frame])
    if shown != index || canvas.mirrored != facingLeft || canvas.upsideDown != hang {
      canvas.image = neck > 0 ? flock.atlas.neck[pose] : flock.atlas.images[index]
      shown = index
      canvas.mirrored = facingLeft
      canvas.upsideDown = hang
      canvas.needsDisplay = true
    }
  }
  // Two hesitant peeks, a sudden extension, a stare, then a double take.
  private func neckHeight(_ elapsed: Double, _ shelf: Ledge) -> Int {
    let keys: [(Double, Double)] = [
      (0, 0), (0.17, 3), (0.37, 3), (0.47, 1), (0.66, 10), (0.84, 10), (1.12, 28), (1.26, 26),
      (2.32, 26), (2.62, 9), (2.81, 9), (2.96, 16), (3.1, 16), (3.52, 0),
    ]
    let clearance = max(0, Int((shelf.screen.maxY - shelf.y) / scale) - 31)
    let peak = min(clearance, flock.atlas.neck.count / Atlas.directions)
    for (a, b) in zip(keys, keys.dropFirst()) where elapsed < b.0 {
      let t = max(0, (elapsed - a.0) / (b.0 - a.0))
      let h = a.1 + (b.1 - a.1) * t * t * (3 - 2 * t)
      return Int((h * Double(peak) / 28).rounded())
    }
    return 0
  }
  // Rotate just the head and curve the neck in the opposite direction.
  private func neckTurn(_ t: Double) -> Int {
    switch t {
    case 1.14..<1.23, 2.35..<2.44, 2.87..<2.97, 3.22..<3.31: return 1
    case 1.23..<1.56, 2.26..<2.35, 2.97..<3.22: return 2
    case 1.56..<1.66, 2.16..<2.26: return 3
    case 1.66..<2.16: return 4
    default: return 0
    }
  }
  private func startDisplay(at start: Double) {
    courtStart = start
    actStart = -100
    walkEnd = 0
    nextWalk = max(nextWalk, start + 6)
    nextFlight = max(nextFlight, start + 6)
    nextAct = start + 6
    nextCourt = start + Double.random(in: 55...100)
  }
  func court(automatic: Bool = false) {
    guard canCourt else { return }
    let partner = flock.pets.filter {
      $0 !== self && $0.species.id == species.id && $0.canCourt && $0.target?.key == target?.key
        && abs($0.point.y - point.y) < 1
        && (40 * scale...115 * scale).contains(abs($0.point.x - point.x))
        && (!automatic || (!$0.courting && time >= $0.nextCourt))
    }.min { abs($0.point.x - point.x) < abs($1.point.x - point.x) }
    if let partner {
      facingLeft = partner.point.x < point.x
      partner.facingLeft = !facingLeft
      partner.startDisplay(at: time + 0.85)
    } else if automatic {
      return
    }
    startDisplay(at: time)
  }
  func perform(stretch: Bool = false, secondary: Bool = false) {
    courtStart = nil
    extra = secondary
    stretching = stretch && species.nightHeron
    walkEnd = 0
    actStart = time
    nextAct = time + actionDuration + species.rest * Double.random(in: 0.65...1.3)
  }
  func settle() {
    flightDuration = 0
    perform(stretch: species.nightHeron)
    nextWalk = time + Double.random(in: 3...6)
    nextFlight = time + Double.random(in: species.perchTime)
  }
  func planDrop() {
    nextPoop = time + Double.random(in: species.id == "night-heron" ? 180...360 : 600...1200)
  }
  func poop() {
    courtStart = nil
    planDrop()
    walkEnd = 0
    let drop = Dropping(from: self)
    release = drop
    // Do not resume a half-finished gesture or doze immediately after release.
    actStart = -100
    nextAct = time + 3
    nextWalk = max(nextWalk, time + 2)
    blinkAt = max(blinkAt, time + 2)
    flock.nextDrop = time + 90
    flock.drops.append(drop)
  }
  func travel(_ mode: Destination, immediately: Bool = false) {
    courtStart = nil
    let all = ledges.filter { species.owl || !$0.inverted }
    var options: [Ledge]
    switch mode {
    case .arrival: options = all.filter { !$0.inverted }
    case .floor:
      options = all.filter { $0.kind == .dock || $0.kind == .desktop }
      if options.contains(where: { $0.kind == .dock }) { options.removeAll { $0.kind != .dock } }
    case .window: options = all.filter { $0.kind == .window }
    case .hang:
      options = all.filter { $0.kind == .underside }
      if options.isEmpty { options = all.filter { $0.kind == .ceiling } }
    case .nearby: options = all
    case .any:
      options = all.filter { $0.key != target?.key }
      if species.owl && canvas.upsideDown {
        options.removeAll { $0.inverted }
      } else if species.owl && Bool.random() && options.contains(where: { $0.inverted }) {
        options.removeAll { !$0.inverted }
      }
    }
    if options.isEmpty && mode != .arrival { options = all }
    guard !options.isEmpty else { return }
    let reserved = flock.pets.filter { $0 !== self }.map { ($0.destination ?? $0.point, $0.scale) }
    let companions =
      mode == .arrival && species.dove
      ? flock.pets.filter {
        $0 !== self && $0.species.id == species.id && $0.canCourt && !$0.courting
      } : []
    var best: (Ledge, CGPoint)?
    var score = CGFloat.infinity
    for shelf in options {
      var candidates = (0..<12).map { _ in CGFloat.random(in: shelf.range) }
      if mode == .nearby { candidates.append(shelf.clamp(point.x)) }
      let roomForTwo =
        mode == .arrival && species.dove
        && shelf.range.upperBound - shelf.range.lowerBound >= 54 * scale
      if roomForTwo {
        candidates += [shelf.range.lowerBound, shelf.range.upperBound]
      }
      let paired = companions.filter {
        $0.target?.key == shelf.key && shelf.range.contains($0.point.x)
      }.flatMap {
        [shelf.clamp($0.point.x - 54 * scale), shelf.clamp($0.point.x + 54 * scale)]
      }
      for x in candidates + paired {
        let p = CGPoint(x: x, y: shelf.y)
        let gap = reserved.map { $0.0.distance(to: p) - 25 * ($0.1 + scale) }.min() ?? 10000
        var cost: CGFloat = mode == .nearby ? point.distance(to: p) : .random(in: 0...100)
        if mode == .arrival && shelf.kind != .window { cost += 200 }
        // Leave room for a second dove even on a short ledge.
        if roomForTwo && max(x - shelf.range.lowerBound, shelf.range.upperBound - x) < 54 * scale {
          cost += 110
        }
        if gap >= 0 && paired.contains(x) { cost -= 275 }
        cost += max(0, -gap) * 100
        if mode == .any && point.distance(to: p) < 80 * scale { cost += 200 }
        if cost < score {
          score = cost
          best = (shelf, p)
        }
      }
    }
    guard let (shelf, p) = best else { return }
    lostSince = nil
    target = shelf.anchor(p.x)
    facingLeft = p.x < point.x
    walkEnd = 0
    if immediately {
      facingLeft = p.x > shelf.screen.midX
      settle()
      move(p, frame: 0, hang: shelf.inverted)
    } else {
      departure = CGPoint(x: point.x, y: point.y - (canvas.upsideDown ? 30 * scale : 0))
      flightStart = time
      flightDuration = min(4.5, max(0.55, point.distance(to: p) / species.speed + 0.35))
    }
  }
  var destination: CGPoint? {
    guard let target, let shelf = target.resolve(in: ledges) else { return nil }
    return CGPoint(x: target.x(on: shelf), y: shelf.y)
  }
  func tick(_ dt: Double) {
    guard !dragging else { return }
    guard let anchor = target, let shelf = anchor.resolve(in: ledges) else {
      if clearOfDock(point, below: canvas.upsideDown ? 31 * scale : 0) != point {
        travel(.nearby, immediately: true)
        return
      }
      // Resizing and switching windows can briefly obscure the same ledge.
      if lostSince == nil { lostSince = time }
      if flying || time - (lostSince ?? time) >= 0.8 {
        travel(.nearby)
      }
      return
    }
    lostSince = nil
    var x = anchor.x(on: shelf)
    if flying {
      let elapsed = time - flightStart
      let t = elapsed / flightDuration
      if t < 1 {
        let ease = t * t * (3 - 2 * t)
        let arc = sin(.pi * t)
        let endY = shelf.y - (shelf.inverted ? 30 * scale : 0)
        let cycle = elapsed / species.flap / Double(species.beats.count)
        let lift = min(species.arc, max(50, abs(x - departure.x) * 0.23))
          + species.ripple * sin(2 * .pi * cycle)
        // For near-vertical trips, circle out and back rather than moving like an elevator.
        let bend = max(0, 105 - abs(x - departure.x)) * (departure.x > shelf.screen.midX ? -1 : 1)
        let flightX = departure.x + (x - departure.x) * ease + bend * arc
        facingLeft = flightX < point.x
        let y = departure.y + (endY - departure.y) * ease + lift * arc
        let pos = CGPoint(
          x: flightX, y: min(max(departure.y, shelf.screen.maxY - 31 * scale), y))
        let wing = species.beats[Int(elapsed / species.flap) % species.beats.count]
        // The downstroke reaches one sprite row below the usual foot anchor.
        move(clearOfDock(pos, below: scale), frame: 6 + wing, hang: false)
        return
      }
      settle()
    }
    if species.dove {
      if !courting && !flock.quiet && time >= nextCourt && time >= checkPairAt {
        checkPairAt = time + 3
        court(automatic: true)
      }
      if let start = courtStart {
        let frame = max(0, Int((time - start) * 15))
        if frame < species.displayFrames.count {
          move(
            CGPoint(x: x, y: shelf.y), frame: 0, hang: false,
            displayIndex: species.displayFrames[frame])
          return
        }
        courtStart = nil
      }
    }
    if time >= nextFlight {
      if !flock.quiet && time >= flock.nextDeparture && release?.pose == nil
        && !flock.pets.contains(where: { $0.flying })
      {
        flock.nextDeparture = time + Double.random(in: 22...38)
        travel(.any)
        return
      }
      nextFlight = time + Double.random(in: 12...28)
    }
    if time >= nextPoop {
      if !flock.quiet && !shelf.inverted && time >= flock.nextDrop {
        poop()
      } else {
        nextPoop = time + Double.random(in: 45...90)
      }
    }
    if let pose = release?.pose {
      move(CGPoint(x: x, y: shelf.y), frame: species.indices.count - 4 + pose, hang: shelf.inverted)
      return
    }
    if time >= nextAct && time >= walkEnd {
      let stretch = species.nightHeron && !stretching
      perform(stretch: stretch, secondary: !stretch && !extra && Int.random(in: 0..<3) == 0)
    }
    var frame = 0
    if time - actStart < actionDuration {
      if extra {
        let frames = species.extraFrames
        let i = min(frames.count - 1, Int((time - actStart) / actionDuration * Double(frames.count)))
        move(CGPoint(x: x, y: shelf.y), frame: 0, hang: shelf.inverted, displayIndex: frames[i])
        return
      }
      if stretching && species.nightHeron {
        move(
          CGPoint(x: x, y: shelf.y), frame: 0, hang: false,
          neck: neckHeight(time - actStart, shelf), turn: neckTurn(time - actStart)
        )
        return
      }
      frame = 6 + species.wingFrames + min(35, Int((time - actStart) / species.duration * 36))
    } else if time >= nextWalk && !shelf.inverted && species.cycles > 0 {
      walkStart = time
      walkEnd = time + species.stride * 4 * Double(Int.random(in: species.cycles...species.cycles + 1))
      nextWalk = walkEnd + Double.random(in: flock.quiet ? 12...24 : 5...10)
      facingLeft = Bool.random()
    }
    if time < walkEnd {
      let elapsed = time - walkStart
      let distance = species.walkingOffset(elapsed) - species.walkingOffset(elapsed - dt)
      let proposed = x + (facingLeft ? -1 : 1) * distance * scale
      let free = flock.pets.allSatisfy {
        $0 === self
          || $0.point.distance(to: CGPoint(x: proposed, y: shelf.y)) > 22 * (scale + $0.scale)
      }
      if free && shelf.range.contains(proposed) {
        x = proposed
        target = shelf.anchor(x)
        frame = 2 + Int((time - walkStart) / species.stride) % 4
      } else {
        walkEnd = 0
        facingLeft.toggle()
      }
    }
    if time >= blinkAt {
      if time > blinkAt + 0.14 {
        blinkAt = time + Double.random(in: 2...6)
      } else if frame == 0 {
        frame = 1
      }
    }
    move(CGPoint(x: x, y: shelf.y), frame: frame, hang: shelf.inverted)
  }
}
