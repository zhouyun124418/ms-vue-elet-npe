const { contextBridge, ipcRenderer } = require('electron')
ipcRenderer.setMaxListeners(100)
contextBridge.exposeInMainWorld('msElectron', {
  ipcRenderer: () => ipcRenderer,
  ipcRendererOn: (channel, listener) => ipcRenderer.on(channel, listener),
  ipcRendererRemove: channels => {
    for (let i = 0, length = channels.length; i < length; i++) {
      ipcRenderer.removeAllListeners(channels[i])
    }
  },
  ipcRendererRemoveAll: () => {
    ipcRenderer.removeAllListeners()
  }
})
