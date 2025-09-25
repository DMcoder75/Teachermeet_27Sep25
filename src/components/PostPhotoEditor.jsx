import React, { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import { 
  X, 
  Upload,
  RefreshCw,
  Sliders,
  Grid,
  Trash2,
  Plus,
  Image as ImageIcon
} from 'lucide-react';

const PostPhotoEditor = ({ 
  isOpen, 
  onClose, 
  onSave, 
  maxPhotos = 4,
  title = "Add Photos to Post"
}) => {
  const [photos, setPhotos] = useState([]);
  const [currentEditIndex, setCurrentEditIndex] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Filter states for current editing photo
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0
  });

  const fileInputRef = useRef(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const remainingSlots = maxPhotos - photos.length;
    const filesToAdd = files.slice(0, remainingSlots);

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const newPhoto = {
          id: Date.now() + Math.random(),
          originalSrc: reader.result,
          editedSrc: null,
          filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            blur: 0
          },
          crop: { x: 0, y: 0 },
          zoom: 1
        };
        setPhotos(prev => [...prev, newPhoto]);
      };
      reader.readAsDataURL(file);
    });
  };

  const startEditing = (index) => {
    const photo = photos[index];
    setCurrentEditIndex(index);
    setCrop(photo.crop);
    setZoom(photo.zoom);
    setFilters(photo.filters);
  };

  const stopEditing = () => {
    setCurrentEditIndex(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0
    });
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    if (currentEditIndex === index) {
      stopEditing();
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

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async (imageSrc, pixelCrop, filters = {}) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Apply filters
    ctx.filter = `
      brightness(${filters.brightness || 100}%) 
      contrast(${filters.contrast || 100}%) 
      saturate(${filters.saturation || 100}%) 
      blur(${filters.blur || 0}px)
    `;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.95);
    });
  };

  const applyEdits = async () => {
    if (currentEditIndex === null || !croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      const photo = photos[currentEditIndex];
      const croppedImage = await getCroppedImg(
        photo.originalSrc,
        croppedAreaPixels,
        filters
      );
      
      const editedSrc = URL.createObjectURL(croppedImage);
      
      setPhotos(prev => prev.map((p, i) => 
        i === currentEditIndex 
          ? { ...p, editedSrc, filters, crop, zoom }
          : p
      ));
      
      stopEditing();
    } catch (error) {
      console.error('Error processing image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = () => {
    const processedPhotos = photos.map(photo => ({
      src: photo.editedSrc || photo.originalSrc,
      filters: photo.filters
    }));
    onSave(processedPhotos);
    onClose();
  };

  const currentPhoto = currentEditIndex !== null ? photos[currentEditIndex] : null;
  const filterStyle = currentPhoto ? {
    filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) blur(${filters.blur}px)`
  } : {};

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex">
        {/* Main Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-500">
                {photos.length}/{maxPhotos} photos • 16:9 aspect ratio recommended
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Photo Grid or Editor */}
          <div className="flex-1 relative bg-gray-100">
            {currentEditIndex !== null ? (
              // Photo Editor View
              <div className="relative w-full h-full" style={filterStyle}>
                <Cropper
                  image={currentPhoto.originalSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={16/9}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  showGrid={showGrid}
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
              // Photo Grid View
              <div className="p-6 h-full overflow-auto">
                <div className="grid grid-cols-2 gap-4 h-full">
                  {photos.map((photo, index) => (
                    <div key={photo.id} className="relative group">
                      <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={photo.editedSrc || photo.originalSrc}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                          <button
                            onClick={() => startEditing(index)}
                            className="bg-white text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-100"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => removePhoto(index)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add Photo Button */}
                  {photos.length < maxPhotos && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-video border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-400 hover:bg-blue-50 transition-colors"
                    >
                      <Plus className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-gray-500 text-sm">Add Photo</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="p-4 border-t bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {currentEditIndex !== null ? (
                  <>
                    <button
                      onClick={stopEditing}
                      className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel Edit</span>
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
                  </>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Add Photos</span>
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-3">
                {currentEditIndex !== null ? (
                  <button
                    onClick={applyEdits}
                    disabled={isProcessing}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {isProcessing ? 'Applying...' : 'Apply Changes'}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={onClose}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Add to Post
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Controls (only show when editing) */}
        {currentEditIndex !== null && (
          <div className="w-80 border-l bg-gray-50 flex flex-col">
            {/* Zoom Control */}
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900 mb-4">Crop & Zoom</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zoom: {Math.round(zoom * 100)}%
                </label>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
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
                />
              </div>

              {/* Quick Actions */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Quick Actions</h4>
                <button
                  onClick={resetFilters}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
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

export default PostPhotoEditor;
