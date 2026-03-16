import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { API_BASE_URL } from '../config'

export function useApi() {
  const [isImproving, setIsImproving] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const handlePromptSubmit = async (prompt, engine) => {
    setIsImproving(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/improve-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawPrompt: prompt, engine }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to improve prompt')
      }
      return data.improvedPrompt || ''
    } catch (error) {
      toast.error(error.message || 'Failed to improve prompt')
      throw error
    } finally {
      setIsImproving(false)
    }
  }

  const handleGenerateTestCases = async (finalPrompt, engine, testCaseCount) => {
    setIsGenerating(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/generate-testcases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ improvedPrompt: finalPrompt, engine, testCaseCount }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate test cases')
      }

      let testCases = []
      if (Array.isArray(data.testCases)) testCases = data.testCases
      else if (Array.isArray(data?.data?.testCases)) testCases = data.data.testCases
      else if (Array.isArray(data?.result?.testCases)) testCases = data.result.testCases

      return {
        testCases,
        raw: data.raw || '',
        requestedCount: data.requestedCount,
        actualCount: data.actualCount || testCases.length,
        engine: data.engine || engine,
      }
    } catch (error) {
      toast.error(error.message || 'Failed to generate test cases')
      throw error
    } finally {
      setIsGenerating(false)
    }
  }

  return { handlePromptSubmit, handleGenerateTestCases, isImproving, isGenerating }
}
