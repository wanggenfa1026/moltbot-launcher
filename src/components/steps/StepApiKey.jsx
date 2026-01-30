import React, { useState, useEffect, useCallback, useMemo, memo } from 'react'
import { IconKey, IconLoading, IconCheck, IconWarning } from '../icons/Icons'
import { DEFAULT_BASE_URLS, PRESET_ENDPOINTS, getApiKeyPlaceholder } from '../../constants/providers'
import StepNavigation from './StepNavigation'

// 静态样式
const styles = {
  presetButtonsRow: { display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' },
  presetBtn: { borderRadius: '16px' },
  inputRow: { display: 'flex', gap: '8px' },
  showHideBtn: { minWidth: '60px' },
  testRow: { display: 'flex', alignItems: 'center', gap: '16px', marginTop: '24px' },
  resultTag: { fontSize: '13px', padding: '6px 12px' },
  resultIcon: { marginRight: '6px' },
  alertTitle: { fontSize: '15px', fontWeight: '600', marginBottom: '4px' },
  alertText: { fontSize: '13px', opacity: 0.9 },
  codeBlock: { margin: '8px 0' },
}

const StepApiKey = memo(function StepApiKey({ data, onUpdate, goNext, goPrev, isProcessing, setIsProcessing, setError }) {
  const [showApiKey, setShowApiKey] = useState(false)
  const [testResult, setTestResult] = useState(null)

  // 计算派生状态
  const isCustomEndpoint = data.modelProvider === 'custom' || data.authMethod === 'custom-endpoint'
  const isClaude = data.modelProvider === 'anthropic' && data.authMethod === 'claude-cli'
  const isSetupToken = data.modelProvider === 'anthropic' && data.authMethod === 'setup-token'

  // 初始化 baseUrl
  useEffect(() => {
    if (!data.baseUrl && data.modelProvider) {
      onUpdate({ baseUrl: DEFAULT_BASE_URLS[data.modelProvider] || '' })
    }
  }, [data.modelProvider, data.baseUrl, onUpdate])

  const handleApiKeyChange = useCallback((e) => {
    onUpdate({ apiKey: e.target.value })
    setTestResult(null)
  }, [onUpdate])

  const handleBaseUrlChange = useCallback((value) => {
    onUpdate({ baseUrl: value })
    setTestResult(null)
  }, [onUpdate])

  const handleTestConnection = useCallback(async () => {
    setIsProcessing(true)
    setTestResult(null)
    setError('')

    if (window.electronAPI) {
      const result = await window.electronAPI.testApi({
        baseUrl: data.baseUrl,
        apiKey: data.apiKey,
        provider: data.modelProvider,
      })
      setTestResult(result)
    }

    setIsProcessing(false)
  }, [data.baseUrl, data.apiKey, data.modelProvider, setIsProcessing, setError])

  const toggleShowApiKey = useCallback(() => {
    setShowApiKey(prev => !prev)
  }, [])

  // 计算 API Key 占位符和标签
  const apiKeyPlaceholder = useMemo(() => 
    getApiKeyPlaceholder(data.modelProvider, data.authMethod),
    [data.modelProvider, data.authMethod]
  )

  const apiKeyLabel = isSetupToken ? 'Setup Token' : 'API Key'

  // 过滤当前提供商的预设端点
  const filteredPresets = useMemo(() => 
    PRESET_ENDPOINTS.filter(e => e.provider === data.modelProvider),
    [data.modelProvider]
  )

  return (
    <div className="step-content step-apikey">
      <h2><IconKey width="24" height="24" /> 输入认证信息</h2>
      
      {/* Claude CLI 特殊处理 */}
      {isClaude && (
        <div className="alert alert-info">
          <div>
            <h3 style={styles.alertTitle}>自动检测 Claude Code 凭证</h3>
            <p style={styles.alertText}>系统将自动读取 ~/.claude/ 目录下的凭证文件。</p>
            <p style={styles.alertText}>如果未找到凭证，请先运行 <code>claude login</code></p>
          </div>
        </div>
      )}

      {/* Setup Token 特殊提示 */}
      {isSetupToken && (
        <div className="alert alert-warning">
          <div>
            <h3 style={styles.alertTitle}>生成 Setup Token</h3>
            <p style={styles.alertText}>请在另一个终端窗口运行以下命令：</p>
            <div className="code-block" style={styles.codeBlock}>claude setup-token</div>
            <p style={styles.alertText}>然后将生成的 token 粘贴到下方。</p>
          </div>
        </div>
      )}

      {/* 自定义端点 URL 输入 */}
      {(isCustomEndpoint || data.modelProvider === 'anthropic') && (
        <div className="form-group">
          <label>API 端点 (Base URL)</label>
          {filteredPresets.length > 0 && (
            <div style={styles.presetButtonsRow}>
              {filteredPresets.map(preset => (
                <button
                  key={preset.value}
                  className={`btn btn-sm ${data.baseUrl === preset.value ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleBaseUrlChange(preset.value)}
                  style={styles.presetBtn}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
          <input
            type="text"
            className="form-input"
            value={data.baseUrl}
            onChange={(e) => handleBaseUrlChange(e.target.value)}
            placeholder="https://api.example.com"
          />
        </div>
      )}

      {/* API Key 输入 */}
      {!isClaude && (
        <div className="form-group">
          <label>{apiKeyLabel}</label>
          <div style={styles.inputRow}>
            <input
              type={showApiKey ? 'text' : 'password'}
              className="form-input"
              value={data.apiKey}
              onChange={handleApiKeyChange}
              placeholder={apiKeyPlaceholder}
            />
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={toggleShowApiKey}
              style={styles.showHideBtn}
            >
              {showApiKey ? '隐藏' : '显示'}
            </button>
          </div>
        </div>
      )}

      {/* 测试连接 */}
      <div style={styles.testRow}>
        <button 
          className="btn btn-secondary"
          onClick={handleTestConnection}
          disabled={isProcessing || (!data.apiKey && !isClaude)}
        >
          {isProcessing ? <><IconLoading className="spinner" /> 测试中...</> : '测试连接'}
        </button>
        
        {testResult && (
          <div className={`tag ${testResult.success ? 'tag-success' : 'tag-warning'}`} style={styles.resultTag}>
            {testResult.success 
              ? <IconCheck width="14" height="14" style={styles.resultIcon} /> 
              : <IconWarning width="14" height="14" style={styles.resultIcon} />}
            {testResult.success ? testResult.message || '连接成功' : testResult.error}
          </div>
        )}
      </div>

      <StepNavigation 
        onPrev={goPrev}
        onNext={goNext}
        nextDisabled={!data.apiKey && !isClaude}
      />
    </div>
  )
})

export default StepApiKey
