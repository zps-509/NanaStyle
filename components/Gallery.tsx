import React from 'react';
import { HistoryItem } from '../types';
import { Clock, Download } from 'lucide-react';

interface GalleryProps {
  history: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
}

export const Gallery: React.FC<GalleryProps> = ({ history, onSelectHistory }) => {
  if (history.length === 0) return null;

  return (
    <div className="w-full bg-white border-t border-gray-100 p-6 mt-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center space-x-2 mb-4 text-gray-400">
          <Clock size={16} />
          <span className="text-sm font-medium uppercase tracking-wider">历史记录</span>
        </div>
        
        <div className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar snap-x">
          {history.map((item) => (
            <div 
              key={item.id} 
              className="flex-none w-32 group cursor-pointer snap-start"
              onClick={() => onSelectHistory(item)}
            >
              <div className="relative w-32 h-40 rounded-lg overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <img src={item.resultImage} alt="Result" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center space-y-2">
                   <a 
                    href={item.resultImage} 
                    download={`tryon-${item.id}.png`}
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
                   >
                     <Download size={16} />
                   </a>
                </div>
              </div>
              <div className="mt-2 flex space-x-1 justify-center">
                <img src={item.userImage} className="w-6 h-6 rounded-full border border-white shadow-sm object-cover" alt="src" />
                <img src={item.clothImage} className="w-6 h-6 rounded-full border border-white shadow-sm object-cover" alt="src" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};