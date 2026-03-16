const engines = [
  { value: 'gemini', label: 'Gemini Flash' },
  { value: 'gemini-pro', label: 'Gemini Pro' },
  { value: 'groq', label: 'Groq' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'cohere', label: 'Cohere' },
  { value: 'ollama', label: 'Ollama (coming soon)' },
]

function Navbar({ stage, engine, onEngineChange, onNewChat }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-950/75">
      <div className="mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">QA Studio</p>
          <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">AutoTestMate</h1>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
          <select className="field-select w-full min-w-0 sm:w-44" value={engine} onChange={(event) => onEngineChange(event.target.value)}>
            {engines.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>

          {stage !== 'input' && (
            <button className="btn btn-secondary" type="button" onClick={onNewChat}>
              New Chat
            </button>
          )}

          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => {
              const html = document.documentElement
              html.classList.toggle('dark')
              localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light')
            }}
          >
            Theme
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
