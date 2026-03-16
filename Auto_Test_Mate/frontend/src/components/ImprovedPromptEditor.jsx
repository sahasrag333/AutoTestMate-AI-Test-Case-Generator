function ImprovedPromptEditor({ value, onChange, onConfirm, onBack }) {
  return (
    <section className="glass-card fade-in p-5 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Prompt Review</p>
      <h2 className="mt-1 text-xl font-bold">Polish Before Generation</h2>
      <textarea className="field-area mt-4 h-56" value={value} onChange={(event) => onChange(event.target.value)} />

      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-secondary" type="button" onClick={onBack}>Back</button>
        <button className="btn btn-primary" type="button" onClick={onConfirm}>Generate Test Cases</button>
      </div>
    </section>
  )
}

export default ImprovedPromptEditor
