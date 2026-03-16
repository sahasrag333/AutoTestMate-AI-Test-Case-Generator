function LoadingStates({ stage }) {
  if (stage === 'improving') {
    return (
      <div className="glass-card fade-in p-7 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-300/70 border-t-blue-600" />
        <h3 className="text-lg font-bold">Improving Your Prompt</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">Refining requirement language for functional test precision.</p>
      </div>
    )
  }

  if (stage === 'generating') {
    return (
      <div className="glass-card fade-in p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Generation</p>
        <h3 className="mt-1 text-lg font-bold">Generating Test Cases</h3>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full w-2/5 animate-pulse rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
        </div>
      </div>
    )
  }

  return <div className="text-sm text-slate-500">Loading...</div>
}

export default LoadingStates
