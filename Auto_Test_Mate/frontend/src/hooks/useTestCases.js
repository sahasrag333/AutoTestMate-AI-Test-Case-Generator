import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const MAX_HISTORY = 50

const blankStep = (num = 1) => ({
  stepNum: String(num),
  stepDesc: '',
  expectedResult: '',
  id: `step-new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
})

const blankTestCase = () => ({
  name: 'New Test Case',
  description: '',
  precondition: '',
  steps: [blankStep(1)],
})

const normalizeStep = (step, tcIndex, stepIndex) => {
  if (typeof step === 'string') {
    const [stepNum = String(stepIndex + 1), stepDesc = '', expectedResult = ''] = step.split('|').map((s) => s.trim())
    return { stepNum, stepDesc, expectedResult, id: `step-${tcIndex}-${stepIndex}-${Date.now()}` }
  }
  return {
    stepNum: String(step?.stepNum ?? stepIndex + 1),
    stepDesc: step?.stepDesc ?? '',
    expectedResult: step?.expectedResult ?? '',
    id: step?.id || `step-${tcIndex}-${stepIndex}-${Date.now()}`,
  }
}

export function useTestCases(initialCases = []) {
  const [testCases, setTestCases] = useState(() => normalizeTestCases(initialCases))
  const [history, setHistory] = useState([normalizeTestCases(initialCases)])
  const [historyIndex, setHistoryIndex] = useState(0)
  const isUndoRedoAction = useRef(false)

  const saveToHistory = useCallback((next) => {
    if (isUndoRedoAction.current) {
      isUndoRedoAction.current = false
      return
    }
    setHistory((prev) => {
      const base = prev.slice(0, historyIndex + 1)
      const updated = [...base, next]
      return updated.length > MAX_HISTORY ? updated.slice(updated.length - MAX_HISTORY) : updated
    })
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1))
  }, [historyIndex])

  const setCases = useCallback((updater) => {
    setTestCases((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveToHistory(next)
      return next
    })
  }, [saveToHistory])

  const replaceAllTestCases = useCallback((cases) => {
    const normalized = normalizeTestCases(cases)
    isUndoRedoAction.current = true
    setTestCases(normalized)
    setHistory([normalized])
    setHistoryIndex(0)
  }, [])

  const updateTestCaseField = useCallback((tcIndex, field, value) => {
    setCases((prev) => prev.map((tc, idx) => (idx === tcIndex ? { ...tc, [field]: value } : tc)))
  }, [setCases])

  const updateTestStep = useCallback((tcIndex, stepIndex, field, value) => {
    setCases((prev) => prev.map((tc, i) => {
      if (i !== tcIndex) return tc
      return {
        ...tc,
        steps: tc.steps.map((step, j) => (j === stepIndex ? { ...step, [field]: value } : step)),
      }
    }))
  }, [setCases])

  const addTestStep = useCallback((tcIndex) => {
    setCases((prev) => prev.map((tc, i) => {
      if (i !== tcIndex) return tc
      return { ...tc, steps: [...tc.steps, blankStep(tc.steps.length + 1)] }
    }))
  }, [setCases])

  const deleteTestStep = useCallback((tcIndex, stepIndex) => {
    setCases((prev) => prev.map((tc, i) => {
      if (i !== tcIndex) return tc
      const next = tc.steps.filter((_, j) => j !== stepIndex)
      return { ...tc, steps: next.length ? next : [blankStep(1)] }
    }))
  }, [setCases])

  const deleteTestCase = useCallback((tcIndex) => {
    setCases((prev) => prev.filter((_, i) => i !== tcIndex))
  }, [setCases])

  const addNewTestCase = useCallback(() => {
    setCases((prev) => [...prev, blankTestCase()])
  }, [setCases])

  const handleDragEnd = useCallback((result) => {
    if (!result.destination) return
    const sourceIndex = result.source.index
    const destinationIndex = result.destination.index
    const tcIndex = Number(String(result.source.droppableId).replace('steps-', ''))
    if (Number.isNaN(tcIndex)) return

    setCases((prev) => prev.map((tc, i) => {
      if (i !== tcIndex) return tc
      const steps = [...tc.steps]
      const [moved] = steps.splice(sourceIndex, 1)
      steps.splice(destinationIndex, 0, moved)
      return { ...tc, steps: steps.map((s, idx) => ({ ...s, stepNum: String(idx + 1) })) }
    }))
  }, [setCases])

  const canUndo = useMemo(() => historyIndex > 0, [historyIndex])
  const canRedo = useMemo(() => historyIndex < history.length - 1, [historyIndex, history.length])

  const handleUndo = useCallback(() => {
    if (!canUndo) return
    isUndoRedoAction.current = true
    setHistoryIndex((idx) => idx - 1)
    setTestCases(history[historyIndex - 1])
  }, [canUndo, history, historyIndex])

  const handleRedo = useCallback(() => {
    if (!canRedo) return
    isUndoRedoAction.current = true
    setHistoryIndex((idx) => idx + 1)
    setTestCases(history[historyIndex + 1])
  }, [canRedo, history, historyIndex])

  useEffect(() => {
    const onKeyDown = (event) => {
      const meta = event.ctrlKey || event.metaKey
      if (!meta) return
      if (event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault()
        handleUndo()
      }
      if (event.key.toLowerCase() === 'y' || (event.key.toLowerCase() === 'z' && event.shiftKey)) {
        event.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleRedo, handleUndo])

  return {
    testCases,
    setTestCases: replaceAllTestCases,
    normalizeTestCases,
    updateTestCaseField,
    updateTestStep,
    addTestStep,
    deleteTestStep,
    deleteTestCase,
    addNewTestCase,
    handleDragEnd,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    stepToString,
  }
}

export function normalizeTestCases(cases = []) {
  if (!Array.isArray(cases)) return []
  return cases.map((tc, tcIndex) => ({
    name: tc?.name ?? `Test Case ${tcIndex + 1}`,
    description: tc?.description ?? '',
    precondition: tc?.precondition ?? '',
    steps: Array.isArray(tc?.steps) && tc.steps.length
      ? tc.steps.map((step, stepIndex) => normalizeStep(step, tcIndex, stepIndex))
      : [blankStep(1)],
  }))
}

export function stepToString(step) {
  return `${step.stepNum} | ${step.stepDesc} | ${step.expectedResult}`
}
