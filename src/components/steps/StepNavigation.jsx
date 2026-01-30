import React, { memo } from 'react'

/**
 * 步骤导航按钮组件 - 所有步骤共用
 * 使用 memo 避免不必要的重渲染
 */
const StepNavigation = memo(function StepNavigation({ 
  onPrev, 
  onNext, 
  prevLabel = '← 上一步',
  nextLabel = '继续 →',
  prevDisabled = false,
  nextDisabled = false,
  showPrev = true,
  showNext = true,
}) {
  return (
    <div className="step-actions">
      {showPrev && (
        <button 
          className="btn btn-secondary" 
          onClick={onPrev}
          disabled={prevDisabled}
        >
          {prevLabel}
        </button>
      )}
      {showNext && (
        <button 
          className="btn btn-primary"
          onClick={onNext}
          disabled={nextDisabled}
        >
          {nextLabel}
        </button>
      )}
    </div>
  )
})

export default StepNavigation
