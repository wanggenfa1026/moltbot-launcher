import React, { useState, useEffect, useCallback, useMemo } from 'react'
import TitleBar from './components/TitleBar'
import OnboardingWizard from './components/OnboardingWizard'
import GatewayPanel from './components/GatewayPanel'
import { 
  IconLoading, IconRefresh, IconInfo, IconTerminal, IconDoctor, 
  IconFile, IconFolder, IconBook, IconExternalLink 
} from './components/icons/Icons'

// 静态样式对象 - 避免每次渲染创建新对象
const styles = {
  loadingContainer: { 
    display: 'flex', 
    flexDirection: 'column',
    alignItems: 'center', 
    justifyContent: 'center', 
    height: '100%',
    gap: '16px'
  },
  titleSection: { textAlign: 'center', marginBottom: '32px' },
  title: { fontSize: '24px', marginBottom: '8px' },
  subtitle: { color: 'var(--text-secondary)' },
  configErrorBox: { 
    background: '#fef2f2', 
    border: '1px solid #fecaca', 
    borderRadius: '8px', 
    padding: '16px', 
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  configErrorTitle: { fontWeight: '600', color: '#dc2626', marginBottom: '4px' },
  configErrorDetail: { fontSize: '13px', color: '#7f1d1d' },
  gridTwoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' },
  gridThreeCol: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' },
  cardNoMargin: { margin: 0 },
  sectionTitle: { fontSize: '15px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' },
  configGrid: { display: 'grid', gap: '10px', fontSize: '13px' },
  configRow: { display: 'flex', justifyContent: 'space-between' },
  buttonRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  footerSection: { textAlign: 'center', marginTop: '40px' },
  closeBtn: { padding: '10px 24px' },
}

// 初始向导数据
const initialWizardData = {
  securityAccepted: false,
  onboardingMode: 'quickstart',
  modelProvider: '',
  authMethod: '',
  apiKey: '',
  baseUrl: '',
  defaultModel: '',
  selectedChannel: 'skip',
  channelConfig: {},
  configureSkills: false,
  nodeManager: 'npm',
  installDependencies: false,
  skillApiKeys: {},
  enabledHooks: ['session-memory'],
  gatewayAction: 'install',
}

// 从配置中提取提供商名称 - 移到组件外部避免重复创建
function extractProvider(config) {
  if (config.providers) {
    const providers = Object.keys(config.providers)
    if (providers.length > 0) return providers[0]
  }
  if (config.model?.default) {
    const parts = config.model.default.split('/')
    if (parts.length > 1) return parts[0]
  }
  return ''
}

// 获取当前日期字符串
function getTodayDateString() {
  return new Date().toISOString().split('T')[0]
}

function App() {
  const [loading, setLoading] = useState(true)
  const [existingConfig, setExistingConfig] = useState(null)
  const [showWizard, setShowWizard] = useState(false)
  const [configError, setConfigError] = useState(false)
  const [wizardData, setWizardData] = useState(initialWizardData)

  // 检测配置 - 使用 useCallback 缓存
  const checkExistingConfig = useCallback(async () => {
    setLoading(true)
    
    if (!window.electronAPI) {
      setLoading(false)
      return
    }
    
    try {
      const exists = await window.electronAPI.configExists()
      
      if (exists) {
        const result = await window.electronAPI.readConfig()
        if (result.success && result.data) {
          const config = result.data
          const extractedData = {
            modelProvider: extractProvider(config),
            defaultModel: config.model?.default || '',
            apiKey: '***已配置***',
            baseUrl: config.providers?.[Object.keys(config.providers || {})[0]]?.baseUrl || '',
            enabledHooks: config.hooks?.enabled || [],
            selectedChannel: 'skip',
          }
          
          setExistingConfig(extractedData)
          setWizardData(prev => ({ ...prev, ...extractedData }))
        }
      }
    } catch {
      // 忽略检测错误
    }
    
    setLoading(false)
  }, [])

  useEffect(() => {
    checkExistingConfig()
  }, [checkExistingConfig])

  // 更新向导数据 - 使用 useCallback 缓存
  const updateWizardData = useCallback((updates) => {
    setWizardData(prev => ({ ...prev, ...updates }))
  }, [])

  const startNewConfig = useCallback(() => {
    setShowWizard(true)
  }, [])

  const handleConfigError = useCallback(() => {
    setConfigError(true)
  }, [])

  const handleCloseWindow = useCallback(() => {
    window.electronAPI?.closeWindow()
  }, [])

  // 工具按钮点击处理器 - 使用 useCallback 缓存
  const execCommand = useCallback(async (cmd) => {
    await window.electronAPI?.execCommand(cmd)
  }, [])

  const openExternal = useCallback((url) => {
    window.electronAPI?.openExternal(url)
  }, [])

  const openConfigDir = useCallback(async () => {
    const path = await window.electronAPI?.getConfigPath()
    if (path) {
      await window.electronAPI?.execCommand(`explorer "${path}"`)
    }
  }, [])

  const openTodayLog = useCallback(async () => {
    const dateStr = getTodayDateString()
    await window.electronAPI?.execCommand(`start notepad "%TEMP%\\clawdbot\\clawdbot-${dateStr}.log"`)
  }, [])

  // 配置摘要数据
  const configSummary = useMemo(() => {
    if (!existingConfig) return null
    return {
      provider: existingConfig.modelProvider || '未知',
      model: existingConfig.defaultModel || '未设置',
      apiKey: existingConfig.apiKey,
    }
  }, [existingConfig])

  // 加载中
  if (loading) {
    return (
      <div className="app">
        <TitleBar />
        <div className="app-content wizard-mode">
          <div style={styles.loadingContainer}>
            <IconLoading width="48" height="48" className="spinner" />
            <p style={styles.subtitle}>正在检测配置...</p>
          </div>
        </div>
      </div>
    )
  }

  // 已有配置且用户选择使用现有配置
  if (existingConfig && !showWizard) {
    return (
      <div className="app">
        <TitleBar />
        <div className="app-content wizard-mode">
          <div className="onboarding-wizard">
            {/* 标题区域 */}
            <div style={styles.titleSection}>
              <h1 style={styles.title}>Clawdbot 控制面板</h1>
              <p style={styles.subtitle}>管理您的 AI 助手配置</p>
            </div>

            {/* 配置错误提示 */}
            {configError && (
              <div style={styles.configErrorBox}>
                <div>
                  <div style={styles.configErrorTitle}>配置文件格式错误</div>
                  <div style={styles.configErrorDetail}>需要重新配置才能启动 Gateway 服务</div>
                </div>
                <button className="btn btn-primary" onClick={startNewConfig}>
                  立即重新配置
                </button>
              </div>
            )}

            {/* 配置摘要 + Gateway 状态 */}
            <div style={styles.gridTwoCol}>
              {/* 配置摘要 */}
              <div className="card" style={styles.cardNoMargin}>
                <h3 style={styles.sectionTitle}>
                  <IconInfo width="16" height="16" /> 配置摘要
                </h3>
                <div style={styles.configGrid}>
                  <div style={styles.configRow}>
                    <span style={styles.subtitle}>模型提供商</span>
                    <span style={{ fontWeight: '500' }}>{configSummary?.provider}</span>
                  </div>
                  <div style={styles.configRow}>
                    <span style={styles.subtitle}>默认模型</span>
                    <span style={{ fontWeight: '500' }}>{configSummary?.model}</span>
                  </div>
                  <div style={styles.configRow}>
                    <span style={styles.subtitle}>API Key</span>
                    <span style={{ fontWeight: '500' }}>{configSummary?.apiKey}</span>
                  </div>
                </div>
              </div>

              {/* Gateway 状态 */}
              <GatewayPanel onConfigError={handleConfigError} />
            </div>

            {/* 诊断工具 */}
            <div className="card">
              <h3 style={styles.sectionTitle}>
                <IconDoctor width="16" height="16" /> 诊断与工具
              </h3>
              <div style={styles.gridThreeCol}>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => execCommand('start cmd /k clawdbot doctor')}
                  title="运行诊断检查"
                >
                  <IconDoctor width="14" height="14" /> 运行诊断
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => execCommand('start cmd /k clawdbot doctor --fix')}
                  title="自动修复问题"
                >
                  <IconDoctor width="14" height="14" /> 自动修复
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => execCommand('start cmd /k clawdbot tui')}
                  title="打开终端界面"
                >
                  <IconTerminal width="14" height="14" /> 启动 TUI
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => execCommand('clawdbot dashboard')}
                  title="在浏览器中打开仪表板"
                >
                  <IconExternalLink width="14" height="14" /> Dashboard
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => execCommand('start cmd /k clawdbot channels status --deep')}
                  title="深度检查通道状态"
                >
                  <IconInfo width="14" height="14" /> 深度检查
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={openTodayLog}
                  title="查看今日日志"
                >
                  <IconFile width="14" height="14" /> 查看日志
                </button>
              </div>
            </div>

            {/* 配置管理 */}
            <div className="card">
              <h3 style={{ fontSize: '15px', marginBottom: '16px' }}>配置管理</h3>
              <div style={styles.buttonRow}>
                <button 
                  className={configError ? "btn btn-primary" : "btn btn-secondary"}
                  onClick={startNewConfig}
                >
                  <IconRefresh width="16" height="16" /> 重新配置
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => openExternal('https://docs.clawd.bot/')}
                >
                  <IconBook width="16" height="16" /> 查看文档
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={openConfigDir}
                >
                  <IconFolder width="16" height="16" /> 打开配置目录
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => execCommand('start cmd /k clawdbot configure')}
                  title="交互式配置"
                >
                  <IconTerminal width="16" height="16" /> 交互式配置
                </button>
              </div>
            </div>

            {/* 关闭按钮 */}
            <div style={styles.footerSection}>
              <button 
                className="btn btn-secondary"
                style={styles.closeBtn}
                onClick={handleCloseWindow}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 显示向导（新用户或选择重新配置）
  return (
    <div className="app">
      <TitleBar />
      <div className="app-content wizard-mode">
        <OnboardingWizard 
          data={wizardData} 
          onUpdate={updateWizardData}
        />
      </div>
    </div>
  )
}

export default App
