# BoxFactory AI - Полный аналог HingedBox Factory

Веб-сервис для автоматического создания параметрических 3D-моделей коробок по SVG изображениям.

## Требования

### Для запуска без Docker (PyCharm на Windows)

**Backend:**
- Python 3.10+
- PostgreSQL 14+
- Redis 6+
- OpenCascade (OCE/OCP)
- Visual C++ Redistributable (для Windows)

**Frontend:**
- Node.js 18+
- npm или yarn

**Инструменты:**
- Git
- PyCharm Professional или Community
- VS Code (опционально для frontend)

## Быстрый старт с Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API: http://localhost:8000/docs

## Запуск в PyCharm на Windows (без Docker)

### Шаг 1: Клонирование репозитория

1. Откройте PyCharm
2. `File` → `New Project from Version Control`
3. Вставьте URL репозитория или выберите локальную папку
4. Нажмите `Clone`

Или через терминал:
```bash
git clone <repository-url> boxfactory
cd boxfactory
```

### Шаг 2: Настройка Backend

#### 2.1 Создание виртуального окружения

1. В PyCharm: `File` → `Settings` → `Project` → `Python Interpreter`
2. Нажмите `⚙️` → `Add`
3. Выберите `Virtualenv Environment` → `New environment`
4. Путь: `<проект>\backend\venv`
5. Базовый интерпретатор: Python 3.10+
6. Нажмите `OK`

Или вручную:
```bash
cd backend
python -m venv venv
```

#### 2.2 Активация виртуального окружения

В PyCharm оно активируется автоматически при настройке интерпретатора.

Вручную в PowerShell:
```powershell
.\venv\Scripts\Activate.ps1
```

В CMD:
```cmd
venv\Scripts\activate.bat
```

#### 2.3 Установка зависимостей

```bash
pip install -r requirements.txt
```

#### 2.4 Установка OpenCascade для Windows

Скачайте и установите одно из:
- [OCP-wheels](https://github.com/CadQuery/OCP/releases) для вашей версии Python
- Или используйте conda: `conda install -c conda-forge ocp`

Для CadQuery:
```bash
pip install cadquery
pip install cadquery-ocp
```

#### 2.5 Установка PostgreSQL

1. Скачайте с [postgresql.org](https://www.postgresql.org/download/windows/)
2. Установите, запомните пароль пользователя `postgres`
3. Создайте базу данных:

```sql
CREATE DATABASE boxfactory;
CREATE USER boxfactory_user WITH PASSWORD 'boxfactory_pass';
GRANT ALL PRIVILEGES ON DATABASE boxfactory TO boxfactory_user;
```

#### 2.6 Установка Redis для Windows

Вариант 1: Используйте WSL2 с Redis
```bash
wsl sudo apt-get install redis-server
```

Вариант 2: Скачайте портированную версию с [GitHub](https://github.com/microsoftarchive/redis/releases)

Вариант 3: Используйте Docker только для Redis:
```bash
docker run -d -p 6379:6379 redis:latest
```

#### 2.7 Настройка переменных окружения

Создайте файл `backend/.env`:

```env
DATABASE_URL=postgresql://boxfactory_user:boxfactory_pass@localhost:5432/boxfactory
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-change-in-production
CORS_ORIGINS=http://localhost:3000
S3_ENDPOINT_URL=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=boxfactory
DEBUG=True
```

#### 2.8 Применение миграций базы данных

```bash
cd backend
alembic upgrade head
```

Если миграций еще нет, создайте:
```bash
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

#### 2.9 Запуск Backend в PyCharm

1. `Run` → `Edit Configurations`
2. `+` → `Python`
3. Name: `FastAPI Server`
4. Script path: `<проект>\backend\app\main.py`
5. Working directory: `<проект>\backend`
6. Environment variables: добавьте переменные из `.env`
7. Нажмите `OK`
8. Запустите конфигурацию (зеленая стрелка)

API будет доступно на: http://localhost:8000
Swagger документация: http://localhost:8000/docs

#### 2.10 Запуск Celery Worker (отдельный процесс)

1. `Run` → `Edit Configurations`
2. `+` → `Python`
3. Name: `Celery Worker`
4. Script path: `<проект>\backend\app\workers\celery_app.py`
5. Parameters: `worker --loglevel=info --pool=solo`
   (параметр `--pool=solo` важен для Windows!)
6. Working directory: `<проект>\backend`
7. Запустите конфигурацию

Или вручную в отдельном терминале:
```bash
cd backend
celery -A app.workers.celery_app worker --loglevel=info --pool=solo
```

### Шаг 3: Настройка Frontend

#### 3.1 Установка Node.js

1. Скачайте с [nodejs.org](https://nodejs.org/)
2. Установите LTS версию
3. Проверьте установку:
```bash
node --version
npm --version
```

#### 3.2 Установка зависимостей

```bash
cd frontend
npm install
```

Или:
```bash
yarn install
```

#### 3.3 Настройка переменных окружения

Создайте файл `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws
```

#### 3.4 Запуск Frontend

В PyCharm:
1. Откройте терминал (`Alt+F12`)
2. Перейдите в папку frontend
3. Выполните:

```bash
npm run dev
```

Или настройте Run Configuration:
1. `Run` → `Edit Configurations`
2. `+` → `npm`
3. Name: `Next.js Dev`
4. Package.json: `<проект>\frontend\package.json`
5. Command: `run dev`
6. Working directory: `<проект>\frontend`

Frontend будет доступен на: http://localhost:3000

### Шаг 4: Проверка работы

1. Backend: откройте http://localhost:8000/docs — должна отобразиться Swagger документация
2. Frontend: откройте http://localhost:3000 — должна загрузиться главная страница
3. Попробуйте загрузить тестовый SVG файл

## Структура проекта

```
boxfactory/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Конфигурация, безопасность
│   │   ├── cad/          # CadQuery модели
│   │   ├── models/       # SQLAlchemy модели
│   │   ├── services/     # Бизнес-логика
│   │   ├── workers/      # Celery задачи
│   │   └── main.py       # Точка входа FastAPI
│   ├── tests/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js страницы
│   │   ├── components/   # React компоненты
│   │   ├── lib/          # Утилиты
│   │   └── store/        # Zustand store
│   ├── public/
│   ├── package.json
│   └── .env.local
├── docker/
├── docker-compose.yml
└── README.md
```

## Решение проблем на Windows

### Ошибка установки OCP/CadQuery

```bash
pip install --upgrade pip
pip install cadquery-ocp --no-cache-dir
```

Или используйте conda:
```bash
conda create -n boxfactory python=3.10
conda activate boxfactory
conda install -c conda-forge cadquery
```

### Ошибка подключения к PostgreSQL

Проверьте, что:
- Служба PostgreSQL запущена
- В `pg_hba.conf` разрешено локальное подключение
- Правильный пароль в `.env`

### Ошибка Celery на Windows

Обязательно используйте `--pool=solo`:
```bash
celery -A app.workers.celery_app worker --loglevel=info --pool=solo
```

### Порт 8000 или 3000 занят

Найдите и завершите процесс:
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

## Следующие шаги

После успешного запуска:
1. Изучите API документацию на http://localhost:8000/docs
2. Протестируйте загрузку SVG файлов
3. Проверьте генерацию 3D моделей
4. Настройте редактор перегородок

## Поддержка

При возникновении проблем:
- Проверьте логи в консоли PyCharm
- Убедитесь, что все службы (PostgreSQL, Redis) запущены
- Проверьте переменные окружения
