import { useEffect, useMemo, useState } from 'react'
import { Toaster, toast } from 'react-hot-toast'

import ExportModal from './components/ExportModal'
import ImprovedPromptEditor from './components/ImprovedPromptEditor'
import LoadingStates from './components/LoadingStates'
import Navbar from './components/Navbar'
import Onboarding from './components/Onboarding'
import PromptInput from './components/PromptInput'
import Sidebar from './components/Sidebar'
import TestCaseCard from './components/TestCaseCard'
import { useApi } from './hooks/useApi'
import { useChatHistory } from './hooks/useChatHistory'
import { useTestCases } from './hooks/useTestCases'
import { exportAllFormats, exportTestCasesToCSV, exportTestCasesToExcel, exportTestCasesToPDF } from './utils/exportUtils'

function App() {
  const [stage, setStage] = useState('input')
  const [prompt, setPrompt] = useState('')
  const [testCaseCount, setTestCaseCount] = useState('')
  const [improvedPrompt, setImprovedPrompt] = useState('')
  const [engine, setEngine] = useState(localStorage.getItem('engine') || 'gemini')
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true))
  const [isExportOpen, setIsExportOpen] = useState(false)

  const { handlePromptSubmit, handleGenerateTestCases, isGenerating, isImproving } = useApi()
  const {
    testCases,
    setTestCases,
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
  } = useTestCases([])

  const { filteredChats, addChat, updateChatName, loadChatFromHistory, searchTerm, setSearchTerm } = useChatHistory()

  useEffect(() => {
    const theme = localStorage.getItem('theme')
    if (theme === 'dark') document.documentElement.classList.add('dark')
  }, [])

  useEffect(() => {
    localStorage.setItem('engine', engine)
  }, [engine])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setIsSidebarOpen(true)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onSubmitPrompt = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a requirement prompt')
      return
    }

    try {
      setStage('loading')
      const improved = await handlePromptSubmit(prompt.trim(), engine)
      setImprovedPrompt(improved)
      setStage('review')
    } catch {
      setStage('input')
    }
  }

  const onGenerate = async () => {
    try {
      setStage('loading')
      const parsedCount = testCaseCount ? Number(testCaseCount) : undefined
      const result = await handleGenerateTestCases(improvedPrompt, engine, parsedCount)
      setTestCases(result.testCases)
      setStage('result')

      addChat({
        id: `chat-${Date.now()}`,
        name: prompt.slice(0, 40) || 'Untitled Chat',
        prompt,
        improvedPrompt,
        testCases: result.testCases,
        createdAt: new Date().toISOString(),
      })

      toast.success(`Generated ${result.actualCount} test cases`)
    } catch {
      setStage('review')
    }
  }

  const loadingKind = useMemo(() => (isImproving ? 'improving' : isGenerating ? 'generating' : 'generic'), [isGenerating, isImproving])
  const layoutClass = isSidebarOpen ? 'md:grid-cols-[auto_minmax(0,1fr)]' : 'md:grid-cols-1'
  const shellWidthClass = isSidebarOpen ? 'max-w-[1400px]' : 'max-w-[1700px]'

  return (
    <main className="app-shell text-slate-900 transition-colors dark:text-slate-100">
      <Onboarding />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            border: '1px solid rgba(148,163,184,0.25)',
            backdropFilter: 'blur(6px)',
            background: 'rgba(15,23,42,0.9)',
            color: '#f8fafc',
          },
        }}
      />

      <Navbar
        stage={stage}
        engine={engine}
        onEngineChange={setEngine}
        onNewChat={() => {
          setPrompt('')
          setImprovedPrompt('')
          setTestCases([])
          setStage('input')
        }}
      />

      <div className={`mx-auto grid w-full ${shellWidthClass} ${layoutClass}`}>
        <Sidebar
          chats={filteredChats}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen((v) => !v)}
          onLoad={(chat) => {
            const selected = loadChatFromHistory(chat)
            setPrompt(selected.prompt || '')
            setImprovedPrompt(selected.improvedPrompt || '')
            setTestCases(selected.testCases || [])
            setStage('result')
            if (window.innerWidth < 768) setIsSidebarOpen(false)
          }}
          onRename={updateChatName}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <section className={`min-w-0 w-full p-4 pb-12 sm:p-6 ${isSidebarOpen ? '' : 'md:px-8 lg:px-10 xl:px-14'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/70 px-4 py-3 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/55">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Workspace</p>
              <p className="text-sm font-semibold">Stage: {stage}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
              <span className="rounded-full border border-slate-300/70 px-3 py-1 dark:border-slate-600">Engine: {engine}</span>
              <span className="rounded-full border border-slate-300/70 px-3 py-1 dark:border-slate-600">Cases: {testCases.length}</span>
            </div>
          </div>

          {stage === 'input' && (
            <PromptInput
              prompt={prompt}
              setPrompt={setPrompt}
              testCaseCount={testCaseCount}
              setTestCaseCount={setTestCaseCount}
              onSubmit={onSubmitPrompt}
            />
          )}

          {stage === 'loading' && <LoadingStates stage={loadingKind} />}

          {stage === 'review' && (
            <ImprovedPromptEditor
              value={improvedPrompt}
              onChange={setImprovedPrompt}
              onConfirm={onGenerate}
              onBack={() => setStage('input')}
            />
          )}

          {stage === 'result' && (
            <div className="space-y-4 fade-in">
              <div className="sticky top-[68px] z-20 flex flex-wrap gap-2 rounded-xl border border-slate-200/80 bg-white/85 p-3 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/80">
                <button className="btn btn-primary" type="button" onClick={() => setIsExportOpen(true)}>Export</button>
                <button className="btn btn-secondary" type="button" onClick={handleUndo} disabled={!canUndo}>Undo</button>
                <button className="btn btn-secondary" type="button" onClick={handleRedo} disabled={!canRedo}>Redo</button>
                <button className="btn btn-secondary" type="button" onClick={addNewTestCase}>Add Test Case</button>
                <button className="btn btn-secondary" type="button" onClick={onGenerate}>Regenerate</button>
              </div>

              {!testCases.length && (
                <div className="panel p-5 text-sm text-slate-500 dark:text-slate-300">No test cases available yet.</div>
              )}

              {testCases.map((tc, idx) => (
                <TestCaseCard
                  key={`${tc.name}-${idx}`}
                  tc={tc}
                  index={idx}
                  onUpdateField={updateTestCaseField}
                  onUpdateStep={updateTestStep}
                  onDeleteStep={deleteTestStep}
                  onAddStep={addTestStep}
                  onDelete={deleteTestCase}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <ExportModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={async (type) => {
          if (!testCases.length) {
            toast.error('No test cases to export')
            return
          }

          if (type === 'excel') exportTestCasesToExcel(testCases)
          if (type === 'pdf') exportTestCasesToPDF(testCases)
          if (type === 'csv') exportTestCasesToCSV(testCases)
          if (type === 'all') await exportAllFormats(testCases)
          if (type !== 'all') toast.success(`Exported ${type.toUpperCase()}`)
          setIsExportOpen(false)
        }}
      />
    </main>
  )
}

export default App
