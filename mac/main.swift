import AppKit

final class Action: NSMenuItem {
  let callback: () -> Void
  init(_ name: String, _ block: @escaping () -> Void) {
    callback = block
    super.init(title: name, action: #selector(invoke), keyEquivalent: "")
    target = self
  }
  required init(coder: NSCoder) { fatalError() }
  @objc private func invoke() { callback() }
}
extension NSMenu {
  @discardableResult func entry(_ name: String, _ block: @escaping () -> Void) -> NSMenuItem {
    let item = Action(name, block)
    addItem(item)
    return item
  }
  func group(_ name: String, _ sub: NSMenu, icon: NSImage? = nil) {
    let item = NSMenuItem(title: name, action: nil, keyEquivalent: "")
    item.image = icon
    addItem(item)
    item.submenu = sub
  }
  func heading(_ text: String) {
    let item = NSMenuItem(title: text, action: nil, keyEquivalent: "")
    item.isEnabled = false
    addItem(item)
  }
}

final class Flock: NSObject, NSApplicationDelegate, NSMenuDelegate {
  let atlas: Atlas
  let defaults = UserDefaults.standard
  let initial = ["wagtail", "woodcock", "eagle-owl"]
  let testing = CommandLine.arguments.contains("--self-test")
  var chinese = false
  func tr(_ english: String, _ chineseText: String) -> String { chinese ? chineseText : english }
  func name(_ bird: Species) -> String { tr(bird.name, bird.zh) }

  var pets = [Pet]()
  var world = World()
  var drops = [Dropping]()
  var idle = 0.0
  var nextDeparture = 0.0, nextDrop = 0.0
  var quiet: Bool { idle < 20 }

