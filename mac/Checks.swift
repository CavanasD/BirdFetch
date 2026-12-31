import AppKit

func runChecks(_ flock: Flock) {
  let frame = CGRect(x: 0, y: 0, width: 1400, height: 900)
  let display = Display(id: 1, frame: frame, safe: CGRect(x: 0, y: 55, width: 1400, height: 815))
  func world(_ x: CGFloat) -> World {
    World(
      [display],
      [
        Surface(id: 1, bounds: CGRect(x: 500, y: 300, width: 300, height: 400)),
        Surface(id: 2, bounds: CGRect(x: x, y: 200, width: 1000, height: 400)),
      ])
  }
  print("Live ledges", flock.world.ledges(2).map { $0.kind })
  precondition(flock.atlas.birds.count == 65 && flock.pets.count == 3)
  for bird in flock.atlas.birds {
    precondition(
      bird.indices.count == 46 + bird.wingFrames
        && bird.extraFrames.count == 24 && Set(bird.extraFrames).count >= 3
        && bird.track.count == 5 && bird.track.first == 0
        && !bird.beats.isEmpty && bird.beats.allSatisfy { (0..<bird.wingFrames).contains($0) }
        && (bird.indices + bird.displayFrames + bird.extraFrames).allSatisfy {
          flock.atlas.images.indices.contains($0)
        })
  }
  flock.world = world(100)
  for pet in flock.pets { pet.travel(.floor, immediately: true) }
  let visible = flock.pets[0].ledges.filter { $0.kind == .window && $0.y == 600 }
  precondition(visible.count == 2 && visible.allSatisfy { !$0.range.contains(600) })
  let wagtail = flock.pets[0]
  let woodcock = flock.pets[1]
  let owl = flock.pets[2]
  wagtail.target = visible[0].anchor(300)
  wagtail.tick(0)
  precondition(wagtail.point == CGPoint(x: 300, y: 600))
  flock.world = world(160)
  wagtail.tick(0)
  precondition(wagtail.point == CGPoint(x: 360, y: 600))
  owl.travel(.hang, immediately: true)
  precondition(
    owl.canvas.upsideDown && owl.point.y == 200 || owl.canvas.upsideDown && owl.point.y == 300)
  woodcock.travel(.floor, immediately: true)
  precondition(woodcock.point.y == 55 && !woodcock.canvas.upsideDown)
  flock.world = World([display], [])
  wagtail.tick(0)
  precondition(!wagtail.flying)
  flock.time += 0.85
  wagtail.tick(0)
  precondition(wagtail.flying)
  owl.travel(.hang)
  for _ in 0..<165 {
    flock.time += 1 / 30
    for pet in flock.pets { pet.tick(1 / 30) }
  }
  precondition(!wagtail.flying && wagtail.point.y == display.safe.minY && owl.canvas.upsideDown)
  let king = flock.atlas.birds.first { $0.watchful }!
  let arrivals = Flock(flock.atlas)
  arrivals.world = world(100)
  arrivals.add(king)
  arrivals.add(flock.atlas.birds.first { $0.nightHeron }!)
  for pet in arrivals.pets {
    precondition(pet.target?.resolve(in: pet.ledges)?.kind == .window)
    precondition(arrivals.actions(pet).item(withTitle: "Courtship display") == nil)
  }
  arrivals.world = World([display], [])
  arrivals.add(king)
  let landed = arrivals.pets.last!
  precondition(
    landed.point.y == display.safe.minY && landed.target?.resolve(in: landed.ledges)?.kind == .dock)
  for scale: CGFloat in [0.75, 2, 5] {
    let ledges = arrivals.world.ledges(scale)
    precondition(ledges.allSatisfy { $0.y - ($0.inverted ? 31 * scale : 0) >= display.safe.minY })
  }
  let sideDock = Display(id: 2, frame: frame, safe: CGRect(x: 60, y: 0, width: 1340, height: 870))
  arrivals.world = World([sideDock], [])
  landed.travel(.floor, immediately: true)
  precondition(landed.point.y == frame.minY && landed.panel.frame.minX >= sideDock.safe.minX)
  precondition(landed.target?.resolve(in: landed.ledges)?.kind == .desktop)
  arrivals.world = World([display], [])
  landed.tick(0)
  precondition(landed.point.y == display.safe.minY)
  landed.canvas.grabOffset = CGPoint(x: 0, y: -20)
  landed.canvas.drag(to: CGPoint(x: 10, y: 1))
  precondition(landed.point.y == display.safe.minY)
  let mouseUp = NSEvent.mouseEvent(
    with: .leftMouseUp, location: .zero, modifierFlags: [], timestamp: 0,
    windowNumber: landed.panel.windowNumber, context: nil, eventNumber: 1, clickCount: 1, pressure: 1
  )!
  landed.canvas.mouseUp(with: mouseUp)
  precondition(landed.flying)
  for _ in 0..<150 {
    arrivals.time += 1 / 30
    landed.tick(1 / 30)
    precondition(landed.point.y >= display.safe.minY)
  }
  precondition(!landed.flying && landed.point.y == display.safe.minY)
  for dove in flock.atlas.birds where dove.dove {
    let pair = Flock(flock.atlas)
    pair.world = World(
      [display], [Surface(id: 42, bounds: CGRect(x: 80, y: 200, width: 1150, height: 340))])
    pair.add(dove)
    pair.add(dove)
    let a = pair.pets[0]
    let b = pair.pets[1]
    precondition(a.target?.key == b.target?.key && abs(a.point.distance(to: b.point) - 108) < 0.01)
    a.tick(0)
    precondition(!a.courting && !b.courting)
    pair.idle = 21
    a.tick(0)
    precondition(
      a.courting && b.courting && a.facingLeft == (b.point.x < a.point.x)
        && b.facingLeft != a.facingLeft)
    pair.time = 0.6
    for pet in pair.pets { pet.tick(0) }
    precondition(a.shown == dove.displayFrames[9] && b.shown == dove.displayFrames[0])
    pair.time = 4.3
    for pet in pair.pets { pet.tick(0) }
    precondition(!a.courting && b.courting)
    pair.time = 5
    for pet in pair.pets { pet.tick(0) }
    precondition(!a.courting && !b.courting && !a.flying && !b.flying)
    pair.pets.removeLast()
    let menu = pair.actions(a)
    menu.update()
    menu.performActionForItem(at: menu.indexOfItem(withTitle: "Courtship display"))
    precondition(a.courting)
    pair.select(king, for: a)
    a.tick(0)
    precondition(!a.courting && a.species.watchful)
  }
  flock.add(king)
  let fisher = flock.pets.last!
  precondition(fisher.scale < woodcock.scale && woodcock.scale < owl.scale)
  precondition(fisher.panel.frame.width == 72 && owl.panel.frame.width == 120)
  let old = fisher.panel.frame
  fisher.nextFlight = 0
  fisher.nextPoop = 0
  flock.idle = 0.2
  for _ in 0..<1800 {
    flock.time += 1 / 30
    fisher.tick(1 / 30)
    precondition(!fisher.flying && fisher.panel.frame == old && flock.drops.isEmpty)
  }
  flock.idle = 21
  fisher.nextFlight = 0
  fisher.tick(0)
  precondition(fisher.flying)
  wagtail.nextFlight = 0
  wagtail.tick(0)
  precondition(!wagtail.flying)
  flock.add(flock.atlas.birds.first { $0.id == "night-heron" }!)
  let heron = flock.pets.last!
  precondition(heron.nextPoop < flock.time + 361 && king.perchTime.lowerBound >= 100)
  let actions = flock.actions(heron)
  actions.update()
  func stretch() {
    actions.performActionForItem(at: actions.indexOfItem(withTitle: "Stretch neck"))
    flock.time += 1.12
    heron.tick(0)
  }
  let base = heron.panel.frame
  stretch()
  precondition(heron.panel.frame.minY == base.minY && heron.panel.frame.height == 150)
  precondition(heron.canvas.image?.height == 60)
  let forward = heron.shown
  flock.time += 0.25
  heron.tick(0)
  let front = heron.shown
  flock.time += 0.5
  heron.tick(0)
  precondition(front != forward && front != heron.shown && heron.panel.frame.minY == base.minY)
  flock.time += 1.75
  heron.tick(0)
  precondition(heron.panel.frame == base)
  let tight = World(
    [display], [Surface(id: 33, bounds: CGRect(x: 100, y: 600, width: 1100, height: 190))])
  let original = flock.world
  flock.world = tight
  heron.travel(.window, immediately: true)
  stretch()
  precondition(
    heron.panel.frame.maxY <= display.safe.maxY && heron.panel.frame.height > base.height)
  flock.world = original
  heron.travel(.floor, immediately: true)
  stretch()
  actions.performActionForItem(at: actions.indexOfItem(withTitle: "Poop now"))
  precondition(flock.drops.count == 1)
  let drop = flock.drops[0]
  heron.tick(0)
  precondition(heron.panel.frame.height == base.height)
  precondition(DropStyle("night-heron").stream > DropStyle("kingfisher").stream)
  precondition(DropStyle("kite").reach > DropStyle("grey-heron").reach)
  for id in ["eagle-owl", "owlet", "kestrel"] { precondition(DropStyle(id).reach == 0) }
  let contact = drop.start + drop.duration
  drop.update(contact - 0.1, world: flock.world)
  precondition(drop.pose == 3)
  let spray = drop.panel.contentView!
  let rendered = spray.bitmapImageRepForCachingDisplay(in: spray.bounds)!
  spray.cacheDisplay(in: spray.bounds, to: rendered)
  var occupied = 0
  for x in 0..<rendered.pixelsWide {
    if (0..<rendered.pixelsHigh).contains(where: {
      rendered.colorAt(x: x, y: $0)!.alphaComponent > 0
    }) {
      occupied += 1
    }
  }
  let columns = CGFloat(occupied) * spray.bounds.width / CGFloat(rendered.pixelsWide)
  precondition(columns >= 2 && columns <= 10)
  precondition(DropStyle("night-heron").reach == 0 && DropStyle("night-heron").rise == 0)

  precondition(!drop.update(contact + 1, world: flock.world))
  precondition(drop.panel.ignoresMouseEvents && drop.panel.frame.minY == 55)
  precondition(!drop.update(contact + 4.5, world: flock.world) && drop.panel.alphaValue < 0.51)
  precondition(drop.update(contact + 5.1, world: flock.world))
  let click = NSEvent.mouseEvent(
    with: .leftMouseUp, location: .zero, modifierFlags: [], timestamp: 0,
    windowNumber: heron.panel.windowNumber, context: nil, eventNumber: 2, clickCount: 2, pressure: 1
  )!
  heron.canvas.grabOffset = .zero
  heron.canvas.mouseUp(with: click)
  precondition(flock.drops.count == 2 && !heron.flying)
  let menu = NSMenu()
  flock.menuNeedsUpdate(menu)
  precondition(menu.items.contains { $0.title == "Add bird" })
  func language(_ name: String) {
    let choices = menu.item(withTitle: "Language / 语言")!.submenu!
    choices.update()
    choices.performActionForItem(at: choices.indexOfItem(withTitle: name))
    flock.menuNeedsUpdate(menu)
  }
  language("简体中文")
  let groups = menu.item(withTitle: "添加小鸟")!.submenu!.items
  precondition(groups.count == 3 && groups[1].title.hasPrefix("中型"))
  let names = Set(groups.flatMap { $0.submenu!.items.map { $0.title } })
  precondition(names.count == flock.atlas.birds.count && names.contains("丘鹬"))
  precondition(menu.item(withTitle: "鸟类图鉴") != nil)
  let extraMenu = flock.actions(wagtail)
  extraMenu.update()
  extraMenu.performActionForItem(at: extraMenu.indexOfItem(withTitle: wagtail.species.extraZh))
  flock.time += wagtail.species.extraDuration * 0.5
  wagtail.tick(0)
  precondition(wagtail.species.extraFrames.contains(wagtail.shown))
  let heronMenu = flock.actions(heron)
  precondition(
    ["伸长脖子", "单脚打盹", "立即拉屎", "换一只鸟"].allSatisfy { heronMenu.item(withTitle: $0) != nil })
  language("English")
  precondition(menu.item(withTitle: "Add bird") != nil)
  menu.update()
  menu.performActionForItem(at: menu.indexOfItem(withTitle: "Pause"))
  precondition(flock.paused)
  // Verify real AppKit drawing, including the foot position in both orientations.
  for pet in [woodcock, owl] {
    pet.move(pet.point, frame: 0, hang: pet.species.owl)
    let view = pet.canvas
    let rep = view.bitmapImageRepForCachingDisplay(in: view.bounds)!
    view.cacheDisplay(in: view.bounds, to: rep)
    let sy = Int((Double(rep.pixelsHigh) / 32).rounded())
    var top = rep.pixelsHigh
    var bottom = -1
    for y in 0..<rep.pixelsHigh {
      for x in 0..<rep.pixelsWide {
        let a = rep.colorAt(x: x, y: y)!.alphaComponent
        precondition(a == 0 || a == 1)
        if a == 1 {
          top = min(top, y)
          bottom = max(bottom, y)
        }
      }
    }
    precondition(pet.species.owl ? top == sy : bottom == rep.pixelsHigh - sy - 1, "Foot anchor")
  }
  print(
    "Passed · arrivals · Dock clearance · drag and release · paired and solo courtship · \(names.count) species · occlusion · moving window · lost perch · landing · inversion · menus · input idle · sizes · turning neck · bilingual menus · vertical stream · cleanup"
  )
  exit(0)
}
