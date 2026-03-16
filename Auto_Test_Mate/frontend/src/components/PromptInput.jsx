function PromptInput({ prompt, setPrompt, testCaseCount, setTestCaseCount, onSubmit }) {
  return (
    <form className="glass-card fade-in p-5 sm:p-7" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Requirement Intake</p>
      <h2 className="mt-1 text-xl font-bold sm:text-2xl">Design Better Functional Tests Faster</h2>

      <label className="mt-5 block text-sm font-semibold">User Story or Requirement</label>
      <textarea
        className="field-area mt-2 h-44"
        placeholder="Paste requirement details, business rules, and expected behavior..."
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-[180px_1fr] sm:items-end">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Test Case Count</label>
          <input className="field" type="number" min="1" max="25" value={testCaseCount} onChange={(event) => setTestCaseCount(event.target.value)} placeholder="Optional" />
        </div>
        <button className="btn btn-primary w-full sm:w-auto" type="submit">Generate Test Cases</button>
      </div>
    </form>
  )
}

export default PromptInput
