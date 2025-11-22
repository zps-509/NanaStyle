export interface ImageAsset {
  id: string;
  url: string;
  label: string;
  isGenerated?: boolean;
}

export enum AppStep {
  SELECT_USER = 1,
  SELECT_CLOTHES = 2,
  RESULT = 3
}

export interface HistoryItem {
  id: string;
  userImage: string;
  clothImage: string;
  resultImage: string;
  timestamp: number;
}