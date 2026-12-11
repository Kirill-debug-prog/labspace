# LabSpace

LabSpace — веб-приложение для организации проектов и исследовательских экспериментов. Пользователь может создавать проекты, управлять связанными экспериментами и отслеживать их состояние на панели статистики.

## Возможности

- Регистрация и вход пользователей.
- Создание и просмотр проектов.
- Управление экспериментами и их параметрами.
- Статусы экспериментов: черновик, очередь, выполнение, завершён и ошибка.
- Панель со статистикой проектов и экспериментов.

## Структура проекта

apps/
├── api/   # REST API на NestJS, Prisma и PostgreSQL
└── web/   # клиент на React, TypeScript и Vite

## Требования

- Node.js 22.12 или новее и npm.
- Docker Desktop с Docker Compose для локального PostgreSQL.

## Локальный запуск

### 1. Запустить базу данных и API

Из корня репозитория выполните:

cd apps/api
Copy-Item .env.example .env

Создайте секрет для JWT и добавьте его в локальный `.env`:

$secret = node -p "require('node:crypto').randomBytes(32).toString('hex')"
Add-Content .env "JWT_SECRET=$secret"

Запустите PostgreSQL и подготовьте API:


docker compose up -d db
npm ci
npx prisma generate
npx prisma migrate deploy
npm run start:dev


### 2. Запустить веб-клиент

В отдельном терминале из корня репозитория:

cd apps/web
npm ci
npm run dev


## Проверки

Запускайте команды из соответствующей папки.

**API** (`apps/api`):

npm run lint
npm run test
npm run test:e2e
npm run build

**Веб-клиент** (`apps/web`):

npm run lint
npm run build
