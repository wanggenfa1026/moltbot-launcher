import React, { useState, useEffect, useCallback, useMemo } from 'react'
import StepSecurity from './steps/StepSecurity'
import StepOnboardingMode from './steps/StepOnboardingMode'
import StepModelProvider from './steps/StepModelProvider'
import StepAuthMethod from './steps/StepAuthMethod'
import StepApiKey from './steps/StepApiKey'
import StepDefaultModel from './steps/StepDefaultModel'
import StepChannelConfig from './steps/StepChannelConfig'
import StepSkillsConfig from './steps/StepSkillsConfig'
import StepHooksConfig from './steps/StepHooksConfig'
import StepGatewayService from './steps/StepGatewayService'
import StepComplete from './steps/StepComplete'
import {
  IconSecurity, IconMode, IconProvider, IconAuth, IconKey, IconModel,
  IconChannel, IconSkills, IconHooks, IconGateway, IconComplete, IconCheck
} from './icons/Icons'

// 步骤配置 - 移到组件外部避免重复创建
const STEPS = [
  { id: 'security', title: '安全确认', Icon: IconSecurity },
  { id: 'mode', title: '配置模式', Icon: IconMode },
  { id: 'provider', title: '模型提供商', Icon: IconProvider },
  { id: 'auth', title: '认证方式', Icon: IconAuth },
  { id: 'apikey', title: 'API 密钥', Icon: IconKey },
  { id: 'model', title: '默认模型', Icon: IconModel },
  { id: 'channels', title: '消息通道', Icon: IconChannel },
  { id: 'skills', title: 'Skills 配置', Icon: IconSkills },
  { id: 'hooks', title: 'Hooks 配置', Icon: IconHooks },
  { id: 'gateway', title: 'Gateway', Icon: IconGateway },
  { id: 'complete', title: '完成', Icon: IconComplete },
]

// 步骤组件映射 - 避免 switch 语句
const STEP_COMPONENTS = {
  security: StepSecurity,
  mode: StepOnboardingMode,
  provider: StepModelProvider,
  auth: StepAuthMethod,
  apikey: StepApiKey,
  model: StepDefaultModel,
  channels: StepChannelConfig,
  skills: StepSkillsConfig,
  hooks: StepHooksConfig,
  gateway: StepGatewayService,
  complete: StepComplete,
}

// 初始系统状态
const initialSystemStatus = {
  nodeChecked: false,
  nodeInstalled: false,
  nodeVersion: '',
  nodeCompatible: false,
  clawdbotChecked: false,
  clawdbotInstalled: false,
  clawdbotVersion: '',
  gatewayRunning: false,
  configExists: false,
}

function OnboardingWizard({ data, onUpdate }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [systemStatus, setSystemStatus] = useState(initialSystemStatus)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')

  // 检查系统状态 - 使用 useCallback 缓存
  const checkSystemStatus = useCallback(async () => {
    if (!window.electronAPI) return

    try {
      // 并行执行检查以提高性能
      const [nodeResult, clawdbotResult, configExists] = await Promise.all([
        window.electronAPI.checkNode(),
        window.electronAPI.checkClawdbot(),
        window.electronAPI.configExists(),
      ])
      
      // 检查 Gateway（依赖 clawdbot 检查结果）
      let gatewayRunning = false
      if (clawdbotResult.installed) {
        const gatewayResult = await window.electronAPI.getGatewayStatus()
        gatewayRunning = gatewayResult.running
      }

      setSystemStatus({
        nodeChecked: true,
        nodeInstalled: nodeResult.installed,
        nodeVersion: nodeResult.version || '',
        nodeCompatible: nodeResult.compatible,
        clawdbotChecked: true,
        clawdbotInstalled: clawdbotResult.installed,
        clawdbotVersion: clawdbotResult.version || '',
        gatewayRunning,
        configExists,
      })
    } catch {
      // 忽略检查错误
    }
  }, [])

  useEffect(() => {
    checkSystemStatus()
  }, [checkSystemStatus])

  // 导航函数 - 使用 useCallback 缓存
  const goNext = useCallback(() => {
    setCurrentStep(prev => {
      if (prev < STEPS.length - 1) {
        setError('')
        return prev + 1
      }
      return prev
    })
  }, [])

  const goPrev = useCallback(() => {
    setCurrentStep(prev => {
      if (prev > 0) {
        setError('')
        return prev - 1
      }
      return prev
    })
  }, [])

  const goToStep = useCallback((stepIndex) => {
    setCurrentStep(prev => {
      if (stepIndex <= prev) {
        setError('')
        return stepIndex
      }
      return prev
    })
  }, [])

  // 步骤属性 - 使用 useMemo 缓存
  const stepProps = useMemo(() => ({
    data,
    onUpdate,
    systemStatus,
    onRefreshStatus: checkSystemStatus,
    goNext,
    goPrev,
    isProcessing,
    setIsProcessing,
    error,
    setError,
  }), [data, onUpdate, systemStatus, checkSystemStatus, goNext, goPrev, isProcessing, error])

  // 当前步骤 ID
  const currentStepId = STEPS[currentStep].id

  // 渲染当前步骤组件
  const StepComponent = STEP_COMPONENTS[currentStepId]

  return (
    <div className="onboarding-wizard">
      <div className="wizard-header">
        <h1 className="logo-subtitle">Clawbot 初始化向导</h1>
      </div>

      {/* 步骤指示器 */}
      <div className="step-indicator">
        {STEPS.map((step, index) => {
          const isActive = index === currentStep
          const isCompleted = index < currentStep
          return (
            <div 
              key={step.id}
              className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
              onClick={() => goToStep(index)}
              title={step.title}
            >
              <div className="step-circle">
                {isCompleted ? <IconCheck /> : index + 1}
              </div>
              <span className="step-label">{step.title}</span>
            </div>
          )
        })}
      </div>

      {/* 步骤内容 */}
      <div className="wizard-content">
        {StepComponent && <StepComponent {...stepProps} />}
      </div>
    </div>
  )
}

export default OnboardingWizard
