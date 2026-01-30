import React from 'react'
import { IconAuth, IconCheck } from '../icons/Icons'

const AUTH_METHODS = {
  anthropic: [
    {
      id: 'setup-token',
      name: 'Anthropic Token (setup-token)',
      description: '使用 Claude Max/Pro 订阅的 token（推荐订阅用户）',
      hint: '运行 claude setup-token 生成',
    },
    {
      id: 'claude-cli',
      name: 'Anthropic Token (Claude Code CLI)',
      description: '自动读取已配置的 Claude Code 凭证',
      hint: '需要已安装并登录 Claude Code',
    },
    {
      id: 'api-key',
      name: 'Anthropic API Key',
      description: '使用官方 API 密钥（按量付费）',
      hint: 'sk-ant-api03-xxx 格式',
    },
  ],
  openai: [
    {
      id: 'api-key',
      name: 'OpenAI API Key',
      description: '使用 OpenAI 官方 API 密钥',
      hint: 'sk-xxx 格式',
    },
  ],
  zai: [
    {
      id: 'api-key',
      name: 'Z.AI API Key',
      description: '使用智谱 API 密钥',
      hint: '从智谱开放平台获取',
    },
  ],
  google: [
    {
      id: 'api-key',
      name: 'Gemini API Key',
      description: '使用 Google Gemini API 密钥',
      hint: '从 Google AI Studio 获取',
    },
  ],
  deepseek: [
    {
      id: 'api-key',
      name: 'DeepSeek API Key',
      description: '使用 DeepSeek API 密钥',
      hint: '从 DeepSeek 平台获取',
    },
  ],
  custom: [
    {
      id: 'custom-endpoint',
      name: '自定义 API 端点',
      description: '配置自定义的 API Base URL 和密钥',
      hint: '适用于中转服务等',
    },
  ],
}

function StepAuthMethod({ data, onUpdate, goNext, goPrev }) {
  const methods = AUTH_METHODS[data.modelProvider] || []

  const handleSelect = (methodId) => {
    onUpdate({ authMethod: methodId })
  }

  const handleContinue = () => {
    goNext()
  }

  return (
    <div className="step-content step-auth">
      <h2><IconAuth width="24" height="24" /> 选择认证方式</h2>
      <p className="step-description">
        选择 {data.modelProvider === 'anthropic' ? 'Anthropic' : 
              data.modelProvider === 'openai' ? 'OpenAI' :
              data.modelProvider === 'zai' ? 'Z.AI' :
              data.modelProvider === 'google' ? 'Google' :
              data.modelProvider === 'deepseek' ? 'DeepSeek' :
              '自定义'} 的认证方式
      </p>

      <div className="selection-grid" style={{ gridTemplateColumns: '1fr' }}>
        {methods.map(method => (
          <div 
            key={method.id}
            className={`selection-card ${data.authMethod === method.id ? 'selected' : ''}`}
            onClick={() => handleSelect(method.id)}
          >
            <div className="card-content" style={{ flex: 1 }}>
              <h3>{method.name}</h3>
              <p>{method.description}</p>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>{method.hint}</div>
            </div>
            {data.authMethod === method.id && <IconCheck color="var(--primary-color)" />}
          </div>
        ))}
      </div>

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={goPrev}>
          ← 上一步
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleContinue}
          disabled={!data.authMethod}
        >
          继续 →
        </button>
      </div>
    </div>
  )
}

export default StepAuthMethod
