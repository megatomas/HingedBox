import axios from 'axios';
import type { Project, UploadResponse, GenerateResponse, BoxPreset } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Upload SVG file
export const uploadSVG = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/api/upload/svg', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

// Create project
export const createProject = async (data: {
  name: string;
  svg_file_id?: number;
  width?: number;
  height?: number;
  depth?: number;
  wall_thickness?: number;
}): Promise<Project> => {
  const formData = new FormData();
  formData.append('name', data.name);
  if (data.svg_file_id) formData.append('svg_file_id', data.svg_file_id.toString());
  if (data.width) formData.append('width', data.width.toString());
  if (data.height) formData.append('height', data.height.toString());
  if (data.depth) formData.append('depth', data.depth.toString());
  if (data.wall_thickness) formData.append('wall_thickness', data.wall_thickness.toString());

  const response = await api.post('/api/projects', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return response.data;
};

// Get project
export const getProject = async (projectId: number): Promise<Project> => {
  const response = await api.get(`/api/projects/${projectId}`);
  return response.data;
};

// Update project
export const updateProject = async (
  projectId: number,
  settings: Partial<{
    width: number;
    height: number;
    depth: number;
    wall_thickness: number;
    bottom_thickness: number;
    lid_thickness: number;
    clearance: number;
    lid_type: string;
    hinge_type: string;
    hinge_count: number;
    lock_type: string;
    outer_radius: number;
    inner_radius: number;
    dividers_config: any[];
  }>
): Promise<{ id: number; status: string }> => {
  const response = await api.put(`/api/projects/${projectId}`, null, {
    params: settings,
  });
  return response.data;
};

// Generate model
export const generateModel = async (
  projectId: number,
  quality: 'high' | 'medium' | 'low' = 'high'
): Promise<GenerateResponse> => {
  const formData = new FormData();
  formData.append('quality', quality);

  const response = await api.post(`/api/projects/${projectId}/generate`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

// List projects
export const listProjects = async (): Promise<Project[]> => {
  const response = await api.get('/api/projects');
  return response.data;
};

// Get presets
export const getPresets = async (): Promise<BoxPreset[]> => {
  const response = await api.get('/api/presets');
  return response.data;
};

// Download file
export const downloadFile = async (url: string, filename: string): Promise<void> => {
  const response = await api.get(url, {
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'application/octet-stream' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(link.href);
};
