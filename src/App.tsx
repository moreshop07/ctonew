import React, { useEffect, useState } from 'react'
import { SelectorUI, VoiceInputUI } from '@/components'
import './styles/global.css'

function App() {
  const [currentView, setCurrentView] = useState<'selector' | 'voice'>('voice')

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

  return (
    <>
      <div style={{ 
        position: 'fixed', 
        top: '1rem', 
        right: '1rem', 
        zIndex: 1000,
        display: 'flex',
        gap: '0.5rem'
      }}>
        <button
          onClick={() => setCurrentView('voice')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: currentView === 'voice' ? '2px solid #667eea' : '2px solid #e2e8f0',
            backgroundColor: currentView === 'voice' ? '#667eea' : 'white',
            color: currentView === 'voice' ? 'white' : '#2d3748',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Voice Input
        </button>
        <button
          onClick={() => setCurrentView('selector')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: currentView === 'selector' ? '2px solid #667eea' : '2px solid #e2e8f0',
            backgroundColor: currentView === 'selector' ? '#667eea' : 'white',
            color: currentView === 'selector' ? 'white' : '#2d3748',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Selector
        </button>
      </div>
      {currentView === 'voice' ? <VoiceInputUI /> : <SelectorUI />}
    </>
  )
}

export default App