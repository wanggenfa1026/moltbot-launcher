import React, { useState, useEffect } from 'react'

function AdvancedPage({ config, onSave }) {
  const [jsonConfig, setJsonConfig] = useState('')
  const [parseError, setParseError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState(null)

  useEffect(() => {
    if (config) {
      setJsonConfig(JSON.stringify(config, null, 2))
    }
  }, [config])

  const handleJsonChange = (value) => {
    setJsonConfig(value)
    setParseError(null)
    setSaveResult(null)
    
    try {
      JSON.parse(value)
    } catch (e) {
      setParseError(e.message)
    }
  }

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonConfig)
      setJsonConfig(JSON.stringify(parsed, null, 2))
      setParseError(null)
    } catch (e) {
      setParseError(e.message)
    }
  }

  const saveConfiguration = async () => {
    setSaving(true)
    setSaveResult(null)

    try {
      const parsed = JSON.parse(jsonConfig)
      const result = await onSave(parsed)
      setSaveResult(result)
    } catch (e) {
      setSaveResult({ success: false, error: `JSON 解析错误: ${e.message}` })
    }

    setSaving(false)
  }

  const openConfigFile = async () => {
    if (window.electronAPI) {
      const path = await window.electronAPI.getConfigPath()
      window.electronAPI.execCommand(`notepad "${path}\\clawdbot.json"`)
    }
  }

  const gatewaySettings = [
    { key: 'port', label: '端口', type: 'number', default: 18789 },
    { key: 'mode', label: '模式', type: 'select', options: ['local', 'remote'], default: 'local' },
    { key: 'bind', label: '绑定', type: 'select', options: ['loopback', '0.0.0.0'], default: 'loopback' }
  ]

  return (
    <div className="page advanced-page">
      <div className="page-header">
        <h1>⚙️ 高级设置</h1>
        <p>直接编辑配置文件或调整高级选项</p>
      </div>

      {/* 快捷设置 */}
      <div className="form-section">
        <h2>Gateway 设置</h2>
        <div className="settings-grid">
          <div className="form-group">
            <label>端口号</label>
            <input 
              type="number" 
              value={config?.gateway?.port || 18789}
              readOnly
              className="input-readonly"
            />
            <p className="form-hint">修改端口需要直接编辑下方 JSON</p>
          </div>
          <div className="form-group">
            <label>工作目录</label>
            <input 
              type="text" 
              value={config?.agents?.defaults?.workspace || '未设置'}
              readOnly
              className="input-readonly"
            />
          </div>
        </div>
      </div>

      {/* JSON 编辑器 */}
      <div className="form-section">
        <div className="section-header">
          <h2>配置文件 (JSON)</h2>
          <div className="section-actions">
            <button className="btn btn-sm" onClick={formatJson}>
              📐 格式化
            </button>
            <button className="btn btn-sm" onClick={openConfigFile}>
              📝 用记事本打开
            </button>
          </div>
        </div>
        
        <div className="json-editor-wrapper">
          <textarea
            className={`json-editor ${parseError ? 'has-error' : ''}`}
            value={jsonConfig}
            onChange={(e) => handleJsonChange(e.target.value)}
            spellCheck="false"
          />
          {parseError && (
            <div className="json-error">
              ❌ JSON 语法错误: {parseError}
            </div>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button 
          className="btn btn-primary"
          onClick={saveConfiguration}
          disabled={saving || parseError}
        >
          {saving ? '保存中...' : '💾 保存配置'}
        </button>
      </div>

      {saveResult && (
        <div className={`result-message ${saveResult.success ? 'success' : 'error'}`}>
          {saveResult.success ? '✅ 配置已保存！请重启 Gateway 使配置生效。' : `❌ 保存失败: ${saveResult.error}`}
        </div>
      )}

      {/* 危险操作 */}
      <div className="danger-zone">
        <h2>⚠️ 危险操作</h2>
        <div className="danger-actions">
          <button 
            className="btn btn-danger"
            onClick={() => {
              if (confirm('确定要重置所有配置吗？这将删除当前配置文件。')) {
                // 实际实现需要更多确认步骤
                alert('请手动删除配置目录：~/.clawdbot/')
              }
            }}
          >
            🗑️ 重置配置
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdvancedPage
