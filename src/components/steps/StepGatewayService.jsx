import React, { useState, useEffect } from 'react'
import { IconGateway, IconInfo, IconRefresh, IconEdit, IconCheck, IconLoading, IconWarning } from '../icons/Icons'

// 生成随机 token
function generateToken(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

function StepGatewayService({ data, onUpdate, systemStatus, goNext, goPrev, isProcessing, setIsProcessing, setError }) {
  const [gatewayAction, setGatewayAction] = useState('install')
  const [actionResult, setActionResult] = useState(null)
  const [actionLog, setActionLog] = useState([])
  const [configPath, setConfigPath] = useState('')

  useEffect(() => {
    // 根据系统状态决定默认操作
    if (systemStatus.gatewayRunning) {
      setGatewayAction('restart')
    } else if (systemStatus.configExists) {
      setGatewayAction('install')
    } else {
      setGatewayAction('install')
    }

    // 获取配置路径
    if (window.electronAPI) {
      window.electronAPI.getConfigPath().then(path => {
        setConfigPath(path)
      })
    }
  }, [systemStatus])

  const handleExecuteAction = async () => {
    setIsProcessing(true)
    setActionResult(null)
    setActionLog([])

    if (!window.electronAPI) {
      setIsProcessing(false)
      return
    }

    try {
      // 先获取用户目录路径
      setActionLog(prev => [...prev, { type: 'info', text: '正在准备配置...' }])
      const userConfigPath = await window.electronAPI.getConfigPath()
      
      // 构建配置
      const config = buildConfig(data, userConfigPath)
      
      // 保存配置
      setActionLog(prev => [...prev, { type: 'info', text: '正在保存配置...' }])
      const saveResult = await window.electronAPI.writeConfig(config)
      
      if (!saveResult.success) {
        throw new Error('配置保存失败: ' + saveResult.error)
      }
      setActionLog(prev => [...prev, { type: 'success', text: '配置已保存' }])

      // 创建工作区目录
      setActionLog(prev => [...prev, { type: 'info', text: '正在创建工作区目录...' }])
      await window.electronAPI.execCommand(`mkdir "${config.agents.defaults.workspace}" 2>nul || echo ok`)
      setActionLog(prev => [...prev, { type: 'success', text: '工作区目录已就绪' }])

      // 执行 Gateway 操作
      if (gatewayAction === 'install' || gatewayAction === 'restart') {
        setActionLog(prev => [...prev, { type: 'info', text: '正在启动 Gateway 服务...' }])
        
        // 先尝试停止现有服务
        await window.electronAPI.execCommand('clawdbot gateway stop 2>nul || echo ok')
        
        // 等待一秒
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 启动服务
        const result = await window.electronAPI.execCommand('clawdbot gateway restart')
        
        if (result.success || result.stdout?.includes('restart') || result.stderr?.includes('restart')) {
          setActionLog(prev => [...prev, { type: 'success', text: 'Gateway 服务已启动' }])
          setActionResult({ success: true, message: 'Gateway 服务启动成功' })
        } else {
          // 即使有错误，也检查一下是否真的启动了
          await new Promise(resolve => setTimeout(resolve, 2000))
          const statusCheck = await window.electronAPI.getGatewayStatus()
          if (statusCheck.running) {
            setActionLog(prev => [...prev, { type: 'success', text: 'Gateway 服务已启动' }])
            setActionResult({ success: true, message: 'Gateway 服务启动成功' })
          } else {
            throw new Error(result.error || 'Gateway 启动失败')
          }
        }
      } else {
        setActionLog(prev => [...prev, { type: 'info', text: '保持 Gateway 当前状态' }])
        setActionResult({ success: true, message: '配置已保存' })
      }
    } catch (err) {
      setActionLog(prev => [...prev, { type: 'error', text: '错误: ' + err.message }])
      setActionResult({ success: false, error: err.message })
      setError(err.message)
    }

    setIsProcessing(false)
  }

  const buildConfig = (wizardData, userConfigPath) => {
    // 从配置路径推断用户主目录
    // userConfigPath 格式: C:\Users\xxx\.clawdbot
    const homeDir = userConfigPath.replace(/[\\/]\.clawdbot$/, '')
    const workspacePath = homeDir + '\\clawd'

    // 生成 Gateway token
    const gatewayToken = generateToken(32)

    // 构建配置对象 - 使用 clawdbot 官方文档的格式
    // 参考: https://github.com/xianyu110/clawbot
    const config = {
      meta: {
        lastTouchedVersion: '2026.1.24',  // 使用兼容的版本号
        lastTouchedAt: new Date().toISOString(),
      },
      models: {
        providers: {}
      },
      agents: {
        defaults: {
          model: {
            primary: wizardData.defaultModel
          },
          workspace: workspacePath,
          maxConcurrent: 4,
        }
      },
      gateway: {
        port: 18789,
        mode: 'local',
        bind: 'loopback',
        auth: {
          mode: 'token',
          token: gatewayToken
        }
      },
      channels: {}
      // 注意: 不配置 hooks，让 clawdbot 使用默认值
    }

    // 从模型名称提取 provider (如 "zai/glm-4.7" -> "zai")
    const modelParts = (wizardData.defaultModel || '').split('/')
    const providerName = modelParts.length > 1 ? modelParts[0] : (wizardData.modelProvider || 'anthropic')
    
    // 根据 provider 确定 API 类型
    // 有效值: openai-completions (OpenAI 兼容) 或 anthropic-messages (Anthropic 兼容)
    let apiType = 'openai-completions'  // 默认使用 openai-completions
    if (providerName === 'anthropic' || providerName === 'synthetic') {
      apiType = 'anthropic-messages'
    }
    
    // 配置模型提供商 - 根据官方文档格式
    const providerConfig = {
      apiKey: wizardData.apiKey,
      api: apiType,
      models: []  // 必须包含 models 字段
    }

    // 设置 baseUrl
    if (wizardData.baseUrl) {
      providerConfig.baseUrl = wizardData.baseUrl
    }

    // 使用从模型名称提取的 provider 名称
    config.models.providers[providerName] = providerConfig

    // 配置消息通道
    if (wizardData.selectedChannel !== 'skip' && wizardData.channelConfig) {
      const channelName = wizardData.selectedChannel
      if (wizardData.channelConfig[channelName]?.token) {
        config.channels[channelName] = {
          enabled: true,
          token: wizardData.channelConfig[channelName].token
        }
      }
    }

    return config
  }

  const handleContinue = () => {
    onUpdate({ gatewayAction })
    goNext()
  }

  return (
    <div className="step-content step-gateway">
      <h2><IconGateway width="24" height="24" /> Gateway 服务</h2>
      <p className="step-description">Gateway 是 Clawdbot 的核心服务，用于处理消息和 AI 交互</p>

      {/* Gateway 运行时说明 */}
      <div className="alert alert-info">
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconInfo width="16" height="16" /> Gateway 服务运行时
        </h3>
        <p style={{ fontSize: '13px' }}>QuickStart 使用 Node 作为 Gateway 服务（稳定 + 支持）。</p>
      </div>

      {/* 当前状态 */}
      <div className="card">
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>当前状态</h3>
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: systemStatus.gatewayRunning ? 'var(--success-color)' : 'var(--text-muted)' }}></span>
            <span style={{ fontSize: '14px' }}>{systemStatus.gatewayRunning ? 'Gateway 正在运行' : 'Gateway 未运行'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: systemStatus.configExists ? 'var(--success-color)' : 'var(--text-muted)' }}></span>
            <span style={{ fontSize: '14px' }}>{systemStatus.configExists ? '配置文件存在' : '配置文件不存在'}</span>
          </div>
        </div>
      </div>

      {/* 操作选择 */}
      <div className="form-group">
        <label>选择操作</label>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {!systemStatus.gatewayRunning && (
            <button 
              className={`btn ${gatewayAction === 'install' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setGatewayAction('install')}
            >
              <IconGateway width="16" height="16" style={{ marginRight: '8px' }} /> 安装并启动
            </button>
          )}
          {systemStatus.gatewayRunning && (
            <button 
              className={`btn ${gatewayAction === 'restart' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setGatewayAction('restart')}
            >
              <IconRefresh width="16" height="16" style={{ marginRight: '8px' }} /> 重启
            </button>
          )}
          <button 
            className={`btn ${gatewayAction === 'keep' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setGatewayAction('keep')}
          >
            <IconEdit width="16" height="16" style={{ marginRight: '8px' }} /> 仅保存配置
          </button>
        </div>
      </div>

      {/* 执行按钮 */}
      <div style={{ textAlign: 'center', margin: '32px 0' }}>
        <button 
          className="btn btn-primary"
          style={{ padding: '12px 32px', fontSize: '16px' }}
          onClick={handleExecuteAction}
          disabled={isProcessing}
        >
          {isProcessing ? <><IconLoading className="spinner" style={{ marginRight: '8px' }} /> 执行中...</> : <><IconCheck width="18" height="18" style={{ marginRight: '8px' }} /> 执行配置</>}
        </button>
      </div>

      {/* 操作日志 */}
      {actionLog.length > 0 && (
        <div className="card" style={{ background: '#f8fafc', marginTop: '16px' }}>
          <h4 style={{ fontSize: '14px', marginBottom: '12px', color: 'var(--text-secondary)' }}>执行日志</h4>
          <div style={{ fontFamily: 'monospace', fontSize: '13px', maxHeight: '200px', overflowY: 'auto' }}>
            {actionLog.map((log, idx) => (
              <div key={idx} style={{ 
                padding: '6px 8px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                borderBottom: idx < actionLog.length - 1 ? '1px solid var(--border-color)' : 'none'
              }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%',
                  flexShrink: 0,
                  background: log.type === 'success' ? 'var(--success-color)' : 
                              log.type === 'error' ? 'var(--error-color)' : 
                              'var(--primary-color)'
                }}></span>
                <span style={{ color: log.type === 'error' ? 'var(--error-color)' : 'var(--text-primary)' }}>
                  {log.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 操作结果 */}
      {actionResult && (
        <div className={`alert ${actionResult.success ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '16px' }}>
          {actionResult.success ? <IconCheck /> : <IconWarning />}
          <span>{actionResult.success ? actionResult.message : actionResult.error}</span>
        </div>
      )}

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={goPrev}>
          ← 上一步
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleContinue}
          disabled={!actionResult?.success}
        >
          {actionResult?.success ? '完成 →' : '请先执行配置'}
        </button>
      </div>
    </div>
  )
}

export default StepGatewayService
