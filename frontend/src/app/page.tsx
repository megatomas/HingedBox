'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import BoxPreview from '@/components/BoxPreview';
import UploadSection from '@/components/UploadSection';
import SettingsPanel from '@/components/SettingsPanel';

export default function Home() {
  const [svgFile, setSvgFile] = useState<File | null>(null);
  const [svgAnalysis, setSvgAnalysis] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [generatedModel, setGeneratedModel] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setSvgFile(file);
    // Upload and analyze will be handled by the component
  };

  const handleProjectCreated = (newProject: any) => {
    setProject(newProject);
  };

  const handleModelGenerated = (modelUrl: string) => {
    setGeneratedModel(modelUrl);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-white">
            📦 BoxFactory AI
          </h1>
          <p className="text-sm text-gray-400">
            Automatic 3D box generation from SVG
          </p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Settings */}
          <div className="lg:col-span-1 space-y-6">
            <UploadSection 
              onFileUpload={handleFileUpload}
              onAnalysisComplete={setSvgAnalysis}
              onProjectCreated={handleProjectCreated}
            />
            
            {project && (
              <SettingsPanel
                project={project}
                onSettingsChange={() => {}}
                onGenerateComplete={handleModelGenerated}
              />
            )}
          </div>

          {/* Right Column - 3D Preview */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden h-[600px]">
              {generatedModel || project ? (
                <Canvas>
                  <PerspectiveCamera makeDefault position={[100, 100, 100]} />
                  <OrbitControls />
                  <Environment preset="studio" />
                  <ambientLight intensity={0.5} />
                  <directionalLight position={[10, 10, 5]} intensity={1} />
                  <BoxPreview 
                    modelUrl={generatedModel}
                    project={project}
                  />
                </Canvas>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <div className="text-6xl mb-4">📦</div>
                    <p className="text-lg">Upload an SVG to preview your box</p>
                    <p className="text-sm mt-2">Supports SVG, DXF, PNG, JPG</p>
                  </div>
                </div>
              )}
            </div>

            {/* Export Section */}
            {generatedModel && (
              <div className="mt-6 bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-4">
                  Export Model
                </h2>
                <div className="flex gap-4">
                  <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                    Download STL
                  </button>
                  <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                    Download STEP
                  </button>
                  <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                    Download 3MF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
