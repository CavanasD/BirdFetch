# BirdFetch 更新日志

## [1.1.0] - 2026-12-31

BirdFetch 现在有 **65 种像素鸟**，也可以在 Windows 和 Linux 桌面上运行了。macOS 上的小鸟会避开程序坞。

### 新增

- 新增丹顶鹤、黑脸琵鹭、鸳鸯等 15 种鸟。原有 50 种鸟也调整了步态、振翅节奏和日常动作。
- 离线图鉴支持中英文搜索、慢放和逐帧查看。右键点击一只鸟，可以直接打开它的观察笔记。
- Windows 和 Linux 版支持通过系统托盘管理鸟群、跟随窗口和拖放。Linux 推荐使用 X11。
- 推送版本标签后，GitHub Actions 会在三个平台通过测试和打包后自动发布下载包、更新说明和 SHA-256 校验值。

### 修复

- 修复白鹡鸰等小鸟落到 Dock 下方的问题。拖放、自动换位和原窗口消失时，小鸟都会避开程序坞预留的区域。[#1](https://github.com/CavanasD/BirdFetch/issues/1)

### 下载与安装

| 文件 | 使用方法 |
| --- | --- |
| `BirdFetch-macOS.zip` | 适用于 Apple 芯片、macOS 13 或更高版本。解压并将应用拖入「应用程序」。应用采用本地临时签名，未经 Apple 公证。 |
| `BirdFetch-Windows.zip` | 完整解压后运行 `BirdFetch/BirdFetch.exe`，保留同目录的 `_internal` 文件夹。 |
| `BirdFetch-Linux.tar.gz` | 解压后运行 `./BirdFetch/BirdFetch`，需要 X11 或 XWayland。 |
| `BirdFetch-Windows-Linux-source.zip` | 已带动画素材。按压缩包里的 `README.md` 安装 Python 依赖即可运行。 |
| `field-guide.html` | 下载后用浏览器打开离线图鉴。 |
| `SHA256SUMS.txt` | 用于校验以上五个文件。 |

[查看全部改动](https://github.com/CavanasD/BirdFetch/compare/v1.0.0...v1.1.0)

## [1.0.0] - 2026-12-12

首个 [macOS 版本](https://github.com/CavanasD/BirdFetch/releases/tag/v1.0.0) 包含 50 种像素鸟，支持中英文菜单、窗口跟随、空闲飞行、夜鹭伸颈和斑鸠求偶。
