from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey, JSON, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
from typing import Optional, List, Dict, Any

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")


class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    # Box parameters
    width = Column(Float, default=100.0)
    height = Column(Float, default=50.0)
    depth = Column(Float, default=70.0)
    wall_thickness = Column(Float, default=2.0)
    bottom_thickness = Column(Float, default=3.0)
    lid_thickness = Column(Float, default=3.0)
    clearance = Column(Float, default=0.2)
    
    # Lid type: removable, hinged, magnetic, snap_fit, living_hinge
    lid_type = Column(String, default="hinged")
    
    # Hinge settings
    hinge_type = Column(String, default="classic")  # classic, print_in_place, pin, living, разборная
    hinge_count = Column(Integer, default=2)
    hinge_diameter = Column(Float, default=5.0)
    hinge_length = Column(Float, default=10.0)
    hinge_clearance = Column(Float, default=0.15)
    
    # Lock settings
    lock_type = Column(String, default="snap")  # snap, magnet, friction, none
    lock_force = Column(Float, default=0.5)
    
    # Fillet and chamfer
    outer_radius = Column(Float, default=2.0)
    inner_radius = Column(Float, default=1.0)
    
    # Material compensation
    material_type = Column(String, default="PLA")  # PLA, PETG, ABS
    
    # Dividers configuration (JSON)
    dividers_config = Column(JSON, default=list)
    
    # SVG reference
    svg_file_id = Column(Integer, ForeignKey("svg_files.id"), nullable=True)
    
    status = Column(String, default="draft")  # draft, processing, ready, error
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="projects")
    svg_file = relationship("SVGFile", back_populates="projects")
    generated_models = relationship("GeneratedModel", back_populates="project", cascade="all, delete-orphan")
    history = relationship("HistoryEntry", back_populates="project", cascade="all, delete-orphan")


class SVGFile(Base):
    __tablename__ = "svg_files"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    # Analysis results
    outer_contour = Column(JSON, nullable=True)
    inner_contours = Column(JSON, nullable=True)
    holes = Column(JSON, nullable=True)
    sharp_corners = Column(JSON, nullable=True)
    min_radius = Column(Float, nullable=True)
    scale = Column(Float, default=1.0)
    center_x = Column(Float, nullable=True)
    center_y = Column(Float, nullable=True)
    is_valid = Column(Boolean, default=False)
    error_message = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    projects = relationship("Project", back_populates="svg_file")


class GeneratedModel(Base):
    __tablename__ = "generated_models"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    file_type = Column(String, nullable=False)  # stl, step, obj, 3mf, glb
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    quality = Column(String, default="high")  # high, medium, low
    
    # Generation stats
    generation_time = Column(Float, nullable=True)
    triangle_count = Column(Integer, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="generated_models")


class DividerTemplate(Base):
    __tablename__ = "divider_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    # Template data (JSON)
    template_data = Column(JSON, nullable=False)
    
    is_public = Column(Boolean, default=False)
    usage_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)


class BoxPreset(Base):
    __tablename__ = "box_presets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=True)  # organizer, first_aid, tools, fishing, screws, sd_card, electronics, board_games
    
    # Preset parameters
    parameters = Column(JSON, nullable=False)
    
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Material(Base):
    __tablename__ = "materials"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    
    # Properties
    density = Column(Float, nullable=False)  # g/cm³
    shrinkage = Column(Float, default=0.0)  # %
    recommended_layer_height = Column(Float, default=0.2)
    recommended_wall_thickness = Column(Float, default=0.8)
    
    created_at = Column(DateTime, default=datetime.utcnow)


class Export(Base):
    __tablename__ = "exports"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    file_type = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    download_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class HistoryEntry(Base):
    __tablename__ = "history"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    
    action = Column(String, nullable=False)  # created, modified, exported, etc.
    changes = Column(JSON, nullable=True)
    previous_state = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="history")
