// Keep npm entry points identical in cmd.exe, PowerShell and POSIX shells.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const mac = process.platform === 'darwin'
const win = process.platform === 'win32'
const local = win ? '.venv/Scripts/python.exe' : '.venv/bin/python'
const python = process.env.BIRDFETCH_PYTHON || (existsSync(local) ? local : win ? 'python' : 'python3')
const [task] = process.argv.slice(2)
function run(file, ...args) {
  const r = spawnSync(file, args, { stdio: 'inherit' })
  if (r.error) throw r.error
  if (r.status !== 0) process.exit(r.status ?? 1)
}
function assets() {
  run(process.execPath, 'scripts/assets.js', 'dist/assets')
  run(process.execPath, 'scripts/guide.js', 'dist/assets', 'dist/assets/field-guide.html')
}
const buildMac = () => run('bash', 'scripts/build.sh')
function testQt() {
  assets()
  run(python, '-m', 'unittest', 'discover', '-s', 'test', '-p', 'test_*.py', '-v')
  run(python, 'birdfetch.py', '--self-test')
}
function bundle() {
  assets()
  run(python, '-m', 'PyInstaller', '--noconfirm', '--windowed', '--onedir', '--name', 'BirdFetch',
    '--workpath', 'dist/build', '--specpath', 'dist/build',
    '--add-data', join(process.cwd(), 'dist', 'assets') + ':assets',
    ...(process.platform === 'linux' ? ['--collect-submodules', 'Xlib'] : []),
    'birdfetch.py')
}

switch (task) {
  case 'build':
    if (mac) buildMac()
    else bundle()
    break
  case 'start':
    if (mac) {
      buildMac()
      run('open', 'dist/BirdFetch.app')
    } else {
      assets()
      run(python, 'birdfetch.py')
    }
    break
  case 'test':
    run(process.execPath, '--test')
    if (mac) {
      buildMac()
      run('dist/BirdFetch.app/Contents/MacOS/BirdFetch', '--self-test')
    } else testQt()
    break
  case 'test-qt':
    testQt()
    break
  case 'qt-source':
    assets()
    run(python, 'scripts/qt-source.py')
    break
  default:
    throw Error('Unknown task ' + task)
}
