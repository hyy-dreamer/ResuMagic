import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Printer, FileText, Upload } from 'lucide-react';
import Settings from './components/Settings';
import Onboarding from './components/Onboarding';
import Workspace from './components/Workspace';

export type ViewState = 'onboarding' | 'workspace' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('onboarding');
  const [masterExists, setMasterExists] = useState(false);

  // Check if master resume exists on load
  useEffect(() => {
    fetch('/api/master_resume')
      .then(res => res.json())
      .then(data => {
        if (data.master_markdown && data.master_markdown.length > 0) {
          setMasterExists(true);
          setCurrentView('workspace');
        } else {
          setCurrentView('onboarding');
        }
      })
      .catch((err) => {
        console.error("Failed to check master resume", err);
      });
  }, []);

  const navigateTo = (view: ViewState) => {
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 flex flex-col font-sans">
      {/* Header */}
      <header className="h-14 bg-white border-b border-neutral-200 flex items-center justify-between px-6 shrink-0 print:hidden">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo(masterExists ? 'workspace' : 'onboarding')}>
          <div className="bg-neutral-900 text-white p-1.5 rounded-md">
            <FileText size={18} />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">ResuMagic</h1>
        </div>
        <div className="flex items-center gap-4">
          {currentView === 'workspace' && (
            <div className="flex items-center border-r border-neutral-200 pr-4 mr-2 gap-2">
              <button 
                onClick={() => {
                  if (confirm("重新上传将会覆盖您当前的主干简历数据库，是否确认继续？")) {
                    navigateTo('onboarding');
                  }
                }}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors"
              >
                <Upload size={16} />
                重新上传
              </button>
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors"
              >
                <Printer size={16} />
                导出 PDF
              </button>
            </div>
          )}
          <button 
            onClick={() => navigateTo('settings')}
            className={`p-2 rounded-md transition-colors ${currentView === 'settings' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'}`}
            title="全局设置"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {currentView === 'onboarding' && <Onboarding onComplete={() => { setMasterExists(true); setCurrentView('workspace'); }} />}
        {currentView === 'workspace' && <Workspace />}
        {currentView === 'settings' && <Settings onClose={() => navigateTo(masterExists ? 'workspace' : 'onboarding')} />}
      </main>
    </div>
  );
}

export default App;
