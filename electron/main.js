const { app, BrowserWindow, ipcMain, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const { exec, spawn } = require('child_process')

// 缓存路径避免重复计算
let _homeDir = null
let _configPath = null
let _configDir = null

function getHomeDir() {
  if (!_homeDir) {
    _homeDir = process.env.USERPROFILE || process.env.HOME
  }
  return _homeDir
}

function getConfigPath() {
  if (!_configPath) {
    _configPath = path.join(getHomeDir(), '.clawdbot', 'clawdbot.json')
  }
  return _configPath
}

function getConfigDir() {
  if (!_configDir) {
    _configDir = path.join(getHomeDir(), '.clawdbot')
  }
  return _configDir
}

// 通用命令执行函数 - 减少重复代码
function execAsync(command, options = {}) {
  return new Promise((resolve) => {
    exec(command, { shell: true, ...options }, (error, stdout, stderr) => {
      if (error) {
        resolve({ success: false, error: error.message, stdout, stderr })
      } else {
        resolve({ success: true, stdout, stderr })
      }
    })
  })
}

let mainWindow

function createWindow() {
  const windowOptions = {
    width: 900,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  }
  
  // 如果有图标文件则使用
  const iconPath = path.join(__dirname, '../build/icon.ico')
  if (fs.existsSync(iconPath)) {
    windowOptions.icon = iconPath
  }
  
  mainWindow = new BrowserWindow(windowOptions)

  // 开发环境加载 Vite 服务器，生产环境加载打包后的文件
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    // 开发时可打开开发者工具（F12 或 Ctrl+Shift+I）
    // mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// ============ IPC 处理器 ============

// 窗口控制
ipcMain.handle('window:minimize', () => {
  mainWindow.minimize()
})

ipcMain.handle('window:maximize', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow.maximize()
  }
})

ipcMain.handle('window:close', () => {
  mainWindow.close()
})

