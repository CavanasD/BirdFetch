# BirdFetch

BirdFetch 是一群住在窗沿上的像素鸟。现在有 **65 种**，包括 22 种小型鸟、28 种中型鸟和 15 种大型鸟。移动窗口时，小鸟会跟着走。电脑空闲时，它们会换个地方，有时还能看到两只斑鸠面对面求偶。

[查看 65 种鸟的图鉴](docs/field-guide.png) · [新来的 15 种鸟](docs/new-birds.md) · [原有 50 种鸟的细节](docs/originals.md) · [从源码运行](#build-and-test) · [更新日志](CHANGELOG.md) · [下载最新版](https://github.com/CavanasD/BirdFetch/releases/latest)

![小型、中型和大型像素鸟的动作演示](docs/desktop.gif)

## 先看这几只

在菜单栏或系统托盘里选择 **鸟类图鉴**，可以搜索中英文鸟名或动作，切换招牌动作、日常动作、步态和飞行。拖动进度条可以逐帧对比。图鉴可以离线使用，打开参考资料时才需要网络。

| 添加到桌面 | 留意这个瞬间 |
| --- | --- |
| 黑脸琵鹭、反嘴鹬、朱鹮 | 一起对比喙形。琵鹭用匙形喙扫水，反嘴鹬的细喙末端仍然上翘，朱鹮则用弯喙连探三次。 |
| 丹顶鹤、红腹锦鸡 | 丹顶鹤先鞠躬再展翅跃起。红腹锦鸡把金橙色的披肩羽展开到脸侧。 |
| 松鸦、普通鳾、太平鸟 | 一个藏橡子，一个敲开坚果，一个把浆果抛向喉咙。 |
| 鸳鸯、普通鸬鹚、池鹭 | 鸳鸯会单独竖起帆羽，鸬鹚张翅晾晒。池鹭起飞后才露出大片白翼。 |
| 白鹡鸰、丘鹬、普通翠鸟 | 白鹡鸰碎步摆尾，丘鹬边走边摇，翠鸟长时间守在一处，低头盯着下方。 |

飞行节奏参考[康奈尔鸟类学实验室的行为辨识指南](https://www.allaboutbirds.org/news/bird-id-skills-behavior/)、[振翅与滑翔研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC5042028/)和 [RSPB 对雨燕和家燕的比较](https://www.rspb.org.uk/birds-and-wildlife/identifying-birds/swift-swallow-or-martin-a-handy-id-guide)。雀类和啄木鸟的航线有起伏，黑鸢会长时间展翼，翠鸟飞得低而快。每种鸟单独设置步幅节奏、振翅间隔和停留时长。时间和距离按桌面观赏效果调整，体型分档也有简化。鸣叫通过张喙和喉部动作表现，没有声音。猫头鹰倒挂和夜鹭夸张的伸颈是桌宠趣味动作。

## 启动与操作

| 平台 | 启动方式 | 支持范围 |
| --- | --- | --- |
| macOS 13+ | 解压后将 BirdFetch.app 拖进「应用程序」并打开 | 原生 AppKit，支持程序坞和菜单栏。应用采用本地临时签名。 |
| Windows | 完整解压，在 BirdFetch 文件夹内运行 BirdFetch.exe | 通过系统托盘控制，使用 Win32 窗口边界和会话空闲时间。请保留同目录的 _internal 文件夹。 |
| Linux | 解压 tar.gz，运行 ./BirdFetch/BirdFetch | 推荐开启合成的 X11 桌面。没有系统托盘时会显示 BirdFetch 菜单按钮，关闭按钮窗口即可退出。 |

上表对应各平台的构建产物。若[发布页](https://github.com/CavanasD/BirdFetch/releases)没有对应版本，可从源码运行。Windows 和 Linux 使用同一个 Qt 客户端，首次启动跟随系统语言。macOS 可从 **Language / 语言 → 简体中文** 切换。首次启动会出现白鹡鸰、丘鹬和雕鸮。之后会记住鸟群、界面语言、缩放和鼠标穿透设置。

| 操作 | 效果 |
| --- | --- |
| 单击停着的小鸟 | 播放招牌动作，夜鹭会伸颈 |
| 双击小鸟 | 立即排便，印记在落地 5 秒后消失 |
| 拖动后松开 | 就近寻找落脚点 |
| 右键点击小鸟 | 播放招牌或日常动作，选择落脚点、更换鸟种或移除 |
| 打开菜单栏或托盘菜单 | 添加小鸟、打开图鉴、一起飞、暂停、缩放、切换语言或退出 |

打开 **添加小鸟** 可按体型选择，悬停查看另一种语言的名字。右键小鸟选择 **在图鉴中查看**，可以直接打开它的观察笔记。开启 **鼠标穿透** 后，点击会直接落在下方窗口上，仍能在主菜单里选中每只鸟。

### 停留与飞行

新来的小鸟优先停在没有被挡住的窗口上沿。找不到合适窗口时就停在屏幕底部。Windows 和 Linux 会避开系统为任务栏或面板预留的空间。macOS 可以单独选择程序坞上方。猫头鹰还能倒挂在窗口下沿或屏幕顶部。

使用键盘、移动鼠标或滚动页面后的 20 秒内，小鸟会尽量留在原处。若停留的窗口消失，或你手动让它起飞，它仍会寻找新位置。

[原生 Wayland 通常不允许客户端指定顶层窗口位置](https://doc.qt.io/qt-6/application-windows.html#wayland-peculiarities)。在有 DISPLAY 的 Wayland 会话下，BirdFetch 默认通过 XWayland 启动，只能跟随可见的 X11 窗口，置顶和定位仍取决于桌面合成器。纯 Wayland 会话暂不支持。XWayland 或无法取得全局空闲时间时，自动换位、自动求偶和自动排便关闭，手动操作仍可用。

### 斑鸠求偶

从 **添加小鸟 → 中型** 添加两只珠颈斑鸠或两只山斑鸠。电脑空闲时，停在同一条窗沿上的两只同种斑鸠如果离得够近，就有机会面对面轮流求偶。珠颈斑鸠会连续鞠躬，露出颈侧的白斑。山斑鸠会先小跳两下，再鼓起胸颈。

右键点击停着的斑鸠，选择 **求偶展示** 即可立即观看。只有一只斑鸠时也能触发。

![珠颈斑鸠和山斑鸠分别向同伴求偶](docs/courtship.gif)

### 夜鹭伸颈

单击停着的夜鹭，它会伸长脖子，转头张望。上方空间越充足，脖子就能伸得越长。也可以通过右键菜单选择 **伸长脖子** 或 **单脚打盹**。

![夜鹭伸长脖子、转头和双击时的动作](docs/heron.gif)

### 排便

双击小鸟，或在右键菜单中选择 **立即拉屎**。电脑空闲时，小鸟也会偶尔自行排便。白色印记不会挡住鼠标点击，暂停活动后也会自行消失。

![三种小鸟的排便动画](docs/droppings.gif)

## 隐私

桌宠在本机运行。它根据窗口的可见状态、位置和尺寸寻找落脚点，只查询上次输入距今多久，不截屏、不读取键盘输入内容。配置保存在本机。Windows 使用 [GetLastInputInfo](https://learn.microsoft.com/windows/win32/api/winuser/nf-winuser-getlastinputinfo)，Linux 使用 [EWMH 窗口属性](https://specifications.freedesktop.org/wm/latest-single/)和 XScreenSaver 空闲计时。

<a id="build-and-test"></a>

## 构建与测试

从仓库运行需要 Node.js 20 或以上版本。所有平台使用同一套 JS 绘制代码。只想先看小鸟时，运行 `npm run guide`，用现代浏览器打开生成的 `dist/field-guide.html` 即可。

```sh
git clone https://github.com/CavanasD/BirdFetch.git
cd BirdFetch
```

### macOS

安装 Xcode 命令行工具，在 macOS 13 或以上版本运行 `npm start`。只构建时运行 `npm run build`，生成适用于当前 Mac 架构的 `dist/BirdFetch.app`。不需要 Python。

### Windows

以下命令使用 64 位 Python 3.12，可在 PowerShell 或命令提示符运行。

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
npm start
```

### Linux

使用 Python 3.12 和 X11 或 XWayland。以 Ubuntu 24.04 为例，先安装 venv 和 Qt xcb 平台插件依赖。

```sh
sudo apt install python3-venv libegl1 libgl1 libxkbcommon-x11-0 libxcb-cursor0 libxcb-icccm4 libxcb-keysyms1 libxcb-shape0 libxcb-xinerama0 libxcb-xkb1 libxcb-randr0 libxcb-render-util0
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm start
```

Windows 和 Linux 的 `npm run build` 会在当前平台生成整个 `dist/BirdFetch/` 目录，分发时需要保留该目录中的所有文件。打包后运行无需安装 Python 或 Node.js。脚本会优先使用项目中的 .venv，也可以通过 BIRDFETCH_PYTHON 指定解释器路径。

在任何安装了 Node.js 和 Python 的平台运行 `npm run package:source`，可以生成[带完整动画素材的 Qt 源码运行包](docs/quickstart.md)。接收方只需安装 Python 和运行依赖。

### 检查

- `node --test` 检查所有鸟种的帧、羽色、动作节奏、飞行边界和中英文名称。
- `npm test` 先运行上述测试，再执行当前平台的自测。macOS 需要已登录的图形桌面。
- `npm run test:qt` 使用真实素材进行离屏绘制、菜单、窗口跟随、空闲、拖拽和存储测试。在 Mac 上另装 requirements.txt 后也能运行。
- [桌面构建工作流](.github/workflows/desktop.yml) 分别在 Windows、Linux 和 macOS 构建。在 Windows 和 Linux 上还会创建另一个进程的窗口，检查移动跟随和自身窗口过滤，并运行打包后的自测。

### 发布新版本

1. 更新 `package.json` 的 `version` 和 `mac/Info.plist` 的 `CFBundleShortVersionString`，递增 `CFBundleVersion`。
2. 在 [CHANGELOG.md](CHANGELOG.md) 顶部添加 `## [版本号] - YYYY-MM-DD`，写好本次发布说明。通过 PR 合并到 `main`。
3. 在要发布的提交上推送与版本号一致的标签。以下命令从最新的远端 `main` 读取版本号并打标签。

```sh
git fetch origin main
version=$(git show origin/main:package.json | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).version")
git tag -a "v$version" origin/main -m "BirdFetch v$version"
git push origin "refs/tags/v$version"
```

只有推送 `v*` 标签才会触发发布。三平台测试和打包全部通过后，GitHub Actions 会提取对应版本的更新日志，创建 GitHub Release，并附上三个平台的应用包、Qt 源码运行包、离线图鉴和 `SHA256SUMS.txt`。普通分支推送、PR 和手动运行工作流只做构建与检查。
