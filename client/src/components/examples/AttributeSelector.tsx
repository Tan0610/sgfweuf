import { useState } from 'react'
import AttributeSelector from '../AttributeSelector'

export default function AttributeSelectorExample() {
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([
    "25-35", "Male", "English", "American"
  ])
  
  return (
    <AttributeSelector 
      selectedAttributes={selectedAttributes}
      onAttributeChange={setSelectedAttributes}
    />
  )
}