import React, { useState } from 'react'
import { IconSkills, IconInfo, IconCheck, IconWarning } from '../icons/Icons'

const SKILL_API_KEYS = [
  { id: 'GOOGLE_PLACES_API_KEY', skill: 'goplaces', name: 'Google Places API Key' },
  { id: 'GOOGLE_PLACES_API_KEY', skill: 'local-places', name: 'Google Places API Key (local-places)' },
  { id: 'GEMINI_API_KEY', skill: 'nano-banana-pro', name: 'Gemini API Key' },
  { id: 'OPENAI_API_KEY', skill: 'openai-image-gen', name: 'OpenAI API Key (图片生成)' },
  { id: 'OPENAI_API_KEY', skill: 'openai-whisper-api', name: 'OpenAI API Key (Whisper)' },
  { id: 'ELEVENLABS_API_KEY', skill: 'sag', name: 'ElevenLabs API Key' },
]

function StepSkillsConfig({ data, onUpdate, goNext, goPrev }) {
  const [configureSkills, setConfigureSkills] = useState(data.configureSkills)
  const [nodeManager, setNodeManager] = useState(data.nodeManager || 'npm')
  const [installDependencies, setInstallDependencies] = useState(data.installDependencies)
  const [skillApiKeys, setSkillApiKeys] = useState(data.skillApiKeys || {})

  const handleConfigureSkillsChange = (value) => {
    setConfigureSkills(value)
    onUpdate({ configureSkills: value })
  }

  const handleNodeManagerChange = (value) => {
    setNodeManager(value)
    onUpdate({ nodeManager: value })
  }

  const handleInstallDependenciesChange = (value) => {
    setInstallDependencies(value)
    onUpdate({ installDependencies: value })
  }

  const handleApiKeyToggle = (skillId, enabled) => {
    const newKeys = { ...skillApiKeys }
    if (enabled) {
      newKeys[skillId] = ''
    } else {
      delete newKeys[skillId]
    }
    setSkillApiKeys(newKeys)
    onUpdate({ skillApiKeys: newKeys })
  }

  const handleApiKeyChange = (skillId, value) => {
    const newKeys = { ...skillApiKeys, [skillId]: value }
    setSkillApiKeys(newKeys)
    onUpdate({ skillApiKeys: newKeys })
  }

  const handleContinue = () => {
    goNext()
  }

  return (
    <div className="step-content step-skills">
      <h2><IconSkills width="24" height="24" /> Skills 配置</h2>
      <p className="step-description">配置 Clawdbot 技能和依赖</p>

      {/* Skills 状态 */}
      <div className="card">
        <h3 style={{ marginBottom: '16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconInfo width="16" height="16" /> Skills 状态
        </h3>
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>可用</span>
            <span style={{ fontSize: '20px', fontWeight: '600', color: 'var(--success-color)' }}>6</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>缺少依赖</span>
            <span style={{ fontSize: '20px', fontWeight: '600', color: 'var(--warning-color)' }}>43</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>被阻止</span>
            <span style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-muted)' }}>0</span>
          </div>
        </div>
      </div>

      {/* 是否配置 Skills */}
      <div className="form-group">
        <label>现在配置 Skills?（推荐）</label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn btn-sm ${configureSkills ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleConfigureSkillsChange(true)}
            style={{ width: '80px' }}
          >
            是
          </button>
          <button 
            className={`btn btn-sm ${!configureSkills ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleConfigureSkillsChange(false)}
            style={{ width: '80px' }}
          >
            否
          </button>
        </div>
      </div>

      {configureSkills && (
        <>
          {/* 包管理器选择 */}
          <div className="form-group">
            <label>Skill 安装使用的包管理器</label>
            <div style={{ display: 'flex', gap: '16px' }}>
              {['npm', 'pnpm', 'bun'].map(pm => (
                <label key={pm} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input 
                    type="radio" 
                    name="nodeManager" 
                    value={pm}
                    checked={nodeManager === pm}
                    onChange={() => handleNodeManagerChange(pm)}
                  />
                  <span style={{ fontSize: '14px' }}>{pm}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 安装缺失依赖 */}
          <div className="form-group">
            <label>安装缺失的 Skill 依赖</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                className={`btn btn-sm ${installDependencies ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleInstallDependenciesChange(true)}
              >
                安装
              </button>
              <button 
                className={`btn btn-sm ${!installDependencies ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleInstallDependenciesChange(false)}
              >
                暂时跳过
              </button>
            </div>
          </div>

          {/* Skill API Keys */}
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>Skill API 密钥配置（可选）</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              以下 Skills 需要额外的 API 密钥才能使用：
            </p>
            
            {SKILL_API_KEYS.map((skill, index) => (
              <div key={`${skill.id}-${skill.skill}`} className="card" style={{ padding: '12px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: skillApiKeys.hasOwnProperty(`${skill.id}_${skill.skill}`) ? '8px' : '0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox"
                      checked={skillApiKeys.hasOwnProperty(`${skill.id}_${skill.skill}`)}
                      onChange={(e) => handleApiKeyToggle(`${skill.id}_${skill.skill}`, e.target.checked)}
                    />
                    <span style={{ fontSize: '14px', fontWeight: '500' }}>{skill.name}</span>
                  </label>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({skill.skill})</span>
                </div>
                {skillApiKeys.hasOwnProperty(`${skill.id}_${skill.skill}`) && (
                  <input
                    type="password"
                    className="form-input"
                    value={skillApiKeys[`${skill.id}_${skill.skill}`] || ''}
                    onChange={(e) => handleApiKeyChange(`${skill.id}_${skill.skill}`, e.target.value)}
                    placeholder={`输入 ${skill.id}`}
                  />
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={goPrev}>
          ← 上一步
        </button>
        <button className="btn btn-primary" onClick={handleContinue}>
          继续 →
        </button>
      </div>
    </div>
  )
}

export default StepSkillsConfig
