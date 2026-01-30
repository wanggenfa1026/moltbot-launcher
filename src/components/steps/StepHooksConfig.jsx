import React, { useState } from 'react'
import { IconHooks, IconInfo, IconCheck } from '../icons/Icons'

const AVAILABLE_HOOKS = [
  {
    id: 'session-memory',
    name: 'session-memory',
    description: '在发出 /new 命令时将会话上下文保存到记忆中',
    recommended: true,
  },
  {
    id: 'auto-commit',
    name: 'auto-commit',
    description: '自动提交代码更改到 Git',
    recommended: false,
  },
  {
    id: 'notify-complete',
    name: 'notify-complete',
    description: '任务完成时发送通知',
    recommended: false,
  },
  {
    id: 'log-actions',
    name: 'log-actions',
    description: '记录所有代理操作到日志文件',
    recommended: false,
  },
  {
    id: 'backup-session',
    name: 'backup-session',
    description: '定期备份会话状态',
    recommended: false,
  },
]

function StepHooksConfig({ data, onUpdate, goNext, goPrev }) {
  const [enabledHooks, setEnabledHooks] = useState(data.enabledHooks || ['session-memory'])

  const handleToggleHook = (hookId) => {
    const newHooks = enabledHooks.includes(hookId)
      ? enabledHooks.filter(h => h !== hookId)
      : [...enabledHooks, hookId]
    setEnabledHooks(newHooks)
    onUpdate({ enabledHooks: newHooks })
  }

  const handleContinue = () => {
    goNext()
  }

  return (
    <div className="step-content step-hooks">
      <h2><IconHooks width="24" height="24" /> Hooks 配置</h2>
      <p className="step-description">Hooks 让你可以在代理命令发出时自动执行操作</p>

      {/* Hooks 说明 */}
      <div className="alert alert-info">
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconInfo width="16" height="16" /> 什么是 Hooks?
          </h3>
          <p style={{ fontSize: '13px', lineHeight: '1.6' }}>Hooks 允许你在特定事件发生时自动触发操作。</p>
          <p style={{ fontSize: '13px', lineHeight: '1.6' }}>例如：在你发出 <code>/new</code> 命令时，自动将会话上下文保存到记忆中。</p>
        </div>
      </div>

      {/* Hooks 列表 */}
      <div className="selection-grid" style={{ gridTemplateColumns: '1fr' }}>
        {AVAILABLE_HOOKS.map(hook => (
          <div 
            key={hook.id}
            className={`selection-card ${enabledHooks.includes(hook.id) ? 'selected' : ''}`}
            onClick={() => handleToggleHook(hook.id)}
          >
            <div style={{ paddingRight: '12px' }}>
              <input 
                type="checkbox"
                checked={enabledHooks.includes(hook.id)}
                onChange={() => handleToggleHook(hook.id)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            <div className="card-content" style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '500' }}>{hook.name}</span>
                {hook.recommended && <span className="tag tag-success">推荐</span>}
              </div>
              <p style={{ marginTop: '4px' }}>{hook.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 已启用的 Hooks 摘要 */}
      {enabledHooks.length > 0 && (
        <div className="card" style={{ marginTop: '24px', borderColor: 'var(--success-color)', backgroundColor: '#f0fdf4' }}>
          <h3 style={{ fontSize: '15px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconCheck width="16" height="16" color="var(--success-color)" /> 将启用 {enabledHooks.length} 个 Hook
          </h3>
          <ul style={{ paddingLeft: '24px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            {enabledHooks.map(hookId => {
              const hook = AVAILABLE_HOOKS.find(h => h.id === hookId)
              return <li key={hookId}>{hook?.name || hookId}</li>
            })}
          </ul>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            后续管理命令：<code>clawdbot hooks list</code>
          </p>
        </div>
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

export default StepHooksConfig
