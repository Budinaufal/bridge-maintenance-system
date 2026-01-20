import { useState } from 'react'
import './App.css'
import { WBSComponent } from './components/WBSComponent'
import { IFCViewer } from './components/IFCViewer'
import { ChatBox } from './components/ChatBox'

function App() {
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>()

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🌉 Bridge Maintenance Monitoring System</h1>
        <p>WBS-Based Component with 3D IFC Viewer & AI Assistant</p>
      </header>
      
      <main className="app-main">
        <div className="left-panel">
          <WBSComponent onTaskSelect={setSelectedTaskId} />
        </div>
        
        <div className="center-panel">
          <IFCViewer selectedTaskId={selectedTaskId} />
        </div>

        <div className="right-panel">
          <ChatBox selectedTaskId={selectedTaskId} />
        </div>
      </main>
    </div>
  )
}

export default App
