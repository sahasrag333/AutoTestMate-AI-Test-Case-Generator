function ExportModal({ open, onClose, onExport }) {
  if (!open) return null

  const options = [
    ['excel', 'Excel (.xlsx)', 'Structured export for test management workflows'],
    ['pdf', 'PDF (.pdf)', 'Presentation-ready static report'],
    ['csv', 'CSV (.csv)', 'Portable data table export'],
    ['all', 'All Formats', 'Create all exports in one action'],
  ]

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-2xl p-6 sm:p-7">
        <h3 className="text-xl font-bold">Export Test Cases</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Choose the output format best suited for your workflow.</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {options.map(([key, label, desc]) => (
            <button key={key} className="panel p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-500" type="button" onClick={() => onExport(key)}>
              <p className="font-bold">{label}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">{desc}</p>
            </button>
          ))}
        </div>

        <button className="btn btn-secondary mt-5" type="button" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

export default ExportModal
