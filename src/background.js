import { app, protocol, BrowserWindow, Menu, Tray, ipcMain, screen, dialog, nativeImage } from 'electron'
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib'
import ElectronStore from 'electron-store'
import request from 'request'
import path from 'path'
import os from 'os'

const electronStore = new ElectronStore()
const defaultTitle = process.env.VUE_APP_TITLE
const isDevelopment = process.env.NODE_ENV !== 'production' && !app.isPackaged && !process.env.IS_TEST
const isOpenMore = process.env.VUE_APP_OPEN_MORE
const preload = isDevelopment ? path.join(__dirname, '../public/preload.js') : path.join(__dirname, './preload.js')
const favicon = isDevelopment ? path.join(__dirname, '../public/favicon.ico') : path.join(__dirname, './favicon.ico')
const runningBaseUrl = process.env.VUE_APP_RUNNING_BASE_URL
const home = process.env.VUE_APP_HOME
const serverAddress = process.env.VUE_APP_SERVER_ADDRESS
// const dllPath = path.join(__dirname, app.isPackaged ? '../../resources/dll/' : '../dll/')

let win = null
let tray = null

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true, bypassCSP: true } }])

// 与ipcMain.on的数量一致
ipcMain.setMaxListeners(20)

// 关闭硬件加速，避免部分显卡兼容问题
app.commandLine.appendSwitch('no-sandbox')
app.commandLine.appendSwitch('disable-gpu')
app.commandLine.appendSwitch('disable-software-rasterizer')
app.commandLine.appendSwitch('disable-gpu-compositing')
app.commandLine.appendSwitch('disable-gpu-rasterization')
app.commandLine.appendSwitch('disable-gpu-sandbox')
app.commandLine.appendSwitch('--no-sandbox')

// 去除窗口切换动画
app.commandLine.appendSwitch('wm-window-animations-disabled')

// 便于本地测试，忽略SSL证书问题
app.commandLine.appendSwitch('ignore-certificate-errors')

// windows，设置内存限制大小
let freemem = 0
if (process.platform !== 'darwin') {
  freemem = Math.trunc((os.freemem() * 0.85) / 1024 / 1024)
  if (freemem > 4000) freemem = 4000
  if (freemem > 1000) app.commandLine.appendSwitch('js-flags', '--max-old-space-size=' + freemem)
}

// 关闭硬件加速，避免部分显卡兼容问题
app.disableHardwareAcceleration()
app.allowRendererProcessReuse = true
app.disableDomainBlockingFor3DAPIs()

// 便于本地测试，忽略SSL证书问题
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

// 是否阻止应用多开（isOpenMore是个字符串）
if (isOpenMore === 'false') {
  const signleInstanceLock = app.requestSingleInstanceLock()
  if (!signleInstanceLock) app.quit()
  app.on('second-instance', () => {
    if (win === null) return
    if (win.canShow === undefined || !win.canShow) return
    if (!win.isVisible()) win.show()
    if (win.isMinimized()) win.restore()
    win.moveTop()
    win.focus()
  })
}

// 设置服务器默认地址
const storeServerAddress = electronStore.get('electron-store-server-address')
if (storeServerAddress === undefined || storeServerAddress === null || storeServerAddress.trim() === '') {
  if (serverAddress !== undefined && serverAddress !== null && serverAddress.trim() !== '') {
    electronStore.set('electron-store-server-address', serverAddress.trim())
  }
}

// 通用窗口属性
// roundedCorners会导致mac窗口高度不准
const windowOption = { width: 0, height: 0, center: true, minWidth: 0, minHeight: 0, resizable: true, movable: true, minimizable: true, maximizable: true, closable: true, focusable: true, title: defaultTitle, icon: nativeImage.createFromPath(favicon), show: false, paintWhenInitiallyHidden: true, frame: false, backgroundColor: '#FFFFFF', hasShadow: false, opacity: 1.0, visualEffectState: 'active', roundedCorners: false, webPreferences: { nodeIntegration: true, nodeIntegrationInSubFrames: true, preload: preload, plugins: true, defaultFontSize: 12, defaultMonospaceFontSize: 12, defaultEncoding: 'UTF-8', backgroundThrottling: false, spellcheck: false, v8CacheOptions: 'none', nodeIntegrationInWorker: true } }

