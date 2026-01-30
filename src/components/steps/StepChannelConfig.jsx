import React, { useState } from 'react'
import { IconChannel, IconInfo, IconCheck, IconArrowRight, IconSecurity } from '../icons/Icons'

const CONFIGURABLE_CHANNELS = [
  { 
    id: 'telegram', 
    name: 'Telegram', 
    description: '通过 Telegram Bot 与 AI 对话，最简单的入门方式',
    tokenField: 'botToken',
    tokenLabel: 'Bot Token',
    tokenHint: '从 @BotFather 获取',
    guideUrl: 'https://core.telegram.org/bots#how-do-i-create-a-bot',
    popular: true,
  },
  { 
    id: 'discord', 
    name: 'Discord', 
    description: '在 Discord 服务器中使用 AI，支持非常完善',
    tokenField: 'token',
    tokenLabel: 'Bot Token',
    tokenHint: '从 Discord Developer Portal 获取',
    guideUrl: 'https://discord.com/developers/applications',
    popular: true,
  },
  { 
    id: 'slack', 
    name: 'Slack', 
    description: '在 Slack 工作区使用（Socket Mode）',
    tokenField: 'botToken',
    tokenLabel: 'Bot Token',
    tokenHint: '需要 Bot Token 和 App Token',
    guideUrl: 'https://api.slack.com/apps',
    popular: false,
  },
  { 
    id: 'whatsapp', 
    name: 'WhatsApp', 
    description: '通过 WhatsApp 与 AI 对话，推荐单独手机 + eSIM',
    tokenField: null,
    tokenLabel: null,
    tokenHint: '需要设备扫码配对',
    popular: false,
  },
  { 
    id: 'signal', 
    name: 'Signal', 
    description: 'signal-cli 链接设备，需要更多设置',
    tokenField: null,
    tokenLabel: null,
    tokenHint: '需要 signal-cli 配置',
    popular: false,
  },
  { 
    id: 'google-chat', 
    name: 'Google Chat', 
    description: 'Google Workspace Chat 应用 + HTTP webhook',
    tokenField: 'webhookUrl',
    tokenLabel: 'Webhook URL',
    tokenHint: '从 Google Cloud Console 获取',
    guideUrl: 'https://developers.google.com/chat',
    popular: false,
  },
  { 
    id: 'imessage', 
    name: 'iMessage', 
    description: '仅限 macOS，仍在开发中',
    tokenField: null,
    tokenLabel: null,
    tokenHint: 'macOS 原生支持',
    popular: false,
  },
]

const PLUGIN_CHANNELS = [
  { id: 'nostr', name: 'Nostr', description: '去中心化协议，加密 DM' },
  { id: 'msteams', name: 'Microsoft Teams', description: 'Bot Framework 企业支持' },
  { id: 'mattermost', name: 'Mattermost', description: '自托管 Slack 风格聊天' },
  { id: 'nextcloud', name: 'Nextcloud Talk', description: '自托管聊天 webhook bots' },
  { id: 'matrix', name: 'Matrix', description: '开放协议' },
  { id: 'bluebubbles', name: 'BlueBubbles', description: 'iMessage via BlueBubbles' },
  { id: 'line', name: 'LINE', description: 'LINE Messaging API bot' },
  { id: 'zalo', name: 'Zalo', description: 'Zalo Bot API' },
  { id: 'zalo-personal', name: 'Zalo Personal', description: 'Zalo 个人账户' },
  { id: 'tlon', name: 'Tlon', description: 'Urbit 去中心化消息' },
]

