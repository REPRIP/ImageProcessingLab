import React, { useState, useEffect, useRef } from 'react';
import { Upload, Sliders, ImageIcon, RefreshCw, BarChart2, Menu, X } from 'lucide-react';
import { TransformationType, ProcessingParams } from './types';
import ControlPanel from './components/ControlPanel';
import HistogramChart from './components/HistogramChart';
import StudyNotes from './components/StudyNotes';
import { processImage, calculateHistogram, applyGrayscale } from './utils/processing';

const DEFAULT_IMAGE = "/sample.jpeg"; // Use local sample image
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export default function App() {
  const [activeTab, setActiveTab] = useState<TransformationType>(TransformationType.None);
  const [params, setParams] = useState<ProcessingParams>({
    c: 45, // approx 255/ln(256)
    gamma: 1.0,
    r1: 70,
    s1: 20,
    r2: 150,
    s2: 230,
    sliceMin: 100,
    sliceMax: 200,
    sliceValue: 255,
    preserveBackground: false,
    bitPlane: 7,
  });

  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [inputHistogram, setInputHistogram] = useState<number[]>([]);
  const [outputHistogram, setOutputHistogram] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hidden canvas for processing
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const previousObjectUrlRef = useRef<string | null>(null);

  // Load default image on mount
  useEffect(() => {
    loadImageFromUrl(DEFAULT_IMAGE);

    // Cleanup: revoke object URLs on unmount
    return () => {
      if (previousObjectUrlRef.current) {
        URL.revokeObjectURL(previousObjectUrlRef.current);
      }
    };
  }, []);

  const loadImageFromUrl = (url: string) => {
    const img = new Image();
    // Only set crossOrigin for cross-origin images
    if (url.startsWith('http') && !url.includes(window.location.hostname)) {
      img.crossOrigin = "Anonymous";
    }
    img.src = url;
    img.onerror = () => {
      setError('Failed to load image. Please try another image.');
    };
    img.onload = () => {
      setError(null);
      setImageElement(img);
      setOriginalImage(url);
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError('File size exceeds 10MB limit.');
      return;
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, GIF, or WebP).');
      return;
    }

    // Revoke previous object URL to prevent memory leaks
    if (previousObjectUrlRef.current) {
      URL.revokeObjectURL(previousObjectUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    previousObjectUrlRef.current = url;
    loadImageFromUrl(url);
  };

  const handleTransformationSelect = (type: TransformationType) => {
    setActiveTab(type);
    setIsSidebarOpen(false);
  };

  // The main processing loop
  useEffect(() => {
    if (!imageElement || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = imageElement.width;
    canvas.height = imageElement.height;

    // Draw original
    ctx.drawImage(imageElement, 0, 0);
    
    // Get Data
    let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // Convert to Grayscale for proper processing logic if it's not already
    // This simplifies the histograms and logic to 1 channel effectively
    applyGrayscale(imageData.data);
    
    // Calculate Input Histogram (of the grayscale version)
    setInputHistogram(calculateHistogram(imageData.data));

    // Process
    setIsProcessing(true);
    
    // Use requestAnimationFrame or slight timeout to allow UI to not freeze if heavy
    const timer = setTimeout(() => {
      const resultImageData = processImage(imageData, activeTab, params);
      
      // Calculate Output Histogram
      setOutputHistogram(calculateHistogram(resultImageData.data));

      // Put back to canvas to get data URL
      ctx.putImageData(resultImageData, 0, 0);
      setProcessedImageUrl(canvas.toDataURL());
      setIsProcessing(false);
    }, 10);

    return () => clearTimeout(timer);

  }, [imageElement, activeTab, params]);


  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="bg-blue-600 p-2 rounded-lg hidden sm:block">
              <Sliders className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Image<span className="text-blue-500">Processing</span> Lab
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             <label className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs md:text-sm font-medium rounded-lg cursor-pointer transition-colors border border-slate-700">
              <Upload className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Upload Image</span>
              <span className="sm:hidden">Upload</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border-b border-red-800 text-red-200 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full p-3 md:p-4 lg:p-8 gap-6 grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm transition-opacity" 
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation (Drawer on Mobile) */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 p-6 shadow-2xl 
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:w-auto lg:border-r-0 lg:shadow-none lg:bg-transparent lg:p-0 lg:col-span-3 space-y-6 overflow-y-auto lg:overflow-visible
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex items-center justify-between lg:hidden mb-6">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <Sliders className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-lg">Menu</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400 hover:bg-slate-800 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Transformations</h2>
            {Object.values(TransformationType).map((type) => (
              <button
                key={type}
                onClick={() => handleTransformationSelect(type)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === type
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'
                }`}
              >
                {type}
              </button>
            ))}
          </nav>

          {/* Controls - Desktop Only */}
          <div className="hidden lg:flex lg:flex-col lg:gap-6 sticky top-24">
             <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Settings</h2>
                <ControlPanel type={activeTab} params={params} setParams={setParams} idPrefix="desktop-" />
             </div>
             
             {/* Study Notes - Desktop */}
             <StudyNotes type={activeTab} />
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-4 lg:space-y-6">
          
          {/* Image Display - Side by Side on Mobile */}
          <div className="grid grid-cols-2 gap-3 md:gap-6">
            {/* Input */}
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-center justify-between text-slate-400 text-xs md:text-sm px-1">
                <span className="flex items-center gap-2"><ImageIcon className="w-3 h-3 md:w-4 md:h-4" /> Original</span>
              </div>
              <div className="aspect-square relative bg-slate-900 rounded-lg md:rounded-xl border border-slate-800 overflow-hidden shadow-inner group">
                {originalImage ? (
                  <img src={originalImage} alt="Original image before processing" className="w-full h-full object-contain grayscale" />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-600 text-xs">No Image</div>
                )}
              </div>
               <HistogramChart 
                 data={inputHistogram} 
                 color="#64748b" 
                 title="Input Hist" 
                 className="h-32 md:h-64" // Shorter on mobile
               />
            </div>

            {/* Output */}
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-center justify-between text-slate-400 text-xs md:text-sm px-1">
                <span className="flex items-center gap-2">
                  <RefreshCw className={`w-3 h-3 md:w-4 md:h-4 ${isProcessing ? 'animate-spin text-blue-500' : ''}`} /> 
                  Processed
                </span>
              </div>
              <div className="aspect-square relative bg-slate-900 rounded-lg md:rounded-xl border border-blue-900/30 overflow-hidden shadow-inner ring-1 ring-blue-500/20">
                 {processedImageUrl ? (
                  <img src={processedImageUrl} alt="Processed image after transformation" className="w-full h-full object-contain" />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-600 text-xs">Processing...</div>
                )}
              </div>
              <HistogramChart 
                data={outputHistogram} 
                color="#3b82f6" 
                title="Output Hist" 
                className="h-32 md:h-64" // Shorter on mobile
              />
            </div>
          </div>
          
          {/* Current Transformation Tag (Mobile) */}
          <div className="flex justify-center md:hidden">
            <span className="text-xs bg-blue-900/30 text-blue-300 px-3 py-1 rounded-full border border-blue-800/50">
                {activeTab}
            </span>
          </div>

          {/* Controls - Mobile Only - Rendered in Main Area */}
          <div className="lg:hidden space-y-6 pt-2">
             <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                    <Sliders className="w-4 h-4 text-blue-500" />
                    <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Parameters</h2>
                </div>
                <ControlPanel type={activeTab} params={params} setParams={setParams} idPrefix="mobile-" />
             </div>
             
             {/* Study Notes - Mobile */}
             <StudyNotes type={activeTab} />
          </div>

          {/* Hidden Canvas for Calculations */}
          <canvas ref={canvasRef} className="hidden" />

        </div>
      </main>
    </div>
  );
}