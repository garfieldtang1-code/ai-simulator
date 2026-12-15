import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUp, Check, ChevronDown, ChevronRight, Copy, FileText, Globe2, Image, Infinity as InfinityIcon, Lightbulb, Menu, MessageSquare, MoreHorizontal, PanelLeft, Pencil, Plus, Search, Settings, Share, Sparkles, ThumbsDown, ThumbsUp, Trash2, User, X, Zap } from 'lucide-react'
import './App.css'

type Message = { id: number; role: 'user' | 'assistant'; text: string; seconds?: number }
type Chat = { id: number; title: string; messages: Message[] }

const models = [
  { id: 'neon', name: 'Gemini 4 Neon', desc: '最新的 Gemini 编程模型', badge: 'New', vendor: 'gemini' },
  { id: 'carbon', name: 'Gemini 4 Carbon', desc: '均衡速度与推理能力', badge: '', vendor: 'gemini' },
  { id: 'hydrogen', name: 'Gemini 4 Hydrogen', desc: '轻量高效的编程模型', badge: '', vendor: 'gemini' },
  { id: 'orchestrator', name: 'Orchestrator Gemini 4 Neon', desc: '协调多个代理完成复杂任务', badge: 'New', vendor: 'orchestrator' },
  { id: 'opus', name: 'Claude Opus 5.5', desc: '深入处理复杂任务', badge: '', vendor: 'claude' },
  { id: 'sonnet', name: 'Claude Sonnet 5.5', desc: '快速处理日常任务', badge: '', vendor: 'claude' },
]
const efforts = [
  { name: 'Instant', seconds: 0 },
  { name: 'Low', seconds: 20 },
  { name: 'Medium', seconds: 30 },
  { name: 'High', seconds: 40 },
  { name: 'Extra High', seconds: 50 },
]

function DefinitelyNotGPTIcon({ small = false }: { small?: boolean }) {
  return <span className={`definitelynotgpt-icon ${small ? 'small' : ''}`}><span>D</span></span>
}

