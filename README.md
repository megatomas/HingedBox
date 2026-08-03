# BoxFactory AI

Веб-сервис для автоматического создания параметрических 3D-моделей коробок по SVG изображениям.

## Описание

BoxFactory AI — это полный аналог сервиса HingedBox Factory с расширенными возможностями. Сервис автоматически генерирует параметрические 3D-модели коробок по SVG-изображениям без использования CAD пользователем.

## Основные возможности

- Загрузка SVG, DXF, PNG, JPG, AI файлов
- Автоматическая векторизация растровых изображений
- Анализ контуров и геометрии
- Параметрическая генерация корпуса коробки
- Интерактивный редактор внутренних перегородок
- Настройка петель, замков, зазоров
- 3D предпросмотр в реальном времени
- Экспорт в STL, STEP, OBJ, 3MF, GLB

## Стек технологий

### Backend
- Python 3.12
- FastAPI
- CadQuery + OpenCascade
- svgpathtools, Shapely, Trimesh
- PostgreSQL + SQLAlchemy + Alembic
- Celery + Redis (очередь задач)
- S3 совместимое хранилище

### Frontend
- Next.js + React + TypeScript
- Three.js + React Three Fiber
- Tailwind CSS
- Zustand (state management)
- React Query

## Быстрый старт

```bash
docker-compose up --build
```

Сервис будет доступен по адресу http://localhost:3000

## Структура проекта

```
boxfactory/
├── backend/           # Python backend
│   ├── api/          # REST API endpoints
│   ├── cad/          # CadQuery модели
│   ├── worker/       # Celery задачи
│   ├── database/     # Модели БД и миграции
│   ├── storage/      # Работа с файлами
│   └── utils/        # Утилиты
├── frontend/         # Next.js frontend
│   ├── src/
│   │   ├── app/      # Страницы
│   │   ├── components/ # React компоненты
│   │   ├── hooks/    # Custom hooks
│   │   ├── store/    # Zustand store
│   │   ├── types/    # TypeScript типы
│   │   └── utils/    # Утилиты
│   └── public/       # Статические файлы
├── docker/           # Docker конфигурации
└── docs/             # Документация
```

## API Documentation

После запуска backend Swagger документация доступна по адресу:
http://localhost:8000/docs

## Лицензия

MIT