function StepChannelConfig({ data, onUpdate, goNext, goPrev }) {
  const [selectedChannel, setSelectedChannel] = useState(data.selectedChannel || 'skip')
  const [channelToken, setChannelToken] = useState(
    data.channelConfig?.[data.selectedChannel]?.token || ''
  )
  const [showToken, setShowToken] = useState(false)
  const [expandedSection, setExpandedSection] = useState('configurable')

  const handleSelectChannel = (channelId) => {
    if (selectedChannel === channelId) {
      // 取消选择
      setSelectedChannel('skip')
      setChannelToken('')
    } else {
      setSelectedChannel(channelId)
      setChannelToken(data.channelConfig?.[channelId]?.token || '')
    }
  }

  const handleContinue = () => {
    onUpdate({ 
      selectedChannel,
      channelConfig: selectedChannel !== 'skip' && channelToken ? {
        [selectedChannel]: { token: channelToken }
      } : {}
    })
    goNext()
  }

  const selectedChannelInfo = CONFIGURABLE_CHANNELS.find(c => c.id === selectedChannel)

  return (
    <div className="step-content step-channel-config">
      <h2><IconChannel width="24" height="24" /> 消息通道配置</h2>
      <p className="step-description">选择一个消息通道进行配置，或跳过稍后配置</p>

      {/* DM 安全说明 */}
      <div className="alert alert-info">
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconSecurity width="16" height="16" /> DM 安全说明
          </h3>
          <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
            <li><strong>默认模式：</strong>配对模式，未知 DM 会收到配对码</li>
            <li><strong>批准命令：</strong><code>clawdbot pairing approve &lt;channel&gt; &lt;code&gt;</code></li>
            <li><strong>公开 DM：</strong>需设置 dmPolicy="open" + allowFrom=["*"]</li>
          </ul>
        </div>
      </div>

      {/* 跳过选项 */}
      <div 
        className={`selection-card ${selectedChannel === 'skip' ? 'selected' : ''}`}
        onClick={() => handleSelectChannel('skip')}
        style={{ borderStyle: 'dashed' }}
      >
        <div className="card-icon"><IconArrowRight /></div>
        <div className="card-content" style={{ flex: 1 }}>
          <h3>暂时跳过</h3>
          <p>稍后再配置消息通道，可以先使用 Web UI</p>
        </div>
        {selectedChannel === 'skip' && <IconCheck color="var(--primary-color)" />}
      </div>

      {/* 可配置的通道 */}
      <div style={{ marginTop: '24px' }}>
        <h3 
          style={{ 
            fontSize: '14px', 
            color: 'var(--text-secondary)', 
            marginBottom: '12px', 
            cursor: 'pointer',
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}
          onClick={() => setExpandedSection(expandedSection === 'configurable' ? '' : 'configurable')}
        >
          可直接配置的通道 
          <span style={{ fontSize: '10px' }}>{expandedSection === 'configurable' ? '▼' : '▶'}</span>
        </h3>
        {expandedSection === 'configurable' && (
          <div className="selection-grid">
            {CONFIGURABLE_CHANNELS.map(channel => (
              <div 
                key={channel.id}
                className={`selection-card ${selectedChannel === channel.id ? 'selected' : ''}`}
                onClick={() => handleSelectChannel(channel.id)}
              >
                <div className="card-content" style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3>{channel.name}</h3>
                    {channel.popular && <span className="tag tag-success">推荐</span>}
                  </div>
                  <p>{channel.description}</p>
                </div>
                {selectedChannel === channel.id && <IconCheck color="var(--primary-color)" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 选中通道的配置表单 */}
      {selectedChannel !== 'skip' && selectedChannelInfo && (
        <div className="card" style={{ marginTop: '24px', borderColor: 'var(--primary-color)', backgroundColor: '#f0f9ff' }}>
          <h3 style={{ marginBottom: '16px' }}>配置 {selectedChannelInfo.name}</h3>
          
          {selectedChannelInfo.tokenField ? (
            <div className="form-group">
              <label>{selectedChannelInfo.tokenLabel}</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type={showToken ? 'text' : 'password'}
                  className="form-input"
                  value={channelToken}
                  onChange={(e) => setChannelToken(e.target.value)}
                  placeholder={selectedChannelInfo.tokenHint}
                />
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowToken(!showToken)}
                  style={{ minWidth: '60px' }}
                >
                  {showToken ? '隐藏' : '显示'}
                </button>
              </div>
              {selectedChannelInfo.guideUrl && (
                <button 
                  className="btn btn-link"
                  style={{ marginTop: '8px', fontSize: '13px' }}
                  onClick={() => window.electronAPI?.openExternal(selectedChannelInfo.guideUrl)}
                >
                  📖 如何获取 {selectedChannelInfo.tokenLabel}
                </button>
              )}
            </div>
          ) : (
            <div className="alert alert-info">
              <p>💡 {selectedChannelInfo.tokenHint}</p>
              <p style={{ marginTop: '8px' }}>完成向导后，运行 <code>clawdbot channels login</code> 进行配置。</p>
            </div>
          )}
        </div>
      )}

      {/* 需要插件的通道 */}
      <div style={{ marginTop: '24px' }}>
        <h3 
          style={{ 
            fontSize: '14px', 
            color: 'var(--text-secondary)', 
            marginBottom: '12px', 
            cursor: 'pointer',
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}
          onClick={() => setExpandedSection(expandedSection === 'plugin' ? '' : 'plugin')}
        >
          需要安装插件的通道 
          <span style={{ fontSize: '10px' }}>{expandedSection === 'plugin' ? '▼' : '▶'}</span>
        </h3>
        {expandedSection === 'plugin' && (
          <div className="channel-list" style={{ opacity: 0.8 }}>
            {PLUGIN_CHANNELS.map(channel => (
              <div key={channel.id} className="channel-status-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: '500' }}>{channel.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{channel.description}</span>
                  <span className="tag" style={{ background: '#f3f4f6' }}>需插件</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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

export default StepChannelConfig