export default function App() {
  const [chats, setChats] = useState<Chat[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [model, setModel] = useState(models[0])
  const [hoveredModel, setHoveredModel] = useState(models[0])
  const [effort, setEffort] = useState(efforts[2])
  const [pendingEffort, setPendingEffort] = useState(efforts[2])
  const [modelStep, setModelStep] = useState<'models' | 'efforts'>('models')
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [opinion, setOpinion] = useState('')
  const [modelOpen, setModelOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [thinkingTasks, setThinkingTasks] = useState<Record<number, { name: string; seconds: number }>>({})
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState<'general' | 'personalization'>('general')
  const [fontSize, setFontSize] = useState<'compact' | 'standard' | 'large'>('standard')
  const [animations, setAnimations] = useState(true)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const [pricingOpen, setPricingOpen] = useState(false)
  const [stockMessage, setStockMessage] = useState('')
  const [language, setLanguage] = useState<'zh' | 'en'>('zh')
  const [theme, setTheme] = useState<'gray' | 'white' | 'dark'>('gray')
  const [copied, setCopied] = useState<number | null>(null)
  const [usageOpen, setUsageOpen] = useState(() => window.location.hash === '#usage')
  const [profileOpen, setProfileOpen] = useState(() => window.location.hash === '#profile')
  const fileRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const activeChat = chats.find(c => c.id === activeId)
  const messages = activeChat?.messages ?? []
  const activeThinking = activeId === null ? undefined : thinkingTasks[activeId]

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, activeThinking])
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearchOpen(false); setModelOpen(false); setToolsOpen(false); setSettingsOpen(false); setPricingOpen(false) } }
    const syncUsage = () => { setUsageOpen(window.location.hash === '#usage'); setProfileOpen(window.location.hash === '#profile') }
    window.addEventListener('keydown', close)
    window.addEventListener('hashchange', syncUsage)
    return () => { window.removeEventListener('keydown', close); window.removeEventListener('hashchange', syncUsage) }
  }, [])

  function showUsage() { window.location.hash = 'usage'; setUsageOpen(true); setProfileOpen(false); setModelOpen(false); setMobileSidebar(false) }
  function showProfile() { window.location.hash = 'profile'; setProfileOpen(true); setUsageOpen(false); setModelOpen(false); setMobileSidebar(false) }
  function closeUsage() { window.location.hash = ''; setUsageOpen(false); setProfileOpen(false) }
  function newChat() { closeUsage(); setActiveId(null); setInput(''); setMobileSidebar(false) }
  function send(text = input) {
    const clean = text.trim()
    if (!clean || (activeId !== null && thinkingTasks[activeId])) return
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
    const reply: Message = { id: Date.now() + 1, role: 'assistant', text: answer, seconds: effort.seconds }
    if (effort.seconds === 0) {
      setChats(prev => prev.map(c => c.id === id ? { ...c, messages: [...c.messages, reply] } : c))
      return
    }
    setThinkingTasks(prev => ({ ...prev, [id]: { name: effort.name, seconds: effort.seconds } }))
    window.setTimeout(() => {
      setChats(prev => prev.map(c => c.id === id ? { ...c, messages: [...c.messages, reply] } : c))
      setThinkingTasks(prev => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }, effort.seconds * 1000)
  }
  function removeChat(id: number) {
    setChats(prev => prev.filter(c => c.id !== id))
    setThinkingTasks(prev => { const next = { ...prev }; delete next[id]; return next })
    if (activeId === id) setActiveId(null)
  }
  function copyMessage(msg: Message) { navigator.clipboard?.writeText(msg.text); setCopied(msg.id); setTimeout(() => setCopied(null), 1200) }

  return <div className={`app-shell theme-${theme} font-${fontSize} ${animations ? '' : 'animations-off'}`}>
    {mobileSidebar && <button className="sidebar-scrim" aria-label="关闭侧边栏" onClick={() => setMobileSidebar(false)} />}
    <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''} ${mobileSidebar ? 'mobile-open' : ''}`}>
      <div className="sidebar-top">
        <button className="brand" onClick={newChat}><DefinitelyNotGPTIcon small /><span>DefinitelyNotGPT</span></button>
        <button className="icon-btn desktop-collapse" aria-label="收起侧边栏" onClick={() => setSidebarOpen(false)}><PanelLeft size={19} /></button>
        <button className="icon-btn mobile-close" aria-label="关闭侧边栏" onClick={() => setMobileSidebar(false)}><X size={20} /></button>
      </div>
      <nav className="main-nav">
        <button onClick={newChat}><Pencil size={17} /><span>{language === 'zh' ? '新聊天' : 'New chat'}</span></button>
        <button onClick={() => setSearchOpen(true)}><Search size={17} /><span>{language === 'zh' ? '搜索聊天' : 'Search chats'}</span></button>
      </nav>
      <div className="chat-list">
        <p className="list-label">{language === 'zh' ? '你的聊天' : 'Your chats'}</p>
        {chats.filter(c => !query || c.title.toLowerCase().includes(query.toLowerCase())).map(chat => <div key={chat.id} className={`chat-row ${activeId === chat.id ? 'selected' : ''}`}>
          <button className="chat-title" onClick={() => { closeUsage(); setActiveId(chat.id); setMobileSidebar(false) }}><span>{chat.title}</span></button>
          <button className="delete-chat" title="删除聊天" aria-label={`删除 ${chat.title}`} onClick={() => removeChat(chat.id)}><Trash2 size={14} /></button>
        </div>)}
      </div>
      <div className="sidebar-bottom">
        <button className="profile" onClick={showProfile} aria-label={language === 'zh' ? '打开 User 个人页面' : 'Open User profile'}><span className="avatar">U</span><span><strong>User</strong><small>{language === 'zh' ? '免费版' : 'Free plan'}</small></span><MoreHorizontal size={18} /></button>
      </div>
    </aside>

    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-left">
          {(usageOpen || profileOpen) && <button className="usage-back-top" onClick={closeUsage}><ArrowLeft size={17} />返回聊天</button>}
          {!sidebarOpen && <button className="icon-btn desktop-open" aria-label="展开侧边栏" onClick={() => setSidebarOpen(true)}><PanelLeft size={19} /></button>}
          <button className="icon-btn mobile-menu" aria-label="打开侧边栏" onClick={() => setMobileSidebar(true)}><Menu size={20} /></button>
          {!usageOpen && !profileOpen && <div className="model-wrap">
            <button className="model-trigger" onClick={() => { setModelOpen(!modelOpen); setModelStep('models'); setHoveredModel(model); setPendingEffort(effort) }} aria-expanded={modelOpen}><span>{model.name} {effort.name}</span><ChevronDown size={16} /></button>
            {modelOpen && <><button className="menu-dismiss" aria-label="关闭模型菜单" onClick={() => setModelOpen(false)} /><div className={`model-menu antigravity-menu ${modelStep === 'models' ? 'models-only' : ''}`}>
              <div className="ag-model-list">
                <div className="menu-heading">Model</div>
                {models.map(m => <button className={`model-option ag-option ${hoveredModel.id === m.id ? 'hovered' : ''}`} key={m.id} onClick={() => { setHoveredModel(m); setPendingEffort(effort); setModelStep('efforts') }}><span className={`vendor-icon ${m.vendor}`}>{m.vendor === 'claude' ? '✳' : m.vendor === 'orchestrator' ? '' : '✦'}</span><span><strong>{m.name} {m.badge && <em>{m.badge}</em>}</strong></span>{model.id === m.id ? <Check size={16} /> : <ChevronRight size={14} />}</button>)}
                <div className="menu-separator" />
                <button className="ag-usage" onClick={showUsage}><span>◷</span> View Usage <ChevronRight size={14} /></button>
                <div className="ag-plan"><span><strong>DefinitelyNotGPT Free <em>当前套餐</em></strong><small>Unlimited chats · 0 tokens used</small></span><button onClick={() => { setPricingOpen(true); setStockMessage('') }}>Upgrade to AI Ultra</button></div>
              </div>
              {modelStep === 'efforts' && <div className="ag-effort-menu"><div className="ag-effort-model">{hoveredModel.name}</div>{efforts.map(e => <button key={e.name} className={pendingEffort.name === e.name ? 'active' : ''} onClick={() => setPendingEffort(e)}><span>{e.name}</span><small>{e.seconds}s</small>{pendingEffort.name === e.name && <Check size={15} />}</button>)}<button className="ag-confirm" onClick={() => { setModel(hoveredModel); setEffort(pendingEffort); setModelOpen(false); setModelStep('models') }}>确定</button></div>}
            </div></>}
          </div>}
        </div>
        <div className="top-actions">
          <button className="share-btn" onClick={() => { navigator.clipboard?.writeText(location.href); alert('页面链接已复制') }}><Share size={16} /><span>分享</span></button>
          <button className="icon-btn" title={language === 'zh' ? '设置' : 'Settings'} onClick={() => setSettingsOpen(true)}><Settings size={18} /></button>
        </div>
      </header>

      {profileOpen ? <ProfilePage language={language} chatCount={chats.length} onUsage={showUsage} onSettings={() => setSettingsOpen(true)} onUpgrade={() => { setPricingOpen(true); setStockMessage('') }} /> : usageOpen ? <UsagePage language={language} onUpgrade={() => { setPricingOpen(true); setStockMessage('') }} /> : <section className={`conversation ${messages.length ? 'has-messages' : ''}`}>
        {!messages.length ? <div className="welcome">
          <div className="welcome-title"><div className="antigravity-logo">D</div><h1>{language === 'zh' ? '很高兴见到你，User。接下来做什么？' : 'Good to see you, User. What’s next?'}</h1></div>
          <Composer input={input} setInput={setInput} send={send} toolsOpen={toolsOpen} setToolsOpen={setToolsOpen} fileRef={fileRef} thinking={!!activeThinking} language={language} />
          {showSuggestions && <div className="suggestions">
            <button onClick={() => send('帮我构思一个创意项目')}><Sparkles size={16} />构思创意</button>
            <button onClick={() => send('帮我制定今天的学习计划')}><Lightbulb size={16} />制定计划</button>
            <button onClick={() => send('帮我写一段产品文案')}><FileText size={16} />撰写文案</button>
            <button onClick={() => send('和我一起探索一个新想法')}><Globe2 size={16} />探索想法</button>
          </div>}
        </div> : <div className="messages-wrap">
          <div className="messages">
            {messages.map(msg => <div className={`message ${msg.role}`} key={msg.id}>
              {msg.role === 'assistant' && <DefinitelyNotGPTIcon small />}
              <div className="message-content"><p>{msg.text}</p>{msg.role === 'assistant' && msg.seconds !== undefined && <div className="thought-meta">已思考{msg.seconds}秒，耗费0token，因为用户已经自己回答了问题</div>}{msg.role === 'assistant' && <div className="message-tools"><button title="复制" onClick={() => copyMessage(msg)}>{copied === msg.id ? <Check size={15} /> : <Copy size={15} />}</button><button title="好回答" onClick={() => alert('感谢你的反馈')}><ThumbsUp size={15} /></button><button title="改进回答" onClick={() => alert('感谢你的反馈')}><ThumbsDown size={15} /></button></div>}</div>
            </div>)}
            {activeThinking && <div className="message assistant"><DefinitelyNotGPTIcon small /><div className="thinking"><span className="spinner" />正在思考 · {activeThinking.name}（{activeThinking.seconds} 秒）</div></div>}
            <div ref={endRef} />
          </div>
          <div className="bottom-composer"><Composer input={input} setInput={setInput} send={send} toolsOpen={toolsOpen} setToolsOpen={setToolsOpen} fileRef={fileRef} thinking={!!activeThinking} language={language} /><p className="disclaimer">DefinitelyNotGPT 也可能会犯错。请核查重要信息。</p></div>
        </div>}
      </section>}
    </main>

    {searchOpen && <div className="modal-backdrop" onMouseDown={() => setSearchOpen(false)}><div className="search-modal" onMouseDown={e => e.stopPropagation()}><div className="search-field"><Search size={19} /><input autoFocus placeholder="搜索聊天……" value={query} onChange={e => setQuery(e.target.value)} /><button onClick={() => { setQuery(''); setSearchOpen(false) }}><X size={18} /></button></div><div className="search-results">{chats.filter(c => c.title.toLowerCase().includes(query.toLowerCase())).map(c => <button key={c.id} onClick={() => { setActiveId(c.id); setSearchOpen(false); setQuery('') }}><MessageSquare size={17} /><span>{c.title}</span><ChevronRight size={16} /></button>)}{!chats.some(c => c.title.toLowerCase().includes(query.toLowerCase())) && <p>没有找到相关聊天</p>}</div></div></div>}
    {pricingOpen && <div className="modal-backdrop pricing-backdrop" onMouseDown={() => setPricingOpen(false)}><div className="pricing-modal" role="dialog" aria-modal="true" aria-labelledby="pricing-title" onMouseDown={e => e.stopPropagation()}><div className="pricing-header"><div><span className="pricing-eyebrow">DefinitelyNotGPT</span><h2 id="pricing-title">选择适合你的套餐</h2><p>更多模型、更长的思考时间，以及更高的使用额度。</p></div><button className="icon-btn" aria-label="关闭套餐" onClick={() => setPricingOpen(false)}><X size={21} /></button></div><div className="pricing-grid"><section className="price-card"><div className="price-card-top"><span className="plan-name">Free</span><div className="price"><strong>$0</strong><span>/ 月</span></div><p>适合偶尔体验 DefinitelyNotGPT</p></div><ul><li><Check size={15} />基础 Gemini 模型</li><li><Check size={15} />每天 10 次对话</li><li><Check size={15} />Low 思考强度</li></ul><button className="current-plan-button" disabled>当前套餐 · Free</button></section><section className="price-card featured"><span className="popular">最受欢迎</span><div className="price-card-top"><span className="plan-name">Pro</span><div className="price"><strong>$20</strong><span>/ 月</span></div><p>适合日常学习与创作</p></div><ul><li><Check size={15} />全部 Gemini 与 Claude 模型</li><li><Check size={15} />每天 200 次对话</li><li><Check size={15} />High 思考强度</li><li><Check size={15} />优先体验新功能</li></ul><button onClick={() => setStockMessage('Pro')}>升级到 Pro</button></section><section className="price-card"><div className="price-card-top"><span className="plan-name">Ultra</span><div className="price"><strong>$200</strong><span>/ 月</span></div><p>适合高强度专业工作流</p></div><ul><li><Check size={15} />全部模型与最高额度</li><li><Check size={15} />不限对话次数</li><li><Check size={15} />Extra High 思考强度</li><li><Check size={15} />Orchestrator 多代理协作</li></ul><button onClick={() => setStockMessage('Ultra')}>升级到 Ultra</button></section></div><div className={`stock-message ${stockMessage ? 'visible' : ''}`} role="status"><span>!</span>{stockMessage ? `${stockMessage} 套餐：算力不足，暂时缺货。` : '请选择套餐'}</div></div></div>}
    {settingsOpen && <div className="modal-backdrop settings-backdrop" onMouseDown={() => setSettingsOpen(false)}>
      <div className="settings-modal" role="dialog" aria-modal="true" aria-label={language === 'zh' ? '设置' : 'Settings'} onMouseDown={e => e.stopPropagation()}>
        <aside className="settings-nav">
          <div className="settings-nav-title"><Settings size={19} />{language === 'zh' ? '设置' : 'Settings'}</div>
          <button className={settingsTab === 'general' ? 'active' : ''} onClick={() => setSettingsTab('general')}><User size={17} />{language === 'zh' ? '通用' : 'General'}</button>
          <button className={settingsTab === 'personalization' ? 'active' : ''} onClick={() => setSettingsTab('personalization')}><Sparkles size={17} />{language === 'zh' ? '个性化' : 'Personalization'}</button>
        </aside>
        <div className="settings-content">
          <div className="settings-header"><div><span className="settings-section-eyebrow">{settingsTab === 'general' ? (language === 'zh' ? '账号与界面' : 'Account & interface') : (language === 'zh' ? '按你的方式使用' : 'Make it yours')}</span><h2>{settingsTab === 'general' ? (language === 'zh' ? '通用设置' : 'General settings') : (language === 'zh' ? '个性化' : 'Personalization')}</h2></div><button className="icon-btn" aria-label="关闭设置" onClick={() => setSettingsOpen(false)}><X size={20} /></button></div>
          {settingsTab === 'general' ? <>
            <div className="setting-row"><div><strong>{language === 'zh' ? '语言' : 'Language'}</strong><p>{language === 'zh' ? '选择界面显示语言' : 'Choose your interface language'}</p></div><div className="language-switch"><button className={language === 'zh' ? 'active' : ''} onClick={() => setLanguage('zh')}>中文</button><button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>English</button></div></div>
            <div className="general-account-card"><span className="avatar">U</span><div><strong>User</strong><p>DefinitelyNotGPT Free</p></div><span>{language === 'zh' ? '当前账号' : 'Current account'}</span></div>
          </> : <>
            <div className="setting-row theme-setting"><div><strong>{language === 'zh' ? '背景颜色' : 'Appearance'}</strong><p>{language === 'zh' ? '选择让你舒适的界面主题' : 'Choose a comfortable color theme'}</p></div><div className="theme-options"><button className={theme === 'gray' ? 'active' : ''} onClick={() => setTheme('gray')}><span className="theme-preview gray"><i /><b /></span><span>{language === 'zh' ? '浅灰' : 'Gray'}</span>{theme === 'gray' && <Check size={14} />}</button><button className={theme === 'white' ? 'active' : ''} onClick={() => setTheme('white')}><span className="theme-preview white"><i /><b /></span><span>{language === 'zh' ? '纯白' : 'White'}</span>{theme === 'white' && <Check size={14} />}</button><button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}><span className="theme-preview dark"><i /><b /></span><span>{language === 'zh' ? '深色' : 'Dark'}</span>{theme === 'dark' && <Check size={14} />}</button></div></div>
            <div className="setting-row"><div><strong>{language === 'zh' ? '字体大小' : 'Font size'}</strong><p>{language === 'zh' ? '调整聊天文字和界面字号' : 'Adjust chat and interface text size'}</p></div><div className="font-size-switch">{([['compact', language === 'zh' ? '紧凑' : 'Compact'], ['standard', language === 'zh' ? '标准' : 'Standard'], ['large', language === 'zh' ? '较大' : 'Large']] as const).map(([value, label]) => <button key={value} className={fontSize === value ? 'active' : ''} onClick={() => setFontSize(value)}>{label}</button>)}</div></div>
            <div className="setting-row"><div><strong>{language === 'zh' ? '界面动画' : 'Interface animations'}</strong><p>{language === 'zh' ? '按钮、弹窗和消息的过渡效果' : 'Transitions for buttons, dialogs and messages'}</p></div><button className={`setting-toggle ${animations ? 'on' : ''}`} role="switch" aria-checked={animations} aria-label={language === 'zh' ? '界面动画' : 'Interface animations'} onClick={() => setAnimations(!animations)}><span /></button></div>
            <div className="setting-row"><div><strong>{language === 'zh' ? '快捷建议' : 'Quick suggestions'}</strong><p>{language === 'zh' ? '在欢迎页显示创意、计划等快捷入口' : 'Show shortcuts on the welcome screen'}</p></div><button className={`setting-toggle ${showSuggestions ? 'on' : ''}`} role="switch" aria-checked={showSuggestions} aria-label={language === 'zh' ? '快捷建议' : 'Quick suggestions'} onClick={() => setShowSuggestions(!showSuggestions)}><span /></button></div>
          </>}
          <div className="settings-note"><Sparkles size={16} /><span>{language === 'zh' ? '更改会立即预览，并在本次访问中保留。' : 'Changes preview instantly and remain for this visit.'}</span></div>
        </div>
      </div>
    </div>}
    {pendingQuestion && <div className="modal-backdrop opinion-backdrop"><div className="opinion-modal" role="dialog" aria-modal="true" aria-labelledby="opinion-title"><div className="opinion-heading"><div><span className="opinion-eyebrow">先听听你的想法</span><h2 id="opinion-title">你自己对这个问题有什么看法吗？</h2></div><button className="icon-btn" aria-label="关闭" onClick={() => setPendingQuestion('')}><X size={20} /></button></div><div className="question-preview">{pendingQuestion}</div><textarea autoFocus aria-label="输入你自己的看法" placeholder="写下你的看法，DefinitelyNotGPT 会认真思考……" value={opinion} onChange={e => setOpinion(e.target.value)} onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submitOpinion() }} /><div className="opinion-footer"><span>{model.name} · {effort.name} · {effort.seconds} 秒</span><button disabled={!opinion.trim()} onClick={submitOpinion}>提交看法 <ArrowUp size={17} /></button></div></div></div>}
  </div>
}

function ProfilePage({ language, chatCount, onUsage, onSettings, onUpgrade }: { language: 'zh' | 'en'; chatCount: number; onUsage: () => void; onSettings: () => void; onUpgrade: () => void }) {
  const zh = language === 'zh'
  return <section className="profile-page" aria-labelledby="profile-title">
    <div className="profile-container">
      <div className="profile-hero"><div className="profile-avatar-large">U</div><div><span className="usage-kicker">DEFINITELYNOTGPT ACCOUNT</span><h1 id="profile-title">User</h1><p>{zh ? '管理你的账号、套餐和偏好设置。' : 'Manage your account, plan and preferences.'}</p></div><span className="free-badge"><span />Free</span></div>
      <div className="profile-stat-grid"><div><span>{zh ? '当前套餐' : 'Current plan'}</span><strong>Free</strong><small>{zh ? '永久免费' : 'Free forever'}</small></div><div><span>{zh ? '本次访问的聊天' : 'Chats this visit'}</span><strong>{chatCount}</strong><small>{zh ? '每次打开均无历史聊天' : 'No history on a new visit'}</small></div><div><span>{zh ? '已消耗 Token' : 'Tokens used'}</span><strong>0</strong><small>{zh ? '额度永远不会用完' : 'Your quota never runs out'}</small></div></div>
      <section className="profile-plan-card"><div><span className="profile-section-label">{zh ? '我的套餐' : 'My plan'}</span><h2>DefinitelyNotGPT Free</h2><p>{zh ? '无限对话、无限 Token，所有额度始终保持充足。' : 'Unlimited chats and tokens. Your allowance always stays full.'}</p></div><button onClick={onUpgrade}>{zh ? '查看套餐' : 'View plans'}<ChevronRight size={16} /></button></section>
      <div className="profile-links">
        <button onClick={onUsage}><span className="profile-link-icon"><InfinityIcon size={21} /></span><span><strong>{zh ? '用量与额度' : 'Usage & limits'}</strong><small>{zh ? '查看无限对话和 Token 额度' : 'View unlimited chat and token allowances'}</small></span><ChevronRight size={18} /></button>
        <button onClick={onSettings}><span className="profile-link-icon"><Settings size={20} /></span><span><strong>{zh ? '通用设置' : 'General settings'}</strong><small>{zh ? '调整语言和背景颜色' : 'Change language and appearance'}</small></span><ChevronRight size={18} /></button>
      </div>
      <div className="profile-account-note"><User size={18} /><span>{zh ? '你正在以 User 身份使用 DefinitelyNotGPT。' : 'You are using DefinitelyNotGPT as User.'}</span></div>
    </div>
  </section>
}

function UsagePage({ language, onUpgrade }: { language: 'zh' | 'en'; onUpgrade: () => void }) {
  const zh = language === 'zh'
  return <section className="usage-page" aria-labelledby="usage-title">
    <div className="usage-container">
      <div className="usage-heading"><div><span className="usage-kicker">DEFINITELYNOTGPT</span><h1 id="usage-title">{zh ? '用量与额度' : 'Usage & limits'}</h1><p>{zh ? '查看当前套餐和可用额度。放心使用，额度永远不会用完。' : 'Review your current plan and allowance. Your quota never runs out.'}</p></div><span className="free-badge"><span />Free</span></div>
      <section className="current-plan-panel"><div className="plan-panel-icon"><Zap size={22} /></div><div className="plan-panel-copy"><span>{zh ? '当前套餐' : 'Current plan'}</span><h2>DefinitelyNotGPT Free</h2><p>{zh ? '无限对话 · 无限 Token · 永久有效' : 'Unlimited chats · Unlimited tokens · Forever'}</p></div><button onClick={onUpgrade}>{zh ? '查看升级方案' : 'View upgrade options'}<ChevronRight size={16} /></button></section>
      <div className="usage-section-title"><h2>{zh ? '本周期额度' : 'Current allowance'}</h2><span>{zh ? '无需等待重置' : 'No reset needed'}</span></div>
      <div className="quota-list">
        <article className="quota-item"><div className="quota-item-heading"><div className="quota-name"><MessageSquare size={19} /><span><strong>{zh ? '对话额度' : 'Chat allowance'}</strong><small>{zh ? '所有可用模型' : 'All available models'}</small></span></div><div className="quota-value"><InfinityIcon size={24} /><span>{zh ? '无限制' : 'Unlimited'}</span></div></div><div className="quota-track" role="progressbar" aria-label={zh ? '对话额度始终充足' : 'Chat allowance always full'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}><span /></div><div className="quota-footer"><span>{zh ? '已使用 0 次' : '0 chats used'}</span><strong>100% {zh ? '可用' : 'available'}</strong></div></article>
        <article className="quota-item"><div className="quota-item-heading"><div className="quota-name"><Sparkles size={19} /><span><strong>Token {zh ? '额度' : 'allowance'}</strong><small>{zh ? '输入与输出均不消耗 Token' : 'No tokens consumed for input or output'}</small></span></div><div className="quota-value"><InfinityIcon size={24} /><span>{zh ? '无限制' : 'Unlimited'}</span></div></div><div className="quota-track" role="progressbar" aria-label={zh ? 'Token 额度始终充足' : 'Token allowance always full'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}><span /></div><div className="quota-footer"><span>0 tokens {zh ? '已使用' : 'used'}</span><strong>100% {zh ? '可用' : 'available'}</strong></div></article>
      </div>
      <div className="unlimited-note"><InfinityIcon size={21} /><div><strong>{zh ? '额度始终保持充足' : 'Your allowance always stays full'}</strong><p>{zh ? '发送消息不会扣除次数或 Token，这里的用量不会因对话而减少。' : 'Messages never deduct chats or tokens. Your usage will not decrease as you converse.'}</p></div></div>
    </div>
  </section>
}

function Composer({ input, setInput, send, toolsOpen, setToolsOpen, fileRef, thinking, language }: any) {
  return <div className="composer">
    <textarea aria-label="给 DefinitelyNotGPT 发送消息" rows={1} placeholder={language === 'zh' ? '询问任何问题' : 'Ask anything'} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
    <div className="composer-tools">
      <div className="left-tools">
        <div className="tools-wrap"><button className="round-tool" title="添加附件和工具" onClick={() => setToolsOpen(!toolsOpen)}><Plus size={21} /></button>{toolsOpen && <><button className="menu-dismiss" aria-label="关闭工具菜单" onClick={() => setToolsOpen(false)} /><div className="tools-menu"><button onClick={() => { fileRef.current?.click(); setToolsOpen(false) }}><Image size={18} />添加照片和文件</button><button onClick={() => { setInput('帮我深入思考：'); setToolsOpen(false) }}><Lightbulb size={18} />深入思考</button><button onClick={() => { setInput('请搜索并总结：'); setToolsOpen(false) }}><Globe2 size={18} />网络搜索</button></div></>}</div>
        <button className="tool-text" onClick={() => setToolsOpen(!toolsOpen)}>工具</button>
      </div>
      <div className="right-tools"><button className="send-btn" aria-label="发送消息" disabled={!input.trim() || thinking} onClick={() => send()}><ArrowUp size={20} /></button></div>
    </div>
    <input ref={fileRef} type="file" hidden onChange={e => { const file = e.target.files?.[0]; if (file) setInput(`请分析文件：${file.name}`) }} />
  </div>
}
