import React, { useCallback, memo } from 'react'

const TitleBar = memo(function TitleBar() {
  const handleMinimize = useCallback(() => {
    window.electronAPI?.minimize()
  }, [])

  const handleMaximize = useCallback(() => {
    window.electronAPI?.maximize()
  }, [])

  const handleClose = useCallback(() => {
    window.electronAPI?.close()
  }, [])

  return (
    <div className="title-bar">
      <div className="title-bar-title">
        Clawbot 初始化向导
      </div>
      <div className="title-bar-controls">
        <button className="title-bar-btn minimize" onClick={handleMinimize} title="最小化" />
        <button className="title-bar-btn maximize" onClick={handleMaximize} title="最大化" />
        <button className="title-bar-btn close" onClick={handleClose} title="关闭" />
      </div>
    </div>
  )
})

export default TitleBar
