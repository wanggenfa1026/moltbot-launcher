import React, { useState, useEffect } from 'react'

function WelcomePage({ clawdbotStatus, config, onNavigate, onRefreshStatus }) {
  const [gatewayStatus, setGatewayStatus] = useState({ checking: true, running: false })
  const [nodeStatus, setNodeStatus] = useState({ checking: true, installed: false, compatible: false })
  const [installing, setInstalling] = useState(false)
  const [installProgress, setInstallProgress] = useState([])
  const [installResult, setInstallResult] = useState(null)

  useEffect(() => {
    checkGateway()
    checkNode()

    // 监听安装进度
    if (window.electronAPI) {
      window.electronAPI.onInstallProgress((data) => {
        setInstallProgress(prev => [...prev, data.message])
        if (data.stage === 'complete' || data.stage === 'error') {
          setInstalling(false)
          setInstallResult(data.stage === 'complete' ? 'success' : 'error')
        }
      })
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.removeInstallProgressListener()
      }
    }
  }, [])

  const checkGateway = async () => {
    if (window.electronAPI) {
      setGatewayStatus({ checking: true, running: false })
      const result = await window.electronAPI.getGatewayStatus()
      setGatewayStatus({ checking: false, ...result })
    }
  }

  const checkNode = async () => {
    if (window.electronAPI) {
      setNodeStatus({ checking: true, installed: false, compatible: false })
      const result = await window.electronAPI.checkNode()
      setNodeStatus({ checking: false, ...result })
    }
  }

  const installClawdbot = async () => {
    setInstalling(true)
    setInstallProgress([])
    setInstallResult(null)
    
    if (window.electronAPI) {
      const result = await window.electronAPI.installClawdbot()
      if (result.success) {
        // 重新检查安装状态
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      }
    }
  }

  const openWebUI = () => {
    window.electronAPI?.openWebUI()
  }

  const hasApiConfig = config?.models?.providers?.anthropic?.apiKey

  return (
    <div className="page welcome-page">
      <div className="welcome-header">
        <h1>🦞 欢迎使用 Clawbot 配置助手</h1>
        <p>可视化配置你的 Clawbot 实例，无需手动编辑配置文件</p>
      </div>

      <div className="status-cards">
        {/* Node.js 状态 */}
        <div className={`status-card ${nodeStatus.compatible ? 'success' : (nodeStatus.installed ? 'warning' : 'error')}`}>
          <div className="status-icon">
            {nodeStatus.checking ? '⏳' : (nodeStatus.compatible ? '✅' : (nodeStatus.installed ? '⚠️' : '❌'))}
          </div>
          <div className="status-info">
            <h3>Node.js</h3>
            {nodeStatus.checking && <p>检查中...</p>}
            {!nodeStatus.checking && nodeStatus.compatible && (
              <p className="success-text">{nodeStatus.version} (兼容)</p>
            )}
            {!nodeStatus.checking && nodeStatus.installed && !nodeStatus.compatible && (
              <div>
                <p className="warning-text">{nodeStatus.version} (需要 v22+)</p>
                <button 
                  className="btn btn-sm"
                  onClick={() => window.electronAPI?.openExternal('https://nodejs.org/')}
                >
                  下载新版本
                </button>
              </div>
            )}
            {!nodeStatus.checking && !nodeStatus.installed && (
              <div>
                <p className="error-text">未安装</p>
                <button 
                  className="btn btn-sm"
                  onClick={() => window.electronAPI?.openExternal('https://nodejs.org/')}
                >
                  下载 Node.js
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clawdbot 安装状态 */}
        <div className={`status-card ${clawdbotStatus.installed ? 'success' : 'warning'}`}>
          <div className="status-icon">
            {clawdbotStatus.checked ? (clawdbotStatus.installed ? '✅' : '⚠️') : '⏳'}
          </div>
          <div className="status-info">
            <h3>Clawdbot CLI</h3>
            {!clawdbotStatus.checked && <p>检查中...</p>}
            {clawdbotStatus.checked && clawdbotStatus.installed && (
              <p className="success-text">已安装 {clawdbotStatus.version}</p>
            )}
            {clawdbotStatus.checked && !clawdbotStatus.installed && !installing && (
              <div>
                <p className="warning-text">未安装</p>
                <button 
                  className="btn btn-sm btn-primary"
                  onClick={installClawdbot}
                  disabled={!nodeStatus.compatible}
                >
                  🚀 一键安装
                </button>
              </div>
            )}
            {installing && (
              <div>
                <p className="info-text">正在安装...</p>
                <div className="install-progress">
                  <div className="progress-spinner"></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* API 配置状态 */}
        <div className={`status-card ${hasApiConfig ? 'success' : 'info'}`}>
          <div className="status-icon">
            {hasApiConfig ? '✅' : 'ℹ️'}
          </div>
          <div className="status-info">
            <h3>API 配置</h3>
            {hasApiConfig ? (
              <p className="success-text">已配置</p>
            ) : (
              <div>
                <p className="info-text">未配置</p>
                <button 
                  className="btn btn-sm btn-primary" 
                  onClick={() => onNavigate('api')}
                  disabled={!clawdbotStatus.installed}
                >
                  立即配置
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Gateway 状态 */}
        <div className={`status-card ${gatewayStatus.running ? 'success' : 'warning'}`}>
          <div className="status-icon">
            {gatewayStatus.checking ? '⏳' : (gatewayStatus.running ? '✅' : '⚠️')}
          </div>
          <div className="status-info">
            <h3>Gateway 服务</h3>
            {gatewayStatus.checking && <p>检查中...</p>}
            {!gatewayStatus.checking && gatewayStatus.running && (
              <div>
                <p className="success-text">运行中</p>
                <button className="btn btn-sm" onClick={openWebUI}>
                  打开 Web UI
                </button>
              </div>
            )}
            {!gatewayStatus.checking && !gatewayStatus.running && (
              <div>
                <p className="warning-text">未运行</p>
                <button 
                  className="btn btn-sm" 
                  onClick={() => onNavigate('gateway')}
                  disabled={!clawdbotStatus.installed}
                >
                  管理 Gateway
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 安装进度显示 */}
      {(installing || installProgress.length > 0) && (
        <div className="install-log-section">
          <h3>📦 安装日志</h3>
          <div className="install-log">
            {installProgress.map((msg, idx) => (
              <div key={idx} className="log-line">{msg}</div>
            ))}
            {installing && <div className="log-line blink">等待中...</div>}
          </div>
          {installResult === 'success' && (
            <div className="result-message success">
              ✅ 安装成功！页面将自动刷新...
            </div>
          )}
          {installResult === 'error' && (
            <div className="result-message error">
              ❌ 安装失败，请检查网络连接或尝试手动安装
            </div>
          )}
        </div>
      )}

      <div className="quick-actions">
        <h2>快速操作</h2>
        <div className="action-grid">
          <button 
            className="action-card" 
            onClick={() => onNavigate('api')}
            disabled={!clawdbotStatus.installed}
          >
            <span className="action-icon">🔑</span>
            <span className="action-label">配置 API</span>
            <span className="action-desc">设置 API 端点和密钥</span>
          </button>
          <button 
            className="action-card" 
            onClick={() => onNavigate('channels')}
            disabled={!clawdbotStatus.installed}
          >
            <span className="action-icon">📡</span>
            <span className="action-label">消息通道</span>
            <span className="action-desc">配置 Telegram、Discord 等</span>
          </button>
          <button 
            className="action-card" 
            onClick={() => onNavigate('gateway')}
            disabled={!clawdbotStatus.installed}
          >
            <span className="action-icon">🚀</span>
            <span className="action-label">Gateway 管理</span>
            <span className="action-desc">启动、停止、查看状态</span>
          </button>
          <button 
            className="action-card" 
            onClick={openWebUI}
            disabled={!gatewayStatus.running}
          >
            <span className="action-icon">🌐</span>
            <span className="action-label">打开 Web UI</span>
            <span className="action-desc">在浏览器中与 AI 对话</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage
