import { useState } from 'react'
import PortalSwitcher, { PortalMode } from '../PortalSwitcher'

export default function PortalSwitcherExample() {
  const [mode, setMode] = useState<PortalMode>("seller")
  
  return (
    <PortalSwitcher 
      mode={mode} 
      onModeChange={setMode}
    />
  )
}