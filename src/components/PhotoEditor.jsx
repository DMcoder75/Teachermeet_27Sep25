import React, { useState, useCallback, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { 
  X, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  Download,
  Upload,
  RefreshCw,
  Crop,
  Sliders,
  Grid,
  Square,
  Circle,
  Move,
  RotateCcw
} from 'lucide-react';

const PhotoEditor = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialImage = null,
  aspectRatio = 1, // 1 for square, 16/9 for landscape, etc.
  cropShape = 'rect', // 'rect' or 'round'
  title = "Upload Profile Photo",
  recommendedSize = "400x400 (1:1)"
}) => {
  const [imageSrc, setImageSrc] = useState(initialImage);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0
  });

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetFilters = () => {
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0
    });
  };

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async (imageSrc, pixelCrop, rotation = 0, filters = {}) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const maxSize = Math.max(image.width, image.height);
    const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

    canvas.width = safeArea;
    canvas.height = safeArea;

    ctx.translate(safeArea / 2, safeArea / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-safeArea / 2, -safeArea / 2);

    // Apply filters
    ctx.filter = `
      brightness(${filters.brightness || 100}%) 
      contrast(${filters.contrast || 100}%) 
      saturate(${filters.saturation || 100}%) 
      blur(${filters.blur || 0}px)
    `;

    ctx.drawImage(
      image,
      safeArea / 2 - image.width * 0.5,
      safeArea / 2 - image.height * 0.5
    );

    const data = ctx.getImageData(0, 0, safeArea, safeArea);

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.putImageData(
      data,
      Math.round(0 - safeArea / 2 + image.width * 0.5 - pixelCrop.x),
      Math.round(0 - safeArea / 2 + image.height * 0.5 - pixelCrop.y)
    );

    return new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.95);
    });
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      const croppedImage = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation,
        filters
      );
      
      onSave(croppedImage);
      onClose();
    } catch (error) {
      console.error('Error processing image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const filterStyle = imageSrc ? {
    filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) blur(${filters.blur}px)`
  } : {};

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex">
        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-500">Recommended size: {recommendedSize}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Image Editor */}
          <div className="flex-1 relative bg-gray-100">
            {imageSrc ? (
              <div className="relative w-full h-full" style={filterStyle}>
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={aspectRatio}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  showGrid={showGrid}
                  cropShape={cropShape}
                  style={{
                    containerStyle: {
                      width: '100%',
                      height: '100%',
                      backgroundColor: '#f3f4f6'
                    }
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Select an image to start editing</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Choose Image
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          {imageSrc && (
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Change Image</span>
                  </button>
                  
                  <button
                    onClick={() => setShowGrid(!showGrid)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      showGrid ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                    <span>Grid</span>
                  </button>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isProcessing}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {isProcessing ? 'Processing...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Controls */}
        <div className="w-80 border-l bg-gray-50 flex flex-col">
            {/* Crop Controls */}
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Crop className="w-4 h-4 mr-2" />
                Crop & Transform
              </h3>
              
              {/* Zoom */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zoom: {Math.round(zoom * 100)}%
                </label>
                <div className="flex items-center space-x-2">
                  <ZoomOut className="w-4 h-4 text-gray-400" />
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="flex-1"
                    disabled={!imageSrc}
                  />
                  <ZoomIn className="w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Rotation */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rotation: {rotation}°
                </label>
                <div className="flex items-center space-x-2">
                  <RotateCcw className="w-4 h-4 text-gray-400" />
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="flex-1"
                    disabled={!imageSrc}
                  />
                  <RotateCw className="w-4 h-4 text-gray-400" />
                </div>
              </div>

              <button
                onClick={resetCrop}
                disabled={!imageSrc}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset Crop</span>
              </button>
            </div>

            {/* Filters & Adjustments */}
            <div className="p-4 flex-1">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Sliders className="w-4 h-4 mr-2" />
                Filters & Adjustments
              </h3>

              {/* Brightness */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brightness: {filters.brightness}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={filters.brightness}
                  onChange={(e) => setFilters(prev => ({ ...prev, brightness: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-red"
                  disabled={!imageSrc}
                />
              </div>

              {/* Contrast */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contrast: {filters.contrast}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={filters.contrast}
                  onChange={(e) => setFilters(prev => ({ ...prev, contrast: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-red"
                  disabled={!imageSrc}
                />
              </div>

              {/* Saturation */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Saturation: {filters.saturation}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={filters.saturation}
                  onChange={(e) => setFilters(prev => ({ ...prev, saturation: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-red"
                  disabled={!imageSrc}
                />
              </div>

              {/* Blur */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blur: {filters.blur}px
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.1}
                  value={filters.blur}
                  onChange={(e) => setFilters(prev => ({ ...prev, blur: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-red"
                  disabled={!imageSrc}
                />
              </div>

              {/* Quick Actions */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Quick Actions</h4>
                <button
                  onClick={resetFilters}
                  disabled={!imageSrc}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Custom CSS for red sliders */}
      <style jsx>{`
        .slider-red::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .slider-red::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
};

export default PhotoEditor;
