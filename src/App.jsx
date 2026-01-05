/* eslint-disable react/no-unknown-property */
import { useState, useRef, useEffect } from 'react'
import './index.css'

function App() {
    const [tabs, setTabs] = useState([{ id: 1, url: 'https://www.google.com', title: 'New Tab' }])
    const [activeTabId, setActiveTabId] = useState(1)
    const [urlInput, setUrlInput] = useState('https://www.google.com')

    const webviewRefs = useRef({})

    // Sync Input with Active Tab URL
    useEffect(() => {
        const activeTab = tabs.find(t => t.id === activeTabId)
        if (activeTab) {
            setUrlInput(activeTab.url)
        }
    }, [activeTabId, tabs])

    const handleGo = () => {
        let url = urlInput
        if (!url.startsWith('http')) {
            url = 'https://' + url
        }
        const webview = webviewRefs.current[activeTabId]
        if (webview) {
            webview.loadURL(url)
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleGo()
        }
    }

    const addTab = () => {
        const newId = Math.max(...tabs.map(t => t.id), 0) + 1
        const newTab = { id: newId, url: 'https://www.google.com', title: 'New Tab' }
        setTabs([...tabs, newTab])
        setActiveTabId(newId)
    }

    const closeTab = (e, id) => {
        e.stopPropagation()
        if (tabs.length === 1) return
        const newTabs = tabs.filter(t => t.id !== id)
        setTabs(newTabs)
        delete webviewRefs.current[id] // Cleanup ref
        if (id === activeTabId) {
            setActiveTabId(newTabs[newTabs.length - 1].id)
        }
    }

    // Ref callback to safe-guard attachment of listeners
    const setWebviewRef = (id) => (el) => {
        if (el) {
            webviewRefs.current[id] = el
            if (!el.dataset.attached) {
                el.addEventListener('did-navigate', (e) => {
                    setTabs(prev => prev.map(t => t.id === id ? { ...t, url: e.url } : t))
                })
                el.addEventListener('page-title-updated', (e) => {
                    setTabs(prev => prev.map(t => t.id === id ? { ...t, title: e.title } : t))
                })
                // Handle new-window events (optional: open in new tab)
                el.addEventListener('new-window', (e) => {
                    // Basic handling: load in same webview or just ignore for now
                })
                el.dataset.attached = "true"
            }
        }
    }

    const activeWebview = webviewRefs.current[activeTabId]

    return (
        <div className="browser-container">
            <div className="top-bar">
                <div className="tabs-container">
                    {tabs.map(tab => (
                        <div
                            key={tab.id}
                            className={`tab ${tab.id === activeTabId ? 'active' : ''}`}
                            onClick={() => setActiveTabId(tab.id)}
                        >
                            <span className="tab-title">{tab.title}</span>
                            <span className="close-tab" onClick={(e) => closeTab(e, tab.id)}>×</span>
                        </div>
                    ))}
                    <button className="add-tab" onClick={addTab}>+</button>
                </div>
                <div className="controls">
                    <button className="nav-btn" onClick={() => activeWebview?.goBack()}>&lt;</button>
                    <button className="nav-btn" onClick={() => activeWebview?.goForward()}>&gt;</button>
                    <button className="nav-btn" onClick={() => activeWebview?.reload()}>&#x21bb;</button>
                    <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="url-input"
                        onFocus={(e) => e.target.select()}
                    />
                    <button className="nav-btn" onClick={handleGo}>Go</button>
                </div>
            </div>
            <div className="content-area">
                {tabs.map(tab => (
                    <webview
                        key={tab.id}
                        ref={setWebviewRef(tab.id)}
                        src={tab.url}
                        className={`webview ${tab.id === activeTabId ? 'visible' : 'hidden'}`}
                        allowpopups="true"
                    ></webview>
                ))}
            </div>
        </div>
    )
}

export default App
