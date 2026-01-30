import React, { useState, useEffect } from 'react'
import { IconComplete, IconCheck, IconInfo, IconGateway, IconRefresh, IconLoading, IconPlay, IconExternalLink } from '../icons/Icons'

function StepComplete({ data, systemStatus, onRefreshStatus }) {
  const [gatewayStatus, setGatewayStatus] = useState({ checking: true, running: false })
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState(null)

  useEffect(() => {
    checkGateway()
  }, [])

  const checkGateway = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.getGatewayStatus()
      setGatewayStatus({ checking: false, ...result })
    }
  }

  const startGateway = async () => {
    setStarting(true)
    setStartError(null)
    
    if (window.electronAPI) {
      try {
        const result = await window.electronAPI.restartGateway()
        
        if (!result.success) {
          setStartError('启动失败: ' + (result.error || result.stderr || '未知错误'))
        }
        
        // 等待服务完全启动
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        // 刷新状态
        await checkGateway()
      } catch (error) {
        setStartError('启动异常: ' + error.message)
      }
    }
    setStarting(false)
  }

  const openWebUI = () => {
    window.electronAPI?.openWebUI()
  }

  const openDocs = () => {
    window.electronAPI?.openExternal('https://docs.clawd.bot/')
  }

  const openConfigDir = async () => {
    if (window.electronAPI) {
      const configPath = await window.electronAPI.getConfigPath()
      window.electronAPI.execCommand(`start "" "${configPath}"`)
    }
  }

  const port = 18789

  return (
    <div className="step-content step-complete">
      <div className="wizard-header">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <IconComplete width="64" height="64" color="var(--success-color)" />
        </div>
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>配置完成！</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Clawdbot 已成功配置并启动</p>
      </div>

      {/* 配置摘要 */}
      <div className="card">
        <h3 style={{ fontSize: '15px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconInfo width="16" height="16" /> 配置摘要
        </h3>
        
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>模型提供商</span>
            <span style={{ fontWeight: '500' }}>{data.modelProvider}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>默认模型</span>
            <span style={{ fontWeight: '500' }}>{data.defaultModel}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>消息通道</span>
            <span style={{ fontWeight: '500' }}>
              {data.selectedChannel === 'skip' ? '未配置' : data.selectedChannel}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>启用的 Hooks</span>
            <span style={{ fontWeight: '500' }}>{data.enabledHooks?.join(', ') || '无'}</span>
          </div>
        </div>
      </div>

      {/* Gateway 状态 */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <IconGateway width="16" height="16" /> Gateway 服务
          </h3>
          
          {/* 启动/刷新按钮 */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {!gatewayStatus.running && !gatewayStatus.checking && (
              <button 
                className="btn btn-primary btn-sm"
                onClick={startGateway}
                disabled={starting}
              >
                {starting ? <><IconLoading className="spinner" width="14" height="14" /> 启动中...</> : <><IconPlay width="14" height="14" /> 启动 Gateway</>}
              </button>
            )}
            <button 
              className="btn btn-secondary btn-sm"
              onClick={checkGateway}
              disabled={gatewayStatus.checking || starting}
              title="刷新状态"
            >
              <IconRefresh width="14" height="14" />
            </button>
          </div>
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ 
              width: '10px', 
              height: '10px', 
              borderRadius: '50%', 
              background: gatewayStatus.running ? 'var(--success-color)' : 'var(--text-muted)',
              boxShadow: gatewayStatus.running ? '0 0 8px var(--success-color)' : 'none'
            }}></span>
            <span style={{ fontSize: '14px', fontWeight: '500' }}>
              {gatewayStatus.checking ? '检查中...' : (gatewayStatus.running ? '运行中' : '未运行')}
            </span>
          </div>
          {/* 错误信息 */}
          {startError && (
            <div style={{ 
              marginTop: '8px',
              background: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '6px', 
              padding: '8px 12px',
              fontSize: '12px',
              color: '#dc2626',
              whiteSpace: 'pre-wrap'
            }}>
              {startError}
            </div>
          )}
        </div>
        
        <div style={{ display: 'grid', gap: '8px', background: '#f8fafc', padding: '12px', borderRadius: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ minWidth: '80px', fontSize: '13px', color: 'var(--text-secondary)' }}>Web UI</span>
            <code style={{ fontSize: '13px' }}>http://127.0.0.1:{port}/</code>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ minWidth: '80px', fontSize: '13px', color: 'var(--text-secondary)' }}>Gateway WS</span>
            <code style={{ fontSize: '13px' }}>ws://127.0.0.1:{port}</code>
          </div>
        </div>
      </div>

      {/* 快速操作 */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', marginBottom: '16px', fontWeight: '600' }}>快速操作</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary"
            onClick={openWebUI}
            disabled={!gatewayStatus.running}
          >
            <IconExternalLink width="16" height="16" /> 打开 Web UI
          </button>
          <button 
            className="btn btn-secondary"
            onClick={openDocs}
          >
            查看文档
          </button>
          <button 
            className="btn btn-secondary"
            onClick={openConfigDir}
          >
            打开配置目录
          </button>
        </div>
      </div>

      {/* 下一步提示 */}
      <div className="card" style={{ background: '#f8fafc', border: 'none' }}>
        <h3 style={{ fontSize: '15px', marginBottom: '16px' }}>接下来你可以...</h3>
        <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <li>
            <strong>使用 Web UI:</strong> 在浏览器中与 AI 对话
          </li>
          {data.selectedChannel !== 'skip' && (
            <li>
              <strong>配对消息通道:</strong> 在 {data.selectedChannel} 中发送消息，然后运行{' '}
              <code style={{ fontSize: '12px' }}>clawdbot pairing approve {data.selectedChannel} &lt;code&gt;</code>
            </li>
          )}
          <li>
            <strong>添加更多通道:</strong> 运行 <code style={{ fontSize: '12px' }}>clawdbot channels login</code>
          </li>
          <li>
            <strong>查看状态:</strong> 运行 <code style={{ fontSize: '12px' }}>clawdbot channels status</code>
          </li>
          <li>
            <strong>运行诊断:</strong> 运行 <code style={{ fontSize: '12px' }}>clawdbot doctor</code>
          </li>
        </ul>
      </div>

      {/* 关闭按钮 */}
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <button 
          className="btn btn-primary"
          style={{ padding: '12px 40px', fontSize: '16px' }}
          onClick={() => window.electronAPI?.closeWindow()}
        >
          <IconCheck width="20" height="20" style={{ marginRight: '8px' }} /> 完成并关闭
        </button>
      </div>
    </div>
  )
}

export default StepComplete
