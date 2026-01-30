import React, { useState, useEffect } from 'react'

function ChannelsPage({ config, onSave }) {
  const [channels, setChannels] = useState({
    telegram: { enabled: false, token: '' },
    discord: { enabled: false, token: '' },
    whatsapp: { enabled: false }
  })
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState(null)

  useEffect(() => {
    if (config?.channels) {
      setChannels(prev => ({
        ...prev,
        telegram: {
          enabled: config.channels.telegram?.enabled || false,
          token: config.channels.telegram?.token || ''
        },
        discord: {
          enabled: config.channels.discord?.enabled || false,
          token: config.channels.discord?.token || ''
        },
        whatsapp: {
          enabled: config.channels.whatsapp?.enabled || false
        }
      }))
    }
  }, [config])

  const channelList = [
    {
      id: 'telegram',
      name: 'Telegram',
      icon: '📱',
      description: '通过 Telegram Bot 与 AI 对话',
      hasToken: true,
      guide: 'https://core.telegram.org/bots#how-do-i-create-a-bot'
    },
    {
      id: 'discord',
      name: 'Discord',
      icon: '🎮',
      description: '在 Discord 服务器中使用 AI',
      hasToken: true,
      guide: 'https://discord.com/developers/applications'
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: '💬',
      description: '通过 WhatsApp 与 AI 对话',
      hasToken: false,
      guide: 'https://developers.facebook.com/docs/whatsapp'
    }
  ]

  const toggleChannel = (channelId) => {
    setChannels(prev => ({
      ...prev,
      [channelId]: {
        ...prev[channelId],
        enabled: !prev[channelId].enabled
      }
    }))
  }

  const updateToken = (channelId, token) => {
    setChannels(prev => ({
      ...prev,
      [channelId]: {
        ...prev[channelId],
        token
      }
    }))
  }

  const saveConfiguration = async () => {
    setSaving(true)
    setSaveResult(null)

    const newConfig = {
      ...config,
      channels: {
        telegram: {
          enabled: channels.telegram.enabled,
          ...(channels.telegram.token && { token: channels.telegram.token })
        },
        discord: {
          enabled: channels.discord.enabled,
          ...(channels.discord.token && { token: channels.discord.token })
        },
        whatsapp: {
          enabled: channels.whatsapp.enabled
        }
      }
    }

    const result = await onSave(newConfig)
    setSaveResult(result)
    setSaving(false)
  }

  return (
    <div className="page channels-page">
      <div className="page-header">
        <h1>📡 消息通道配置</h1>
        <p>配置 Telegram、Discord 等消息平台的连接</p>
      </div>

      <div className="channels-list">
        {channelList.map(channel => (
          <div key={channel.id} className="channel-card">
            <div className="channel-header">
              <span className="channel-icon">{channel.icon}</span>
              <div className="channel-info">
                <h3>{channel.name}</h3>
                <p>{channel.description}</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={channels[channel.id]?.enabled || false}
                  onChange={() => toggleChannel(channel.id)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {channels[channel.id]?.enabled && channel.hasToken && (
              <div className="channel-config">
                <div className="form-group">
                  <label htmlFor={`${channel.id}-token`}>Bot Token</label>
                  <input
                    type="password"
                    id={`${channel.id}-token`}
                    value={channels[channel.id]?.token || ''}
                    onChange={(e) => updateToken(channel.id, e.target.value)}
                    placeholder={`输入 ${channel.name} Bot Token`}
                  />
                </div>
                <button 
                  className="btn btn-sm btn-link"
                  onClick={() => window.electronAPI?.openExternal(channel.guide)}
                >
                  📖 如何获取 Token
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="info-box">
        <h3>💡 提示</h3>
        <p>启用消息通道后，你可以通过对应的平台与 AI 对话。首次使用需要在平台中发送消息进行配对。</p>
        <p>配对命令：<code>clawdbot pairing approve [platform] [code]</code></p>
      </div>

      <div className="form-actions">
        <button 
          className="btn btn-primary"
          onClick={saveConfiguration}
          disabled={saving}
        >
          {saving ? '保存中...' : '💾 保存配置'}
        </button>
      </div>

      {saveResult && (
        <div className={`result-message ${saveResult.success ? 'success' : 'error'}`}>
          {saveResult.success ? '✅ 配置已保存！请重启 Gateway 使配置生效。' : `❌ 保存失败: ${saveResult.error}`}
        </div>
      )}
    </div>
  )
}

export default ChannelsPage
