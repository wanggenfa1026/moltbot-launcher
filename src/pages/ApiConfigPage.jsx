import React, { useState, useEffect } from 'react'

function ApiConfigPage({ config, onSave, onConfigChange }) {
  const [formData, setFormData] = useState({
    authMethod: 'api-key', // 'api-key' | 'setup-token' | 'custom'
    baseUrl: 'https://api.anthropic.com',
    apiKey: '',
    model: 'anthropic/claude-sonnet-4-5'
  })
  const [showApiKey, setShowApiKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState(null)

  // 从现有配置加载
  useEffect(() => {
    if (config?.models?.providers?.anthropic) {
      const provider = config.models.providers.anthropic
      setFormData(prev => ({
        ...prev,
        baseUrl: provider.baseUrl || 'https://api.anthropic.com',
        apiKey: provider.apiKey || '',
        authMethod: provider.baseUrl && provider.baseUrl !== 'https://api.anthropic.com' ? 'custom' : 'api-key'
      }))
    }
    if (config?.agents?.defaults?.model?.primary) {
      setFormData(prev => ({
        ...prev,
        model: config.agents.defaults.model.primary
      }))
    }
  }, [config])

  const presetEndpoints = [
    { label: 'Anthropic 官方', value: 'https://api.anthropic.com' },
    { label: 'Claude Code 中转', value: 'https://code.claude-opus.top/api' },
    { label: '自定义...', value: 'custom' }
  ]

  const models = [
    { label: 'Claude Opus 4.5', value: 'anthropic/claude-opus-4-5' },
    { label: 'Claude Sonnet 4.5', value: 'anthropic/claude-sonnet-4-5' },
    { label: 'Claude Sonnet 4', value: 'anthropic/claude-sonnet-4' },
  ]

  const handleEndpointChange = (value) => {
    if (value === 'custom') {
      setFormData(prev => ({ ...prev, authMethod: 'custom' }))
    } else {
      setFormData(prev => ({ 
        ...prev, 
        baseUrl: value,
        authMethod: value === 'https://api.anthropic.com' ? 'api-key' : 'custom'
      }))
    }
  }

  const testConnection = async () => {
    setTesting(true)
    setTestResult(null)
    
    if (window.electronAPI) {
      const result = await window.electronAPI.testApi({
        baseUrl: formData.baseUrl,
        apiKey: formData.apiKey
      })
      setTestResult(result)
    }
    
    setTesting(false)
  }

  const saveConfiguration = async () => {
    setSaving(true)
    setSaveResult(null)

    // 构建新配置
    const newConfig = {
      ...config,
      meta: {
        lastTouchedVersion: '2026.1.30',
        lastTouchedAt: new Date().toISOString()
      },
      models: {
        ...config?.models,
        providers: {
          ...config?.models?.providers,
          anthropic: {
            baseUrl: formData.baseUrl,
            apiKey: formData.apiKey,
            api: 'anthropic-messages',
            models: []
          }
        }
      },
      agents: {
        ...config?.agents,
        defaults: {
          ...config?.agents?.defaults,
          model: {
            primary: formData.model
          }
        }
      },
      gateway: config?.gateway || {
        port: 18789,
        mode: 'local',
        bind: 'loopback'
      }
    }

    const result = await onSave(newConfig)
    setSaveResult(result)
    setSaving(false)

    if (result.success) {
      onConfigChange(newConfig)
    }
  }

  return (
    <div className="page api-config-page">
      <div className="page-header">
        <h1>🔑 API 配置</h1>
        <p>配置 AI 模型的 API 端点和认证信息</p>
      </div>

      <div className="form-section">
        <h2>API 端点</h2>
        <div className="form-group">
          <label>选择 API 端点</label>
          <div className="endpoint-options">
            {presetEndpoints.map(endpoint => (
              <label key={endpoint.value} className="radio-card">
                <input
                  type="radio"
                  name="endpoint"
                  checked={endpoint.value === 'custom' 
                    ? formData.authMethod === 'custom' && !presetEndpoints.slice(0, -1).find(e => e.value === formData.baseUrl)
                    : formData.baseUrl === endpoint.value}
                  onChange={() => handleEndpointChange(endpoint.value)}
                />
                <span className="radio-label">{endpoint.label}</span>
                {endpoint.value !== 'custom' && (
                  <span className="radio-desc">{endpoint.value}</span>
                )}
              </label>
            ))}
          </div>
        </div>

        {(formData.authMethod === 'custom' || !presetEndpoints.slice(0, -1).find(e => e.value === formData.baseUrl)) && (
          <div className="form-group">
            <label htmlFor="baseUrl">自定义 Base URL</label>
            <input
              type="text"
              id="baseUrl"
              value={formData.baseUrl}
              onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
              placeholder="https://your-api-endpoint.com/api"
            />
          </div>
        )}
      </div>

      <div className="form-section">
        <h2>认证信息</h2>
        <div className="form-group">
          <label htmlFor="apiKey">API Key</label>
          <div className="input-with-action">
            <input
              type={showApiKey ? 'text' : 'password'}
              id="apiKey"
              value={formData.apiKey}
              onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
              placeholder="sk-ant-... 或 cr_..."
            />
            <button 
              type="button" 
              className="btn btn-icon"
              onClick={() => setShowApiKey(!showApiKey)}
            >
              {showApiKey ? '🙈' : '👁️'}
            </button>
          </div>
          <p className="form-hint">
            Anthropic API Key 以 sk-ant- 开头，中转服务的 Key 可能有不同格式
          </p>
        </div>
      </div>

      <div className="form-section">
        <h2>默认模型</h2>
        <div className="form-group">
          <label htmlFor="model">选择模型</label>
          <select
            id="model"
            value={formData.model}
            onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
          >
            {models.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button 
          className="btn btn-secondary" 
          onClick={testConnection}
          disabled={testing || !formData.apiKey}
        >
          {testing ? '测试中...' : '🔍 测试连接'}
        </button>
        <button 
          className="btn btn-primary"
          onClick={saveConfiguration}
          disabled={saving || !formData.apiKey}
        >
          {saving ? '保存中...' : '💾 保存配置'}
        </button>
      </div>

      {testResult && (
        <div className={`result-message ${testResult.success ? 'success' : 'error'}`}>
          {testResult.success ? '✅ ' : '❌ '}
          {testResult.success ? testResult.message : testResult.error}
        </div>
      )}

      {saveResult && (
        <div className={`result-message ${saveResult.success ? 'success' : 'error'}`}>
          {saveResult.success ? '✅ 配置已保存！请重启 Gateway 使配置生效。' : `❌ 保存失败: ${saveResult.error}`}
        </div>
      )}
    </div>
  )
}

export default ApiConfigPage
