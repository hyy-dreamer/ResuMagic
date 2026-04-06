import React, { useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('/api/parse_resume', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.detail || 'Failed to parse file');
      }
      onComplete();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-neutral-50 pb-20">
      <div className="max-w-xl w-full text-center space-y-6">
        <h2 className="text-3xl font-bold tracking-tight text-neutral-900">欢迎来到 ResuMagic</h2>
        <p className="text-neutral-500">拖拽旧简历 (PDF/Word)，AI 将为您提取并生成结构化主干数据，保障隐私且数据本地化。</p>
        
        <div 
          onDragOver={e => e.preventDefault()} 
          onDrop={onDrop}
          className={`mt-8 border-2 border-dashed rounded-xl p-16 transition-all ${loading ? 'border-neutral-200 bg-neutral-100' : 'bg-white border-neutral-300 hover:border-neutral-500 hover:bg-neutral-50 cursor-pointer shadow-sm'}`}
          onClick={() => {
            if (!loading) document.getElementById('file-upload')?.click();
          }}
        >
          {loading ? (
             <div className="flex flex-col items-center text-neutral-500 space-y-4">
                <Loader2 className="animate-spin text-neutral-900" size={32} />
                <p className="font-medium animate-pulse text-neutral-700">解析文件中，AI 正在重构履历主干...</p>
             </div>
          ) : (
            <div className="flex flex-col items-center text-neutral-500 space-y-4">
              <UploadCloud size={48} className="text-neutral-400" />
              <div>
                <p className="font-medium text-neutral-700 text-lg">点击或直接拖拽文件到这里</p>
                <p className="text-sm mt-1 text-neutral-400">支持 .pdf, .docx, .md 格式文件</p>
              </div>
            </div>
          )}
          <input type="file" id="file-upload" className="hidden" accept=".pdf,.docx,.doc,.md,.txt" onChange={e => {
            if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
          }} />
        </div>
        
        {error && <div className="text-red-500 text-sm mt-4 bg-red-50 border border-red-100 p-3 rounded-md">{error}</div>}
      </div>
    </div>
  );
}
