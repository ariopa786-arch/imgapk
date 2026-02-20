import React, { useRef, useState } from 'react';
import { Upload, FileImage, AlertCircle } from 'lucide-react';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  isProcessing: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelected, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndProcess = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, etc).');
      return;
    }
    
    // Optional: Warn for small images
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      if (img.width < 512 || img.height < 512) {
        // Just a warning, not a blocker
        console.warn("Low resolution image uploaded.");
      }
      onFileSelected(file);
    };
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcess(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    if (!isProcessing && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div className="w-full">
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center p-6
          ${isDragging 
            ? 'border-cyan-400 bg-cyan-400/10 scale-[1.01]' 
            : 'border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-800/50'}
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input 
          type="file" 
          ref={inputRef}
          className="hidden" 
          accept="image/*"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              validateAndProcess(e.target.files[0]);
            }
          }}
          disabled={isProcessing}
        />

        <div className={`p-4 rounded-full mb-4 ${isDragging ? 'bg-cyan-500/20' : 'bg-slate-800'}`}>
          {isProcessing ? (
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          ) : (
            <Upload className={`w-8 h-8 ${isDragging ? 'text-cyan-400' : 'text-slate-400'}`} />
          )}
        </div>

        <h3 className="text-lg font-medium text-slate-200 text-center">
          {isProcessing ? 'Processing Assets...' : 'Drop your Game Logo here'}
        </h3>
        
        <p className="mt-2 text-sm text-slate-500 text-center max-w-xs">
          High-resolution PNG or JPG recommended (1024x1024+)
        </p>

        {error && (
          <div className="absolute bottom-4 flex items-center gap-2 text-red-400 text-sm bg-red-950/50 px-3 py-1.5 rounded-lg border border-red-900">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DropZone;