"""
Box Generator Module using CadQuery

Generates 3D box models from SVG contours with customizable parameters.
"""

import cadquery as cq
from typing import Dict, Any, List, Optional, Tuple
import numpy as np
from datetime import datetime


class BoxGenerator:
    """Generates 3D box models from SVG analysis results."""
    
    def __init__(self, svg_analysis: Dict[str, Any], params: Dict[str, Any]):
        self.svg_analysis = svg_analysis
        self.params = params
        
        # Box dimensions
        self.width = params.get('width', 100.0)
        self.height = params.get('height', 50.0)
        self.depth = params.get('depth', 70.0)
        
        # Thickness settings
        self.wall_thickness = params.get('wall_thickness', 2.0)
        self.bottom_thickness = params.get('bottom_thickness', 3.0)
        self.lid_thickness = params.get('lid_thickness', 3.0)
        
        # Clearances
        self.clearance = params.get('clearance', 0.2)
        self.hinge_clearance = params.get('hinge_clearance', 0.15)
        
        # Lid and hinge settings
        self.lid_type = params.get('lid_type', 'hinged')
        self.hinge_type = params.get('hinge_type', 'classic')
        self.hinge_count = params.get('hinge_count', 2)
        self.hinge_diameter = params.get('hinge_diameter', 5.0)
        self.hinge_length = params.get('hinge_length', 10.0)
        
        # Lock settings
        self.lock_type = params.get('lock_type', 'snap')
        self.lock_force = params.get('lock_force', 0.5)
        
        # Fillet and chamfer
        self.outer_radius = params.get('outer_radius', 2.0)
        self.inner_radius = params.get('inner_radius', 1.0)
        
        # Material compensation
        self.material_type = params.get('material_type', 'PLA')
        
        # Dividers
        self.dividers_config = params.get('dividers_config', [])
        
        # Result
        self.assembly = None
        self.base = None
        self.lid = None
        self.dividers = []
        
    def generate(self) -> cq.Assembly:
        """Generate complete box assembly."""
        # Generate base
        self.base = self._generate_base()
        
        # Generate lid
        if self.lid_type != 'none':
            self.lid = self._generate_lid()
        
        # Generate dividers
        if self.dividers_config:
            self.dividers = self._generate_dividers()
        
        # Create assembly
        self.assembly = cq.Assembly()
        self.assembly.add(self.base, name='base')
        
        if self.lid:
            if self.lid_type == 'hinged':
                # Add lid with hinge constraint
                self._add_hinged_lid()
            else:
                self.assembly.add(self.lid, name='lid')
        
        for i, divider in enumerate(self.dividers):
            self.assembly.add(divider, name=f'divider_{i}')
        
        return self.assembly
    
    def _generate_base(self) -> cq.Workplane:
        """Generate box base."""
        # Get outer contour from SVG analysis
        outer_contour = self.svg_analysis.get('outer_contour')
        
        if outer_contour:
            # Use SVG contour
            points = outer_contour.get('points', [])
            if points:
                # Scale and extrude SVG contour
                base = self._extrude_contour(points, self.bottom_thickness)
            else:
                # Fallback to rectangular base
                base = self._generate_rectangular_base()
        else:
            # Generate rectangular base from dimensions
            base = self._generate_rectangular_base()
        
        # Add walls
        base = self._add_walls(base)
        
        # Add fillets
        if self.outer_radius > 0:
            base = base.edges().fillet(self.outer_radius)
        
        return base
    
    def _generate_rectangular_base(self) -> cq.Workplane:
        """Generate simple rectangular base."""
        return (
            cq.Workplane('XY')
            .box(self.width, self.depth, self.bottom_thickness)
        )
    
    def _extrude_contour(self, points: List[List[float]], height: float) -> cq.Workplane:
        """Extrude a 2D contour to 3D."""
        # Create face from points
        wire = cq.Wire.makePolygon([cq.Vector(p[0], p[1], 0) for p in points])
        
        # Extrude
        solid = cq.Solid.extrudeLinearWithRotation(
            cq.Face.makeFromWires(wire),
            cq.Vector(0, 0, 0),
            cq.Vector(0, 0, height)
        )
        
        return cq.Workplane('XY').newObject([solid])
    
    def _add_walls(self, base: cq.Workplane) -> cq.Workplane:
        """Add walls to the base."""
        wall_height = self.height - self.bottom_thickness
        
        # Shell the base to create walls
        if self.wall_thickness > 0:
            # Remove top face and shell
            base = base.faces('>Z').vals()[0]
            base = base.shell(thickness=self.wall_thickness)
        
        return base
    
    def _generate_lid(self) -> cq.Workplane:
        """Generate box lid."""
        # Lid dimensions (slightly larger for clearance)
        lid_width = self.width + self.clearance * 2
        lid_depth = self.depth + self.clearance * 2
        
        # Create lid base
        lid = (
            cq.Workplane('XY')
            .box(lid_width, lid_depth, self.lid_thickness)
        )
        
        # Add rim for snap fit
        if self.lock_type == 'snap':
            lid = self._add_snap_rim(lid)
        
        # Add hinge mounts
        if self.lid_type == 'hinged':
            lid = self._add_hinge_mounts(lid, is_lid=True)
        
        return lid
    
    def _add_snap_rim(self, lid: cq.Workplane) -> cq.Workplane:
        """Add snap-fit rim to lid."""
        rim_height = min(5.0, self.height * 0.3)
        rim_thickness = self.wall_thickness * 0.8
        
        # Add rim around edges
        lid = (
            lid.faces('<Z')
            .workplane()
            .offset2d(-self.clearance)
            .extrude(-rim_height)
        )
        
        return lid
    
    def _add_hinge_mounts(self, part: cq.Workplane, is_lid: bool) -> cq.Workplane:
        """Add hinge mounting points."""
        hinge_spacing = self.width / (self.hinge_count + 1)
        
        for i in range(self.hinge_count):
            x_pos = -self.width / 2 + (i + 1) * hinge_spacing
            
            # Create hinge barrel
            barrel = (
                cq.Workplane('YZ')
                .workplane(offset=x_pos)
                .cylinder(self.hinge_length, self.hinge_diameter / 2)
            )
            
            part = part.union(barrel)
        
        return part
    
    def _add_hinged_lid(self):
        """Add lid with hinge constraints."""
        # Position for hinged lid
        hinge_y = self.depth / 2
        
        self.assembly.add(
            self.lid,
            name='lid',
            loc=cq.Location(
                cq.Vector(0, hinge_y, self.height)
            )
        )
    
    def _generate_dividers(self) -> List[cq.Workplane]:
        """Generate internal dividers from config."""
        dividers = []
        
        for divider_cfg in self.dividers_config:
            divider_type = divider_cfg.get('type', 'vertical')
            position = divider_cfg.get('position', [0, 0])
            rotation = divider_cfg.get('rotation', 0)
            thickness = divider_cfg.get('thickness', self.wall_thickness)
            height = divider_cfg.get('height', self.height - self.bottom_thickness)
            length = divider_cfg.get('length', self.depth)
            
            if divider_type == 'vertical':
                divider = (
                    cq.Workplane('XY')
                    .box(thickness, length, height)
                )
            elif divider_type == 'horizontal':
                divider = (
                    cq.Workplane('XY')
                    .box(length, thickness, height)
                )
            else:
                # Custom angle
                divider = (
                    cq.Workplane('XY')
                    .box(thickness, length, height)
                    .rotateAboutCenter((0, 0, 0), (0, 0, 1), rotation)
                )
            
            # Position divider
            divider = divider.translate(cq.Vector(position[0], position[1], self.bottom_thickness))
            
            dividers.append(divider)
        
        return dividers
    
    def export_stl(self, filepath: str, tolerance: float = 0.01) -> str:
        """Export model to STL format."""
        if self.assembly:
            # Convert assembly to compound
            compound = self.assembly.toCompound()
            
            # Export
            cq.exporters.export(
                compound,
                filepath,
                cq.exporters.ExportTypes.STL,
                tolerance=tolerance
            )
            return filepath
        raise ValueError("No model generated yet")
    
    def export_step(self, filepath: str) -> str:
        """Export model to STEP format."""
        if self.assembly:
            compound = self.assembly.toCompound()
            cq.exporters.export(compound, filepath, cq.exporters.ExportTypes.STEP)
            return filepath
        raise ValueError("No model generated yet")
    
    def export_3mf(self, filepath: str) -> str:
        """Export model to 3MF format."""
        if self.assembly:
            compound = self.assembly.toCompound()
            cq.exporters.export(compound, filepath, cq.exporters.ExportTypes.AMF)
            # Note: CadQuery doesn't directly support 3MF, using AMF as alternative
            return filepath
        raise ValueError("No model generated yet")
    
    def get_model_stats(self) -> Dict[str, Any]:
        """Get statistics about the generated model."""
        stats = {
            'has_base': self.base is not None,
            'has_lid': self.lid is not None,
            'divider_count': len(self.dividers),
            'estimated_volume': 0.0,
            'estimated_surface_area': 0.0
        }
        
        if self.assembly:
            compound = self.assembly.toCompound()
            try:
                stats['estimated_volume'] = compound.Volume()
                stats['estimated_surface_area'] = compound.Area()
            except:
                pass
        
        return stats


def generate_box(svg_analysis: Dict[str, Any], params: Dict[str, Any]) -> Tuple[cq.Assembly, Dict[str, Any]]:
    """Convenience function to generate a box."""
    generator = BoxGenerator(svg_analysis, params)
    assembly = generator.generate()
    stats = generator.get_model_stats()
    return assembly, stats
