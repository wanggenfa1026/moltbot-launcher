import React, { useState, useEffect, useCallback, useMemo, memo } from 'react'
import { IconModel, IconLoading, IconCheck, IconEdit, IconRefresh } from '../icons/Icons'
import { PRESET_MODELS } from '../../constants/providers'
import StepNavigation from './StepNavigation'

// 静态样式
const styles = {
  alertContent: { display: 'flex', gap: '12px', alignItems: 'flex-start' },
  alertTitle: { fontSize: '15px', fontWeight: '600', marginBottom: '4px' },
  alertText: { fontSize: '13px' },
  sourceRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  refreshBtn: { display: 'flex', alignItems: 'center', gap: '4px' },
  errorHint: { fontSize: '12px', color: 'var(--text-muted)' },
  presetTag: { background: '#f3f4f6' },
  modelDescription: { fontSize: '13px', color: 'var(--text-secondary)' },
  modelIdTag: { background: '#f3f4f6', color: '#666', marginTop: '6px' },
  customCard: { borderStyle: 'dashed' },
  customInputCard: { marginTop: '16px' },
  customInputHint: { fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' },
}

// 获取层级标签
const TierBadge = memo(function TierBadge({ tier }) {
  if (tier === 'premium') return <span className="tag tag-warning">高级</span>
  if (tier === 'recommended') return <span className="tag tag-success">推荐</span>
  return null
})

const StepDefaultModel = memo(function StepDefaultModel({ data, onUpdate, goNext, goPrev }) {
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [usePreset, setUsePreset] = useState(false)
  const [customModelId, setCustomModelId] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)

  // 加载模型列表 - 使用 useCallback
  const loadModels = useCallback(async () => {
    if (!data.modelProvider || !data.apiKey) {
      setModels(PRESET_MODELS[data.modelProvider] || [])
      setUsePreset(true)
      return
    }

    setLoading(true)
    setLoadError('')

    if (window.electronAPI) {
      try {
        const result = await window.electronAPI.listModels({
          baseUrl: data.baseUrl,
          apiKey: data.apiKey,
          provider: data.modelProvider,
        })

        if (result.success && !result.usePreset && result.models.length > 0) {
          const apiModels = result.models.map((m, idx) => ({
            ...m,
            tier: idx === 0 ? 'recommended' : 'standard',
          }))
          setModels(apiModels)
          setUsePreset(false)
        } else {
          setModels(PRESET_MODELS[data.modelProvider] || [])
          setUsePreset(true)
          if (result.error) setLoadError(result.error)
        }
      } catch (err) {
        setModels(PRESET_MODELS[data.modelProvider] || [])
        setUsePreset(true)
        setLoadError(err.message)
      }
    } else {
      setModels(PRESET_MODELS[data.modelProvider] || [])
      setUsePreset(true)
    }

    setLoading(false)
  }, [data.modelProvider, data.baseUrl, data.apiKey])

  // 加载模型列表
  useEffect(() => {
    loadModels()
  }, [loadModels])

  // 自动选择推荐模型
  useEffect(() => {
    if (!data.defaultModel && models.length > 0) {
      const recommendedModel = models.find(m => m.tier === 'recommended')
      const defaultModel = recommendedModel || models[0]
      onUpdate({ defaultModel: defaultModel.id })
    }
  }, [models, data.defaultModel, onUpdate])

  const handleSelect = useCallback((modelId) => {
    onUpdate({ defaultModel: modelId })
    setShowCustomInput(false)
  }, [onUpdate])

  const handleCustomModelChange = useCallback((e) => {
    const value = e.target.value
    setCustomModelId(value)
    onUpdate({ defaultModel: value })
  }, [onUpdate])

  const handleShowCustomInput = useCallback(() => {
    setShowCustomInput(true)
  }, [])

  return (
    <div className="step-content step-model">
      <h2><IconModel width="24" height="24" /> 选择默认模型</h2>
      <p className="step-description">选择 Clawdbot 默认使用的 AI 模型</p>

      {/* 模型配置确认 */}
      <div className="alert alert-success">
        <div style={styles.alertContent}>
          <IconCheck width="20" height="20" />
          <div>
            <h3 style={styles.alertTitle}>API 已配置</h3>
            <p style={styles.alertText}>提供商: <strong>{data.modelProvider}</strong></p>
            <p style={styles.alertText}>认证方式: <strong>{data.authMethod}</strong></p>
          </div>
        </div>
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="loading-indicator">
          <IconLoading className="spinner" />
          <span>正在从 API 获取可用模型列表...</span>
        </div>
      )}

      {/* 数据来源提示 */}
      {!loading && (
        <div style={styles.sourceRow}>
          <span className={`tag ${usePreset ? '' : 'tag-success'}`} style={usePreset ? styles.presetTag : undefined}>
            {usePreset ? '使用预设列表' : '来自 API'}
          </span>
          <button className="btn btn-link btn-sm" onClick={loadModels} style={styles.refreshBtn}>
            <IconRefresh width="12" height="12" /> 刷新
          </button>
          {loadError && <span style={styles.errorHint}>({loadError})</span>}
        </div>
      )}

      {/* 模型列表 */}
      {!loading && (
        <div className="model-list">
          {models.map(model => (
            <div 
              key={model.id}
              className={`model-card ${data.defaultModel === model.id ? 'selected' : ''}`}
              onClick={() => handleSelect(model.id)}
            >
              <div className="model-radio">
                <span className={`radio-dot ${data.defaultModel === model.id ? 'checked' : ''}`} />
              </div>
              <div className="model-info">
                <div className="model-header">
                  <h3>{model.name}</h3>
                  <TierBadge tier={model.tier} />
                </div>
                <p style={styles.modelDescription}>{model.description}</p>
                <div className="tag" style={styles.modelIdTag}>{model.id}</div>
              </div>
            </div>
          ))}

          {/* 自定义模型选项 */}
          <div 
            className={`model-card ${showCustomInput ? 'selected' : ''}`}
            onClick={handleShowCustomInput}
            style={styles.customCard}
          >
            <div className="model-radio">
              <span className={`radio-dot ${showCustomInput ? 'checked' : ''}`} />
            </div>
            <div className="model-info">
              <div className="model-header">
                <h3><IconEdit width="14" height="14" /> 自定义模型</h3>
              </div>
              <p style={styles.modelDescription}>手动输入模型 ID（如果列表中没有你需要的模型）</p>
            </div>
          </div>
        </div>
      )}

      {/* 自定义模型输入 */}
      {showCustomInput && (
        <div className="card" style={styles.customInputCard}>
          <div className="form-group">
            <label>自定义模型 ID</label>
            <input
              type="text"
              className="form-input"
              value={customModelId}
              onChange={handleCustomModelChange}
              placeholder="例如: provider/model-name 或 model-name"
              autoFocus
            />
            <p style={styles.customInputHint}>
              输入模型的完整 ID，例如 gpt-4-turbo、claude-3-opus-20240229
            </p>
          </div>
        </div>
      )}

      <StepNavigation 
        onPrev={goPrev}
        onNext={goNext}
        nextDisabled={!data.defaultModel || loading}
      />
    </div>
  )
})

export default StepDefaultModel
