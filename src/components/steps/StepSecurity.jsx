import React, { useState } from 'react'
import { IconSecurity, IconInfo, IconLoading, IconCheck, IconWarning, IconMode } from '../icons/Icons'

function StepSecurity({ data, onUpdate, systemStatus, onRefreshStatus, goNext, isProcessing, setIsProcessing, setError }) {
  const [installing, setInstalling] = useState(false)
  const [installLog, setInstallLog] = useState([])

  // 监听安装进度
  React.useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onInstallProgress((progressData) => {
        setInstallLog(prev => [...prev, progressData.message])
        if (progressData.stage === 'complete') {
          setInstalling(false)
          // 延迟刷新状态，确保安装完成
          setTimeout(() => {
            onRefreshStatus()
          }, 1000)
        } else if (progressData.stage === 'error') {
          setInstalling(false)
          setError('安装失败，请检查网络连接')
        }
      })
    }
    return () => {
      if (window.electronAPI) {
        window.electronAPI.removeInstallProgressListener()
      }
    }
  }, [onRefreshStatus, setError])

  const handleInstallClawdbot = async () => {
    setInstalling(true)
    setInstallLog([])
    if (window.electronAPI) {
      await window.electronAPI.installClawdbot()
    }
  }

  const handleContinue = () => {
    onUpdate({ securityAccepted: true })
    goNext()
  }

  // 检查 Node.js 是否就绪
  const nodeReady = systemStatus.nodeChecked && systemStatus.nodeCompatible
  // 检查 clawdbot 是否就绪
  const clawdbotReady = systemStatus.clawdbotChecked && systemStatus.clawdbotInstalled

  return (
    <div className="step-content step-security">
      <h2><IconSecurity width="24" height="24" /> 安全提示</h2>
      
      <div className="alert alert-warning">
        <div className="security-content">
          <p style={{ marginBottom: '8px' }}>请阅读：<button className="btn-link" onClick={() => window.electronAPI?.openExternal('https://docs.clawd.bot/security')}>https://docs.clawd.bot/security</button></p>
          <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
            <li>Clawdbot 代理可以<strong>运行命令</strong>、<strong>读写文件</strong>，并通过你启用的任何工具执行操作。</li>
            <li>它们只能在你配置的通道上发送消息（例如，你在此机器上登录的账户，或像 Slack/Discord 这样的机器人账户）。</li>
            <li>如果你是新手，建议从沙箱和最小权限开始。这有助于限制代理在被欺骗或犯错时能做的事情。</li>
            <li>了解更多：<button className="btn-link" onClick={() => window.electronAPI?.openExternal('https://docs.clawd.bot/sandboxing')}>https://docs.clawd.bot/sandboxing</button></li>
          </ul>
        </div>
      </div>

      {/* 系统状态检查 */}
      <div className="system-check">
        <h3 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: '600' }}>系统环境检查</h3>
        
        <div className="card">
          {/* Node.js 状态 */}
          <div className="channel-status-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {!systemStatus.nodeChecked ? <IconLoading className="spinner" /> : 
               (systemStatus.nodeCompatible ? <IconCheck color="var(--success-color)" /> : 
               (systemStatus.nodeInstalled ? <IconWarning color="var(--warning-color)" /> : <IconWarning color="var(--error-color)" />))}
              
              <span style={{ fontWeight: '500' }}>Node.js</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                {!systemStatus.nodeChecked && '检查中...'}
                {systemStatus.nodeChecked && systemStatus.nodeCompatible && <span className="tag tag-success">{systemStatus.nodeVersion} (兼容)</span>}
                {systemStatus.nodeChecked && systemStatus.nodeInstalled && !systemStatus.nodeCompatible && <span className="tag tag-warning">{systemStatus.nodeVersion} (需要 v22+)</span>}
                {systemStatus.nodeChecked && !systemStatus.nodeInstalled && <span className="tag tag-warning">未安装</span>}
              </span>
              
              {systemStatus.nodeChecked && !systemStatus.nodeCompatible && (
                <button 
                  className="btn btn-sm btn-secondary"
                  onClick={() => window.electronAPI?.openExternal('https://nodejs.org/')}
                >
                  下载 Node.js
                </button>
              )}
            </div>
          </div>

          {/* Clawdbot 状态 */}
          <div className="channel-status-item" style={{ borderBottom: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {!systemStatus.clawdbotChecked ? <IconLoading className="spinner" /> : 
               (systemStatus.clawdbotInstalled ? <IconCheck color="var(--success-color)" /> : <IconWarning color="var(--warning-color)" />)}
              
              <span style={{ fontWeight: '500' }}>Clawdbot CLI</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                {!systemStatus.clawdbotChecked && '检查中...'}
                {systemStatus.clawdbotChecked && systemStatus.clawdbotInstalled && <span className="tag tag-success">{systemStatus.clawdbotVersion}</span>}
                {systemStatus.clawdbotChecked && !systemStatus.clawdbotInstalled && <span className="tag tag-warning">未安装</span>}
              </span>
              
              {systemStatus.clawdbotChecked && !systemStatus.clawdbotInstalled && !installing && nodeReady && (
                <button 
                  className="btn btn-sm btn-primary"
                  onClick={handleInstallClawdbot}
                >
                  <IconMode width="14" height="14" /> 一键安装
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 安装日志 */}
        {(installing || installLog.length > 0) && (
          <div style={{ marginTop: '16px' }}>
            <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>安装日志</h4>
            <div className="code-block" style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {installLog.map((msg, idx) => (
                <div key={idx} style={{ padding: '2px 0' }}>{msg}</div>
              ))}
              {installing && <div style={{ animation: 'blink 1s infinite' }}>正在安装...</div>}
            </div>
          </div>
        )}
      </div>

      {/* 确认按钮 */}
      <div className="step-actions">
        <div style={{ flex: 1 }}></div>
        <button 
          className="btn btn-primary"
          onClick={handleContinue}
          disabled={!nodeReady || !clawdbotReady || installing}
        >
          {!nodeReady ? '请先安装 Node.js v22+' : 
           !clawdbotReady ? '请先安装 Clawdbot' :
           '我已了解风险，继续配置 →'}
        </button>
      </div>
    </div>
  )
}

export default StepSecurity
