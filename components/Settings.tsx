import React, { useState } from 'react';
import { AppConfig } from '../types';

interface SettingsProps {
  config: AppConfig;
  onSave: (config: AppConfig) => void;
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ config, onSave, onClose }) => {
  const [phone, setPhone] = useState(config.emergencyPhone);

  const handleSave = () => {
    onSave({ ...config, emergencyPhone: phone });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/95 flex items-center justify-center p-4">
      <div className="bg-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-700">
        <h2 className="text-2xl font-bold text-white mb-6">设置</h2>
        
        <div className="mb-6">
          <label className="block text-slate-400 mb-2 text-sm">紧急联系人电话</label>
          <input 
            type="tel" 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="例如：13800138000"
            className="w-full bg-slate-900 text-white text-xl p-4 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-slate-500 mt-2">格式提示：建议添加国家代码 (如 +86...)</p>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-semibold"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-500"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};