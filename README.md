# SmartRem — каталог товаров (FastAPI + Next.js)

Монорепозиторий: REST API на **FastAPI** (PostgreSQL, SQLAlchemy 2 async) и фронтенд на **Next.js** (App Router).

## Требования

- Python 3.11+
- Node.js 20+
- Docker (для PostgreSQL) или свой экземпляр Postgres

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # при необходимости поправьте DATABASE_URL и CORS_ORIGINS
```

Запуск БД:

```bash
# из корня репозитория
docker compose up -d db
```

Миграции и демо-данные:

```bash
cd backend
source .venv/bin/activate
export PYTHONPATH=.
alembic upgrade head
python -m scripts.seed_products
```

Сервер API:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Swagger: [http://localhost:8000/docs](http://localhost:8000/docs)
- `GET /health` — проверка живости

Переменные (см. `backend/.env.example`):

| Переменная | Назначение |
|------------|------------|
| `DATABASE_URL` | `postgresql+asyncpg://user:pass@host:5432/db` |
| `CORS_ORIGINS` | Список через запятую, напр. `http://localhost:3000` |
| `API_PUBLIC_URL` | Базовый URL для полей `next`/`previous` в пагинации |
| `JWT_SECRET` | Секрет для опциональных JWT (`/api/auth`) |

Корзина для гостей: заголовок **`X-Session-Id`** (UUID с клиента). При авторизации используется корзина пользователя.

## Frontend

```bash
cd frontend
cp .env.local.example .env.local   # задайте NEXT_PUBLIC_API_URL
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## API (кратко)

- `GET /api/products/` — список: `search`, `category`, `min_price`, `max_price`, `ordering` (`price`, `-price`, `name`, `-name`), `page`, `page_size`
- `GET /api/products/{id}/` — детали товара
- `GET|POST /api/cart/`, `PUT|DELETE /api/cart/{item_id}/` — корзина
- `POST /api/auth/register/`, `POST /api/auth/login/` — опциональная регистрация и JWT
