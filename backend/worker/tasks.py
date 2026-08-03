"""Celery worker for background tasks."""

from celery import Celery
from config import settings

celery_app = Celery(
    'worker',
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)

celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
)


@celery_app.task
def generate_box_task(project_id: int, params: dict):
    """Background task for box generation."""
    from database import SessionLocal, Project, SVGFile, GeneratedModel
    from cad import generate_box
    import cadquery as cq
    import os
    import uuid
    
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}
        
        # Get SVG analysis
        svg_analysis = {}
        if project.svg_file_id:
            svg_file = db.query(SVGFile).filter(SVGFile.id == project.svg_file_id).first()
            if svg_file:
                svg_analysis = {
                    'outer_contour': svg_file.outer_contour,
                    'inner_contours': svg_file.inner_contours,
                }
        
        # Generate box
        assembly, stats = generate_box(svg_analysis, params)
        
        # Export
        file_id = str(uuid.uuid4())
        stl_path = f"/tmp/{file_id}.stl"
        
        compound = assembly.toCompound()
        cq.exporters.export(
            compound,
            stl_path,
            cq.exporters.ExportTypes.STL
        )
        
        # Save path (in production, upload to S3)
        saved_path = f"/app/storage/models/{file_id}.stl"
        os.makedirs(os.path.dirname(saved_path), exist_ok=True)
        
        import shutil
        shutil.copy2(stl_path, saved_path)
        
        # Create record
        model = GeneratedModel(
            project_id=project_id,
            file_type="stl",
            file_path=saved_path,
            file_size=os.path.getsize(stl_path),
            quality=params.get('quality', 'high')
        )
        
        db.add(model)
        project.status = "ready"
        db.commit()
        
        return {
            "success": True,
            "model_id": model.id,
            "stats": stats
        }
        
    except Exception as e:
        db.rollback()
        return {"error": str(e)}
    finally:
        db.close()
