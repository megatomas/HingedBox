from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import uuid
from datetime import datetime

from config import settings
from database import get_db, Project, SVGFile, GeneratedModel
from cad import analyze_svg, generate_box
from storage.file_storage import save_file, get_file_path

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="API for BoxFactory AI - Automatic 3D box generation from SVG"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.VERSION,
        "status": "running"
    }


@app.post("/api/upload/svg")
async def upload_svg(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload and analyze SVG file."""
    # Validate file type
    allowed_extensions = {"svg", "dxf"}
    file_ext = file.filename.split(".")[-1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type {file_ext} not allowed. Allowed: {allowed_extensions}"
        )
    
    # Save file
    file_id = str(uuid.uuid4())
    file_path = save_file(file, file_id, "svg_files")
    
    # Analyze SVG
    try:
        analysis = analyze_svg(file_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to analyze SVG: {str(e)}"
        )
    
    # Create database record
    svg_file = SVGFile(
        filename=f"{file_id}.svg",
        original_filename=file.filename,
        file_path=file_path,
        file_size=getattr(file, 'size', 0),
        outer_contour=analysis.get('outer_contour'),
        inner_contours=analysis.get('inner_contours'),
        holes=analysis.get('holes'),
        sharp_corners=analysis.get('sharp_corners'),
        min_radius=analysis.get('min_radius'),
        scale=analysis.get('scale', 1.0),
        center_x=analysis.get('center', (0, 0))[0],
        center_y=analysis.get('center', (0, 0))[1],
        is_valid=analysis.get('is_valid', False)
    )
    
    db.add(svg_file)
    db.commit()
    db.refresh(svg_file)
    
    return {
        "id": svg_file.id,
        "filename": file.filename,
        "analysis": analysis,
        "message": "SVG analyzed successfully"
    }


@app.post("/api/projects")
async def create_project(
    name: str = Form(...),
    svg_file_id: int = Form(None),
    width: float = Form(100.0),
    height: float = Form(50.0),
    depth: float = Form(70.0),
    wall_thickness: float = Form(2.0),
    db: Session = Depends(get_db)
):
    """Create a new box project."""
    project = Project(
        name=name,
        svg_file_id=svg_file_id,
        width=width,
        height=height,
        depth=depth,
        wall_thickness=wall_thickness
    )
    
    db.add(project)
    db.commit()
    db.refresh(project)
    
    return {"id": project.id, "name": project.name, "status": "created"}


@app.put("/api/projects/{project_id}")
async def update_project(
    project_id: int,
    width: Optional[float] = None,
    height: Optional[float] = None,
    depth: Optional[float] = None,
    wall_thickness: Optional[float] = None,
    bottom_thickness: Optional[float] = None,
    lid_thickness: Optional[float] = None,
    clearance: Optional[float] = None,
    lid_type: Optional[str] = None,
    hinge_type: Optional[str] = None,
    hinge_count: Optional[int] = None,
    lock_type: Optional[str] = None,
    outer_radius: Optional[float] = None,
    inner_radius: Optional[float] = None,
    dividers_config: Optional[dict] = None,
    db: Session = Depends(get_db)
):
    """Update project parameters."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update fields
    if width is not None:
        project.width = width
    if height is not None:
        project.height = height
    if depth is not None:
        project.depth = depth
    if wall_thickness is not None:
        project.wall_thickness = wall_thickness
    if bottom_thickness is not None:
        project.bottom_thickness = bottom_thickness
    if lid_thickness is not None:
        project.lid_thickness = lid_thickness
    if clearance is not None:
        project.clearance = clearance
    if lid_type is not None:
        project.lid_type = lid_type
    if hinge_type is not None:
        project.hinge_type = hinge_type
    if hinge_count is not None:
        project.hinge_count = hinge_count
    if lock_type is not None:
        project.lock_type = lock_type
    if outer_radius is not None:
        project.outer_radius = outer_radius
    if inner_radius is not None:
        project.inner_radius = inner_radius
    if dividers_config is not None:
        project.dividers_config = dividers_config
    
    db.commit()
    db.refresh(project)
    
    return {"id": project.id, "status": "updated"}


@app.post("/api/projects/{project_id}/generate")
async def generate_model(
    project_id: int,
    quality: str = Form("high"),
    db: Session = Depends(get_db)
):
    """Generate 3D model for project."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get SVG analysis
    svg_analysis = {}
    if project.svg_file_id:
        svg_file = db.query(SVGFile).filter(SVGFile.id == project.svg_file_id).first()
        if svg_file:
            svg_analysis = {
                'outer_contour': svg_file.outer_contour,
                'inner_contours': svg_file.inner_contours,
                'holes': svg_file.holes,
                'sharp_corners': svg_file.sharp_corners,
                'min_radius': svg_file.min_radius,
                'scale': svg_file.scale,
                'center': (svg_file.center_x, svg_file.center_y),
                'bounds': svg_file.outer_contour.get('bounds') if svg_file.outer_contour else None
            }
    
    # Generate box
    params = {
        'width': project.width,
        'height': project.height,
        'depth': project.depth,
        'wall_thickness': project.wall_thickness,
        'bottom_thickness': project.bottom_thickness,
        'lid_thickness': project.lid_thickness,
        'clearance': project.clearance,
        'lid_type': project.lid_type,
        'hinge_type': project.hinge_type,
        'hinge_count': project.hinge_count,
        'hinge_diameter': project.hinge_diameter,
        'hinge_length': project.hinge_length,
        'lock_type': project.lock_type,
        'outer_radius': project.outer_radius,
        'inner_radius': project.inner_radius,
        'dividers_config': project.dividers_config or []
    }
    
    try:
        assembly, stats = generate_box(svg_analysis, params)
        
        # Export STL
        file_id = str(uuid.uuid4())
        stl_path = f"/tmp/{file_id}.stl"
        
        generator = BoxGenerator(svg_analysis, params)
        generator.assembly = assembly
        generator.export_stl(stl_path)
        
        # Save to storage
        saved_path = save_file_from_path(stl_path, file_id, "models")
        
        # Create record
        model = GeneratedModel(
            project_id=project_id,
            file_type="stl",
            file_path=saved_path,
            file_size=os.path.getsize(stl_path),
            quality=quality,
            triangle_count=stats.get('triangle_count', 0)
        )
        
        db.add(model)
        project.status = "ready"
        db.commit()
        
        return {
            "id": model.id,
            "project_id": project_id,
            "file_type": "stl",
            "stats": stats,
            "download_url": f"/api/models/{model.id}/download"
        }
        
    except Exception as e:
        project.status = "error"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Generation failed: {str(e)}"
        )


@app.get("/api/projects")
async def list_projects(db: Session = Depends(get_db)):
    """List all projects."""
    projects = db.query(Project).all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "status": p.status,
            "created_at": p.created_at.isoformat() if p.created_at else None
        }
        for p in projects
    ]


@app.get("/api/projects/{project_id}")
async def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get project details."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "width": project.width,
        "height": project.height,
        "depth": project.depth,
        "wall_thickness": project.wall_thickness,
        "bottom_thickness": project.bottom_thickness,
        "lid_thickness": project.lid_thickness,
        "clearance": project.clearance,
        "lid_type": project.lid_type,
        "hinge_type": project.hinge_type,
        "hinge_count": project.hinge_count,
        "lock_type": project.lock_type,
        "outer_radius": project.outer_radius,
        "inner_radius": project.inner_radius,
        "dividers_config": project.dividers_config,
        "status": project.status,
        "created_at": project.created_at.isoformat() if project.created_at else None
    }


@app.get("/api/presets")
async def get_presets(db: Session = Depends(get_db)):
    """Get box presets."""
    from database import BoxPreset
    presets = db.query(BoxPreset).all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "category": p.category,
            "parameters": p.parameters
        }
        for p in presets
    ]


# Import storage helper
def save_file_from_path(src_path: str, file_id: str, folder: str) -> str:
    """Save file from local path to storage."""
    dest_path = get_file_path(file_id, folder)
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    shutil.copy2(src_path, dest_path)
    return dest_path