// 读取配置文件
ipcMain.handle('config:read', async () => {
  try {
    const configPath = getConfigPath()
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf-8')
      return { success: true, data: JSON.parse(content) }
    }
    return { success: false, error: '配置文件不存在' }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

// 写入配置文件
ipcMain.handle('config:write', async (event, config) => {
  try {
    const configDir = getConfigDir()
    const configPath = getConfigPath()
    
    // 确保目录存在
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true })
    }
    
    // 备份现有配置
    if (fs.existsSync(configPath)) {
      const backupPath = configPath + '.backup.' + Date.now()
      fs.copyFileSync(configPath, backupPath)
    }
    
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8')
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

// 检查配置文件是否存在
ipcMain.handle('config:exists', async () => {
  return fs.existsSync(getConfigPath())
})

// 执行命令
ipcMain.handle('command:exec', async (event, command) => {
  return execAsync(command)
})

// 检查 clawdbot 是否已安装
ipcMain.handle('clawdbot:check', async () => {
  const result = await execAsync('clawdbot --version', { timeout: 5000 })
  return result.success 
    ? { installed: true, version: result.stdout.trim() }
    : { installed: false }
})

// 检查 Gateway 状态
ipcMain.handle('gateway:status', async () => {
  return new Promise((resolve) => {
    exec('clawdbot channels status', { shell: true, timeout: 10000 }, (error, stdout, stderr) => {
      // 检查是否真正运行 - 基于输出内容判断，而不是退出码
      // 因为即使 Gateway 可达，clawdbot channels status 也可能返回非零退出码
      const output = (stdout || '') + (stderr || '')
      const isNotReachable = output.includes('not reachable') || output.includes('Gateway not reachable')
      const isReachable = output.includes('Gateway reachable') && !isNotReachable
      
      // 优先检查输出内容来判断状态
      if (isReachable) {
        resolve({ running: true, output: stdout, stderr })
      } else if (isNotReachable) {
        resolve({ running: false, output: stdout, stderr, message: 'Gateway 未运行' })
      } else if (error) {
        resolve({ running: false, error: error.message, stdout, stderr })
      } else {
        resolve({ running: false, output: stdout, stderr })
      }
    })
  })
})

// 重启 Gateway
ipcMain.handle('gateway:restart', async () => {
  return new Promise((resolve) => {
    const isWindows = process.platform === 'win32'
    
    exec('clawdbot gateway restart', { 
      shell: true, 
      timeout: 30000,
      windowsHide: true
    }, (error, stdout, stderr) => {
      // 检查是否需要安装服务
      const needsInstall = stdout?.includes('Gateway service missing') || 
                          stdout?.includes('gateway install')
      
      if (needsInstall && isWindows) {
        // 在 Windows 上直接启动 gateway（作为后台进程）
        const gatewayProcess = spawn('clawdbot', ['gateway'], {
          shell: true,
          detached: true,
          stdio: 'ignore',
          windowsHide: true
        })
        
        gatewayProcess.unref()
        
        setTimeout(() => {
          resolve({ success: true, output: 'Gateway 正在启动...', needsInstall: true })
        }, 2000)
        return
      }
      
      if (error) {
        resolve({ success: false, error: error.message, stdout, stderr })
      } else {
        resolve({ success: true, output: stdout, stderr })
      }
    })
  })
})

// 测试 API 连接
ipcMain.handle('api:test', async (event, { baseUrl, apiKey, provider }) => {
  return new Promise((resolve) => {
    let curlCommand = ''
    
    // 根据不同的提供商构建不同的测试命令
    if (provider === 'anthropic' || baseUrl.includes('anthropic') || baseUrl.includes('claude')) {
      // Anthropic API 格式
      const testUrl = baseUrl.replace(/\/$/, '') + '/v1/messages'
      curlCommand = `curl -s -w "\\n%{http_code}" -X POST "${testUrl}" -H "x-api-key: ${apiKey}" -H "anthropic-version: 2023-06-01" -H "content-type: application/json" -d "{\\"model\\":\\"claude-sonnet-4-20250514\\",\\"max_tokens\\":10,\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"hi\\"}]}" --connect-timeout 10`
    } else if (provider === 'openai' || baseUrl.includes('openai')) {
      // OpenAI API 格式
      const testUrl = baseUrl.replace(/\/$/, '') + '/v1/chat/completions'
      curlCommand = `curl -s -w "\\n%{http_code}" -X POST "${testUrl}" -H "Authorization: Bearer ${apiKey}" -H "content-type: application/json" -d "{\\"model\\":\\"gpt-3.5-turbo\\",\\"max_tokens\\":10,\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"hi\\"}]}" --connect-timeout 10`
    } else if (provider === 'zai' || baseUrl.includes('bigmodel')) {
      // 智谱 API 格式
      const testUrl = baseUrl.replace(/\/$/, '') + '/chat/completions'
      curlCommand = `curl -s -w "\\n%{http_code}" -X POST "${testUrl}" -H "Authorization: Bearer ${apiKey}" -H "content-type: application/json" -d "{\\"model\\":\\"glm-4\\",\\"max_tokens\\":10,\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"hi\\"}]}" --connect-timeout 10`
    } else {
      // 通用 OpenAI 兼容格式
      const testUrl = baseUrl.replace(/\/$/, '') + '/v1/chat/completions'
      curlCommand = `curl -s -w "\\n%{http_code}" -X POST "${testUrl}" -H "Authorization: Bearer ${apiKey}" -H "content-type: application/json" -d "{\\"model\\":\\"default\\",\\"max_tokens\\":10,\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"hi\\"}]}" --connect-timeout 10`
    }
    
    exec(curlCommand, { shell: true, timeout: 15000 }, (error, stdout, stderr) => {
      if (error) {
        if (error.killed || error.signal === 'SIGTERM') {
          resolve({ success: false, error: '连接超时，请检查网络或 API 端点' })
        } else {
          resolve({ success: false, error: '连接失败: ' + error.message })
        }
      } else {
        const lines = stdout.trim().split('\n')
        const httpCode = lines[lines.length - 1]
        if (httpCode === '200') {
          resolve({ success: true, message: 'API 连接成功' })
        } else if (httpCode === '401' || httpCode === '403') {
          resolve({ success: false, error: 'API Key 无效或无权限' })
        } else if (httpCode === '404') {
          resolve({ success: false, error: 'API 端点不存在，请检查 URL' })
        } else if (httpCode === '000' || !httpCode) {
          resolve({ success: false, error: '无法连接到服务器，请检查网络或 URL' })
        } else {
          resolve({ success: false, error: `HTTP ${httpCode}`, response: stdout })
        }
      }
    })
  })
})

// 打开外部链接
ipcMain.handle('shell:openExternal', async (event, url) => {
  shell.openExternal(url)
})

// 打开 Web UI (带 token)
ipcMain.handle('webui:open', async () => {
  try {
    // 读取配置文件获取 token
    const configPath = getConfigPath()
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf-8')
      const config = JSON.parse(content)
      const token = config.gateway?.auth?.token
      
      if (token) {
        // 使用带 token 的 URL
        shell.openExternal(`http://127.0.0.1:18789/?token=${token}`)
        return { success: true }
      }
    }
    // 没有 token 时打开普通 URL
    shell.openExternal('http://127.0.0.1:18789/')
    return { success: true, warning: 'No token found' }
  } catch (error) {
    shell.openExternal('http://127.0.0.1:18789/')
    return { success: false, error: error.message }
  }
})

// 获取配置目录路径
ipcMain.handle('config:getPath', async () => {
  return getConfigDir()
})

// 安装 clawdbot
ipcMain.handle('clawdbot:install', async () => {
  return new Promise((resolve) => {
    // 发送安装开始事件
    mainWindow.webContents.send('install:progress', { stage: 'start', message: '正在安装 clawdbot...' })
    
    const installProcess = spawn('npm', ['install', '-g', 'clawdbot'], {
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe']
    })

    let output = ''
    let errorOutput = ''

    installProcess.stdout.on('data', (data) => {
      const text = data.toString()
      output += text
      mainWindow.webContents.send('install:progress', { stage: 'progress', message: text })
    })

    installProcess.stderr.on('data', (data) => {
      const text = data.toString()
      errorOutput += text
      // npm 的正常输出有时候也会走 stderr
      mainWindow.webContents.send('install:progress', { stage: 'progress', message: text })
    })

    installProcess.on('close', (code) => {
      if (code === 0) {
        mainWindow.webContents.send('install:progress', { stage: 'complete', message: '安装完成！' })
        resolve({ success: true, output })
      } else {
        mainWindow.webContents.send('install:progress', { stage: 'error', message: '安装失败' })
        resolve({ success: false, error: errorOutput || '安装失败，退出码: ' + code })
      }
    })

    installProcess.on('error', (err) => {
      mainWindow.webContents.send('install:progress', { stage: 'error', message: err.message })
      resolve({ success: false, error: err.message })
    })
  })
})

// 卸载 clawdbot
ipcMain.handle('clawdbot:uninstall', async () => {
  return new Promise((resolve) => {
    // 先停止 gateway
    exec('clawdbot gateway stop', { shell: true }, () => {
      // 然后卸载
      exec('npm uninstall -g clawdbot', { shell: true }, (error, stdout, stderr) => {
        if (error) {
          resolve({ success: false, error: error.message })
        } else {
          resolve({ success: true, output: stdout })
        }
      })
    })
  })
})

// 检查 Node.js 版本
ipcMain.handle('node:check', async () => {
  const result = await execAsync('node --version', { timeout: 5000 })
  if (!result.success) {
    return { installed: false }
  }
  const version = result.stdout.trim().replace('v', '')
  const majorVersion = parseInt(version.split('.')[0])
  return { 
    installed: true, 
    version: result.stdout.trim(),
    compatible: majorVersion >= 22
  }
})

// 关闭窗口
ipcMain.handle('window:closeApp', () => {
  app.quit()
})

// 获取可用模型列表
ipcMain.handle('models:list', async (event, { baseUrl, apiKey, provider }) => {
  return new Promise((resolve) => {
    let curlCommand = ''
    
    // 根据不同的提供商构建不同的请求
    if (provider === 'ollama' || baseUrl.includes('localhost:11434')) {
      // Ollama 使用特殊的 API
      const tagsUrl = baseUrl.replace('/v1', '').replace(/\/$/, '') + '/api/tags'
      curlCommand = `curl -s "${tagsUrl}" --connect-timeout 5`
    } else if (provider === 'anthropic' && !baseUrl.includes('claude-opus.top')) {
      // Anthropic 官方没有模型列表 API，返回空让前端使用预设
      resolve({ success: true, models: [], usePreset: true })
      return
    } else {
      // OpenAI 兼容的 API
      const modelsUrl = baseUrl.replace(/\/$/, '') + '/v1/models'
      
      // 根据提供商设置不同的认证头
      let authHeader = ''
      if (provider === 'anthropic' || baseUrl.includes('anthropic') || baseUrl.includes('claude')) {
        authHeader = `-H "x-api-key: ${apiKey}" -H "anthropic-version: 2023-06-01"`
      } else {
        authHeader = `-H "Authorization: Bearer ${apiKey}"`
      }
      
      curlCommand = `curl -s "${modelsUrl}" ${authHeader} --connect-timeout 10`
    }
    
    exec(curlCommand, { shell: true, timeout: 15000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({ success: false, error: '获取模型列表失败: ' + error.message, usePreset: true })
        return
      }
      
      try {
        const data = JSON.parse(stdout)
        let models = []
        
        if (provider === 'ollama' || baseUrl.includes('localhost:11434')) {
          // Ollama 格式
          if (data.models && Array.isArray(data.models)) {
            models = data.models.map(m => ({
              id: `ollama/${m.name}`,
              name: m.name,
              description: `${m.details?.family || 'Local'} - ${formatSize(m.size)}`,
            }))
          }
        } else if (data.data && Array.isArray(data.data)) {
          // OpenAI 格式
          models = data.data
            .filter(m => {
              // 过滤掉一些非对话模型
              const id = m.id.toLowerCase()
              return !id.includes('embed') && 
                     !id.includes('tts') && 
                     !id.includes('whisper') && 
                     !id.includes('dall-e') &&
                     !id.includes('moderation')
            })
            .map(m => ({
              id: getModelId(provider, m.id),
              name: formatModelName(m.id),
              description: m.owned_by || provider,
            }))
            .slice(0, 20) // 限制数量
        } else if (data.models && Array.isArray(data.models)) {
          // 某些 API 直接返回 models 数组
          models = data.models.map(m => ({
            id: getModelId(provider, typeof m === 'string' ? m : m.id || m.name),
            name: formatModelName(typeof m === 'string' ? m : m.id || m.name),
            description: provider,
          }))
        }
        
        if (models.length > 0) {
          resolve({ success: true, models, usePreset: false })
        } else {
          resolve({ success: true, models: [], usePreset: true })
        }
      } catch (parseError) {
        resolve({ success: false, error: '解析响应失败', usePreset: true })
      }
    })
  })
})

// 辅助函数：格式化文件大小
function formatSize(bytes) {
  if (!bytes) return ''
  const gb = bytes / (1024 * 1024 * 1024)
  if (gb >= 1) return `${gb.toFixed(1)}GB`
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(0)}MB`
}

// 辅助函数：获取带前缀的模型 ID
function getModelId(provider, modelId) {
  // 如果已经有前缀，直接返回
  if (modelId.includes('/')) return modelId
  // 添加提供商前缀
  return `${provider}/${modelId}`
}

// 辅助函数：格式化模型名称
function formatModelName(modelId) {
  // 移除前缀，美化显示
  const name = modelId.split('/').pop()
  return name
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .replace(/Gpt/g, 'GPT')
    .replace(/Glm/g, 'GLM')
}
