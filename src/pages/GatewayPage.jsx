import React, { useState, useEffect } from 'react'

function GatewayPage({ config }) {
  const [status, setStatus] = useState({ checking: true, running: false, output: '' })
  const [logs, setLogs] = useState('')
  const [operating, setOperating] = useState(false)
  const [operationResult, setOperationResult] = useState(null)

  useEffect(() => {
    checkStatus()
  }, [])

  const checkStatus = async () => {
    setStatus(prev => ({ ...prev, checking: true }))
    if (window.electronAPI) {
      const result = await window.electronAPI.getGatewayStatus()
      setStatus({ checking: false, ...result })
    }
  }

  const restartGateway = async () => {
    setOperating(true)
    setOperationResult(null)
    
    if (window.electronAPI) {
      const result = await window.electronAPI.restartGateway()
      setOperationResult(result)
      
      // 等待一会后重新检查状态
      setTimeout(checkStatus, 2000)
    }
    
    setOperating(false)
  }

  const execCommand = async (command) => {
    setOperating(true)
    setOperationResult(null)
    
    if (window.electronAPI) {
      const result = await window.electronAPI.execCommand(command)
      setOperationResult(result)
      if (result.success) {
        setLogs(result.stdout || '')
      }
    }
    
    setOperating(false)
  }

  const openWebUI = () => {
    window.electronAPI?.openWebUI()
  }

  const openConfigDir = async () => {
    if (window.electronAPI) {
      const path = await window.electronAPI.getConfigPath()
      window.electronAPI.execCommand(`explorer "${path}"`)
    }
  }

  const port = config?.gateway?.port || 18789

  return (
    <div className="page gateway-page">
      <div className="page-header">
        <h1>🚀 Gateway 管理</h1>
        <p>管理 Clawbot Gateway 服务的启动、停止和状态监控</p>
      </div>

      {/* 状态卡片 */}
      <div className="gateway-status-card">
        <div className="status-indicator">
          <span className={`status-dot ${status.running ? 'running' : 'stopped'}`}></span>
          <span className="status-text">
            {status.checking ? '检查中...' : (status.running ? '运行中' : '已停止')}
          </span>
        </div>
        <div className="status-details">
          <div className="detail-item">
            <span className="detail-label">端口</span>
            <span className="detail-value">{port}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Web UI</span>
            <span className="detail-value">http://127.0.0.1:{port}/</span>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="gateway-actions">
        <button 
          className="btn btn-primary"
          onClick={restartGateway}
          disabled={operating}
        >
          {operating ? '操作中...' : '🔄 重启 Gateway'}
        </button>
        <button 
          className="btn btn-secondary"
          onClick={checkStatus}
          disabled={status.checking}
        >
          🔍 刷新状态
        </button>
        <button 
          className="btn btn-secondary"
          onClick={openWebUI}
          disabled={!status.running}
        >
          🌐 打开 Web UI
        </button>
        <button 
          className="btn btn-secondary"
          onClick={openConfigDir}
        >
          📁 打开配置目录
        </button>
      </div>

      {operationResult && (
        <div className={`result-message ${operationResult.success ? 'success' : 'error'}`}>
          {operationResult.success 
            ? '✅ 操作成功' + (operationResult.output ? `: ${operationResult.output}` : '')
            : `❌ 操作失败: ${operationResult.error}`
          }
        </div>
      )}

      {/* 常用命令 */}
      <div className="command-section">
        <h2>常用命令</h2>
        <div className="command-grid">
          <button 
            className="command-btn"
            onClick={() => execCommand('clawdbot channels status')}
            disabled={operating}
          >
            <span className="cmd-icon">📊</span>
            <span className="cmd-label">查看通道状态</span>
            <code>clawdbot channels status</code>
          </button>
          <button 
            className="command-btn"
            onClick={() => execCommand('clawdbot channels status --deep')}
            disabled={operating}
          >
            <span className="cmd-icon">🔬</span>
            <span className="cmd-label">深度检查</span>
            <code>clawdbot channels status --deep</code>
          </button>
          <button 
            className="command-btn"
            onClick={() => execCommand('clawdbot doctor')}
            disabled={operating}
          >
            <span className="cmd-icon">🩺</span>
            <span className="cmd-label">诊断工具</span>
            <code>clawdbot doctor</code>
          </button>
          <button 
            className="command-btn"
            onClick={() => execCommand('clawdbot security audit')}
            disabled={operating}
          >
            <span className="cmd-icon">🔒</span>
            <span className="cmd-label">安全审计</span>
            <code>clawdbot security audit</code>
          </button>
        </div>
      </div>

      {/* 日志输出 */}
      {logs && (
        <div className="logs-section">
          <h2>命令输出</h2>
          <pre className="logs-output">{logs}</pre>
        </div>
      )}
    </div>
  )
}

export default GatewayPage
