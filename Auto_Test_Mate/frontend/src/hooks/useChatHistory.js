import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'chatHistory'

export function useChatHistory() {
  const [chatHistory, setChatHistory] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      setChatHistory(raw ? JSON.parse(raw) : [])
    } catch {
      setChatHistory([])
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory))
  }, [chatHistory])

  const addChat = (chat) => {
    setChatHistory((prev) => [chat, ...prev])
  }

  const updateChatName = (chatId, newName) => {
    setChatHistory((prev) => prev.map((chat) => (chat.id === chatId ? { ...chat, name: newName } : chat)))
  }

  const filteredChats = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return chatHistory
    return chatHistory.filter((chat) => {
      const haystack = `${chat.name || ''} ${chat.prompt || ''} ${chat.improvedPrompt || ''}`.toLowerCase()
      return haystack.includes(term)
    })
  }, [chatHistory, searchTerm])

  const loadChatFromHistory = (chat) => chat

  return {
    chatHistory,
    setChatHistory,
    addChat,
    updateChatName,
    filteredChats,
    searchTerm,
    setSearchTerm,
    loadChatFromHistory,
  }
}
