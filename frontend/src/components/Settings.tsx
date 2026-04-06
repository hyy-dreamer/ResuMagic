import React, { useState, useEffect } from 'react';
import { X, Save, Check } from 'lucide-react';

interface SettingsProps {
  onClose: () => void;
}

export default function Settings({ onClose }: SettingsProps) {
  const [provider, setProvider] = useState('OpenAI');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('gpt-4o-mini');
  const [userSkills, setUserSkills] = useState('');
  const [savedPrompts, setSavedPrompts] = useState<{name: string, content: string}[]>([]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.provider) setProvider(data.provider);
        if (data.base_url) setBaseUrl(data.base_url);
        if (data.api_key) setApiKey(data.api_key);
        if (data.model_name) setModelName(data.model_name);
        if (data.user_skills) setUserSkills(data.user_skills);
        if (data.user_custom_prompt) setCustomPrompt(data.user_custom_prompt);
        if (data.saved_prompts) {
          try {
            setSavedPrompts(JSON.parse(data.saved_prompts));
          } catch(e) {}
        }
      });
  }, []);

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const p = e.target.value;
    setProvider(p);
    if (p === 'Ollama') {
      setBaseUrl('http://localhost:11434/v1');
      setModelName('llama3');
    } else if (p === 'DeepSeek') {
      setBaseUrl('https://api.deepseek.com');
      setModelName('deepseek-chat');
    } else if (p === 'OpenAI') {
      setBaseUrl('https://api.openai.com/v1');
      setModelName('gpt-4o-mini');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        base_url: baseUrl,
        api_key: apiKey,
        model_name: modelName,
        user_skills: userSkills,
        user_custom_prompt: customPrompt,
        saved_prompts: JSON.stringify(savedPrompts)
      })
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="absolute inset-0 bg-neutral-50 flex justify-center z-10 overflow-y-auto w-full h-full p-6">
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm w-full max-w-2xl my-auto p-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-900 transition-colors"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 mb-6">⚙️ 全局设置</h2>
        
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">模型提供商 (Provider)</label>
            <select 
              value={provider} 
              onChange={handleProviderChange}
              className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            >
              <option value="OpenAI">OpenAI</option>
              <option value="DeepSeek">DeepSeek</option>
              <option value="Ollama">Ollama (本地)</option>
              <option value="Custom">自定义</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Base URL</label>
            <input 
              type="text" 
              value={baseUrl}
              onChange={e => setBaseUrl(e.target.value)}
              placeholder="例如 https://api.openai.com/v1"
              className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">API Key</label>
            <input 
              type="password" 
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="如果使用 Ollama 可留空"
              className="w-full border border-neutral-300 rounded-md px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">模型名称 (Model Name)</label>
            <input 
              type="text" 
              value={modelName}
              onChange={e => setModelName(e.target.value)}
              placeholder="例如 gpt-4o-mini"
              className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          <div className="pt-2 border-t border-neutral-100 flex flex-col gap-4">
            <div>
              <div className="flex justify-between items-end mb-1">
                <label className="block text-sm font-medium text-neutral-700">业务方向 Prompt 模板库 (Role-based Prompts)</label>
                <div className="flex items-center gap-2">
                  <select 
                    className="text-xs border border-neutral-200 rounded px-1 py-0.5 focus:outline-none"
                    onChange={e => {
                      const p = savedPrompts.find(x => x.name === e.target.value);
                      if(p) setUserSkills(p.content);
                    }}
                  >
                    <option value="">-- 从模板库加载 --</option>
                    {savedPrompts.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                  </select>
                  <button 
                    type="button"
                    onClick={() => {
                      const name = prompt("请输入此技能 Prompt 的模板名称（如：前端开发、产品经理）：");
                      if(name) {
                        setSavedPrompts([...savedPrompts, {name, content: userSkills}]);
                      }
                    }}
                    className="text-xs bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 px-2 py-0.5 rounded text-neutral-600 transition-colors"
                  >
                    另存为模板
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      if(confirm("确定要清空全部保存的技能模板吗？")) {
                        setSavedPrompts([]);
                      }
                    }}
                    className="text-xs text-red-500 hover:bg-red-50 px-2 py-0.5 rounded transition-colors"
                  >
                    清空模板
                  </button>
                </div>
              </div>
              <p className="text-xs text-neutral-500 mb-2">您可以将此作为“用来调整整体简历侧重点”的 Prompt。不同岗位一键切换（如：“资深前端开发，侧重突出架构设计”）：</p>
              <textarea 
                value={userSkills}
                onChange={e => setUserSkills(e.target.value)}
                placeholder="例如向 AI 发送指令：我是 AI 产品经理，请将整个简历的基调聚焦在我的大模型调度与端到端交付经验上..."
                rows={3}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-sm"
              />
            </div>
          
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">通用倾向指令 (Custom Instruction)</label>
              <p className="text-xs text-neutral-500 mb-2">通用全局指令。如：“我是应届生，请尽量突出校园科研经历，删减冗余。”</p>
              <textarea 
                value={customPrompt}
                onChange={e => setCustomPrompt(e.target.value)}
                placeholder="在此输入全局偏好要求..."
                rows={2}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              type="submit" 
              disabled={saving}
              className="flex items-center gap-2 bg-neutral-900 text-white px-5 py-2 rounded-md font-medium hover:bg-neutral-800 transition-colors disabled:opacity-70"
            >
              {saved ? <Check size={18} /> : <Save size={18} />}
              {saved ? '已保存' : (saving ? '保存中...' : '保存设置')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
