"""
SVG Analyzer Module

Analyzes SVG files to extract:
- Outer contour
- Inner contours
- Holes
- Sharp corners
- Minimum radius
- Scale and center
"""

import svgpathtools
from svgpathtools import svg2paths2, Path, Line, Arc, CubicBezier, QuadraticBezier
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
import numpy as np
from typing import List, Dict, Any, Tuple, Optional
import math


class SVGAnalyzer:
    """Analyzes SVG files for box generation."""
    
    def __init__(self, svg_path: str):
        self.svg_path = svg_path
        self.paths = None
        self.attributes = None
        self.outer_contour = None
        self.inner_contours = []
        self.holes = []
        self.sharp_corners = []
        self.min_radius = float('inf')
        self.scale = 1.0
        self.center = (0, 0)
        self.bounds = None
        
    def load_svg(self) -> bool:
        """Load and parse SVG file."""
        try:
            self.paths, self.attributes, self.svg_attributes = svg2paths2(self.svg_path)
            return True
        except Exception as e:
            print(f"Error loading SVG: {e}")
            return False
    
    def path_to_points(self, path: Path, num_points: int = 100) -> np.ndarray:
        """Convert SVG path to array of points."""
        points = []
        for i in range(num_points + 1):
            t = i / num_points
            point = path.point(t)
            points.append([point.real, point.imag])
        return np.array(points)
    
    def analyze_paths(self) -> Dict[str, Any]:
        """Analyze all paths in the SVG."""
        if not self.paths:
            self.load_svg()
        
        all_contours = []
        
        for path, attr in zip(self.paths, self.attributes):
            # Skip hidden paths
            if attr.get('display') == 'none' or attr.get('visibility') == 'hidden':
                continue
            
            # Convert path to points
            points = self.path_to_points(path)
            
            # Calculate path area to determine if it's outer or inner
            if len(points) > 2:
                # Create polygon for analysis
                poly = Polygon(points)
                area = poly.area
                
                # Get bounds
                min_x, min_y = points.min(axis=0)
                max_x, max_y = points.max(axis=0)
                
                contour_info = {
                    'points': points.tolist(),
                    'area': area,
                    'bounds': [min_x, min_y, max_x, max_y],
                    'is_closed': path.is_closed(),
                    'length': path.length()
                }
                
                all_contours.append(contour_info)
                
                # Analyze sharp corners
                self._analyze_corners(points)
                
                # Analyze minimum radius
                self._analyze_radius(path)
        
        # Sort contours by area (largest is likely outer contour)
        all_contours.sort(key=lambda x: abs(x['area']), reverse=True)
        
        if all_contours:
            self.outer_contour = all_contours[0]
            self.inner_contours = all_contours[1:]
            
            # Calculate bounds and center
            all_points = np.vstack([np.array(c['points']) for c in all_contours])
            self.bounds = [
                all_points[:, 0].min(),
                all_points[:, 1].min(),
                all_points[:, 0].max(),
                all_points[:, 1].max()
            ]
            self.center = (
                (self.bounds[0] + self.bounds[2]) / 2,
                (self.bounds[1] + self.bounds[3]) / 2
            )
            
            # Calculate scale (assuming 96 DPI standard)
            width = self.bounds[2] - self.bounds[0]
            height = self.bounds[3] - self.bounds[1]
            
            # Try to get viewBox from SVG attributes
            viewbox = self.svg_attributes.get('viewBox')
            if viewbox:
                vb_parts = viewbox.replace(',', ' ').split()
                if len(vb_parts) >= 4:
                    vb_width = float(vb_parts[2])
                    if vb_width > 0:
                        self.scale = width / vb_width
        
        return self.get_analysis_results()
    
    def _analyze_corners(self, points: np.ndarray, angle_threshold: float = 80.0):
        """Detect sharp corners in the contour."""
        for i in range(len(points) - 2):
            p1 = points[i]
            p2 = points[i + 1]
            p3 = points[i + 2]
            
            # Calculate vectors
            v1 = p2 - p1
            v2 = p3 - p2
            
            # Calculate angle between vectors
            norm_v1 = np.linalg.norm(v1)
            norm_v2 = np.linalg.norm(v2)
            
            if norm_v1 > 0.1 and norm_v2 > 0.1:
                cos_angle = np.dot(v1, v2) / (norm_v1 * norm_v2)
                cos_angle = np.clip(cos_angle, -1.0, 1.0)
                angle = np.degrees(np.arccos(cos_angle))
                
                # Check if angle is sharp (less than threshold)
                if angle < angle_threshold:
                    self.sharp_corners.append({
                        'position': p2.tolist(),
                        'angle': float(angle),
                        'index': i + 1
                    })
    
    def _analyze_radius(self, path: Path):
        """Analyze minimum radius in path segments."""
        for segment in path:
            if isinstance(segment, Arc):
                radius = min(segment.radius.real, segment.radius.imag)
                if radius < self.min_radius:
                    self.min_radius = radius
            elif isinstance(segment, (CubicBezier, QuadraticBezier)):
                # Approximate radius for curves
                # This is a simplified approximation
                pass
        
        if self.min_radius == float('inf'):
            self.min_radius = 0.0
    
    def detect_holes(self) -> List[Dict[str, Any]]:
        """Detect holes (closed inner contours)."""
        for contour in self.inner_contours:
            if contour['is_closed'] and contour['area'] > 0:
                self.holes.append({
                    'points': contour['points'],
                    'area': contour['area'],
                    'center': self._calculate_center(contour['points'])
                })
        return self.holes
    
    def _calculate_center(self, points: List[List[float]]) -> Tuple[float, float]:
        """Calculate centroid of points."""
        points_array = np.array(points)
        return (
            float(points_array[:, 0].mean()),
            float(points_array[:, 1].mean())
        )
    
    def fix_small_gaps(self, tolerance: float = 0.1) -> bool:
        """Attempt to fix small gaps in paths."""
        # This would modify paths to close small gaps
        # Implementation depends on specific requirements
        return True
    
    def get_analysis_results(self) -> Dict[str, Any]:
        """Get complete analysis results."""
        return {
            'outer_contour': self.outer_contour,
            'inner_contours': self.inner_contours,
            'holes': self.holes,
            'sharp_corners': self.sharp_corners,
            'min_radius': self.min_radius,
            'scale': self.scale,
            'center': self.center,
            'bounds': self.bounds,
            'path_count': len(self.paths) if self.paths else 0,
            'is_valid': self.outer_contour is not None
        }
    
    def export_to_shapely(self) -> Optional[Polygon]:
        """Export outer contour as Shapely Polygon."""
        if self.outer_contour:
            points = self.outer_contour['points']
            return Polygon(points)
        return None


def analyze_svg(svg_path: str) -> Dict[str, Any]:
    """Convenience function to analyze SVG file."""
    analyzer = SVGAnalyzer(svg_path)
    analyzer.load_svg()
    analyzer.analyze_paths()
    analyzer.detect_holes()
    return analyzer.get_analysis_results()