// 快捷键绑定
const appMenu = [
  { label: '' },
  {
    label: '编辑',
    submenu: [
      { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
      { label: '重做', accelerator: 'CmdOrCtrl+Shift+Z', role: 'redo' },
      { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
      { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
      { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' },
      { label: '全选', accelerator: 'CmdOrCtrl+A', role: 'selectAll' }
    ]
  },
  {
    label: '窗口',
    submenu: [
      { label: '强制刷新', accelerator: 'F5', role: 'forceReload' },
      { label: '关闭', accelerator: 'CmdOrCtrl+W', role: 'close' }
    ]
  }
]

// 开发者工具
appMenu[2].submenu.push({ label: 'DevTools', accelerator: 'F12', role: 'toggleDevTools' })

// 注册菜单
Menu.setApplicationMenu(Menu.buildFromTemplate(appMenu))

/* 通用 */
// 设置磁盘缓存
ipcMain.on('electron-store-set', (event, ...args) => {
  if (args[1] === undefined || args[1] === null) {
    electronStore.delete(args[0])
  } else {
    electronStore.set(args[0], args[1])
  }
  event.returnValue = true
})

// 获取磁盘缓存
ipcMain.on('electron-store-get', (event, ...args) => {
  const value = electronStore.get(args[0])
  if (value === undefined || value === null) {
    event.returnValue = undefined
  } else {
    event.returnValue = value
  }
})

// 删除磁盘缓存
ipcMain.on('electron-store-delete', (event, ...args) => {
  electronStore.delete(args[0])
  event.returnValue = true
})

// 判断是否是客户端ms-electron打包
ipcMain.on('electron-check-package', event => {
  event.returnValue = false
})

// 判断客户端ms-electron配置的目标服务器地址是否可用
ipcMain.on('electron-check-url', (event, ...args) => {
  request({ url: args[0], method: 'GET', strictSSL: false, timeout: 1200 }, (error, response, body) => {
    const ifError = body === undefined || body === null || (body.indexOf('id="app"') === -1 && body.indexOf('id=app') === -1)
    webContentsSend(win.webContents, 'electron-event-check-url', !ifError)
  })
  event.returnValue = true
})

// 数组清空注销数据
ipcMain.on('electron-remove', event => {
  event.returnValue = true
})

/* 主窗口 */
// 设置主窗口尺寸
// width, height, minWidth, minHeight, resizable, movable, minimizable, maximizable
ipcMain.on('electron-win-size', (event, ...args) => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  win.msResizable = args[4]
  win.msMovable = args[5]
  win.setResizable(true)
  win.setMovable(true)
  win.setMinimizable(args[6])
  win.setMinimumSize(args[2] > width ? width : args[2], args[3] > height ? height : args[3])
  if (!win.isMaximized() && args[7]) {
    win.setSize(args[0] > width ? width : args[0], args[1] > height ? height : args[1])
    win.center()
    win.maximize()
  } else if (win.isMaximized() && !args[7]) {
    win.unmaximize()
    win.setResizable(true)
    win.setMovable(true)
    win.setSize(args[0] > width ? width : args[0], args[1] > height ? height : args[1])
    win.center()
  } else {
    if (win.isMaximized() && !args[7]) win.unmaximize()
    win.setSize(args[0] > width ? width : args[0], args[1] > height ? height : args[1])
    win.center()
    if (!win.isMaximized() && args[7]) win.maximize()
  }
  if (args[7]) {
    win.setResizable(false)
  } else {
    win.setResizable(args[4])
  }
  win.setMovable(args[5])
  win.canShow = args[0] > 0 && args[1] > 0
  event.returnValue = true
})

// 设置主窗口是否显示，是否显示、是否默认不缩放
ipcMain.on('electron-win-show', (event, ...args) => {
  if (args[0]) {
    win.show()
  } else windowHide(win)
  event.returnValue = true
})

// 设置主窗口最小化
ipcMain.on('electron-win-min', event => {
  if (!win.isMinimized()) {
    if (win.isMaximized()) {
      win.setResizable(true)
      win.setMovable(true)
    }
    win.minimize()
  }
  event.returnValue = true
})

// 设置主窗口最大化或退出最大化
ipcMain.on('electron-win-max', (event, ...args) => {
  if (!win.isMaximized() && args[0]) {
    win.setResizable(true)
    win.setMovable(true)
    win.maximize()
    webContentsSend(win.webContents, 'electron-event-win-max', true)
  } else if (win.isMaximized() && !args[0]) {
    win.setResizable(true)
    win.setMovable(true)
    win.unmaximize()
    webContentsSend(win.webContents, 'electron-event-win-max', false)
  } else {
    webContentsSend(win.webContents, 'electron-event-win-max', win.isMaximized())
  }
  event.returnValue = true
})

// 主窗口关闭
ipcMain.on('electron-win-close', event => {
  webContentsSend(win.webContents, 'electron-event-win-can-close')
  event.returnValue = true
})

// 主窗口直接关闭
ipcMain.on('electron-win-direct-close', event => {
  win.close()
  event.returnValue = true
})

// 主窗口初始化
function createWindow() {
  win = new BrowserWindow(windowOption)
  win.hide()
  createTray()
  // 主窗口最大化事件监听
  win.on('maximize', () => {
    win.setResizable(false)
    win.setMovable(win.msMovable)
    webContentsSend(win.webContents, 'electron-event-win-max', true)
  })
  // 主窗口退出最大化事件监听
  win.on('unmaximize', () => {
    win.setResizable(win.msResizable)
    win.setMovable(win.msMovable)
    webContentsSend(win.webContents, 'electron-event-win-max', false)
  })
  // 主窗口最小化事件
  win.on('minimize', () => {
    win.setResizable(true)
    win.setMovable(true)
  })
  // 主窗口最小化恢复事件监听
  win.on('restore', () => {
    if (win.isMaximized()) {
      win.setResizable(false)
    } else {
      win.setResizable(win.msResizable)
    }
    win.setMovable(win.msMovable)
  })
  // 主窗口窗口将要被移动事件监听
  win.on('will-move', () => {
    if (process.platform === 'darwin' && win.isMaximized()) {
      win.setResizable(true)
      win.setMovable(true)
      win.unmaximize()
    }
  })
  // 主窗口关闭事件监听
  win.on('closed', () => {
    win = null
    app.quit()
  })
  if (!isDevelopment) createProtocol('app')
  win.webContents.setZoomFactor(1.0)
  loadUrl(home)
  dragNoMenu(win)
}

/* 其他 */
// 当全部窗口关闭时退出，杀掉进程
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// 当应用将要退出时，调用这个函数
app.on('will-quit', () => {
  // drag样式禁用右键菜单定时任务释放
  dragNoMenuTimeoutClear()
  // 释放托盘
  tray.destroy()
  tray = null
  // 取消事件
  removeEvent(['electron-store-set', 'electron-store-get', 'electron-store-delete', 'electron-check-package', 'electron-check-url', 'electron-remove'])
  removeEvent(['electron-win-size', 'electron-win-show', 'electron-win-min', 'electron-win-max', 'electron-win-close', 'electron-win-direct-close'])
})

// 当系统崩溃，退出系统
app.on('render-process-gone', (event, webContents, details) => {
  if (details['reason'] === 'oom') dialog.showMessageBox(webContents.getOwnerBrowserWindow(), { title: '软件崩溃了', message: '对不起，您的软件刚才发生了崩溃：当前内存分配：' + freemem })
})

// 托盘创建
function createTray() {
  tray = new Tray(nativeImage.createFromPath(favicon))
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '退出',
      click: () => win.close()
    }
  ])
  tray.setToolTip(defaultTitle)
  tray.setContextMenu(contextMenu)
}

