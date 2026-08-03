'use client';

import { useState } from 'react';
import { useBoxFactoryStore } from '@/store/boxFactoryStore';
import type { Divider } from '@/types';

export default function DividerPanel() {
  const { dividers, addDivider, updateDivider, removeDivider, settings } = useBoxFactoryStore();
  const [selectedType, setSelectedType] = useState<'vertical' | 'horizontal' | 'diagonal'>('vertical');

  const handleAddDivider = () => {
    const newDivider: Divider = {
      id: `divider-${Date.now()}`,
      type: selectedType,
      position: [0, 0],
      rotation: selectedType === 'diagonal' ? 45 : 0,
      thickness: settings.wallThickness,
      height: settings.height - settings.bottomThickness,
      length: selectedType === 'vertical' ? settings.depth : settings.width,
      color: '#60a5fa',
    };

    addDivider(newDivider);
  };

  const handleCreateGrid = () => {
    const rows = 3;
    const cols = 3;
    const gapX = settings.width / cols;
    const gapY = settings.depth / rows;

    // Add vertical dividers
    for (let i = 1; i < cols; i++) {
      const x = -settings.width / 2 + i * gapX;
      const divider: Divider = {
        id: `divider-v-${i}`,
        type: 'vertical',
        position: [x, 0],
        rotation: 0,
        thickness: settings.wallThickness,
        height: settings.height - settings.bottomThickness,
        length: settings.depth,
        color: '#60a5fa',
      };
      addDivider(divider);
    }

    // Add horizontal dividers
    for (let i = 1; i < rows; i++) {
      const y = -settings.depth / 2 + i * gapY;
      const divider: Divider = {
        id: `divider-h-${i}`,
        type: 'horizontal',
        position: [0, y],
        rotation: 0,
        thickness: settings.wallThickness,
        height: settings.height - settings.bottomThickness,
        length: settings.width,
        color: '#60a5fa',
      };
      addDivider(divider);
    }
  };

  const handleClearDividers = () => {
    dividers.forEach((d) => removeDivider(d.id));
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl space-y-6">
      <h2 className="text-xl font-semibold text-white">📐 Divider Editor</h2>

      {/* Add Divider */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Add Divider
        </h3>

        <div className="flex gap-2">
          <button
            onClick={() => setSelectedType('vertical')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === 'vertical'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            ↕️ Vertical
          </button>
          <button
            onClick={() => setSelectedType('horizontal')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === 'horizontal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            ↔️ Horizontal
          </button>
          <button
            onClick={() => setSelectedType('diagonal')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === 'diagonal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            ↗️ Diagonal
          </button>
        </div>

        <button
          onClick={handleAddDivider}
          className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
        >
          ➕ Add Divider
        </button>
      </div>

      {/* Grid Generator */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Grid Generator
        </h3>

        <button
          onClick={handleCreateGrid}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
        >
          📊 Create 3x3 Grid
        </button>
      </div>

      {/* Divider List */}
      {dividers.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
            Dividers ({dividers.length})
          </h3>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {dividers.map((divider) => (
              <div
                key={divider.id}
                className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {divider.type === 'vertical' ? '↕️' : divider.type === 'horizontal' ? '↔️' : '↗️'}
                  </span>
                  <span className="text-sm text-gray-300 capitalize">{divider.type}</span>
                </div>

                <button
                  onClick={() => removeDivider(divider.id)}
                  className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
                  title="Remove divider"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleClearDividers}
            className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            🧹 Clear All Dividers
          </button>
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 p-4 bg-gray-700/50 rounded-lg">
        <h3 className="text-sm font-medium text-gray-300 mb-2">💡 Tips:</h3>
        <ul className="text-xs text-gray-400 space-y-1">
          <li>• Click on dividers in 3D view to select</li>
          <li>• Use grid generator for quick organization</li>
          <li>• Adjust thickness to match your wall settings</li>
          <li>• Dividers will be included in the final model</li>
        </ul>
      </div>
    </div>
  );
}
