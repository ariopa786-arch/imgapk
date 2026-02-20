import React from 'react';
import { GeneratedAsset } from '../types';

interface AssetPreviewProps {
  asset: GeneratedAsset;
}

const AssetPreview: React.FC<AssetPreviewProps> = ({ asset }) => {
  return (
    <div className="group relative bg-slate-900 border border-slate-800 rounded-lg p-3 flex flex-col items-center gap-3 hover:border-slate-600 transition-colors">
      
      {/* Visual Preview Container */}
      <div className="relative w-full aspect-square bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-800 rounded-md overflow-hidden flex items-center justify-center">
        {/* Checkerboard pattern for transparency visual */}
        <div className="absolute inset-0 opacity-20" 
             style={{ 
               backgroundImage: 'linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%)',
               backgroundSize: '20px 20px',
               backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px' 
             }}
        ></div>

        <img 
          src={asset.dataUrl} 
          alt={asset.fileName} 
          className="relative max-w-full max-h-full object-contain z-10 shadow-lg"
        />
      </div>

      {/* Info */}
      <div className="w-full text-center">
        <h4 className="text-xs font-mono text-cyan-400 truncate" title={asset.fileName}>
          {asset.fileName}
        </h4>
        <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">
          {asset.width}x{asset.height}
        </p>
        <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-400">
          {asset.description}
        </div>
      </div>
    </div>
  );
};

export default AssetPreview;