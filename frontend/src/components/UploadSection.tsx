'use client';

import { useState, useRef } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface UploadSectionProps {
  onFileUpload: (file: File) => void;
  onAnalysisComplete: (analysis: any) => void;
  onProjectCreated: (project: any) => void;
}

export default function UploadSection({ 
  onFileUpload, 
  onAnalysisComplete,
  onProjectCreated 
}: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    const allowedTypes = ['image/svg+xml', 'image/dxf', 'image/png', 'image/jpeg', 'image/jpg'];
    const allowedExtensions = ['.svg', '.dxf', '.png', '.jpg', '.jpeg'];
    
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedExtensions.includes(fileExt)) {
      setError('Unsupported file type. Please upload SVG, DXF, PNG, or JPG.');
      return;
    }

    setIsUploading(true);
    setError(null);
    onFileUpload(file);

    try {
      // Upload SVG
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_URL}/api/upload/svg`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      onAnalysisComplete(response.data.analysis);

      // Create project
      const projectResponse = await axios.post(`${API_URL}/api/projects`, {
        name: file.name.replace(/\.[^/.]+$/, ''),
        svg_file_id: response.data.id,
        width: 100,
        height: 50,
        depth: 70,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      onProjectCreated(projectResponse.data);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.response?.data?.detail || 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
      <h2 className="text-xl font-semibold text-white mb-4">
        📤 Upload Design
      </h2>

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-gray-600 hover:border-gray-500'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,.dxf,.png,.jpg,.jpeg"
          onChange={handleFileSelect}
          className="hidden"
        />

        {isUploading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-400">Uploading and analyzing...</p>
          </div>
        ) : (
          <>
            <div className="text-6xl mb-4">🎨</div>
            <p className="text-gray-300 mb-2">
              Drag & drop your file here
            </p>
            <p className="text-gray-500 text-sm mb-4">
              or click to browse
            </p>
            <p className="text-gray-600 text-xs">
              Supported: SVG, DXF, PNG, JPG
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Quick tips */}
      <div className="mt-6 p-4 bg-gray-700/50 rounded-lg">
        <h3 className="text-sm font-medium text-gray-300 mb-2">💡 Tips:</h3>
        <ul className="text-xs text-gray-400 space-y-1">
          <li>• Use closed contours for best results</li>
          <li>• SVG files work better than raster images</li>
          <li>• Ensure your design has proper scale</li>
          <li>• Avoid self-intersecting paths</li>
        </ul>
      </div>
    </div>
  );
}
