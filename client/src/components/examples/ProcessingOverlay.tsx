import { ProcessingOverlay } from '../ProcessingOverlay'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function ProcessingOverlayExample() {
  const [isVisible, setIsVisible] = useState(false)
  
  return (
    <div className="p-6">
      <Button onClick={() => setIsVisible(!isVisible)}>
        Toggle Processing Overlay
      </Button>
      <ProcessingOverlay isVisible={isVisible} />
    </div>
  )
}