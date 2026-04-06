import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { Loader2, Rocket, Save } from 'lucide-react';
import ResumePreview from './ResumePreview';

export default function Workspace() {
  const [leftTab, setLeftTab] = useState<'master' | 'tailor'>('tailor');
  const [rightTab, setRightTab] = useState<'preview' | 'code'>('preview');

  const [masterMd, setMasterMd] = useState('');
  const [jdText, setJdText] = useState('');
  const [tailoredMd, setTailoredMd] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingMaster, setSavingMaster] = useState(false);

  useEffect(() => {
    // Load master resume
    fetch('/api/master_resume')
      .then(r => r.json())
      .then(d => {
        if (d.master_markdown) setMasterMd(d.master_markdown);
        // Load tailored draft from localStorage
        const draft = localStorage.getItem('tailored_draft');
        if (draft) setTailoredMd(draft);
        else if (d.tailored_workspace) setTailoredMd(d.tailored_workspace); // Server fallback
      });
  }, []);

  // Update draft
  const handleTailoredChange = (val: string) => {
    setTailoredMd(val);
    localStorage.setItem('tailored_draft', val);
  };

  const handleSaveMaster = async () => {
    setSavingMaster(true);
    await fetch('/api/master_resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ master_markdown: masterMd })
    });
    setTimeout(() => setSavingMaster(false), 1000);
  };

  const handleGenerate = async () => {
    if (!jdText.trim()) return alert("请先粘贴岗位 JD");
    setIsGenerating(true);
    setTailoredMd(''); // Clear current
    setRightTab('preview'); // Auto switch to preview
    
    try {
      const response = await fetch('/api/tailor_resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd_text: jdText, master_md: masterMd })
      });
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (reader) {
        let result = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          result += chunk;
          setTailoredMd(prev => {
            const next = prev + chunk;
            localStorage.setItem('tailored_draft', next);
            return next;
          });
        }
      }
    } catch (e) {
      console.error(e);
      alert("生成失败，请检查设置。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex h-full print:bg-white print:h-auto">
      {/* Left Pane (Input Zone) */}
      <div className="w-1/2 border-r border-neutral-200 bg-white flex flex-col print:hidden">
        <div className="flex border-b border-neutral-200 bg-neutral-50 shrink-0">
          <button 
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${leftTab === 'master' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700'}`}
            onClick={() => setLeftTab('master')}
          >
            主干简历 (Master)
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${leftTab === 'tailor' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700'}`}
            onClick={() => setLeftTab('tailor')}
          >
            JD 智能定制 (Tailor)
          </button>
        </div>
        
        <div className="flex-1 overflow-auto relative bg-white flex flex-col">
          {leftTab === 'master' ? (
            <div className="flex-1 flex flex-col">
               <div className="bg-neutral-50 border-b border-neutral-100 px-4 py-2 flex justify-between items-center shrink-0">
                  <span className="text-xs text-neutral-500">底层数据，使用 Markdown 格式</span>
                  <button 
                    onClick={handleSaveMaster}
                    className="flex items-center gap-1.5 text-xs bg-white border border-neutral-200 px-2 py-1 rounded hover:bg-neutral-50 transition-colors"
                  >
                    <Save size={14} />
                    {savingMaster ? '已存' : '保存'}
                  </button>
               </div>
               <div className="flex-1 overflow-auto">
                 <CodeMirror
                   value={masterMd}
                   height="100%"
                   extensions={[markdown({ base: markdownLanguage })]}
                   onChange={(value) => setMasterMd(value)}
                   className="h-full"
                 />
               </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-4">
              <label className="text-sm font-medium text-neutral-700 mb-2 block">目标职位 JD (Job Description)</label>
              <textarea 
                className="flex-1 w-full border border-neutral-300 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 text-sm font-mono"
                placeholder="在此处粘贴岗位的 JD 或职位要求..."
                value={jdText}
                onChange={e => setJdText(e.target.value)}
              />
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-neutral-900 text-white rounded-lg py-3 font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Rocket size={18} />}
                根据 JD 智能重构简历
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Pane (Output Zone) */}
      <div className="w-1/2 flex flex-col bg-neutral-100 print:w-full print:bg-white">
        <div className="flex border-b border-neutral-200 bg-white shrink-0 print:hidden">
          <button 
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${rightTab === 'preview' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'}`}
            onClick={() => setRightTab('preview')}
          >
            简历预览 (Preview)
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${rightTab === 'code' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'}`}
            onClick={() => setRightTab('code')}
          >
            定制源码 (Code)
          </button>
        </div>

        <div className="flex-1 overflow-auto print:overflow-visible">
          {rightTab === 'code' && (
             <div className="h-full print:hidden">
              <CodeMirror
                value={tailoredMd}
                height="100%"
                extensions={[markdown({ base: markdownLanguage })]}
                onChange={handleTailoredChange}
                className="h-full bg-white"
              />
             </div>
          )}
          
          <div className={`${rightTab === 'preview' ? 'block' : 'hidden'} print:block h-full p-8 md:p-12 lg:p-16 flex justify-center bg-neutral-100 print:p-0 print:bg-white overflow-y-auto`}>
            {/* The A4 Container */}
            <div className="w-[210mm] min-h-[297mm] bg-white shadow-lg print:shadow-none mx-auto shrink-0 border border-neutral-200 print:border-none p-[20mm]">
              {!tailoredMd ? (
                <div className="h-full flex flex-col items-center justify-center text-neutral-400">
                   <p className="print:hidden">尚无定制简历，请在左侧输入 JD 并生成</p>
                </div>
              ) : (
                <ResumePreview markdownContent={tailoredMd} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
