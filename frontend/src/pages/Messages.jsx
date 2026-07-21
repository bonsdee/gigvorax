import { useState } from 'react'
import { Send } from 'lucide-react'
import { messages as initialThreads } from '../api/mockData'
import '../css/Messages.css'

export default function Messages() {
  const [threads, setThreads] = useState(initialThreads)
  const [activeId, setActiveId] = useState(initialThreads[0]?.threadId)
  const [draft, setDraft] = useState('')

  const active = threads.find((t) => t.threadId === activeId)

  const sendMessage = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    setThreads((prev) =>
      prev.map((t) =>
        t.threadId === activeId
          ? { ...t, lastMessage: draft, history: [...t.history, { from: 'me', text: draft, at: new Date().toISOString() }] }
          : t
      )
    )
    setDraft('')
  }

  return (
    <div className="messages-page">
      <h1 className="messages-heading">Messages</h1>
      <div className="messages-panel" style={{ minHeight: 480 }}>
        <div className="messages-thread-list">
          {threads.map((t) => (
            <button
              key={t.threadId}
              onClick={() => setActiveId(t.threadId)}
              className={`messages-thread-item ${
                activeId === t.threadId ? 'messages-thread-item-active' : ''
              }`}
            >
              <img src={t.withAvatar} alt={t.withName} className="messages-thread-avatar" />
              <div className="messages-thread-info">
                <div className="messages-thread-row">
                  <p className="messages-thread-name">{t.withName}</p>
                  {t.unread > 0 && (
                    <span className="messages-unread-badge">{t.unread}</span>
                  )}
                </div>
                <p className="messages-thread-preview">{t.lastMessage}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="messages-chat-panel">
          {active ? (
            <>
              <div className="messages-chat-header">
                <img src={active.withAvatar} alt={active.withName} className="messages-chat-avatar" />
                <p className="messages-chat-name">{active.withName}</p>
              </div>
              <div className="messages-chat-body">
                {active.history.map((m, i) => (
                  <div key={i} className={`messages-bubble-row ${m.from === 'me' ? 'messages-bubble-row-me' : 'messages-bubble-row-them'}`}>
                    <div
                      className={`messages-bubble ${
                        m.from === 'me' ? 'messages-bubble-me' : 'messages-bubble-them'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendMessage} className="messages-composer">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message..."
                  className="messages-composer-input"
                />
                <button type="submit" className="messages-composer-send">
                  <Send size={16} />
                </button>
              </form>
            </>
          ) : (
            <div className="messages-empty-state">Select a conversation</div>
          )}
        </div>
      </div>
    </div>
  )
}
