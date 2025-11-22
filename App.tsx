import React, { useState } from 'react';
import { PRESET_CLOTHES, PRESET_USERS } from './constants';
import { AppStep, HistoryItem, ImageAsset } from './types';
import { generateClothingImage, generateTryOn } from './services/geminiService';
import { Visualizer } from './components/Visualizer';
import { ActionArea } from './components/ActionArea';
import { Gallery } from './components/Gallery';
import { Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.SELECT_USER);
  
  const [userImage, setUserImage] = useState<string | null>(null);
  const [clothImage, setClothImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  
  const [customClothes, setCustomClothes] = useState<ImageAsset[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSelectUser = (imgUrl: string) => {
    setUserImage(imgUrl);
  };

  const handleNextStep = () => {
    if (currentStep === AppStep.SELECT_USER && userImage) {
      setCurrentStep(AppStep.SELECT_CLOTHES);
    }
  };

  const handleSelectCloth = (imgUrl: string) => {
    setClothImage(imgUrl);
  };

  const handleGenerateCloth = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const generatedImage = await generateClothingImage(prompt);
      const newCloth: ImageAsset = {
        id: `gen_${Date.now()}`,
        url: generatedImage,
        label: prompt.slice(0, 10) + '...',
        isGenerated: true
      };
      setCustomClothes(prev => [newCloth, ...prev]);
      setClothImage(generatedImage); // Auto-select the generated cloth
    } catch (error) {
      console.error("Clothing generation failed", error);
      alert("服装生成失败，请检查网络或 API Key。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartTryOn = async () => {
    if (!userImage || !clothImage) return;
    
    setCurrentStep(AppStep.RESULT);
    setIsGenerating(true);
    setResultImage(null); // Clear previous result

    try {
      const result = await generateTryOn(userImage, clothImage);
      setResultImage(result);
      
      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        userImage,
        clothImage,
        resultImage: result,
        timestamp: Date.now()
      };
      setHistory(prev => [newItem, ...prev]);
    } catch (error) {
      console.error("Try-on failed", error);
      alert("换装生成失败，请重试。");
      // Go back to step 2 if failed so user can try again
      setCurrentStep(AppStep.SELECT_CLOTHES);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    // Restore state from history
    setUserImage(item.userImage);
    setClothImage(item.clothImage);
    setResultImage(item.resultImage);
    setCurrentStep(AppStep.RESULT);
  };

  const handleReset = () => {
    setUserImage(null);
    setClothImage(null);
    setResultImage(null);
    setCurrentStep(AppStep.SELECT_USER);
    // We intentionally do NOT clear history or custom clothes
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans text-gray-900">
      {/* Header */}
      <nav className="w-full bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Sparkles className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              NanoStyle
            </span>
          </div>
          <div className="text-sm text-gray-500 font-medium hidden md:block">
            Powered by Gemini Nano Banana
          </div>
        </div>
      </nav>

      {/* Visualization Stage */}
      <Visualizer 
        step={currentStep}
        userImage={userImage}
        clothImage={clothImage}
        resultImage={resultImage}
      />

      {/* Interaction Stage */}
      <main className="flex-grow flex flex-col items-center pt-8 pb-20">
        <ActionArea 
          step={currentStep}
          presetUsers={PRESET_USERS}
          presetClothes={[...customClothes, ...PRESET_CLOTHES]}
          onSelectUser={handleSelectUser}
          onSelectCloth={handleSelectCloth}
          onGenerateCloth={handleGenerateCloth}
          onNextStep={handleNextStep}
          onStartTryOn={handleStartTryOn}
          onReset={handleReset}
          isGenerating={isGenerating}
          userImage={userImage}
          clothImage={clothImage}
        />
        
        {/* Step Navigation (Manual back) */}
        <div className="flex space-x-4 mt-8">
           {currentStep === AppStep.SELECT_CLOTHES && !isGenerating && (
             <button 
               onClick={() => setCurrentStep(AppStep.SELECT_USER)}
               className="px-4 py-2 text-sm text-gray-400 hover:text-indigo-600 transition-colors"
             >
               ← 返回选人
             </button>
           )}
           {currentStep === AppStep.RESULT && !isGenerating && (
             <button 
               onClick={() => setCurrentStep(AppStep.SELECT_CLOTHES)}
               className="px-4 py-2 text-sm text-gray-400 hover:text-indigo-600 transition-colors"
             >
               ← 返回选衣
             </button>
           )}
        </div>
      </main>

      {/* Gallery Footer */}
      <Gallery history={history} onSelectHistory={handleSelectHistory} />
    </div>
  );
};

export default App;