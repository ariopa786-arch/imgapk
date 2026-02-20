import { GeneratedAsset, AssetType } from '../types';

const ASSET_CONFIGS = [
  // Standard Launcher Mipmaps
  { name: 'icon_48x48.png', width: 48, height: 48, type: AssetType.LAUNCHER },
  { name: 'icon_72x72.png', width: 72, height: 72, type: AssetType.LAUNCHER },
  { name: 'icon_96x96.png', width: 96, height: 96, type: AssetType.LAUNCHER },
  { name: 'icon_144x144.png', width: 144, height: 144, type: AssetType.LAUNCHER },
  { name: 'icon_192x192.png', width: 192, height: 192, type: AssetType.LAUNCHER },
  
  // Adaptive Icon Foreground
  // The foreground should be 432x432, but the visible safe zone is the center 66%.
  // We will scale the user's logo to fit nicely within that safe zone.
  { name: 'foreground_432x432.png', width: 432, height: 432, type: AssetType.ADAPTIVE },

  // Splash Screens
  { name: 'splash_portrait.png', width: 1080, height: 1920, type: AssetType.SPLASH },
  { name: 'splash_landscape.png', width: 1920, height: 1080, type: AssetType.SPLASH },
];

/**
 * Loads a File object into an HTMLImageElement
 */
const loadImage = (file: File): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Creates a simple resized icon
 */
const createIcon = (img: HTMLImageElement, width: number, height: number): string => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // High quality scaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Draw full size
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/png');
};

/**
 * Creates the adaptive foreground.
 * We center the logo and scale it to about 65% of the total canvas size
 * to ensure it sits safely within the adaptive icon mask circle.
 */
const createAdaptiveForeground = (img: HTMLImageElement, size: number): string => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Target size for the logo content (safe zone is ~66% = ~288px)
  // Let's go with 70% to be bold but safe.
  const scaleFactor = 0.7; 
  const targetW = size * scaleFactor;
  const targetH = (img.height / img.width) * targetW;
  
  // Center it
  const x = (size - targetW) / 2;
  const y = (size - targetH) / 2;

  // We do NOT draw a background, adaptive foregrounds need transparency
  ctx.drawImage(img, x, y, targetW, targetH);
  
  return canvas.toDataURL('image/png');
};

/**
 * Creates a splash screen with blurred background and centered logo
 */
const createSplash = (img: HTMLImageElement, width: number, height: number): string => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Draw Blurred Background
  // Determine scale to cover the canvas
  const scaleCover = Math.max(width / img.width, height / img.height);
  const bgW = img.width * scaleCover;
  const bgH = img.height * scaleCover;
  const bgX = (width - bgW) / 2;
  const bgY = (height - bgH) / 2;

  ctx.save();
  ctx.filter = 'blur(40px) brightness(0.6)'; // Heavy blur + darken
  ctx.drawImage(img, bgX, bgY, bgW, bgH);
  ctx.restore();

  // 2. Draw Centered Logo (Contain)
  // Determine scale to fit within some margin (e.g. 50% width of screen)
  const margin = 0.4; // 40% of screen min dimension
  const maxLogoW = width * (1 - margin);
  const maxLogoH = height * (1 - margin);
  
  const scaleFit = Math.min(maxLogoW / img.width, maxLogoH / img.height);
  const logoW = img.width * scaleFit;
  const logoH = img.height * scaleFit;
  const logoX = (width - logoW) / 2;
  const logoY = (height - logoH) / 2;

  // Optional: Add a slight drop shadow to the logo to pop from the blurred bg
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 20;
  
  ctx.drawImage(img, logoX, logoY, logoW, logoH);

  return canvas.toDataURL('image/png');
};

const dataURLtoBlob = async (dataURL: string): Promise<Blob> => {
  return await (await fetch(dataURL)).blob();
};

export const generateAssets = async (file: File): Promise<GeneratedAsset[]> => {
  const img = await loadImage(file);
  const assets: GeneratedAsset[] = [];

  for (const config of ASSET_CONFIGS) {
    let dataUrl = '';
    
    if (config.type === AssetType.LAUNCHER) {
      dataUrl = createIcon(img, config.width, config.height);
    } else if (config.type === AssetType.ADAPTIVE) {
      dataUrl = createAdaptiveForeground(img, config.width);
    } else if (config.type === AssetType.SPLASH) {
      dataUrl = createSplash(img, config.width, config.height);
    }

    const blob = await dataURLtoBlob(dataUrl);

    assets.push({
      fileName: config.name,
      dataUrl,
      blob,
      width: config.width,
      height: config.height,
      description: config.type
    });
  }

  return assets;
};