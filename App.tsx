import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { generateProductImage } from './services/geminiService';
import type { ImageData } from './types';

const App: React.FC = () => {
  const [productImage, setProductImage] = useState<ImageData | null>(null);
  const [backgroundPrompt, setBackgroundPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (imageData: ImageData | null) => {
    setProductImage(imageData);
    setGeneratedImage(null);
    setError(null);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!productImage || !backgroundPrompt.trim()) {
      setError("Please upload a product image and describe the background.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateProductImage(productImage, backgroundPrompt);
      if (result) {
        setGeneratedImage(result);
      } else {
        setError("Failed to generate image. The model did not return an image.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [productImage, backgroundPrompt]);

  const isButtonDisabled = !productImage || !backgroundPrompt.trim() || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            Gemini AI Product Photography
          </h1>
          <p className="text-lg md:text-xl text-gray-400 mt-2">
            Upload a product, describe a scene, and create professional photos instantly.
          </p>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Left Panel: Image Upload */}
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg flex flex-col">
             <h2 className="text-2xl font-semibold mb-4 text-center text-purple-300">1. Upload Product Image</h2>
            <ImageUploader onImageUpload={handleImageUpload} />
          </div>

          {/* Right Panel: Background Prompt */}
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg flex flex-col">
            <h2 className="text-2xl font-semibold mb-4 text-center text-pink-400">2. Describe Background</h2>
            <textarea
              value={backgroundPrompt}
              onChange={(e) => setBackgroundPrompt(e.target.value)}
              placeholder="請簡單描述您想要的場景、風格、需求"
              className="w-full h-full flex-grow bg-gray-900/70 border-2 border-dashed border-gray-600 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors duration-300 resize-none min-h-[200px] md:min-h-0"
            />
          </div>
        </main>
        
        <div className="flex justify-center mb-8">
          <button
            onClick={handleGenerateClick}
            disabled={isButtonDisabled}
            className="px-8 py-4 text-xl font-bold text-white rounded-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-300 shadow-lg disabled:shadow-none"
          >
            {isLoading ? 'Generating...' : 'Run Prompt'}
          </button>
        </div>
        
        {/* Result Section */}
        <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg min-h-[300px] flex items-center justify-center">
          {isLoading && <Spinner />}
          {error && <div className="text-red-400 text-center">{error}</div>}
          {!isLoading && !error && generatedImage && (
             <div className="w-full max-w-lg">
                <h3 className="text-2xl font-semibold text-center mb-4">Generated Image</h3>
                <img src={generatedImage} alt="Generated product" className="rounded-xl shadow-2xl w-full object-contain" />
             </div>
          )}
          {!isLoading && !error && !generatedImage && (
             <div className="text-gray-500 text-center">
                <p className="text-2xl">Your generated image will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;