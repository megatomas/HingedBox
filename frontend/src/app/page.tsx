'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import BoxPreview from '@/components/BoxPreview';
import DividerEditor from '@/components/DividerEditor';
import UploadSection from '@/components/UploadSection';
import SettingsPanel from '@/components/SettingsPanel';
import DividerPanel from '@/components/DividerPanel';
import { useBoxFactoryStore } from '@/store/boxFactoryStore';
import type { Divider } from '@/types';

export default function Home() {
  const { 
    currentProject, 
    settings, 
    dividers, 
    generatedModelUrl,
    updateSettings,
    addDivider,
    updateDivider,
    removeDivider,
    selectDivider,
    selectedDivider,
    setActiveTab,
    activeTab 
  } = useBoxFactoryStore();

  const [svgFile, setSvgFile] = useState<File | null>(null);
  const [svgAnalysis, setSvgAnalysis] = useState<any>(null);

  const handleFileUpload = async (file: File) => {
    setSvgFile(file);
  };

  const handleProjectCreated = (newProject: any) => {
    // Update store with project
    useBoxFactoryStore.getState().setCurrentProject(newProject);
  };

  const handleModelGenerated = (modelUrl: string) => {
    useBoxFactoryStore.getState().setGeneratedModelUrl(modelUrl);
    setActiveTab('export');
  };

  const handleDividerSelect = (id: string) => {
    selectDivider(id);
  };

  const handleDividerMove = (id: string, position: [number, number]) => {
    updateDivider(id, { position });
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
            Automatic 3D box generation from SVG with interactive divider editor
          </p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column - Upload & Settings */}
          <div className="lg:col-span-1 space-y-6">
            <UploadSection 
              onFileUpload={handleFileUpload}
              onAnalysisComplete={setSvgAnalysis}
              onProjectCreated={handleProjectCreated}
            />
            
            {/* Tab Navigation */}
            {currentProject && (
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  ⚙️ Settings
                </button>
                <button
                  onClick={() => setActiveTab('dividers')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'dividers'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  📐 Dividers
                </button>
              </div>
            )}

            {currentProject && activeTab === 'settings' && (
              <SettingsPanel
                project={currentProject}
                onSettingsChange={() => {}}
                onGenerateComplete={handleModelGenerated}
              />
            )}

            {currentProject && activeTab === 'dividers' && (
              <DividerPanel />
            )}
          </div>

          {/* Right Column - 3D Preview */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden h-[700px]">
              <Canvas>
                <PerspectiveCamera makeDefault position={[150, 150, 150]} />
                <OrbitControls />
                <Environment preset="studio" />
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                
                {/* Box Preview */}
                <BoxPreview 
                  modelUrl={generatedModelUrl}
                  settings={settings}
                />
                
                {/* Divider Editor Overlay */}
                {currentProject && activeTab === 'dividers' && (
                  <DividerEditor
                    dividers={dividers}
                    boxWidth={settings.width}
                    boxDepth={settings.depth}
                    onDividerMove={handleDividerMove}
                    onDividerSelect={handleDividerSelect}
                    selectedDividerId={selectedDivider}
                  />
                )}
              </Canvas>
            </div>

            {/* Export Section */}
            {generatedModelUrl && (
              <div className="mt-6 bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-4">
                  📥 Export Model
                </h2>
                <div className="flex gap-4 flex-wrap">
                  <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                    Download STL
                  </button>
                  <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                    Download STEP
                  </button>
                  <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                    Download 3MF
                  </button>
                  <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                    Download OBJ
                  </button>
                </div>
              </div>
            )}

            {/* Stats */}
            {currentProject && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-800 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Dimensions</p>
                  <p className="text-white font-mono">{settings.width} × {settings.height} × {settings.depth} mm</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Wall Thickness</p>
                  <p className="text-white font-mono">{settings.wallThickness} mm</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Dividers</p>
                  <p className="text-white font-mono">{dividers.length}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Status</p>
                  <p className="text-white font-mono">{generatedModelUrl ? '✅ Ready' : '⏳ Draft'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
