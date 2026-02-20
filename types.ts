// JSZip is loaded via CDN, so we declare it here to satisfy TypeScript
declare global {
  const JSZip: any;
}

export interface GeneratedAsset {
  fileName: string;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  description: string;
}

export interface ProcessingStatus {
  isProcessing: boolean;
  progress: number; // 0 to 100
  error?: string;
}

export enum AssetType {
  LAUNCHER = 'Launcher Icon',
  ADAPTIVE = 'Adaptive Foreground',
  SPLASH = 'Splash Screen'
}