import React from 'react';
import { AppStep } from '../types';
import { User, Shirt, Sparkles } from 'lucide-react';

interface VisualizerProps {
  step: AppStep;
  userImage: string | null;
  clothImage: string | null;
  resultImage: string | null;
}

export const Visualizer: React.FC<VisualizerProps> = ({ step, userImage, clothImage, resultImage }) => {
  
  const getCardStyle = (cardStep: number) => {
    const isActive = step === cardStep;
    const isPast = step > cardStep;
    
    let baseTransform = '';
    if (cardStep === 1) baseTransform = '-rotate-6 translate-y-2';
    if (cardStep === 2) baseTransform = 'rotate-0 -translate-y-2';
    if (cardStep === 3) baseTransform = 'rotate-6 translate-y-2';

    return `
      transition-all duration-500 ease-out
      ${baseTransform}
      ${isActive ? 'scale-110 z-20 shadow-2xl ring-4 ring-indigo-400' : 'scale-95 z-10 shadow-lg opacity-70 grayscale'}
      ${isPast ? 'opacity-100 grayscale-0' : ''}
    `;
  };

  return (
    <div className="w-full h-64 md:h-80 flex justify-center items-center bg-gradient-to-b from-indigo-50 to-white overflow-visible pt-8">
      <div className="relative flex space-x-4 md:space-x-12">
        
        {/* Card 1: User */}
        <div className={`w-32 h-48 md:w-48 md:h-64 bg-white rounded-2xl overflow-hidden border-4 border-white ${getCardStyle(1)}`}>
          {userImage ? (
            <img src={userImage} alt="User" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400">
              <User size={48} />
              <span className="mt-2 text-sm font-medium">人物</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 text-center backdrop-blur-sm">
            1. 选人
          </div>
        </div>

        {/* Card 2: Clothes */}
        <div className={`w-32 h-48 md:w-48 md:h-64 bg-white rounded-2xl overflow-hidden border-4 border-white ${getCardStyle(2)}`}>
          {clothImage ? (
            <img src={clothImage} alt="Cloth" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400">
              <Shirt size={48} />
              <span className="mt-2 text-sm font-medium">衣服</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 text-center backdrop-blur-sm">
            2. 选衣
          </div>
        </div>

        {/* Card 3: Result */}
        <div className={`w-32 h-48 md:w-48 md:h-64 bg-white rounded-2xl overflow-hidden border-4 border-white ${getCardStyle(3)}`}>
           {resultImage ? (
            <img src={resultImage} alt="Result" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400">
              <Sparkles size={48} />
              <span className="mt-2 text-sm font-medium">生成</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 text-center backdrop-blur-sm">
            3. 效果
          </div>
        </div>

      </div>
    </div>
  );
};