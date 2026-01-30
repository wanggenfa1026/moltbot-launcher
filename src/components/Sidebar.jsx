import React from 'react'

const menuItems = [
  { id: 'welcome', icon: '🏠', label: '概览' },
  { id: 'api', icon: '🔑', label: 'API 配置' },
  { id: 'channels', icon: '📡', label: '消息通道' },
  { id: 'gateway', icon: '🚀', label: 'Gateway' },
  { id: 'advanced', icon: '⚙️', label: '高级设置' },
]

function Sidebar({ currentPage, onNavigate }) {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button 
          className="sidebar-help"
          onClick={() => window.electronAPI?.openExternal('https://docs.clawd.bot/')}
        >
          📖 帮助文档
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
