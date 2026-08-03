'use client';

import { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface SettingsPanelProps {
  project: any;
  onSettingsChange: () => void;
  onGenerateComplete: (modelUrl: string) => void;
}

export default function SettingsPanel({ 
  project, 
  onSettingsChange,
  onGenerateComplete 
}: SettingsPanelProps) {
  const [settings, setSettings] = useState({
    width: project.width || 100,
    height: project.height || 50,
    depth: project.depth || 70,
    wall_thickness: project.wall_thickness || 2,
    bottom_thickness: project.bottom_thickness || 3,
    lid_thickness: project.lid_thickness || 3,
    clearance: project.clearance || 0.2,
    lid_type: project.lid_type || 'hinged',
    hinge_count: project.hinge_count || 2,
    lock_type: project.lock_type || 'snap',
    outer_radius: project.outer_radius || 2,
    inner_radius: project.inner_radius || 1,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSettingChange = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onSettingsChange();
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('quality', 'high');

      // Update project first
      await axios.put(`${API_URL}/api/projects/${project.id}`, {
        width: settings.width,
        height: settings.height,
        depth: settings.depth,
        wall_thickness: settings.wall_thickness,
        bottom_thickness: settings.bottom_thickness,
        lid_thickness: settings.lid_thickness,
        clearance: settings.clearance,
        lid_type: settings.lid_type,
        hinge_count: settings.hinge_count,
        lock_type: settings.lock_type,
        outer_radius: settings.outer_radius,
        inner_radius: settings.inner_radius,
      });

      // Generate model
      const response = await axios.post(
        `${API_URL}/api/projects/${project.id}/generate`,
        formData
      );

      onGenerateComplete(response.data.download_url);
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.response?.data?.detail || 'Failed to generate model');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl space-y-6">
      <h2 className="text-xl font-semibold text-white">
        ⚙️ Box Settings
      </h2>

      {/* Dimensions */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Dimensions
        </h3>
        
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Width (mm)</label>
            <input
              type="number"
              value={settings.width}
              onChange={(e) => handleSettingChange('width', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Height (mm)</label>
            <input
              type="number"
              value={settings.height}
              onChange={(e) => handleSettingChange('height', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Depth (mm)</label>
            <input
              type="number"
              value={settings.depth}
              onChange={(e) => handleSettingChange('depth', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Thickness */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Thickness
        </h3>
        
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Walls (mm)</label>
            <input
              type="number"
              min="1"
              max="8"
              step="0.5"
              value={settings.wall_thickness}
              onChange={(e) => handleSettingChange('wall_thickness', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Bottom (mm)</label>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={settings.bottom_thickness}
              onChange={(e) => handleSettingChange('bottom_thickness', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Lid (mm)</label>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={settings.lid_thickness}
              onChange={(e) => handleSettingChange('lid_thickness', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Lid & Hinges */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Lid & Hinges
        </h3>
        
        <div>
          <label className="block text-xs text-gray-400 mb-1">Lid Type</label>
          <select
            value={settings.lid_type}
            onChange={(e) => handleSettingChange('lid_type', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="hinged">Hinged</option>
            <option value="removable">Removable</option>
            <option value="magnetic">Magnetic</option>
            <option value="snap_fit">Snap Fit</option>
            <option value="none">No Lid</option>
          </select>
        </div>

        {settings.lid_type === 'hinged' && (
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hinge Count</label>
            <input
              type="number"
              min="1"
              max="5"
              value={settings.hinge_count}
              onChange={(e) => handleSettingChange('hinge_count', parseInt(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* Advanced */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Advanced
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Clearance (mm)</label>
            <input
              type="number"
              min="0.1"
              max="0.4"
              step="0.05"
              value={settings.clearance}
              onChange={(e) => handleSettingChange('clearance', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Corner Radius (mm)</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.5"
              value={settings.outer_radius}
              onChange={(e) => handleSettingChange('outer_radius', parseFloat(e.target.value))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className={`w-full py-3 rounded-lg font-medium transition-colors ${
          isGenerating
            ? 'bg-gray-600 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700'
        } text-white`}
      >
        {isGenerating ? 'Generating...' : '🚀 Generate 3D Model'}
      </button>
    </div>
  );
}
