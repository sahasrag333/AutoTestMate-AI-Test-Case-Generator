import { useState } from 'react'

function Sidebar({ chats, isOpen, onToggle, onLoad, onRename, searchTerm, setSearchTerm }) {
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')

  if (!isOpen) {
    return (
      <button className="btn btn-primary fixed left-3 top-[74px] z-30" type="button" onClick={onToggle}>
        Chats
      </button>
    )
  }

  return (
    <>
      <aside className="fixed inset-y-[57px] left-0 z-30 w-[82vw] max-w-[280px] border-r border-slate-200/70 bg-white/92 p-3 backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-900/92 md:static md:inset-auto md:z-10 md:h-[calc(100vh-57px)] md:w-56 md:max-w-none md:shrink-0 lg:w-60 xl:w-64 2xl:w-64">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wide">Chat History</h2>
          <button className="btn btn-secondary !px-2 !py-2" type="button" onClick={onToggle}>✕</button>
        </div>

        <input className="field mb-3" placeholder="Search by name or prompt" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />

        <div className="space-y-2 overflow-y-auto pb-8 lg:max-h-[calc(100vh-170px)]">
          {!chats.length && <p className="rounded-xl border border-dashed border-slate-300/70 p-3 text-xs text-slate-500 dark:border-slate-700">No chats yet.</p>}

          {chats.map((chat) => (
            <div key={chat.id} className="panel p-2">
              {editingId === chat.id ? (
                <input
                  className="field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onRename(chat.id, name.trim() || chat.name)
                      setEditingId(null)
                    }
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                />
              ) : (
                <button className="block w-full truncate text-left text-sm font-semibold" type="button" onClick={() => onLoad(chat)}>
                  {chat.name}
                </button>
              )}

              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{new Date(chat.createdAt).toLocaleDateString()}</span>
                <span>{chat.testCases?.length || 0} cases</span>
              </div>

              <button
                className="mt-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400"
                type="button"
                onClick={() => {
                  setEditingId(chat.id)
                  setName(chat.name)
                }}
              >
                Rename
              </button>
            </div>
          ))}
        </div>
      </aside>
      <button className="mobile-overlay md:hidden" aria-label="Close sidebar" onClick={onToggle} />
    </>
  )
}

export default Sidebar
