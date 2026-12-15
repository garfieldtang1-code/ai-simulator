import { useEffect, useRef, useState } from 'react'
import { ArrowUp, AudioLines, Check, ChevronDown, ChevronRight, Copy, FileText, Globe2, Image, Lightbulb, Menu, MessageSquare, MoreHorizontal, PanelLeft, Pencil, Plus, Search, Settings, Share, Sparkles, ThumbsDown, ThumbsUp, Trash2, X } from 'lucide-react'
import './App.css'

type Message = { id: number; role: 'user' | 'assistant'; text: string; seconds?: number }
type Chat = { id: number; title: string; messages: Message[] }

const starterChats: Chat[] = [
  { id: 1, title: 'AI 模拟器产品构想', messages: [] },
  { id: 2, title: 'JazzTown 官网设计', messages: [] },
  { id: 3, title: '周末学习计划', messages: [] },
]
const models = [
  { id: '5.2', name: 'HumanGPT 5.2', desc: '适用于日常任务', badge: '' },
  { id: '5.2-thinking', name: 'HumanGPT 5.2 Thinking', desc: '更难的问题，更深入的思考', badge: 'PRO' },
  { id: '5.2-pro', name: 'HumanGPT 5.2 Pro', desc: '研究与复杂任务的最佳选择', badge: 'PRO' },
]
const efforts = [
  { name: '极速', seconds: 10 },
  { name: '轻量', seconds: 20 },
  { name: '标准', seconds: 30 },
  { name: '深度', seconds: 40 },
  { name: '极深', seconds: 50 },
]

function HumanIcon({ small = false }: { small?: boolean }) {
  return <span className={`human-icon ${small ? 'small' : ''}`}><span>H</span></span>
}

