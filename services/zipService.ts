import { GeneratedAsset } from '../types';

export const downloadAssetsZip = async (assets: GeneratedAsset[]) => {
  if (typeof JSZip === 'undefined') {
    console.error('JSZip is not loaded');
    alert('Error: JSZip library not loaded. Please check your internet connection.');
    return;
  }

  const zip = new JSZip();
  const folder = zip.folder("android_assets");

  assets.forEach(asset => {
    folder.file(asset.fileName, asset.blob);
  });

  try {
    const content = await zip.generateAsync({ type: "blob" });
    
    // Create download link programmatically
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = "android_assets.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Cleanup
    setTimeout(() => URL.revokeObjectURL(link.href), 100);
  } catch (err) {
    console.error("Failed to generate zip", err);
    alert("Failed to generate ZIP file.");
  }
};