import React, { useState, useCallback } from 'react';
import * as THREE from 'three';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import MosaicScene from './components/MosaicScene';
import { generateParticlesFromText } from './utils/particleUtils';
import { ParticleGroup } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [particleGroups, setParticleGroups] = useState<ParticleGroup[]>([]);
  const [showUI, setShowUI] = useState(true);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setLoading(true);

    try {
      // 1. Load all images as textures
      const texturePromises = Array.from(files).map((file) => {
        return new Promise<THREE.Texture>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const img = new Image();
            img.src = e.target?.result as string;
            img.onload = () => {
              const texture = new THREE.Texture(img);
              texture.needsUpdate = true;
              // Optimize texture settings for pixel art/sharpness or smoothness
              texture.minFilter = THREE.LinearFilter;
              texture.magFilter = THREE.LinearFilter;
              texture.colorSpace = THREE.SRGBColorSpace;
              resolve(texture);
            };
            img.onerror = reject;
          };
          reader.onerror = reject;
          reader.readAsDataURL(file as Blob);
        });
      });

      const textures = await Promise.all(texturePromises);

      // 2. Generate particles
      const groups = generateParticlesFromText("THANKS", textures);
      setParticleGroups(groups);
      
      // Hide UI after successful generation to show off the art
      if (groups.length > 0) {
        setTimeout(() => setShowUI(false), 1000);
      }

    } catch (error) {
      console.error("Error processing images:", error);
      alert("Failed to load images. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden font-sans text-white">
      
      {/* 3D Scene Layer */}
      <MosaicScene particleGroups={particleGroups} />

      {/* UI Overlay */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 flex flex-col items-center justify-center
          ${particleGroups.length > 0 && !showUI ? 'opacity-0' : 'opacity-100'}
        `}
      >
        {/* Initial Empty State / Call to Action */}
        {particleGroups.length === 0 && !loading && (
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-8 rounded-2xl text-center shadow-2xl pointer-events-auto max-w-md mx-4">
            <div className="mb-6 flex justify-center">
               <div className="w-20 h-20 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                 <ImageIcon size={40} className="text-white" />
               </div>
            </div>
            <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
              Mosaic 3D
            </h1>
            <p className="text-gray-300 mb-8 text-lg leading-relaxed">
              Create a living 3D sculpture of the word "THANKS" using your own photos as the building blocks.
            </p>
            
            <label className="cursor-pointer group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 hover:scale-105 hover:border-white/40 active:scale-95">
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
              <Upload className="mr-2 w-5 h-5 group-hover:-translate-y-1 transition-transform" />
              <span>Select Photos (5+)</span>
            </label>
            <p className="mt-4 text-xs text-gray-500">
              Select multiple files for the best effect.
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-black/80 backdrop-blur-sm p-6 rounded-xl flex items-center space-x-4 pointer-events-auto">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            <span className="text-xl font-medium">Processing pixels...</span>
          </div>
        )}
      </div>

      {/* Controls Footer (Only visible when content exists) */}
      {particleGroups.length > 0 && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
          <button
            onClick={() => setShowUI(!showUI)}
            className="pointer-events-auto px-4 py-2 bg-black/50 hover:bg-black/70 text-white/50 hover:text-white rounded-full text-sm transition-all border border-white/5"
          >
            {showUI ? 'Hide UI' : 'Upload New'}
          </button>
          
          {showUI && (
             <div className="pointer-events-auto ml-4">
               <label className="cursor-pointer px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full text-sm transition-colors shadow-lg shadow-purple-900/50">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  Try Different Photos
               </label>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;