// Project types
export interface Project {
  id: number;
  name: string;
  description?: string;
  width: number;
  height: number;
  depth: number;
  wallThickness: number;
  bottomThickness: number;
  lidThickness: number;
  clearance: number;
  lidType: string;
  hingeType: string;
  hingeCount: number;
  hingeDiameter: number;
  hingeLength: number;
  lockType: string;
  outerRadius: number;
  innerRadius: number;
  dividersConfig: Divider[];
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

// SVG Analysis result
export interface SVGAnalysis {
  outer_contour?: Contour;
  inner_contours?: Contour[];
  holes?: Hole[];
  sharp_corners?: SharpCorner[];
  min_radius: number;
  scale: number;
  center: [number, number];
  bounds?: [number, number, number, number];
  path_count: number;
  is_valid: boolean;
}

export interface Contour {
  points: number[][];
  area: number;
  bounds: number[];
  is_closed: boolean;
  length: number;
}

export interface Hole {
  points: number[][];
  area: number;
  center: [number, number];
}

export interface SharpCorner {
  position: number[];
  angle: number;
  index: number;
}

// Box settings
export interface BoxSettings {
  width: number;
  height: number;
  depth: number;
  wallThickness: number;
  bottomThickness: number;
  lidThickness: number;
  clearance: number;
  lidType: 'hinged' | 'removable' | 'magnetic' | 'snap_fit' | 'none';
  hingeType: 'classic' | 'print_in_place' | 'pin' | 'living' | 'removable';
  hingeCount: number;
  hingeDiameter: number;
  hingeLength: number;
  lockType: 'snap' | 'magnet' | 'friction' | 'none';
  outerRadius: number;
  innerRadius: number;
  materialType: 'PLA' | 'PETG' | 'ABS';
}

// Divider types
export interface Divider {
  id: string;
  type: 'vertical' | 'horizontal' | 'diagonal' | 'custom';
  position: [number, number];
  rotation: number;
  thickness: number;
  height: number;
  length: number;
  label?: string;
  color?: string;
}

// Export options
export interface ExportOptions {
  format: 'stl' | 'step' | 'obj' | '3mf' | 'glb';
  quality: 'high' | 'medium' | 'low';
}

// API response types
export interface UploadResponse {
  id: number;
  filename: string;
  analysis: SVGAnalysis;
  message: string;
}

export interface GenerateResponse {
  id: number;
  project_id: number;
  file_type: string;
  stats: {
    has_base: boolean;
    has_lid: boolean;
    divider_count: number;
    estimated_volume: number;
    estimated_surface_area: number;
  };
  download_url: string;
}

// Preset types
export interface BoxPreset {
  id: number;
  name: string;
  category: string;
  parameters: Partial<BoxSettings>;
}