// drag样式禁用右键菜单
let dragNoMenuTimeout = null
function dragNoMenu(window) {
  if (process.platform === 'darwin') return
  window.hookWindowMessage(0x116, function() {
    window.setEnabled(false)
    dragNoMenuTimeout = setTimeout(() => {
      window.setEnabled(true)
      dragNoMenuTimeoutClear()
    }, 120)
  })
}

// 指定窗口加载url
function loadUrl(url) {
  let realUrl = undefined
  if (url.indexOf('http') === 0) {
    realUrl = url
  } else {
    realUrl = runningBaseUrl + url
    if (runningBaseUrl.indexOf('app://./') === 0) return win.loadURL(realUrl)
  }
  request({ url: realUrl, method: 'HEAD' }, error => {
    if (error === undefined || error === null) return win.loadURL(realUrl)
    win.close()
  })
}

// 移除事件
function removeEvent(channels) {
  for (let i = 0, length = channels.length; i < length; i++) {
    ipcMain.removeAllListeners(channels[i])
  }
}

// drag样式禁用右键菜单定时任务释放
function dragNoMenuTimeoutClear() {
  if (dragNoMenuTimeout === null) return
  clearTimeout(dragNoMenuTimeout)
  dragNoMenuTimeout = null
}

// 统一的消息发送方法
function webContentsSend(webContents, channel, ...args) {
  if (webContents === undefined || webContents === null || webContents.isCrashed()) return
  if (channel === undefined || channel === null || channel.trim() === '') return
  webContents.send(channel, ...args)
}

// 统一的窗口隐藏方法
function windowHide(window) {
  window.hide()
  if (window.isMaximized()) {
    window.setResizable(true)
    window.setMovable(true)
    window.unmaximize()
  }
}

// 创建浏览器主窗口时，监听某些事件
app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})
