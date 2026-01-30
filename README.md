# Moltbot Launcher

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**Moltbot 可视化配置启动器** - 告别命令行，轻松配置和管理你的 AI 助手

[功能特性](#功能特性) • [安装使用](#安装使用) • [截图预览](#截图预览) • [开发指南](#开发指南) • [常见问题](#常见问题)

</div>

---

## 简介

Moltbot Launcher 是 [Moltbot](https://github.com/moltbot/moltbot) 的官方桌面配置工具。它提供了一个友好的图形界面，让你可以：

- 通过向导式流程完成初始配置
- 可视化管理 API 密钥和模型设置
- 一键启动/停止 Gateway 服务
- 实时监控服务运行状态

不需要记忆复杂的命令行参数，不需要手动编辑 JSON 配置文件，开箱即用。

## 功能特性

### 配置向导
- **安全确认** - 了解并确认安全注意事项
- **模型提供商** - 支持 OpenAI、Anthropic、智谱 AI、Ollama 等多种提供商
- **API 配置** - 可视化配置 API 端点和密钥，支持连接测试
- **模型选择** - 自动获取可用模型列表，或手动输入
- **消息通道** - 配置 Telegram、Discord、微信等消息平台（可选）
- **Hooks 配置** - 启用会话记忆等增强功能

### Gateway 管理
- **服务控制** - 启动、停止、重启 Gateway 服务
- **状态监控** - 实时显示服务运行状态
- **一键安装** - 自动检测并安装 Moltbot CLI
- **Web UI** - 快速打开浏览器管理界面

### 诊断工具
- **运行诊断** - 检查系统环境和配置问题
- **自动修复** - 一键修复常见问题
- **查看日志** - 快速打开今日运行日志
- **深度检查** - 检查通道连接状态

## 系统要求

- **操作系统**: Windows 10/11 (x64)
- **Node.js**: 22.0 或更高版本
- **Moltbot CLI**: 会在向导中自动安装

## 安装使用

### 方式一：下载安装包（推荐）

前往 [Releases](https://github.com/your-username/moltbot-launcher/releases) 页面下载最新版本：

- `Moltbot Launcher-x.x.x-x64.exe` - 安装版
- `Moltbot Launcher-x.x.x-portable.exe` - 便携版（免安装）

### 方式二：从源码运行

```bash
# 克隆仓库
git clone https://github.com/your-username/moltbot-launcher.git
cd moltbot-launcher

# 安装依赖
npm install

# 开发模式运行
npm run electron:dev
```

## 截图预览

### 配置向导

```
┌─────────────────────────────────────────────────────────────┐
│  Moltbot Launcher                               [_] [□] [×] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│              Moltbot 初始化向导                              │
│                                                             │
│  ① ─── ② ─── ③ ─── ④ ─── ⑤ ─── ⑥ ─── ⑦ ─── ⑧              │
│  安全   模式   提供商  认证   密钥   模型   通道   完成        │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │   请选择你的模型提供商：                              │   │
│  │                                                     │   │
│  │   ┌──────────┐ ┌──────────┐ ┌──────────┐           │   │
│  │   │ OpenAI   │ │ Anthropic│ │ 智谱 AI  │           │   │
│  │   └──────────┘ └──────────┘ └──────────┘           │   │
│  │   ┌──────────┐ ┌──────────┐                        │   │
│  │   │ Ollama   │ │ 自定义   │                        │   │
│  │   └──────────┘ └──────────┘                        │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│                              [上一步]  [下一步]              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 控制面板

```
┌─────────────────────────────────────────────────────────────┐
│  Moltbot Launcher                               [_] [□] [×] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│              Moltbot 控制面板                                │
│              管理您的 AI 助手配置                            │
│                                                             │
│  ┌─────────────────────┐  ┌─────────────────────┐          │
│  │ 配置摘要             │  │ Gateway 状态         │          │
│  │                     │  │                     │          │
│  │ 模型提供商: anthropic│  │ ● 运行中            │          │
│  │ 默认模型: claude-4  │  │                     │          │
│  │ API Key: ***已配置***│  │ [停止] [重启] [Web] │          │
│  └─────────────────────┘  └─────────────────────┘          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 诊断与工具                                           │   │
│  │                                                     │   │
│  │ [运行诊断] [自动修复] [启动TUI] [Dashboard] [日志]   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 配置管理                                             │   │
│  │                                                     │   │
│  │ [重新配置] [查看文档] [打开配置目录] [交互式配置]     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 项目结构

```
moltbot-launcher/
├── package.json           # 项目配置
├── vite.config.js         # Vite 构建配置
├── index.html             # HTML 入口
├── electron/
│   ├── main.js            # Electron 主进程
│   └── preload.js         # 预加载脚本（安全桥接）
├── src/
│   ├── main.jsx           # React 入口
│   ├── App.jsx            # 主应用组件
│   ├── index.css          # 全局样式
│   ├── components/
│   │   ├── TitleBar.jsx       # 自定义标题栏
│   │   ├── GatewayPanel.jsx   # Gateway 状态面板
│   │   ├── OnboardingWizard.jsx # 配置向导
│   │   ├── icons/             # SVG 图标组件
│   │   └── steps/             # 向导步骤组件
│   │       ├── StepSecurity.jsx
│   │       ├── StepModelProvider.jsx
│   │       ├── StepApiKey.jsx
│   │       ├── StepDefaultModel.jsx
│   │       ├── StepChannelConfig.jsx
│   │       ├── StepGatewayService.jsx
│   │       └── StepComplete.jsx
│   ├── constants/
│   │   └── providers.js   # 模型提供商配置
│   └── pages/             # 页面组件（备用）
└── build/
    └── icon.ico           # 应用图标
```

## 开发指南

### 环境准备

```bash
# 确保 Node.js 版本 >= 22
node --version

# 安装依赖
npm install
```

### 开发命令

```bash
# 启动开发服务器（仅前端）
npm run dev

# 启动 Electron 开发模式（推荐）
npm run electron:dev

# 构建生产版本
npm run build

# 打包 Windows 安装程序
npm run electron:build
```

### 技术栈

- **Electron 28** - 跨平台桌面应用框架
- **React 18** - UI 框架
- **Vite 5** - 现代前端构建工具
- **原生 CSS** - 暗色主题样式

## 配置文件

Moltbot 配置文件位置：

| 系统 | 路径 |
|------|------|
| Windows | `%USERPROFILE%\.moltbot\moltbot.json` |
| macOS | `~/.moltbot/moltbot.json` |
| Linux | `~/.moltbot/moltbot.json` |

## 常见问题

### Q: 显示 "Moltbot CLI 未安装"

在向导的 Gateway 步骤中点击"安装 Moltbot"按钮，或手动安装：

```bash
npm install -g moltbot
```

### Q: Gateway 无法启动

1. 确认 Node.js 版本 >= 22
2. 检查配置文件格式是否正确
3. 查看错误日志：`%TEMP%\moltbot\moltbot-*.log`

### Q: API 连接测试失败

1. 检查 API Key 是否正确
2. 检查网络是否能访问 API 端点
3. 如果使用代理，确保代理配置正确

### Q: 修改配置后没有生效

每次修改配置后需要重启 Gateway：
- 点击控制面板中的"重启"按钮
- 或在终端执行 `moltbot gateway restart`

## 安全说明

- API Key 仅存储在本地配置文件中
- 应用只与本地 Gateway 服务通信
- 不会向任何外部服务器发送你的配置数据

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 提交 Pull Request

## 许可证

本项目基于 [MIT License](LICENSE) 开源。

## 相关链接

- [Moltbot 主项目](https://github.com/moltbot/moltbot)
- [Moltbot 文档](https://docs.moltbot.dev/)
- [问题反馈](https://github.com/your-username/moltbot-launcher/issues)

---

<div align="center">

Made with ❤️ by Moltbot Community

</div>
