import React, { useState, useRef } from 'react';
import { AppStep, ImageAsset } from '../types';
import { Upload, Sparkles, ArrowRight, Loader2, Wand2, Check } from 'lucide-react';

interface ActionAreaProps {
  step: AppStep;
  presetUsers: ImageAsset[];
  presetClothes: ImageAsset[];
  onSelectUser: (img: string) => void;
  onSelectCloth: (img: string) => void;
  onGenerateCloth: (prompt: string) => Promise<void>;
  onNextStep: () => void;
  onStartTryOn: () => void;
  onReset: () => void;
  isGenerating: boolean;
  userImage: string | null;
  clothImage: string | null;
}

export const ActionArea: React.FC<ActionAreaProps> = ({
  step,
  presetUsers,
  presetClothes,
  onSelectUser,
  onSelectCloth,
  onGenerateCloth,
  onNextStep,
  onStartTryOn,
  onReset,
  isGenerating,
  userImage,
  clothImage
}) => {
  const [clothPrompt, setClothPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (step === AppStep.SELECT_USER) onSelectUser(reader.result as string);
        if (step === AppStep.SELECT_CLOTHES) onSelectCloth(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => fileInputRef.current?.click();

  // --- RENDERERS ---

  const renderPresetGrid = (items: ImageAsset[], onSelect: (url: string) => void, selectedUrl: string | null) => (
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 w-full max-w-5xl mx-auto">
      {/* Upload Button */}
      <div 
        onClick={triggerFileUpload}
        className="aspect-[3/4] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-colors group"
      >
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
        <div className="p-3 rounded-full bg-gray-100 group-hover:bg-indigo-200 transition-colors">
          <Upload className="text-gray-500 group-hover:text-indigo-600" size={24} />
        </div>
        <span className="mt-2 text-xs text-gray-500 font-medium">上传图片</span>
      </div>

      {/* Preset Items */}
      {items.map((item) => {
        const isSelected = selectedUrl === item.url;
        return (
          <div 
            key={item.id}
            onClick={() => onSelect(item.url)}
            className={`relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group transition-all ${isSelected ? 'ring-4 ring-indigo-500 shadow-lg scale-95' : 'hover:ring-4 hover:ring-indigo-200'}`}
          >
            <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
            
            {/* Selection Indicator */}
            {isSelected && (
              <div className="absolute inset-0 bg-indigo-500/20 flex items-center justify-center">
                <div className="bg-indigo-500 text-white p-1 rounded-full">
                  <Check size={16} strokeWidth={3} />
                </div>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-xs font-medium">{item.label}</span>
            </div>
            {item.isGenerated && (
              <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm">
                AI 生成
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  // --- STEP 1 CONTENT ---
  if (step === AppStep.SELECT_USER) {
    return (
      <div className="flex flex-col items-center w-full px-4 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">选择模特</h2>
        <p className="text-gray-500 mb-8">上传你自己的照片，或选择一个预设模特</p>
        
        {renderPresetGrid(presetUsers, onSelectUser, userImage)}

        {/* Next Step Button */}
        <div className="mt-10 h-16">
          {userImage && (
            <button 
              onClick={onNextStep}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-8 py-3 rounded-full shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all animate-bounce-subtle"
            >
              <span className="font-medium">下一步：选择服装</span>
              <ArrowRight size={20} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- STEP 2 CONTENT ---
  if (step === AppStep.SELECT_CLOTHES) {
    return (
      <div className="flex flex-col items-center w-full px-4 animate-fade-in relative">
        
        {/* Context Hint */}
        {userImage && (
          <div className="absolute top-0 right-4 md:right-10 bg-white p-1 rounded-lg shadow-md border border-gray-100 hidden md:block animate-slide-in-right">
            <div className="flex items-center space-x-2">
              <img src={userImage} className="w-10 h-10 rounded object-cover opacity-50" alt="current model" />
              <span className="text-xs text-gray-400 pr-2">当前模特</span>
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-800 mb-2">选择服装</h2>
        <p className="text-gray-500 mb-6">上传服装图，或输入提示词让 Nano Banana 帮你设计</p>

        {/* Generator Input */}
        <div className="w-full max-w-2xl mb-8 flex items-center space-x-2">
          <div className="relative flex-1">
            <Wand2 className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500" size={20} />
            <input
              type="text"
              value={clothPrompt}
              onChange={(e) => setClothPrompt(e.target.value)}
              placeholder="例如：一件红色的丝绸晚礼服，有刺绣细节..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              onKeyDown={(e) => e.key === 'Enter' && !isGenerating && clothPrompt && onGenerateCloth(clothPrompt)}
            />
          </div>
          <button
            onClick={() => onGenerateCloth(clothPrompt)}
            disabled={isGenerating || !clothPrompt}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 min-w-[100px] justify-center"
          >
            {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <span>AI 生成</span>}
          </button>
        </div>

        {renderPresetGrid(presetClothes, onSelectCloth, clothImage)}

        {/* Generate Try-On Button */}
        <div className="mt-10 h-16">
          {clothImage && (
            <button 
              onClick={onStartTryOn}
              disabled={isGenerating}
              className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
            >
              <Sparkles size={20} className="animate-pulse" />
              <span className="font-bold text-lg">开始试穿</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- STEP 3 CONTENT ---
  if (step === AppStep.RESULT) {
    return (
      <div className="flex flex-col items-center w-full px-4 animate-fade-in text-center">
         {isGenerating ? (
           <div className="flex flex-col items-center justify-center h-64">
             <div className="relative">
               <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
               <Loader2 className="text-indigo-600 animate-spin relative z-10" size={64} />
             </div>
             <h3 className="mt-8 text-xl font-bold text-gray-800">正在编织魔法...</h3>
             <p className="text-gray-500 mt-2">Gemini Nano Banana 正在为您试穿</p>
           </div>
         ) : (
           <div className="flex flex-col items-center">
             <h2 className="text-2xl font-bold text-gray-800 mb-2">试穿完成!</h2>
             <p className="text-gray-500 mb-8">已自动保存到下方历史记录</p>
             <button 
               onClick={onStartTryOn} 
               className="flex items-center space-x-2 bg-white border border-gray-200 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-50 transition-colors mb-4"
             >
                <Sparkles size={18} />
                <span>再试一次</span>
             </button>
             <button 
               onClick={onReset} 
               className="text-indigo-600 font-medium hover:underline"
             >
               开始新的搭配
             </button>
           </div>
         )}
      </div>
    );
  }

  return null;
};