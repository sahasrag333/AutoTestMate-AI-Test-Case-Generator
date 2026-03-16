import TestStepsTable from './TestStepsTable'

function TestCaseCard({ tc, index, onUpdateField, onUpdateStep, onDeleteStep, onAddStep, onDragEnd, onDelete }) {
  return (
    <article className="glass-card fade-in p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Functional Case</p>
          <h3 className="text-lg font-bold">Test Case {index + 1}</h3>
        </div>
        <button className="btn btn-danger" type="button" onClick={() => onDelete(index)}>
          Delete Test Case
        </button>
      </div>

      <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Name</label>
      <input className="field mb-3" value={tc.name} onChange={(e) => onUpdateField(index, 'name', e.target.value)} />

      <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Description</label>
      <textarea className="field-area mb-3 h-24" value={tc.description} onChange={(e) => onUpdateField(index, 'description', e.target.value)} />

      <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Precondition</label>
      <textarea className="field-area h-24" value={tc.precondition} onChange={(e) => onUpdateField(index, 'precondition', e.target.value)} />

      <TestStepsTable
        tcIndex={index}
        steps={tc.steps}
        onUpdateStep={onUpdateStep}
        onDeleteStep={onDeleteStep}
        onAddStep={onAddStep}
        onDragEnd={onDragEnd}
      />
    </article>
  )
}

export default TestCaseCard
