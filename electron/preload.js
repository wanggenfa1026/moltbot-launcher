const { contextBridge, ipcRenderer } = require('electron')

// 暴露安全的 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 窗口控制
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),

  // 配置文件操作
  readConfig: () => ipcRenderer.invoke('config:read'),
  writeConfig: (config) => ipcRenderer.invoke('config:write', config),
  configExists: () => ipcRenderer.invoke('config:exists'),
  getConfigPath: () => ipcRenderer.invoke('config:getPath'),

  // 命令执行
  execCommand: (command) => ipcRenderer.invoke('command:exec', command),

  // Clawdbot 相关
  checkClawdbot: () => ipcRenderer.invoke('clawdbot:check'),
  installClawdbot: () => ipcRenderer.invoke('clawdbot:install'),
  uninstallClawdbot: () => ipcRenderer.invoke('clawdbot:uninstall'),
  getGatewayStatus: () => ipcRenderer.invoke('gateway:status'),
  restartGateway: () => ipcRenderer.invoke('gateway:restart'),

  // Node.js 检查
  checkNode: () => ipcRenderer.invoke('node:check'),

  // API 测试
  testApi: (config) => ipcRenderer.invoke('api:test', config),
  
  // 获取可用模型列表
  listModels: (config) => ipcRenderer.invoke('models:list', config),

  // 外部操作
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  openWebUI: () => ipcRenderer.invoke('webui:open'),

  // 安装进度监听
  onInstallProgress: (callback) => {
    ipcRenderer.on('install:progress', (event, data) => callback(data))
  },
  removeInstallProgressListener: () => {
    ipcRenderer.removeAllListeners('install:progress')
  },

  // 关闭应用
  closeWindow: () => ipcRenderer.invoke('window:closeApp')
})
