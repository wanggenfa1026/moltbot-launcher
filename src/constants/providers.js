/**
 * 模型提供商和预设配置
 * 集中管理避免重复定义
 */

// 模型提供商列表
export const MODEL_PROVIDERS = [
  { id: 'anthropic', name: 'Anthropic', description: 'Claude 系列模型 (Opus, Sonnet)', popular: true },
  { id: 'openai', name: 'OpenAI', description: 'GPT / ChatGPT / Codex 系列模型', popular: true },
  { id: 'zai', name: 'Z.AI (GLM)', description: '智谱 GLM 4.7 / GLM 4 模型', popular: false },
  { id: 'google', name: 'Google (Gemini)', description: 'Gemini 1.5 Pro / Flash 模型', popular: false },
  { id: 'deepseek', name: 'DeepSeek', description: 'DeepSeek Chat / Coder 模型', popular: false },
  { id: 'qwen', name: '通义千问 (Qwen)', description: '阿里云通义千问模型', popular: false },
  { id: 'moonshot', name: 'Moonshot (Kimi)', description: 'Moonshot Kimi 模型', popular: false },
  { id: 'baichuan', name: '百川 (Baichuan)', description: '百川大模型', popular: false },
  { id: 'mistral', name: 'Mistral AI', description: 'Mistral / Mixtral 模型', popular: false },
  { id: 'groq', name: 'Groq', description: 'Groq 超快推理', popular: false },
  { id: 'together', name: 'Together AI', description: 'Together AI 开源模型托管', popular: false },
  { id: 'ollama', name: 'Ollama (本地)', description: '本地运行的 Ollama 模型', popular: false },
  { id: 'custom', name: '自定义端点', description: '使用自定义 API 端点', popular: false },
]

// 默认 API 端点
export const DEFAULT_BASE_URLS = {
  anthropic: 'https://api.anthropic.com',
  openai: 'https://api.openai.com',
  zai: 'https://open.bigmodel.cn/api/paas/v4',
  google: 'https://generativelanguage.googleapis.com',
  deepseek: 'https://api.deepseek.com',
  qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  moonshot: 'https://api.moonshot.cn/v1',
  baichuan: 'https://api.baichuan-ai.com/v1',
  mistral: 'https://api.mistral.ai/v1',
  groq: 'https://api.groq.com/openai/v1',
  together: 'https://api.together.xyz/v1',
  ollama: 'http://localhost:11434/v1',
  custom: '',
}

// 预设端点（快捷选择）
export const PRESET_ENDPOINTS = [
  { label: 'Anthropic 官方', value: 'https://api.anthropic.com', provider: 'anthropic' },
  { label: 'Claude Code 中转', value: 'https://code.claude-opus.top/api', provider: 'anthropic' },
  { label: 'OpenAI 官方', value: 'https://api.openai.com', provider: 'openai' },
]