  // Read only elapsed times. No event tap, key contents or mouse history.
  static func secondsIdle() -> Double {
    [
      CGEventType.keyDown, .flagsChanged, .mouseMoved, .leftMouseDown, .rightMouseDown,
      .otherMouseDown, .leftMouseDragged, .rightMouseDragged, .scrollWheel,
    ].map {
      CGEventSource.secondsSinceLastEventType(.hidSystemState, eventType: $0)
    }.min() ?? 0
  }
  var scale: CGFloat = 2
  var time = 0.0
  var paused = false, clickThrough = false
  var last = ProcessInfo.processInfo.systemUptime
  var nextRead = 0.0
  var status: NSStatusItem!
  var timer: Timer?
  init(_ atlas: Atlas) { self.atlas = atlas }
  func applicationDidFinishLaunching(_ notification: Notification) {
    if !testing {
      chinese = defaults.string(forKey: "language") == "zh-Hans"
      clickThrough = defaults.bool(forKey: "pass")
      let saved = defaults.integer(forKey: "size")
      if (1...4).contains(saved) { scale = CGFloat(saved) }
    }
    world = World.read()
    let ids = testing ? initial : defaults.stringArray(forKey: "species") ?? initial
    for id in ids {
      if let bird = atlas.birds.first(where: { $0.id == id }) { add(bird) }
    }
    if testing {
      runChecks(self)
      return
    }
    status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    status.button?.image = atlas.icon(atlas.birds.first { $0.id == "wagtail" }!)
    status.button?.toolTip = "BirdFetch"
    let menu = NSMenu()
    menu.delegate = self
    status.menu = menu
    last = ProcessInfo.processInfo.systemUptime
    let timer = Timer(timeInterval: 1 / 30, repeats: true) { [weak self] _ in self?.tick() }
    timer.tolerance = 0.005
    RunLoop.main.add(timer, forMode: .common)
    self.timer = timer
  }
  func save() {
    guard !testing else { return }
    defaults.set(chinese ? "zh-Hans" : "en", forKey: "language")
    defaults.set(pets.map { $0.species.id }, forKey: "species")
    defaults.set(Int(scale), forKey: "size")
    defaults.set(clickThrough, forKey: "pass")
  }
  func tick() {
    let now = ProcessInfo.processInfo.systemUptime
    let dt = min(0.08, now - last)
    last = now
    if !drops.isEmpty {
      drops.removeAll { $0.update(now, world: world) }
    }
    guard !paused && !pets.isEmpty else { return }
    time += dt
    if time >= nextRead {
      world = World.read()
      idle = Self.secondsIdle()
      nextRead = time + 0.32
    }
    for pet in pets { pet.tick(dt) }
  }
  func add(_ bird: Species) {
    let pet = Pet(bird, self)
    let whereTo: Destination = bird.owl ? .hang : .arrival
    pet.travel(whereTo, immediately: true)
    pets.append(pet)
    if !testing { pet.panel.orderFrontRegardless() }
  }
  func select(_ bird: Species, for pet: Pet?) {
    if !testing { world = World.read() }
    if let pet {
      pet.species = bird
      pet.resize()
      pet.planDrop()
      if pet.canvas.upsideDown && !bird.owl {
        pet.travel(.arrival)
      } else if bird.owl {
        pet.travel(.hang)
      } else {
        pet.travel(.nearby, immediately: true)
      }
    } else {
      add(bird)
    }
    paused = false
    save()
  }
  func chooser(_ pet: Pet?) -> NSMenu {
    let menu = NSMenu()
    let locale = Locale(identifier: chinese ? "zh_CN@collation=pinyin" : "en_US")
    for (size, label) in [
      (12, tr("Small", "小型")), (16, tr("Medium", "中型")), (20, tr("Large", "大型")),
    ] {
      let rows = atlas.birds.filter { $0.size == size }.sorted {
        name($0).compare(name($1), options: [.caseInsensitive], range: nil, locale: locale)
          == .orderedAscending
      }
      let sub = NSMenu()
      for species in rows {
        let item = sub.entry(name(species)) { self.select(species, for: pet) }
        item.image = atlas.icon(species)
        item.toolTip = tr(species.zh, species.name)
        if species.id == pet?.species.id { item.state = .on }
      }
      menu.group("\(label)  ·  \(rows.count)", sub)
    }
    return menu
  }
  func actions(_ pet: Pet) -> NSMenu {
    let menu = NSMenu()
    menu.heading(name(pet.species))
    if pet.species.nightHeron {
      menu.entry(tr("Stretch neck", "伸长脖子")) {
        self.paused = false
        pet.perform(stretch: true)
      }
    }
    if pet.species.dove {
      menu.entry(tr("Courtship display", "求偶展示")) {
        self.paused = false
        pet.court()
      }.isEnabled = pet.canCourt
    }
    menu.entry(tr(pet.species.title, pet.species.titleZh)) {
      self.paused = false
      pet.perform()
    }
    menu.entry(tr(pet.species.extraTitle, pet.species.extraZh)) {
      self.paused = false
      pet.perform(secondary: true)
    }
    if let guide = Bundle.main.url(forResource: "field-guide", withExtension: "html"),
      var parts = URLComponents(url: guide, resolvingAgainstBaseURL: false)
    {
      parts.fragment = pet.species.id
      if let url = parts.url {
        menu.entry(tr("Show in field guide", "在图鉴中查看")) { NSWorkspace.shared.open(url) }
      }
    }
    menu.addItem(.separator())
    menu.entry(tr("Poop now", "立即拉屎")) { pet.poop() }
    menu.entry(tr("Fly somewhere", "换个地方")) {
      self.paused = false
      pet.travel(.any)
    }
    menu.entry(tr("Perch on a window", "停在窗口上沿")) {
      self.paused = false
      pet.travel(.window)
    }.isEnabled = pet.ledges.contains { $0.kind == .window }
    menu.entry(
      pet.ledges.contains { $0.kind == .dock }
        ? tr("Land on the Dock", "停在程序坞上") : tr("Land at screen bottom", "停在屏幕底部")
    ) {
      self.paused = false
      pet.travel(.floor)
    }
    if pet.species.owl {
      menu.entry(tr("Hang upside down", "倒挂")) {
        self.paused = false
        pet.travel(.hang)
      }
    }
    menu.addItem(.separator())
    menu.group(tr("Change bird", "换一只鸟"), chooser(pet))
    menu.entry(tr("Remove bird", "移除这只鸟")) {
      pet.panel.orderOut(nil)
      self.pets.removeAll { $0 === pet }
      self.save()
    }
    return menu
  }
  func menuNeedsUpdate(_ menu: NSMenu) {
    menu.removeAllItems()
    menu.heading(
      tr("BirdFetch  ·  \(pets.count) in your flock", "BirdFetch  ·  共 \(pets.count) 只鸟"))
    for pet in pets { menu.group(name(pet.species), actions(pet), icon: atlas.icon(pet.species)) }
    menu.group(tr("Add bird", "添加小鸟"), chooser(nil))
    if let url = Bundle.main.url(forResource: "field-guide", withExtension: "html") {
      menu.entry(tr("Field guide", "鸟类图鉴")) { NSWorkspace.shared.open(url) }
    }
    menu.addItem(.separator())
    menu.entry(tr("Fly together", "一起飞")) {
      self.paused = false
      self.pets.forEach { $0.travel(.any) }
    }
    menu.entry(paused ? tr("Resume", "继续活动") : tr("Pause", "暂停活动")) { self.paused.toggle() }
    menu.entry(tr("Click through birds", "鼠标穿透")) {
      self.clickThrough.toggle()
      for pet in self.pets { pet.panel.ignoresMouseEvents = self.clickThrough }
      self.save()
    }.state = clickThrough ? .on : .off
    let sizes = NSMenu()
    for n in 1...4 {
      sizes.entry("\(n)×  ·  \(tr("Base","基准")) \(48*n) × \(32*n) pt") {
        self.scale = CGFloat(n)
        self.world = World.read()
        for pet in self.pets {
          pet.resize()
          pet.travel(.nearby, immediately: true)
        }
        self.save()
      }.state = CGFloat(n) == scale ? .on : .off
    }
    menu.group(tr("Overall scale", "整体缩放"), sizes)
    let languages = NSMenu()
    for (label, zh) in [("English", false), ("简体中文", true)] {
      languages.entry(label) {
        self.chinese = zh
        self.save()
      }.state = chinese == zh ? .on : .off
    }
    menu.group("Language / 语言", languages)
    menu.addItem(.separator())
    menu.entry(tr("Quit BirdFetch", "退出 BirdFetch")) { NSApp.terminate(nil) }.keyEquivalent = "q"
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let flock = Flock(try Atlas())
app.delegate = flock
app.run()
