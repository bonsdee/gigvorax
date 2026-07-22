import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Send } from 'lucide-react'
import { getMessageThreads, sendMessage as sendMessageQuery } from '../api/queries'
import { useAuth } from '../context/AuthContext'
import '../css/Messages.css'

export default function Messages() {
  const { user } = useAuth()
  const location = useLocation()
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState(undefined)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    let cancelled = false
    getMessageThreads().then((data) => {
      if (cancelled) return
      // The "Message" button on a performer's profile (PerformerProfile.jsx)
      // already found-or-created the right thread and hands it to us via
      // router state, so we land straight on that conversation instead of
      // whichever one happens to load first.
      const incoming = location.state?.thread
      const list = incoming && !data.some((t) => t.threadId === incoming.threadId) ? [incoming, ...data] : data
      setThreads(list)
      setActiveId(incoming?.threadId ?? data[0]?.threadId)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [location.state])

  const active = threads.find((t) => t.threadId === activeId)

  const sendMessage = async (e) => {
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
    await sendMessageQuery(activeId, draft, user)
  }

  return (
    <div className="messages-page">
      <h1 className="messages-heading">Messages</h1>
      {loading ? (
        <p className="messages-loading">Loading conversations…</p>
      ) : (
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
      )}
    </div>
  )
}
