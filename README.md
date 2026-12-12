# BirdFetch

50 animated pixel birds for your Mac. A kingfisher watches from a window, a wagtail flicks its tail, and a pair of doves might start a courtship dance while you take a break.

[Download for Apple silicon](https://github.com/CavanasD/BirdFetch/releases/latest/download/BirdFetch-macOS.zip) · [Meet all 50 birds](docs/field-guide.png) · [Build from source](#build-and-test)

macOS 13+ · English / 简体中文

![Small, medium and large birds](docs/desktop.gif)

![Night Heron stretching its neck and demonstrating the double-click action](docs/heron.gif)

## Start

1. Download **BirdFetch-macOS.zip** from the [latest release](https://github.com/CavanasD/BirdFetch/releases/latest) and unzip it.
2. Move **BirdFetch.app** to Applications and open it. This build is ad-hoc signed and has no Apple notarization. If macOS blocks it, you can [build locally](#build-and-test).
3. Click the small wagtail in the menu bar to manage your flock. The first three birds are a White Wagtail, a Eurasian Woodcock and a Eurasian Eagle-Owl.

The app runs locally and remembers your flock, language, pixel size and click-through setting.

在搭载 Apple 芯片的 Mac 上，下载并解压 **BirdFetch-macOS.zip**，将 **BirdFetch.app** 拖入「应用程序」后打开。此版本未经 Apple 公证，也可以从源码构建。

| Gesture | Action |
| --- | --- |
| Click a bird | Play its signature movement |
| Double-click | Poop now. The white splash fades after five seconds. |
| Drag and release | Find a nearby perch |
| Right-click | Fly somewhere, choose a perch, poop now, change species or remove the bird |
| Click the menu bar bird | Add birds, send the flock flying, pause, change pixel size, toggle click-through or quit |

**Click through birds** leaves all controls available from the menu bar. Choose **Language / 语言** to switch between English and Simplified Chinese. Bird names, gestures and menus change together. The app remembers the choice. Under **Add bird**, each size group is sorted alphabetically in English or by pinyin in Chinese. Hover over a bird name for the other language.

在菜单栏点击小鸟图标，选择 **Language / 语言 → 简体中文**。从 **添加小鸟 → 中型 → 丘鹬** 可以找到丘鹬。体型按鸟种分成小、中、大三档，**整体缩放** 会同时调整所有鸟的显示大小。

[See the illustrated field guide](docs/field-guide.png).

## Dove courtship

Add two Spotted Doves or two Oriental Turtle-Doves. When space allows, the second lands beside the first. Nearby doves of the same species on the same ledge face each other and take turns displaying during idle time. Right-click a perched dove and choose **Courtship display** to start immediately, even with a single bird.

The [Spotted Dove](https://www.audubon.org/field-guide/bird/spotted-dove) bows to show its spotted collar. The [Oriental Turtle-Dove](https://www.oiseaux-birds.com/card-oriental-turtle-dove.html) hops and puffs out its neck. The delayed response, fanned tails and floating hearts are playful touches.

从 **添加小鸟 → 中型** 添加两只珠颈斑鸠或两只山斑鸠。两只同种斑鸠靠近停在同一条边上，电脑空闲时就有机会相互求偶。右键点 **求偶展示** 可以立即触发，单只也能表演。

![Spotted Doves and Oriental Turtle-Doves taking turns](docs/courtship.gif)

## Night Heron

Click a perched Night Heron to see it stretch its neck, turn to face you and look back over its shoulder. The bird limits the stretch to the space below the menu bar. For a full stretch, choose **Land on the Dock**. The context menu also has **Stretch neck** and **Tuck a foot and doze**.

Double-click for a different trick. The Night Heron crouches, lifts its tail and releases a vertical white stream directly beneath its tail. The Common Kingfisher gets a quick squirt, the Great Cormorant a thicker one, and the Grey Heron and Little Egret leave trailing streaks. The Black Kite has an exaggerated arc. Both owls and the Common Kestrel drop straight down. These are playful animation choices.

![Three double-click animations](docs/droppings.gif)

## Quiet behavior

During keyboard, mouse or scroll activity and for 20 seconds afterwards, birds stay put unless they lose their perch or you send them flying. The app only checks elapsed idle time, without reading key contents. Automatic departures are staggered. A Common Kingfisher holds its perch and tilts its bill to watch the water. Its natural departure timer runs for 100–180 seconds.

Double-click any bird to make it poop, or choose **Poop now** from its menu. With no user activity, Night Herons try every 3–6 minutes and other birds every 10–20 minutes. The whole flock shares a 90-second cooldown for automatic droppings. Marks are click-through and fade even when the flock is paused.

## Perches

New birds prefer a window ledge and otherwise start at the bottom of the screen, away from the center of the Dock. You can still choose **Land on the Dock**. Owls start upside down.

Birds follow the exposed top edges of ordinary windows. If an edge disappears they take off. Both owls can **Hang upside down** beneath a window or the menu bar. The upside-down pose is a playful trick.

The bottom Dock perch uses the middle of the strip reserved by macOS. The exact tile positions and magnification can vary. With a hidden or side Dock, birds land along the lower edge of the usable screen. The app reads on-screen window geometry locally. It does not capture screen images or require Accessibility access.

## Silhouettes

The sprites use stylized proportions. Oriental Magpies, Red-billed Blue Magpies and Black-headed Gulls now use the medium size. Their sprites are 20% smaller at the same zoom. For the shorter, narrower crown and long bill of the woodcock, see [RSPB](https://www.rspb.org.uk/birds-and-wildlife/woodcock) and [Naturalis](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?cat=TAB_DESCRIPTION&id=130617). The [Cornell Lab night heron guide](https://www.allaboutbirds.org/guide/Black-crowned_Night-Heron/id) informed the flatter head and dark mantle. The neck animation in `src/night-heron.js` exaggerates the movement.

![Woodcock silhouette comparison](docs/woodcock.png)

## Build and test

Requires macOS 13 or newer, the Xcode command line tools and Node.js 20 or newer.

```sh
git clone https://github.com/CavanasD/BirdFetch.git
cd BirdFetch
npm run build
open dist/BirdFetch.app
```

The build ad-hoc signs the app for the current Mac. Run `npm test` in a logged-in desktop session to check the animations, build the app and exercise AppKit drawing, menus and perch tracking. The built app runs without Node.js.

The palette and silhouettes live in `src/species.js` and `src/sprites.js`. Edit `src/habits.js` to tune movements. The build packs identical poses once. Three relative sizes use 75%, 100% and 125% of the selected base scale. AppKit draws them on whole-point bounds with interpolation disabled. Each wingbeat uses 14 poses from `src/wings.js`. See `mac/World.swift` for window geometry, `mac/Bird.swift` for motion and `mac/main.swift` for flock controls.
