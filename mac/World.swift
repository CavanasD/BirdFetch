import AppKit

struct Surface {
  let id: Int
  let bounds: CGRect
}

struct Display {
  let id: Int
  let frame: CGRect
  let safe: CGRect
}

enum Edge { case window, dock, desktop, underside, ceiling }

struct Ledge {
  let key: String
  let kind: Edge
  let range: ClosedRange<CGFloat>
  let y: CGFloat
  let parent: CGRect
  let screen: CGRect
  var inverted: Bool { kind == .underside || kind == .ceiling }
  func clamp(_ x: CGFloat) -> CGFloat { min(range.upperBound, max(range.lowerBound, x)) }
  func anchor(_ x: CGFloat) -> Anchor {
    Anchor(key: key, fraction: (clamp(x) - parent.minX) / parent.width)
  }
}

struct Anchor {
  let key: String
  var fraction: CGFloat
  func x(on shelf: Ledge) -> CGFloat { shelf.parent.minX + fraction * shelf.parent.width }
  func resolve(in ledges: [Ledge]) -> Ledge? {
    ledges.first { $0.key == key && abs($0.clamp(x(on: $0)) - x(on: $0)) < 0.001 }
  }
}

final class World {
  let displays: [Display], windows: [Surface]
  private var cache = [CGFloat: [Ledge]]()
  init(_ displays: [Display] = [], _ windows: [Surface] = []) {
    self.displays = displays
    self.windows = windows
  }
  func ledges(_ scale: CGFloat) -> [Ledge] {
    if let saved = cache[scale] { return saved }
    let edges = Self.edges(displays, windows, scale)
    cache[scale] = edges
    return edges
  }

  // Convert Quartz's top-left coordinates into AppKit's global bottom-left coordinates.
  static func surfaces(top: CGFloat) -> [Surface] {
    let info =
      CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID)
      as? [[String: Any]] ?? []
    return info.compactMap { row in
      guard row[kCGWindowLayer as String] as? Int == 0,
        row[kCGWindowOwnerPID as String] as? Int32 != ProcessInfo.processInfo.processIdentifier,
        (row[kCGWindowAlpha as String] as? Double ?? 1) > 0.05,
        let id = row[kCGWindowNumber as String] as? Int,
        let data = row[kCGWindowBounds as String] as? [String: CGFloat],
        let x = data["X"], let y = data["Y"], let w = data["Width"], let h = data["Height"],
        w >= 50, h >= 32
      else { return nil }
      return Surface(id: id, bounds: CGRect(x: x, y: top - y - h, width: w, height: h))
    }
  }

  static func read() -> World {
    let screens = NSScreen.screens
    guard let primary = screens.first else { return World() }
    let displays = screens.map {
      Display(
        id: ($0.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? Int) ?? 0,
        frame: $0.frame, safe: $0.visibleFrame)
    }
    return World(displays, surfaces(top: primary.frame.maxY))
  }

  static func edges(_ displays: [Display], _ windows: [Surface], _ scale: CGFloat) -> [Ledge] {
    var result = [Ledge]()
    let pad = 24 * scale
    let height = 31 * scale
    for display in displays {
      let safe = display.safe
      guard safe.width > 2 * pad, safe.height > height else { continue }
      func add(
        _ kind: Edge, _ id: Int, _ rect: CGRect, _ y: CGFloat, _ front: ArraySlice<Surface> = []
      ) {
        let inverted = kind == .underside || kind == .ceiling
        let base = inverted ? y - height : y
        guard base >= (kind == .desktop ? display.frame.minY : safe.minY),
          base + height <= safe.maxY
        else { return }
        let minX = max(safe.minX, rect.minX)
        let maxX = min(safe.maxX, rect.maxX)
        guard maxX - minX >= 2 * pad else { return }
        var spans = [(minX, maxX)]
        // Only keep segments whose approach and contact edge are visible.
        for other in front
        where other.bounds.minY < base + height + 1 && other.bounds.maxY > base - 1 {
          spans = spans.flatMap { left, right in
            [(left, min(right, other.bounds.minX)), (max(left, other.bounds.maxX), right)].filter {
              $0.1 - $0.0 >= 2 * pad
            }
          }
        }
        for (left, right) in spans {
          result.append(
            Ledge(
              key: "\(display.id).\(kind).\(id)", kind: kind, range: (left + pad)...(right - pad),
              y: y, parent: rect, screen: safe))
        }
      }
      // macOS exposes the reserved strip, but not individual Dock tile bounds.
      let dock = safe.minY - display.frame.minY > 5
      let floor = dock ? safe.insetBy(dx: safe.width * 0.28, dy: 0) : safe
      add(dock ? .dock : .desktop, 0, floor, safe.minY)
      if dock {
        // Keep new arrivals at the physical screen edge, clear of the central Dock.
        let width = min(safe.width / 2, max(safe.width * 0.18, 2 * pad))
        for (i, x) in [safe.minX, safe.maxX - width].enumerated() {
          let side = CGRect(x: x, y: display.frame.minY, width: width, height: display.frame.height)
          add(.desktop, i + 1, side, side.minY)
        }
      }
      add(.ceiling, 0, safe, safe.maxY)
      for (i, window) in windows.enumerated() {
        let r = window.bounds
        guard r.intersects(safe), r.height >= 60 else { continue }
        add(.window, window.id, r, r.maxY, windows[..<i])
        add(.underside, window.id, r, r.minY, windows[..<i])
      }
    }
    return result
  }
}
