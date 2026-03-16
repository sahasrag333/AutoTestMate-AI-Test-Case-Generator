import { useEffect, useState } from 'react'

import '../styles/onboarding.css'

function Onboarding() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('hasSeenOnboarding') === 'true') return
    setVisible(true)
    const timer = setTimeout(() => {
      localStorage.setItem('hasSeenOnboarding', 'true')
      setVisible(false)
    }, 7000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-card">
        <h2>AutoTestMate</h2>
        <p>AI-powered test case generation for QA teams.</p>
        <div className="onboarding-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('hasSeenOnboarding', 'true')
            setVisible(false)
          }}
        >
          Skip
        </button>
      </div>
    </div>
  )
}

export default Onboarding