// 预设模型列表（当 API 不可用时使用）
export const PRESET_MODELS = {
  anthropic: [
    { id: 'anthropic/claude-opus-4-5', name: 'Claude Opus 4.5', description: '最强大的模型，适合复杂任务', tier: 'premium' },
    { id: 'anthropic/claude-sonnet-4-5', name: 'Claude Sonnet 4.5', description: '平衡性能与速度', tier: 'recommended' },
    { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4', description: '高效稳定', tier: 'standard' },
    { id: 'anthropic/claude-haiku-3-5', name: 'Claude Haiku 3.5', description: '超快速轻量级模型', tier: 'standard' },
  ],
  openai: [
    { id: 'openai/gpt-4o', name: 'GPT-4o', description: '最新多模态模型', tier: 'premium' },
    { id: 'openai/gpt-4-turbo', name: 'GPT-4 Turbo', description: '增强版 GPT-4', tier: 'recommended' },
    { id: 'openai/gpt-4', name: 'GPT-4', description: '强大的推理能力', tier: 'standard' },
    { id: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: '快速经济', tier: 'standard' },
  ],
  zai: [
    { id: 'zai/glm-4.7', name: 'GLM 4.7', description: '智谱最新模型', tier: 'recommended' },
    { id: 'zai/glm-4', name: 'GLM 4', description: '稳定版本', tier: 'standard' },
    { id: 'zai/glm-4-plus', name: 'GLM 4 Plus', description: '增强版本', tier: 'premium' },
    { id: 'zai/glm-4-flash', name: 'GLM 4 Flash', description: '快速响应', tier: 'standard' },
  ],
  google: [
    { id: 'google/gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: '最新快速模型', tier: 'recommended' },
    { id: 'google/gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: '长上下文支持', tier: 'premium' },
    { id: 'google/gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: '快速响应', tier: 'standard' },
  ],
  deepseek: [
    { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', description: '对话模型', tier: 'recommended' },
    { id: 'deepseek/deepseek-coder', name: 'DeepSeek Coder', description: '代码专用', tier: 'standard' },
    { id: 'deepseek/deepseek-reasoner', name: 'DeepSeek Reasoner', description: '推理模型', tier: 'premium' },
  ],
  qwen: [
    { id: 'qwen/qwen-max', name: '通义千问 Max', description: '最强版本', tier: 'premium' },
    { id: 'qwen/qwen-plus', name: '通义千问 Plus', description: '平衡性能', tier: 'recommended' },
    { id: 'qwen/qwen-turbo', name: '通义千问 Turbo', description: '快速响应', tier: 'standard' },
  ],
  moonshot: [
    { id: 'moonshot/moonshot-v1-128k', name: 'Kimi 128K', description: '长上下文模型', tier: 'premium' },
    { id: 'moonshot/moonshot-v1-32k', name: 'Kimi 32K', description: '中等上下文', tier: 'recommended' },
    { id: 'moonshot/moonshot-v1-8k', name: 'Kimi 8K', description: '快速响应', tier: 'standard' },
  ],
  baichuan: [
    { id: 'baichuan/baichuan4', name: '百川 4', description: '最新版本', tier: 'recommended' },
    { id: 'baichuan/baichuan3-turbo', name: '百川 3 Turbo', description: '快速版本', tier: 'standard' },
  ],
  mistral: [
    { id: 'mistral/mistral-large', name: 'Mistral Large', description: '最强模型', tier: 'premium' },
    { id: 'mistral/mistral-medium', name: 'Mistral Medium', description: '平衡模型', tier: 'recommended' },
    { id: 'mistral/mistral-small', name: 'Mistral Small', description: '快速模型', tier: 'standard' },
  ],
  groq: [
    { id: 'groq/llama-3.3-70b-versatile', name: 'Llama 3.3 70B', description: '超快 Llama 3.3', tier: 'recommended' },
    { id: 'groq/llama-3.1-8b-instant', name: 'Llama 3.1 8B', description: '轻量快速', tier: 'standard' },
    { id: 'groq/mixtral-8x7b-32768', name: 'Mixtral 8x7B', description: '超快 Mixtral', tier: 'standard' },
  ],
  together: [
    { id: 'together/meta-llama/Llama-3.3-70B-Instruct-Turbo', name: 'Llama 3.3 70B', description: 'Meta Llama 3.3', tier: 'recommended' },
    { id: 'together/Qwen/Qwen2.5-72B-Instruct-Turbo', name: 'Qwen 2.5 72B', description: '通义千问开源版', tier: 'standard' },
  ],
  ollama: [],
  custom: [],
}

// API Key 占位符文本
export const API_KEY_PLACEHOLDERS = {
  anthropic: 'sk-ant-api03-xxx...',
  'anthropic-setup-token': 'sk-ant-oat01-xxx...',
  openai: 'sk-xxx...',
  zai: 'xxx.xxx',
  google: 'AIzaSy...',
  deepseek: 'sk-xxx...',
  default: '输入 API Key',
}

// 获取 API Key 占位符
export function getApiKeyPlaceholder(provider, authMethod) {
  if (provider === 'anthropic' && authMethod === 'setup-token') {
    return API_KEY_PLACEHOLDERS['anthropic-setup-token']
  }
  return API_KEY_PLACEHOLDERS[provider] || API_KEY_PLACEHOLDERS.default
}
