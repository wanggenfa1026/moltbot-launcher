import React, { useCallback, memo } from 'react'
import { IconProvider, IconCheck } from '../icons/Icons'
import { MODEL_PROVIDERS } from '../../constants/providers'
import StepNavigation from './StepNavigation'

// 静态样式
const styles = {
  cardContent: { flex: 1 },
  headerRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
}

const StepModelProvider = memo(function StepModelProvider({ data, onUpdate, goNext, goPrev }) {
  const handleSelect = useCallback((providerId) => {
    onUpdate({ 
      modelProvider: providerId,
      authMethod: '',
      apiKey: '',
      baseUrl: '',
      defaultModel: '',
    })
  }, [onUpdate])

  return (
    <div className="step-content step-provider">
      <h2><IconProvider width="24" height="24" /> 选择模型提供商</h2>
      <p className="step-description">选择你要使用的 AI 模型提供商</p>

      <div className="selection-grid">
        {MODEL_PROVIDERS.map(provider => (
          <div 
            key={provider.id}
            className={`selection-card ${data.modelProvider === provider.id ? 'selected' : ''}`}
            onClick={() => handleSelect(provider.id)}
          >
            <div className="card-content" style={styles.cardContent}>
              <div style={styles.headerRow}>
                <h3>{provider.name}</h3>
                {provider.popular && <span className="tag tag-success">推荐</span>}
              </div>
              <p>{provider.description}</p>
            </div>
            {data.modelProvider === provider.id && <IconCheck color="var(--primary-color)" />}
          </div>
        ))}
      </div>

      <StepNavigation 
        onPrev={goPrev}
        onNext={goNext}
        nextDisabled={!data.modelProvider}
      />
    </div>
  )
})

export default StepModelProvider
