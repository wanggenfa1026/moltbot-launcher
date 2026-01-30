import React from 'react'
import { IconMode, IconInfo, IconCheck } from '../icons/Icons'

function StepOnboardingMode({ data, onUpdate, goNext, goPrev }) {
  const handleSelect = (mode) => {
    onUpdate({ onboardingMode: mode })
  }

  const handleContinue = () => {
    goNext()
  }

  return (
    <div className="step-content step-mode">
      <h2><IconMode width="24" height="24" /> 配置模式</h2>
      <p className="step-description">选择配置模式开始设置</p>

      <div className="selection-grid">
        <div 
          className={`selection-card ${data.onboardingMode === 'quickstart' ? 'selected' : ''}`}
          onClick={() => handleSelect('quickstart')}
        >
          <div className="card-icon"><IconMode /></div>
          <div className="card-content" style={{ flex: 1 }}>
            <h3>QuickStart</h3>
            <p>快速配置，使用推荐的默认设置</p>
          </div>
          {data.onboardingMode === 'quickstart' && <IconCheck color="var(--primary-color)" />}
        </div>
      </div>

      {/* QuickStart 默认配置预览 */}
      {data.onboardingMode === 'quickstart' && (
        <div className="card" style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconInfo width="16" height="16" /> QuickStart 默认配置
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gateway 端口</div>
              <div style={{ fontWeight: '500' }}>18789</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gateway 绑定</div>
              <div style={{ fontWeight: '500' }}>Loopback (127.0.0.1)</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gateway 认证</div>
              <div style={{ fontWeight: '500' }}>Token (默认)</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tailscale 暴露</div>
              <div style={{ fontWeight: '500' }}>关闭</div>
            </div>
          </div>
        </div>
      )}

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={goPrev}>
          ← 上一步
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleContinue}
          disabled={!data.onboardingMode}
        >
          继续 →
        </button>
      </div>
    </div>
  )
}

export default StepOnboardingMode
