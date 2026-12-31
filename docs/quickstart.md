# BirdFetch · Windows 和 Linux 源码运行包

这个压缩包带有 65 种鸟的完整像素动画。解压整个文件夹，在能看到 birdfetch.py 的目录打开终端。需要 64 位 Python 3.12，首次安装依赖需要联网。之后启动只需最后一行命令。

## Windows

在 PowerShell 或命令提示符运行。

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-runtime.txt
.venv\Scripts\pythonw.exe birdfetch.py
```

## Linux

推荐有合成器的 X11 桌面。Ubuntu 24.04 可先运行下面的命令安装系统依赖。

```sh
sudo apt install python3-venv libegl1 libgl1 libxkbcommon-x11-0 libxcb-cursor0 libxcb-icccm4 libxcb-keysyms1 libxcb-shape0 libxcb-xinerama0 libxcb-xkb1 libxcb-randr0 libxcb-render-util0
```

然后在解压目录运行。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-runtime.txt
.venv/bin/python birdfetch.py
```

Wayland 会话需要 XWayland 和 DISPLAY，只能跟随可见的 X11 窗口，自动换位、自动求偶和自动排便会关闭。

## 观察小鸟

通过系统托盘的白鹡鸰图标添加鸟，或切换语言与缩放。没有托盘时可使用 BirdFetch 按钮。单击停好的鸟看动作，右键换鸟或让它飞到新位置。打开鼠标穿透后，可从托盘或按钮菜单恢复。点菜单里的「退出 BirdFetch」即可关闭。

用浏览器打开 [离线图鉴](dist/assets/field-guide.html)，不需要安装任何依赖。可以切换中英文、拖动进度条，或用四分之一速度慢放。
