import React, { useState, useEffect, useCallback, useRef, memo } from 'react'
import { 
  IconLoading, IconRefresh, IconGateway, IconPlay, 
  IconExternalLink, IconStop 
} from './icons/Icons'

// 静态样式对象，避免每次渲染创建新对象
const styles = {
  card: { margin: 0 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  title: { fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 },
  buttonGroup: { display: 'flex', gap: '8px' },
  statusRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
  statusText: { fontSize: '14px', fontWeight: '500' },
  errorBox: { 
    background: '#fef2f2', 
    border: '1px solid #fecaca', 
    borderRadius: '6px', 
    padding: '12px', 
    marginBottom: '12px',
    fontSize: '13px',
    color: '#dc2626'
  },
  errorTitle: { fontWeight: '500', marginBottom: '8px' },
  errorDetail: { fontSize: '12px', color: '#7f1d1d' },
  warningBox: { 
    background: '#fffbeb', 
    border: '1px solid #fde68a', 
    borderRadius: '6px', 
    padding: '8px 12px', 
    marginBottom: '12px',
    fontSize: '12px',
    color: '#92400e'
  },
  fullWidthBtn: { width: '100%' },
}

// Gateway 面板组件 - 使用 memo 避免不必要的重渲染
const GatewayPanel = memo(function GatewayPanel({ onConfigError }) {
  const [status, setStatus] = useState({ checking: true, running: false })
  const [actionLoading, setActionLoading] = useState(null)
  const [error, setError] = useState(null)
  const [configInvalid, setConfigInvalid] = useState(false)

  // 使用 useCallback 缓存函数
  const checkStatus = useCallback(async () => {
    setStatus(prev => ({ ...prev, checking: true }))
    setError(null)
    setConfigInvalid(false)
    
    if (!window.electronAPI) return
    
    try {
      const result = await window.electronAPI.getGatewayStatus()
      
      // 只有在配置无效时才显示配置错误
      if (result.error?.includes('Invalid config')) {
        setConfigInvalid(true)
        setError('配置文件格式错误，请重新配置')
        onConfigError?.()
      } 
      // 只有在 Gateway 未运行时才显示错误信息
      else if (!result.running && result.error) {
        setError(result.error)
      }
      // 如果运行中，清除错误
      else if (result.running) {
        setError(null)
      }
      
      setStatus({ checking: false, ...result })
    } catch (err) {
      setError('状态检查失败: ' + err.message)
      setStatus({ checking: false, running: false })
    }
  }, [onConfigError])

  // 用 ref 跟踪状态，避免 effect 依赖问题
  const statusRef = useRef(status)
  const actionLoadingRef = useRef(actionLoading)
  
  useEffect(() => {
    statusRef.current = status
    actionLoadingRef.current = actionLoading
  }, [status, actionLoading])

  // 初始检查
  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  // 定时刷新 - 当未运行时每 5 秒检查一次
  useEffect(() => {
    const interval = setInterval(() => {
      const currentStatus = statusRef.current
      const currentActionLoading = actionLoadingRef.current
      
      // 只有未运行且没有正在进行的操作时才自动刷新
      if (!currentStatus.running && !currentStatus.checking && !currentActionLoading) {
        checkStatus()
      }
    }, 5000)
    
    return () => clearInterval(interval)
  }, [checkStatus])

  const startGateway = useCallback(async () => {
    setActionLoading('start')
    setError(null)
    
    if (!window.electronAPI) return
    
    try {
      const result = await window.electronAPI.restartGateway()
      
      if (result.stderr?.includes('Invalid config')) {
        setConfigInvalid(true)
        setError('配置文件格式错误，请重新配置')
      } else if (!result.success) {
        setError('启动失败: ' + (result.error || '未知错误'))
      }
      
      await new Promise(r => setTimeout(r, 3000))
      await checkStatus()
    } catch (err) {
      setError('启动异常: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }, [checkStatus])

  const stopGateway = useCallback(async () => {
    setActionLoading('stop')
    setError(null)
    
    if (!window.electronAPI) return
    
    try {
      await window.electronAPI.execCommand('clawdbot gateway stop')
      await new Promise(r => setTimeout(r, 2000))
      await checkStatus()
    } catch (err) {
      setError('停止失败: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }, [checkStatus])

  const restartGateway = useCallback(async () => {
    setActionLoading('restart')
    setError(null)
    
    if (!window.electronAPI) return
    
    try {
      await window.electronAPI.execCommand('clawdbot gateway restart')
      await new Promise(r => setTimeout(r, 3000))
      await checkStatus()
    } catch (err) {
      setError('重启失败: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }, [checkStatus])

  const openWebUI = useCallback(() => {
    window.electronAPI?.openWebUI()
  }, [])

  const isLoading = actionLoading !== null
  const { checking, running } = status

  // 计算状态指示灯颜色
  const statusColor = configInvalid 
    ? 'var(--error-color)' 
    : running 
      ? 'var(--success-color)' 
      : 'var(--text-muted)'
  
  const statusShadow = running ? '0 0 8px var(--success-color)' : 'none'

  // 计算状态文字
  const statusText = checking 
    ? '检查中...' 
    : configInvalid 
      ? '配置错误' 
      : running 
        ? '运行中' 
        : '未运行'

  return (
    <div className="card" style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>
          <IconGateway width="16" height="16" /> Gateway 服务
        </h3>
        <div style={styles.buttonGroup}>
          {/* 启动按钮 - 仅在未运行时显示 */}
          {!running && !checking && !configInvalid && (
            <button className="btn btn-primary btn-sm" onClick={startGateway} disabled={isLoading}>
              {actionLoading === 'start' 
                ? <><IconLoading className="spinner" width="14" height="14" /> 启动中...</> 
                : <><IconPlay width="14" height="14" /> 启动</>}
            </button>
          )}
          {/* 停止/重启按钮 - 仅在运行时显示 */}
          {running && !checking && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={restartGateway} disabled={isLoading} title="重启">
                {actionLoading === 'restart' ? <IconLoading className="spinner" width="14" height="14" /> : <IconRefresh width="14" height="14" />}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={stopGateway} disabled={isLoading} title="停止">
                {actionLoading === 'stop' ? <IconLoading className="spinner" width="14" height="14" /> : <IconStop width="14" height="14" />}
              </button>
            </>
          )}
          <button className="btn btn-secondary btn-sm" onClick={checkStatus} disabled={checking || isLoading} title="刷新状态">
            {checking ? <IconLoading className="spinner" width="14" height="14" /> : <IconRefresh width="14" height="14" />}
          </button>
        </div>
      </div>
      
      <div style={styles.statusRow}>
        <span style={{ 
          width: '10px', 
          height: '10px', 
          borderRadius: '50%', 
          background: statusColor,
          boxShadow: statusShadow
        }} />
        <span style={styles.statusText}>{statusText}</span>
      </div>

      {/* 配置错误提示 */}
      {configInvalid && (
        <div style={styles.errorBox}>
          <div style={styles.errorTitle}>配置文件格式错误</div>
          <div style={styles.errorDetail}>
            请点击下方"重新配置"按钮重新生成有效的配置文件。
          </div>
        </div>
      )}

      {/* 其他错误信息 - 仅在未运行且有错误时显示 */}
      {error && !configInvalid && !running && (
        <div style={styles.warningBox}>{error}</div>
      )}

      <button 
        className="btn btn-primary" 
        style={styles.fullWidthBtn}
        onClick={openWebUI}
        disabled={!running}
      >
        <IconExternalLink width="16" height="16" /> 打开 Web UI
      </button>
    </div>
  )
})

export default GatewayPanel
