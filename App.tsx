import React, { useState } from 'react';
import { Download, Layers, Rocket, MonitorPlay } from 'lucide-react';
import DropZone from './components/DropZone';
import AssetPreview from './components/AssetPreview';
import { generateAssets } from './services/imageProcessor';
import { downloadAssetsZip } from './services/zipService';
import { GeneratedAsset, AssetType } from './types';

function App() {
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);

  const handleFileSelected = async (file: File) => {
    setIsProcessing(true);
    setSourceFileName(file.name);
    // Add a small delay to allow UI to update to loading state
    setTimeout(async () => {
      try {
        const generated = await generateAssets(file);
        setAssets(generated);
      } catch (error) {
        console.error(error);
        alert("Failed to process image.");
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  };

  const handleDownload = () => {
    if (assets.length === 0) return;
    downloadAssetsZip(assets);
  };

  // Group assets for better display
  const launcherAssets = assets.filter(a => a.description === AssetType.LAUNCHER);
  const adaptiveAssets = assets.filter(a => a.description === AssetType.ADAPTIVE);
  const splashAssets = assets.filter(a => a.description === AssetType.SPLASH);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2 rounded-lg shadow-lg shadow-cyan-500/20">
              <Rocket className="text-white h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">Godot Android Asset Gen</h1>
              <p className="text-xs text-slate-500 font-mono">For Godot 4.x Exports</p>
            </div>
          </div>
          
          {assets.length > 0 && (
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 bg-slate-100 hover:bg-white text-slate-900 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-100/10"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Download ZIP</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Upload Section */}
        <section className="mb-12">
          <div className="max-w-2xl mx-auto">
            <DropZone onFileSelected={handleFileSelected} isProcessing={isProcessing} />
          </div>
        </section>

        {/* Results Section */}
        {assets.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 space-y-10 pb-16">
            
            {/* Summary Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <span className="font-mono text-cyan-400">{sourceFileName}</span>
                <span>processed into</span>
                <span className="font-bold text-white">{assets.length} assets</span>
              </div>
              <button 
                onClick={handleDownload}
                className="w-full sm:w-auto text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
              >
                Download All &rarr;
              </button>
            </div>

            {/* Launcher Icons Grid */}
            <section>
              <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-2">
                <Layers className="text-cyan-500" size={20} />
                <h2 className="text-xl font-bold text-white">Launcher Icons</h2>
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">Mipmaps</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {launcherAssets.map(asset => (
                  <AssetPreview key={asset.fileName} asset={asset} />
                ))}
              </div>
            </section>

            {/* Adaptive Grid */}
            <section>
              <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-2">
                <div className="w-5 h-5 rounded-full border-2 border-cyan-500"></div>
                <h2 className="text-xl font-bold text-white">Adaptive Icon</h2>
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">Foreground</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {adaptiveAssets.map(asset => (
                  <AssetPreview key={asset.fileName} asset={asset} />
                ))}
                {/* Information Card */}
                <div className="col-span-1 p-4 bg-slate-900/30 rounded-lg border border-slate-800 text-sm text-slate-400 flex flex-col justify-center">
                  <p className="mb-2"><strong>Note:</strong> Godot generates the background XML. This is just the foreground layer.</p>
                  <p>The logo is centered to fit within the masked safe zone (approx. 66%).</p>
                </div>
              </div>
            </section>

            {/* Splash Grid */}
            <section>
              <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-2">
                <MonitorPlay className="text-cyan-500" size={20} />
                <h2 className="text-xl font-bold text-white">Splash Screens</h2>
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">Boot Splash</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {splashAssets.map(asset => (
                  <div key={asset.fileName} className="flex flex-col gap-2">
                     <AssetPreview asset={asset} />
                  </div>
                ))}
              </div>
            </section>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-600 text-sm">
          <p>Generated assets are processed locally in your browser. No data is sent to any server.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;