import React, { useEffect } from 'react'
import { SelectorUI } from '@/components'
import './styles/global.css'

function App() {
  useEffect(() => {
    // Listen for generation events
    const handleGenerate = (event: Event) => {
      const customEvent = event as CustomEvent
      console.log('Character generation triggered:', customEvent.detail)
      // Add your generation logic here
    }

    window.addEventListener('character:generate', handleGenerate)
    return () => {
      window.removeEventListener('character:generate', handleGenerate)
    }
  }, [])

  return <SelectorUI />
}

export default App