export default function App() {
  const [chats, setChats] = useState<Chat[]>(starterChats)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [model, setModel] = useState(models[0])
  const [effort, setEffort] = useState(efforts[2])
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [opinion, setOpinion] = useState('')
  const [modelOpen, setModelOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [thinking, setThinking] = useState(false)
  const [voice, setVoice] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const activeChat = chats.find(c => c.id === activeId)
  const messages = activeChat?.messages ?? []

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, thinking])
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearchOpen(false); setModelOpen(false); setToolsOpen(false); setVoice(false) } }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  function newChat() { setActiveId(null); setInput(''); setMobileSidebar(false) }
  function send(text = input) {
    const clean = text.trim()
    if (!clean || thinking) return
    setPendingQuestion(clean)
    setOpinion('')
    setInput('')
  }
  function submitOpinion() {
    if (!opinion.trim()) return
    const id = activeId ?? Date.now()
    const userMessage: Message = { id: Date.now(), role: 'user', text: pendingQuestion }
    const answer = opinion
    setPendingQuestion('')
    setChats(prev => activeId === null
      ? [{ id, title: pendingQuestion.slice(0, 28), messages: [userMessage] }, ...prev]
      : prev.map(c => c.id === id ? { ...c, messages: [...c.messages, userMessage] } : c))
    setActiveId(id)
    setThinking(true)
    window.setTimeout(() => {
      const reply: Message = { id: Date.now() + 1, role: 'assistant', text: answer, seconds: effort.seconds }
      setChats(prev => prev.map(c => c.id === id ? { ...c, messages: [...c.messages, reply] } : c))
      setThinking(false)
    }, effort.seconds * 1000)
  }
  function removeChat(id: number) { setChats(prev => prev.filter(c => c.id !== id)); if (activeId === id) setActiveId(null) }
  function copyMessage(msg: Message) { navigator.clipboard?.writeText(msg.text); setCopied(msg.id); setTimeout(() => setCopied(null), 1200) }

  return <div className="app-shell">
    {mobileSidebar && <button className="sidebar-scrim" aria-label="关闭侧边栏" onClick={() => setMobileSidebar(false)} />}
    <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''} ${mobileSidebar ? 'mobile-open' : ''}`}>
      <div className="sidebar-top">
        <button className="brand" onClick={newChat}><HumanIcon small /><span>HumanGPT</span></button>
        <button className="icon-btn desktop-collapse" aria-label="收起侧边栏" onClick={() => setSidebarOpen(false)}><PanelLeft size={19} /></button>
        <button className="icon-btn mobile-close" aria-label="关闭侧边栏" onClick={() => setMobileSidebar(false)}><X size={20} /></button>
      </div>
      <nav className="main-nav">
        <button onClick={newChat}><Pencil size={17} /><span>新聊天</span></button>
        <button onClick={() => setSearchOpen(true)}><Search size={17} /><span>搜索聊天</span></button>
      </nav>
      <div className="chat-list">
        <p className="list-label">你的聊天</p>
        {chats.filter(c => !query || c.title.toLowerCase().includes(query.toLowerCase())).map(chat => <div key={chat.id} className={`chat-row ${activeId === chat.id ? 'selected' : ''}`}>
          <button className="chat-title" onClick={() => { setActiveId(chat.id); setMobileSidebar(false) }}><span>{chat.title}</span></button>
          <button className="delete-chat" title="删除聊天" aria-label={`删除 ${chat.title}`} onClick={() => removeChat(chat.id)}><Trash2 size={14} /></button>
        </div>)}
      </div>
      <div className="sidebar-bottom">
        <button className="profile" onClick={() => alert('个人设置将在后续版本开放。')}><span className="avatar">G</span><span><strong>Garfield</strong><small>免费版</small></span><MoreHorizontal size={18} /></button>
      </div>
    </aside>

    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-left">
          {!sidebarOpen && <button className="icon-btn desktop-open" aria-label="展开侧边栏" onClick={() => setSidebarOpen(true)}><PanelLeft size={19} /></button>}
          <button className="icon-btn mobile-menu" aria-label="打开侧边栏" onClick={() => setMobileSidebar(true)}><Menu size={20} /></button>
          <div className="model-wrap">
            <button className="model-trigger" onClick={() => setModelOpen(!modelOpen)} aria-expanded={modelOpen}><span>{model.name}</span><ChevronDown size={16} /></button>
            {modelOpen && <><button className="menu-dismiss" aria-label="关闭模型菜单" onClick={() => setModelOpen(false)} /><div className="model-menu">
              <div className="menu-heading">模型</div>
              {models.map(m => <button className="model-option" key={m.id} onClick={() => setModel(m)}><HumanIcon small /><span><strong>{m.name} {m.badge && <em>{m.badge}</em>}</strong><small>{m.desc}</small></span>{model.id === m.id && <Check size={17} />}</button>)}
              <div className="menu-separator" />
              <div className="effort-label">思考强度 <span>{effort.seconds} 秒</span></div>
              <div className="effort-row">{efforts.map(e => <button key={e.name} title={`思考 ${e.seconds} 秒`} className={effort.name === e.name ? 'active' : ''} onClick={() => setEffort(e)}>{e.name}</button>)}</div>
            </div></>}
          </div>
        </div>
        <div className="top-actions">
          <button className="share-btn" onClick={() => { navigator.clipboard?.writeText(location.href); alert('页面链接已复制') }}><Share size={16} /><span>分享</span></button>
          <button className="icon-btn" title="设置" onClick={() => alert('设置将在后续版本开放。')}><Settings size={18} /></button>
        </div>
      </header>

      <section className={`conversation ${messages.length ? 'has-messages' : ''}`}>
        {!messages.length ? <div className="welcome">
          <div className="welcome-title"><HumanIcon /><h1>有什么可以帮忙的？</h1></div>
          <Composer input={input} setInput={setInput} send={send} toolsOpen={toolsOpen} setToolsOpen={setToolsOpen} fileRef={fileRef} voice={voice} setVoice={setVoice} thinking={thinking} />
          <div className="suggestions">
            <button onClick={() => send('帮我构思一个创意项目')}><Sparkles size={16} />构思创意</button>
            <button onClick={() => send('帮我制定今天的学习计划')}><Lightbulb size={16} />制定计划</button>
            <button onClick={() => send('帮我写一段产品文案')}><FileText size={16} />撰写文案</button>
            <button onClick={() => send('和我一起探索一个新想法')}><Globe2 size={16} />探索想法</button>
          </div>
        </div> : <div className="messages-wrap">
          <div className="messages">
            {messages.map(msg => <div className={`message ${msg.role}`} key={msg.id}>
              {msg.role === 'assistant' && <HumanIcon small />}
              <div className="message-content"><p>{msg.text}</p>{msg.role === 'assistant' && msg.seconds !== undefined && <div className="thought-meta">已思考{msg.seconds}秒，耗费0token</div>}{msg.role === 'assistant' && <div className="message-tools"><button title="复制" onClick={() => copyMessage(msg)}>{copied === msg.id ? <Check size={15} /> : <Copy size={15} />}</button><button title="好回答" onClick={() => alert('感谢你的反馈')}><ThumbsUp size={15} /></button><button title="改进回答" onClick={() => alert('感谢你的反馈')}><ThumbsDown size={15} /></button></div>}</div>
            </div>)}
            {thinking && <div className="message assistant"><HumanIcon small /><div className="thinking"><span className="spinner" />正在思考 · {effort.name}（{effort.seconds} 秒）</div></div>}
            <div ref={endRef} />
          </div>
          <div className="bottom-composer"><Composer input={input} setInput={setInput} send={send} toolsOpen={toolsOpen} setToolsOpen={setToolsOpen} fileRef={fileRef} voice={voice} setVoice={setVoice} thinking={thinking} /><p className="disclaimer">HumanGPT 也可能会犯错。请核查重要信息。</p></div>
        </div>}
      </section>
    </main>

    {searchOpen && <div className="modal-backdrop" onMouseDown={() => setSearchOpen(false)}><div className="search-modal" onMouseDown={e => e.stopPropagation()}><div className="search-field"><Search size={19} /><input autoFocus placeholder="搜索聊天……" value={query} onChange={e => setQuery(e.target.value)} /><button onClick={() => { setQuery(''); setSearchOpen(false) }}><X size={18} /></button></div><div className="search-results">{chats.filter(c => c.title.toLowerCase().includes(query.toLowerCase())).map(c => <button key={c.id} onClick={() => { setActiveId(c.id); setSearchOpen(false); setQuery('') }}><MessageSquare size={17} /><span>{c.title}</span><ChevronRight size={16} /></button>)}{!chats.some(c => c.title.toLowerCase().includes(query.toLowerCase())) && <p>没有找到相关聊天</p>}</div></div></div>}
    {pendingQuestion && <div className="modal-backdrop opinion-backdrop"><div className="opinion-modal" role="dialog" aria-modal="true" aria-labelledby="opinion-title"><div className="opinion-heading"><div><span className="opinion-eyebrow">先听听你的想法</span><h2 id="opinion-title">你自己对这个问题有什么看法吗？</h2></div><button className="icon-btn" aria-label="关闭" onClick={() => setPendingQuestion('')}><X size={20} /></button></div><div className="question-preview">{pendingQuestion}</div><textarea autoFocus aria-label="输入你自己的看法" placeholder="写下你的看法，HumanGPT 会认真思考……" value={opinion} onChange={e => setOpinion(e.target.value)} onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submitOpinion() }} /><div className="opinion-footer"><span>{model.name} · {effort.name} · {effort.seconds} 秒</span><button disabled={!opinion.trim()} onClick={submitOpinion}>提交看法 <ArrowUp size={17} /></button></div></div></div>}
    {voice && <div className="voice-overlay"><button className="voice-close" onClick={() => setVoice(false)}><X size={22} /></button><div className="voice-orb"><AudioLines size={38} /></div><h2>正在聆听</h2><p>语音模式界面演示</p><button className="end-voice" onClick={() => setVoice(false)}>结束</button></div>}
  </div>
}

function Composer({ input, setInput, send, toolsOpen, setToolsOpen, fileRef, voice, setVoice, thinking }: any) {
  return <div className="composer">
    <textarea aria-label="给 HumanGPT 发送消息" rows={1} placeholder="询问任何问题" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
    <div className="composer-tools">
      <div className="left-tools">
        <div className="tools-wrap"><button className="round-tool" title="添加附件和工具" onClick={() => setToolsOpen(!toolsOpen)}><Plus size={21} /></button>{toolsOpen && <><button className="menu-dismiss" aria-label="关闭工具菜单" onClick={() => setToolsOpen(false)} /><div className="tools-menu"><button onClick={() => { fileRef.current?.click(); setToolsOpen(false) }}><Image size={18} />添加照片和文件</button><button onClick={() => { setInput('帮我深入思考：'); setToolsOpen(false) }}><Lightbulb size={18} />深入思考</button><button onClick={() => { setInput('请搜索并总结：'); setToolsOpen(false) }}><Globe2 size={18} />网络搜索</button></div></>}</div>
        <button className="tool-text" onClick={() => setToolsOpen(!toolsOpen)}>工具</button>
      </div>
      <div className="right-tools"><button className={`round-tool voice-button ${voice ? 'active' : ''}`} title="语音模式" onClick={() => setVoice(true)}><AudioLines size={20} /></button><button className="send-btn" aria-label="发送消息" disabled={!input.trim() || thinking} onClick={() => send()}><ArrowUp size={20} /></button></div>
    </div>
    <input ref={fileRef} type="file" hidden onChange={e => { const file = e.target.files?.[0]; if (file) setInput(`请分析文件：${file.name}`) }} />
  </div>
}
