# Инструкция по запуску BoxFactory AI в PyCharm на Windows

## Полное руководство от клонирования до запуска

### Предварительные требования

Перед началом убедитесь, что установлены:

1. **Git** - скачать с [git-scm.com](https://git-scm.com/download/win)
2. **Python 3.10-3.12** - скачать с [python.org](https://www.python.org/downloads/)
   - ⚠️ При установке отметьте галочку "Add Python to PATH"
3. **PostgreSQL 14+** - скачать с [postgresql.org](https://www.postgresql.org/download/windows/)
4. **Redis** (опционально через Docker или WSL2)
5. **Node.js 18+** - скачать с [nodejs.org](https://nodejs.org/)
6. **PyCharm** (Professional или Community) - скачать с [jetbrains.com](https://www.jetbrains.com/pycharm/)
7. **Visual C++ Redistributable** - обычно устанавливается автоматически

---

## ШАГ 1: Клонирование репозитория в PyCharm

### Способ 1: Через интерфейс PyCharm

1. **Откройте PyCharm**
2. На экране приветствия нажмите **"Get from VCS"** (или `File` → `New Project from Version Control`)
3. В поле **URL** вставьте адрес репозитория:
   ```
   https://github.com/your-username/boxfactory.git
   ```
   Или выберите локальную папку, если репозиторий уже скачан
4. В поле **Directory** укажите путь для проекта, например:
   ```
   C:\Projects\boxfactory
   ```
5. Нажмите кнопку **Clone**
6. Если появится запрос о доверии к проекту, нажмите **Trust Project**

### Способ 2: Через Git Bash / PowerShell

```powershell
# Откройте PowerShell или Git Bash
cd C:\Projects
git clone https://github.com/your-username/boxfactory.git
cd boxfactory
```

Затем в PyCharm:
1. `File` → `Open`
2. Выберите папку `C:\Projects\boxfactory`
3. Нажмите **OK**

---

## ШАГ 2: Настройка Backend (Python)

### 2.1 Создание виртуального окружения

**В PyCharm:**

1. Перейдите в `File` → `Settings` (или нажмите `Ctrl+Alt+S`)
2. В левом меню: `Project: boxfactory` → `Python Interpreter`
3. Нажмите на шестеренку ⚙️ → `Add...`
4. Выберите **Virtualenv Environment** → **New environment**
5. Заполните поля:
   - **Location**: `C:\Projects\boxfactory\backend\venv`
   - **Base interpreter**: Выберите Python 3.10-3.12 из списка
   - ✅ Галочка "Inherit global site-packages" - снять
   - ✅ Галочка "Make available to all projects" - по желанию
6. Нажмите **OK**

**Или вручную через терминал:**

```powershell
cd C:\Projects\boxfactory\backend
python -m venv venv
```

### 2.2 Активация виртуального окружения

**PyCharm активирует его автоматически** при настройке интерпретатора.

**Вручную в PowerShell:**
```powershell
cd C:\Projects\boxfactory\backend
.\venv\Scripts\Activate.ps1
```

> ⚠️ Если появляется ошибка выполнения скриптов, выполните в PowerShell от имени администратора:
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```

**В CMD:**
```cmd
cd C:\Projects\boxfactory\backend
venv\Scripts\activate.bat
```

После активации вы увидите `(venv)` в начале строки терминала.

### 2.3 Установка зависимостей Python

**В терминале PyCharm** (Alt+F12):

```powershell
cd backend
pip install --upgrade pip
pip install -r requirements.txt
```

Это установит все необходимые пакеты:
- FastAPI, Uvicorn - веб-фреймворк
- SQLAlchemy, Alembic - работа с БД
- CadQuery, OCP - 3D моделирование
- Celery, Redis - фоновые задачи
- И другие зависимости

⏱️ **Время установки**: 3-7 минут в зависимости от скорости интернета

### 2.4 Установка OpenCascade (CadQuery)

Если при установке возникли ошибки с CadQuery:

**Вариант A: Через pip**
```powershell
pip install --upgrade pip
pip install cadquery-ocp --no-cache-dir
pip install cadquery
```

**Вариант B: Через conda (рекомендуется для Windows)**

1. Установите Miniconda с [docs.conda.io](https://docs.conda.io/en/latest/miniconda.html)
2. Откройте Anaconda Prompt:
```bash
conda create -n boxfactory python=3.10
conda activate boxfactory
conda install -c conda-forge cadquery
cd C:\Projects\boxfactory\backend
pip install -r requirements.txt
```

---

## ШАГ 3: Установка и настройка PostgreSQL

### 3.1 Установка PostgreSQL

1. Скачайте установщик с [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. Запустите установщик
3. Выберите компоненты (оставьте все по умолчанию)
4. Задайте пароль для пользователя `postgres` - **запомните его!**
5. Порт оставьте **5432**
6. Локаль - по умолчанию
7. Завершите установку

### 3.2 Создание базы данных

**Способ 1: Через pgAdmin** (устанавливается вместе с PostgreSQL)

1. Откройте **pgAdmin 4** из меню Пуск
2. Подключитесь к серверу (введите пароль postgres)
3. Правой кнопкой на **Databases** → **Create** → **Database**
4. Name: `boxfactory`
5. Owner: `postgres`
6. Нажмите **Save**

**Способ 2: Через SQL Query Tool**

1. В pgAdmin правой кнопкой на сервере → **Query Tool**
2. Выполните SQL:

```sql
-- Создать базу данных
CREATE DATABASE boxfactory;

-- Создать пользователя (опционально)
CREATE USER boxfactory_user WITH PASSWORD 'boxfactory_pass';

-- Дать права
GRANT ALL PRIVILEGES ON DATABASE boxfactory TO boxfactory_user;
```

**Способ 3: Через командную строку**

```powershell
cd "C:\Program Files\PostgreSQL\15\bin"
.\psql.exe -U postgres -c "CREATE DATABASE boxfactory;"
```

---

## ШАГ 4: Установка Redis

### Вариант A: Использование Docker (рекомендуется)

1. Установите **Docker Desktop** с [docker.com](https://www.docker.com/products/docker-desktop)
2. Запустите Docker Desktop
3. В терминале выполните:

```powershell
docker run -d -p 6379:6379 --name boxfactory-redis redis:latest
```

Проверка:
```powershell
docker ps
```

### Вариант B: Redis через WSL2

1. Установите WSL2:
```powershell
wsl --install
```
2. Перезагрузите компьютер
3. Откройте Ubuntu из меню Пуск
4. Выполните:
```bash
sudo apt update
sudo apt install redis-server -y
sudo service redis-server start
```

### Вариант C: Нативный Redis для Windows

Скачайте портированную версию с GitHub:
- [microsoftarchive/redis/releases](https://github.com/microsoftarchive/redis/releases)
- Распакуйте и запустите `redis-server.exe`

---

## ШАГ 5: Настройка переменных окружения

### 5.1 Создание файла .env для Backend

В PyCharm:
1. Перейдите в папку `backend`
2. Правой кнопкой → **New** → **File**
3. Name: `.env`
4. Вставьте содержимое:

```env
# Database
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/boxfactory

# Redis
REDIS_URL=redis://localhost:6379/0

# Security
SECRET_KEY=your-secret-key-change-in-production-abc123xyz

# CORS
CORS_ORIGINS=http://localhost:3000

# S3 Storage (опционально, можно оставить localhost)
S3_ENDPOINT_URL=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=boxfactory

# Debug
DEBUG=True
LOG_LEVEL=INFO
```

⚠️ **Замените `YOUR_PASSWORD`** на ваш пароль от PostgreSQL!

### 5.2 Настройка переменных в PyCharm

1. `Run` → `Edit Configurations`
2. Выберите вашу конфигурацию (или создайте новую)
3. Найдите поле **Environment variables**
4. Нажмите на кнопку `...`
5. Добавьте переменные из `.env` файла
6. Нажмите **OK**

---

## ШАГ 6: Применение миграций базы данных

### 6.1 Проверка наличия миграций

В терминале PyCharm:

```powershell
cd backend
```

Проверьте наличие папки с миграциями:
```powershell
ls alembic/versions
```

### 6.2 Создание и применение миграций

Если миграций нет:

```powershell
# Инициализация Alembic (если нужно)
alembic init alembic

# Создание миграции
alembic revision --autogenerate -m "Initial migration"

# Применение миграций
alembic upgrade head
```

Если миграции уже есть:

```powershell
alembic upgrade head
```

✅ Успешное выполнение покажет сообщение вроде: `INFO [alembic.runtime.migration] Context impl PostgresqlImpl.`

---

## ШАГ 7: Запуск Backend сервера в PyCharm

### 7.1 Создание конфигурации запуска

1. В PyCharm: `Run` → `Edit Configurations`
2. Нажмите **+** → выберите **Python**
3. Заполните поля:
   - **Name**: `FastAPI Server`
   - **Script path**: `C:\Projects\boxfactory\backend\app\main.py`
     - Или используйте кнопку `...` для выбора файла
   - **Working directory**: `C:\Projects\boxfactory\backend`
   - **Python interpreter**: Выберите ваше venv окружение
4. В поле **Environment variables** добавьте:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/boxfactory
   REDIS_URL=redis://localhost:6379/0
   SECRET_KEY=your-secret-key
   CORS_ORIGINS=http://localhost:3000
   DEBUG=True
   ```
5. Нажмите **Apply** → **OK**

### 7.2 Запуск сервера

1. Выберите конфигурацию `FastAPI Server` в выпадающем списке сверху
2. Нажмите зеленую стрелку ▶️ или `Shift+F10`
3. Дождитесь сообщения:
   ```
   INFO:     Uvicorn running on http://0.0.0.0:8000
   INFO:     Application startup complete.
   ```

### 7.3 Проверка работы API

Откройте браузер:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health check**: http://localhost:8000/

Вы должны увидеть документацию API с доступными эндпоинтами.

---

## ШАГ 8: Запуск Celery Worker (отдельный процесс)

### 8.1 Создание конфигурации для Celery

1. `Run` → `Edit Configurations`
2. Нажмите **+** → **Python**
3. Заполните:
   - **Name**: `Celery Worker`
   - **Script path**: Найдите файл celery_app.py
     - Обычно: `C:\Projects\boxfactory\backend\app\worker\tasks.py`
     - Или: `C:\Projects\boxfactory\backend\app\workers\celery_app.py`
   - **Parameters**: 
     ```
     worker --loglevel=info --pool=solo
     ```
     ⚠️ Параметр `--pool=solo` **обязателен для Windows**!
   - **Working directory**: `C:\Projects\boxfactory\backend`
   - **Environment variables**: те же, что и для сервера
4. Нажмите **OK**

### 8.2 Альтернативный запуск через терминал

Откройте **новый терминал** в PyCharm (нажмите + в панели терминала):

```powershell
cd backend
celery -A app.worker.tasks.celery_app worker --loglevel=info --pool=solo
```

Или:
```powershell
celery -A app.workers.celery_app worker --loglevel=info --pool=solo
```

✅ Успешный запуск покажет:
```
 -------------- celery@DESKTOP v5.4.0 (cloudberry)
 --- ***** ----- 
-- ******* ---- Windows-10-10.0.19045-SP0 2024-01-01 12:00:00
- *** --- * --- 
- ** ---------- [config]
- ** ---------- .> app:         celery_app:0x...
- ** ---------- .> transport:   redis://localhost:6379/0
- ** ---------- .> results:     disabled://
- *** --- * --- .> concurrency: 1 (solo)
```

---

## ШАГ 9: Настройка Frontend (Node.js)

### 9.1 Установка Node.js

1. Скачайте LTS версию с [nodejs.org](https://nodejs.org/)
2. Запустите установщик
3. Принимайте настройки по умолчанию
4. После установки проверьте в новом терминале:

```powershell
node --version
npm --version
```

Должно показать версии, например: `v18.17.0` и `9.8.1`

### 9.2 Установка зависимостей Frontend

В терминале PyCharm:

```powershell
cd frontend
npm install
```

⏱️ **Время установки**: 2-5 минут

Это установит:
- Next.js, React
- Three.js, React Three Fiber
- Zustand (state management)
- Tailwind CSS
- И другие зависимости

### 9.3 Создание файла .env.local

В папке `frontend` создайте файл `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws
```

В PyCharm:
1. Правой кнопкой на папке `frontend` → **New** → **File**
2. Name: `.env.local`
3. Вставьте содержимое выше

---

## ШАГ 10: Запуск Frontend

### 10.1 Запуск через терминал

В терминале PyCharm:

```powershell
cd frontend
npm run dev
```

✅ Успешный запуск покажет:
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### 10.2 Настройка npm конфигурации в PyCharm

1. `Run` → `Edit Configurations`
2. Нажмите **+** → выберите **npm**
3. Заполните:
   - **Name**: `Next.js Dev`
   - **package.json**: `C:\Projects\boxfactory\frontend\package.json`
   - **Command**: `run`
   - **Scripts**: `dev`
   - **Working directory**: `C:\Projects\boxfactory\frontend`
4. Нажмите **OK**

Теперь можно запускать frontend через интерфейс PyCharm (зеленая стрелка).

---

## ШАГ 11: Проверка полной работоспособности

### 11.1 Чеклист проверки

✅ **Backend:**
- [ ] Сервер запущен на http://localhost:8000
- [ ] Swagger доступен: http://localhost:8000/docs
- [ ] Эндпоинт `/` возвращает JSON с информацией о сервисе

✅ **База данных:**
- [ ] PostgreSQL запущен
- [ ] База данных `boxfactory` создана
- [ ] Миграции применены (таблицы созданы)

✅ **Redis:**
- [ ] Redis запущен (через Docker или нативно)
- [ ] Celery worker подключается к Redis

✅ **Celery:**
- [ ] Worker запущен и показывает `concurrency: 1 (solo)`
- [ ] Ошибок в логах нет

✅ **Frontend:**
- [ ] Next.js запущен на http://localhost:3000
- [ ] Главная страница загружается
- [ ] Нет ошибок в консоли браузера (F12)

### 11.2 Тестирование функциональности

1. Откройте http://localhost:3000
2. Нажмите **"Создать коробку"**
3. Загрузите тестовый SVG файл (можно создать в любом векторном редакторе)
4. Проверьте, что SVG анализируется
5. Настройте параметры коробки
6. Проверьте 3D предпросмотр
7. Попробуйте экспортировать STL

---

## Решение распространенных проблем

### Ошибка: "No module named 'cadquery'"

```powershell
cd backend
.\venv\Scripts\activate.ps1
pip install cadquery cadquery-ocp
```

### Ошибка: " psycopg2 binary не устанавливается"

```powershell
pip install psycopg2-binary==2.9.9
```

Или используйте чистый psycopg2:
```powershell
pip uninstall psycopg2-binary
pip install psycopg2
```

### Ошибка: "Could not find a version that satisfies the requirement..."

Обновите pip:
```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt --no-cache-dir
```

### Ошибка: "PostgreSQL connection failed"

1. Проверьте, что служба PostgreSQL запущена:
   - Win+R → `services.msc`
   - Найдите `postgresql-x64-15`
   - Должен быть статус `Running`

2. Проверьте пароль в `.env` файле

3. Проверьте `pg_hba.conf`:
   - Файл находится в `C:\Program Files\PostgreSQL\15\data\pg_hba.conf`
   - Должна быть строка: `host    all             all             127.0.0.1/32            scram-sha-256`

4. Перезапустите PostgreSQL после изменений

### Ошибка: "Redis connection refused"

1. Проверьте, запущен ли Redis:
```powershell
docker ps
# или
redis-cli ping
```

2. Если используете Docker:
```powershell
docker start boxfactory-redis
```

3. Если нативный Redis - запустите `redis-server.exe`

### Ошибка: "Port 8000 already in use"

Найдите и завершите процесс:

```powershell
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

Или измените порт в конфигурации запуска.

### Ошибка: "ModuleNotFoundError: No module named 'app.main'"

Проверьте путь в конфигурации запуска PyCharm:
- Script path должен указывать на полный путь к `main.py`
- Working directory должен быть `...\backend`

### Ошибка Celery на Windows: "Error: No such command 'worker'"

Убедитесь, что используете правильный синтаксис:
```powershell
celery -A app.worker.tasks.celery_app worker --loglevel=info --pool=solo
```

Параметр `--pool=solo` **обязателен** для Windows!

### Ошибка: "npm не является внутренней или внешней командой"

1. Переустановите Node.js
2. Убедитесь, что добавлен в PATH
3. Перезапустите терминал PyCharm

### Ошибка: "Next.js не запускается, порт 3000 занят"

```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

Или измените порт в `package.json`:
```json
"scripts": {
  "dev": "next dev -p 3001"
}
```

---

## Отладка в PyCharm

### Отладка Backend

1. Установите точку останова (breakpoint) кликом слева от номера строки
2. Запустите конфигурацию в режиме отладки (значок жука 🐛)
3. Выполните запрос через Swagger UI
4. PyCharm остановится на точке останова
5. Используйте панель отладки для просмотра переменных

### Отладка Frontend

1. Откройте Chrome/Edge
2. Нажмите F12 для открытия DevTools
3. Перейдите во вкладку **Sources**
4. Установите точки останова в коде
5. Обновите страницу и выполните действие

---

## Полезные команды

### Backend

```powershell
# Применить миграции
alembic upgrade head

# Создать новую миграцию
alembic revision --autogenerate -m "Description"

# Откатить миграцию
alembic downgrade -1

# Запустить сервер
uvicorn app.main:app --reload --port 8000

# Запустить worker
celery -A app.worker.tasks.celery_app worker --loglevel=info --pool=solo
```

### Frontend

```powershell
# Запуск в режиме разработки
npm run dev

# Сборка для продакшена
npm run build

# Запуск продакшен версии
npm start

# Проверка линтером
npm run lint
```

### Docker (если используете)

```powershell
# Запуск всех сервисов
docker compose up -d

# Просмотр логов
docker compose logs -f

# Остановка
docker compose down

# Пересборка
docker compose up --build
```

---

## Структура проекта

```
boxfactory/
├── backend/                    # Python backend
│   ├── app/
│   │   ├── main.py            # Точка входа FastAPI
│   │   ├── api/               # API endpoints
│   │   ├── core/              # Конфигурация, безопасность
│   │   ├── cad/               # CadQuery 3D модели
│   │   ├── db/                # База данных, сессии
│   │   ├── models/            # SQLAlchemy модели
│   │   ├── schemas/           # Pydantic схемы
│   │   ├── services/          # Бизнес-логика
│   │   └── worker/            # Celery задачи
│   ├── alembic/               # Миграции БД
│   ├── tests/                 # Тесты
│   ├── requirements.txt       # Python зависимости
│   └── .env                   # Переменные окружения
│
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/               # Страницы Next.js
│   │   ├── components/        # React компоненты
│   │   │   ├── editor/        # Редактор перегородок
│   │   │   ├── viewer/        # 3D просмотрщик
│   │   │   └── upload/        # Загрузка файлов
│   │   ├── lib/               # Утилиты, API клиент
│   │   ├── store/             # Zustand store
│   │   └── types/             # TypeScript типы
│   ├── public/                # Статические файлы
│   ├── package.json           # Node зависимости
│   └── .env.local             # Переменные окружения
│
├── docker/                     # Docker конфиги
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
│
├── docker-compose.yml          # Docker Compose
└── README.md                   # Документация
```

---

## Следующие шаги после запуска

1. **Изучите API документацию**: http://localhost:8000/docs
2. **Протестируйте загрузку SVG**: Создайте простой квадрат в Inkscape и загрузите
3. **Настройте редактор перегородок**: Поэкспериментируйте с созданием ячеек
4. **Проверьте генерацию STL**: Убедитесь, что модель экспортируется корректно
5. **Добавьте тестовые данные**: Создайте несколько проектов с разными параметрами

---

## Дополнительные ресурсы

- [Документация FastAPI](https://fastapi.tiangolo.com/)
- [Документация Next.js](https://nextjs.org/docs)
- [Документация CadQuery](https://cadquery.readthedocs.io/)
- [Документация Celery](https://docs.celeryq.dev/)
- [Документация SQLAlchemy](https://docs.sqlalchemy.org/)

---

## Поддержка

При возникновении проблем:

1. Проверьте логи в консоли PyCharm
2. Посмотрите логи в браузере (F12 → Console)
3. Убедитесь, что все службы запущены
4. Проверьте переменные окружения
5. Перечитайте этот гайд шаг за шагом

Удачи в разработке! 🚀
