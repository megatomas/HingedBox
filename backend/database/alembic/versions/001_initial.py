"""Create initial tables migration."""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Users table
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('full_name', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(), default=sa.func.now(), onupdate=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
    op.create_index(op.f('ix_users_id'), 'users', ['id'], unique=False)

    # SVG Files table
    op.create_table(
        'svg_files',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('filename', sa.String(), nullable=False),
        sa.Column('original_filename', sa.String(), nullable=False),
        sa.Column('file_path', sa.String(), nullable=False),
        sa.Column('file_size', sa.Integer(), nullable=False),
        sa.Column('outer_contour', sa.JSON(), nullable=True),
        sa.Column('inner_contours', sa.JSON(), nullable=True),
        sa.Column('holes', sa.JSON(), nullable=True),
        sa.Column('sharp_corners', sa.JSON(), nullable=True),
        sa.Column('min_radius', sa.Float(), nullable=True),
        sa.Column('scale', sa.Float(), default=1.0),
        sa.Column('center_x', sa.Float(), nullable=True),
        sa.Column('center_y', sa.Float(), nullable=True),
        sa.Column('is_valid', sa.Boolean(), default=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_svg_files_id'), 'svg_files', ['id'], unique=False)

    # Projects table
    op.create_table(
        'projects',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('width', sa.Float(), default=100.0),
        sa.Column('height', sa.Float(), default=50.0),
        sa.Column('depth', sa.Float(), default=70.0),
        sa.Column('wall_thickness', sa.Float(), default=2.0),
        sa.Column('bottom_thickness', sa.Float(), default=3.0),
        sa.Column('lid_thickness', sa.Float(), default=3.0),
        sa.Column('clearance', sa.Float(), default=0.2),
        sa.Column('lid_type', sa.String(), default='hinged'),
        sa.Column('hinge_type', sa.String(), default='classic'),
        sa.Column('hinge_count', sa.Integer(), default=2),
        sa.Column('hinge_diameter', sa.Float(), default=5.0),
        sa.Column('hinge_length', sa.Float(), default=10.0),
        sa.Column('hinge_clearance', sa.Float(), default=0.15),
        sa.Column('lock_type', sa.String(), default='snap'),
        sa.Column('lock_force', sa.Float(), default=0.5),
        sa.Column('outer_radius', sa.Float(), default=2.0),
        sa.Column('inner_radius', sa.Float(), default=1.0),
        sa.Column('material_type', sa.String(), default='PLA'),
        sa.Column('dividers_config', sa.JSON(), default=list),
        sa.Column('svg_file_id', sa.Integer(), sa.ForeignKey('svg_files.id'), nullable=True),
        sa.Column('status', sa.String(), default='draft'),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(), default=sa.func.now(), onupdate=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_projects_id'), 'projects', ['id'], unique=False)

    # Generated Models table
    op.create_table(
        'generated_models',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), sa.ForeignKey('projects.id'), nullable=False),
        sa.Column('file_type', sa.String(), nullable=False),
        sa.Column('file_path', sa.String(), nullable=False),
        sa.Column('file_size', sa.Integer(), nullable=False),
        sa.Column('quality', sa.String(), default='high'),
        sa.Column('generation_time', sa.Float(), nullable=True),
        sa.Column('triangle_count', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_generated_models_id'), 'generated_models', ['id'], unique=False)

    # Divider Templates table
    op.create_table(
        'divider_templates',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('template_data', sa.JSON(), nullable=False),
        sa.Column('is_public', sa.Boolean(), default=False),
        sa.Column('usage_count', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_divider_templates_id'), 'divider_templates', ['id'], unique=False)

    # Box Presets table
    op.create_table(
        'box_presets',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('category', sa.String(), nullable=True),
        sa.Column('parameters', sa.JSON(), nullable=False),
        sa.Column('is_default', sa.Boolean(), default=False),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_box_presets_id'), 'box_presets', ['id'], unique=False)

    # Materials table
    op.create_table(
        'materials',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('density', sa.Float(), nullable=False),
        sa.Column('shrinkage', sa.Float(), default=0.0),
        sa.Column('recommended_layer_height', sa.Float(), default=0.2),
        sa.Column('recommended_wall_thickness', sa.Float(), default=0.8),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_materials_id'), 'materials', ['id'], unique=False)

    # Exports table
    op.create_table(
        'exports',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), sa.ForeignKey('projects.id'), nullable=False),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('file_type', sa.String(), nullable=False),
        sa.Column('file_path', sa.String(), nullable=False),
        sa.Column('file_size', sa.Integer(), nullable=False),
        sa.Column('download_count', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_exports_id'), 'exports', ['id'], unique=False)

    # History table
    op.create_table(
        'history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), sa.ForeignKey('projects.id'), nullable=False),
        sa.Column('action', sa.String(), nullable=False),
        sa.Column('changes', sa.JSON(), nullable=True),
        sa.Column('previous_state', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(), default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_history_id'), 'history', ['id'], unique=False)


def downgrade() -> None:
    op.drop_table('history')
    op.drop_table('exports')
    op.drop_table('materials')
    op.drop_table('box_presets')
    op.drop_table('divider_templates')
    op.drop_table('generated_models')
    op.drop_table('projects')
    op.drop_table('svg_files')
    op.drop_table('users')
