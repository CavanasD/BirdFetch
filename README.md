# BirdFetch

BirdFetch is a macOS menu bar app with 50 species of animated pixel birds. They perch on window edges, follow windows as they move, and fly between perches when your Mac is idle.

[Download for Apple silicon](https://github.com/CavanasD/BirdFetch/releases/latest/download/BirdFetch-macOS.zip) · [Illustrated field guide](docs/field-guide.png) · [Build from source](#build-and-test)

macOS 13+ · English / 简体中文

![Small, medium and large birds](docs/desktop.gif)

## Installation

1. Download **BirdFetch-macOS.zip** from the [latest release](https://github.com/CavanasD/BirdFetch/releases/latest) and unzip it.
2. Move **BirdFetch.app** to Applications and open it.
3. Click the wagtail icon in the menu bar to manage your birds. On first launch, a White Wagtail, a Eurasian Woodcock and a Eurasian Eagle-Owl appear.

The download is for Apple silicon. The app is ad-hoc signed and has not been notarized by Apple. If macOS blocks it, you can [build it locally](#build-and-test).

在搭载 Apple 芯片的 Mac 上，下载并解压 **BirdFetch-macOS.zip**，将 **BirdFetch.app** 拖入「应用程序」后打开。点击菜单栏的白鹡鸰图标，选择 **Language / 语言 → 简体中文**。此版本未经 Apple 公证，也可以从源码构建。

## Controls

| Gesture | Action |
| --- | --- |
| Click a bird | Play its signature movement |
| Double-click | Trigger a dropping. The white mark fades after five seconds. |
| Drag and release | Move the bird to a nearby perch |
| Right-click | Choose a movement or perch, change species, or remove the bird |
| Click the menu bar icon | Add birds, pause activity, adjust settings, or quit |

**Add bird** groups species by size. **Overall scale** resizes the whole flock. Hover over a species name to see it in the other language.

Enable **Click through birds** to interact with windows beneath the birds. You can still control each bird from the menu bar. BirdFetch remembers your birds, language, scale and click-through setting.

从 **添加小鸟** 按小型、中型、大型选择鸟种。**整体缩放** 会同时调整所有鸟的大小。开启 **鼠标穿透** 后，可通过菜单栏操作每只鸟。

## Perches and activity

Birds prefer visible window ledges. If no ledge is available, they settle at the bottom of the screen. Owls can hang upside down beneath a window or the menu bar.

Choose **Land on the Dock** to send a bird to the middle of the space macOS reserves for the Dock. With a hidden or side Dock, use **Land at screen bottom** instead.

Birds avoid taking off while you type, move the mouse or scroll, and for 20 seconds afterwards. They can still move if their perch disappears or you send them flying.

### Dove courtship

Two nearby Spotted Doves or two Oriental Turtle Doves on the same ledge can face each other and take turns displaying while your Mac is idle. Spotted Doves bow to show their collars. Oriental Turtle Doves hop and puff out their necks.

Right-click a perched dove and choose **Courtship display** to start immediately. A single dove can also perform the display.

从 **添加小鸟 → 中型** 添加两只珠颈斑鸠或两只山斑鸠。两只同种斑鸠靠近停在同一条边上时，电脑空闲期间就有机会互相求偶。右键选择 **求偶展示** 可立即触发，单只也能表演。

![Spotted Doves and Oriental Turtle Doves taking turns](docs/courtship.gif)

### Night Heron

Click a perched Night Heron to make it stretch its neck and look around. The stretch depends on the space above the bird. Its right-click menu also includes **Stretch neck** and **Tuck a foot and doze**.

![Night Heron stretching its neck and demonstrating the double-click action](docs/heron.gif)

### Droppings

Double-click a bird or choose **Poop now**. Birds can also leave droppings while your Mac is idle. The marks let clicks pass through and fade even when the flock is paused.

![Three double-click animations](docs/droppings.gif)

## Privacy

BirdFetch runs locally. It uses window positions and dimensions to find perches and checks elapsed idle time to schedule flights. It does not capture screen images or read what you type. No Accessibility permission is required.

## Build and test

Requires macOS 13 or newer, the Xcode command line tools and Node.js 20 or newer.

```sh
git clone https://github.com/CavanasD/BirdFetch.git
cd BirdFetch
npm run build
open dist/BirdFetch.app
```

The build ad-hoc signs the app for the current Mac. The built app runs without Node.js.

Run `npm test` in a logged-in desktop session to check the animations, build the app and test AppKit drawing, menus and perch tracking.
