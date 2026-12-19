# FIRANKA Studio — сайт студии дизайна интерьера и ремонта

Nuxt 4 + Tailwind CSS + Prisma + PostgreSQL. Это ветка `dev` — обновлённый дизайн сайта.

## Быстрый запуск через Docker (рекомендуется)

Нужен только установленный **Docker Desktop**. Больше ничего ставить не надо — ни Node, ни PostgreSQL.

1. Склонируйте репозиторий и перейдите на ветку `dev`:

   ```bash
   git clone https://github.com/DmitryZhigar/Interior-studio.git
   cd Interior-studio
   git checkout dev
   ```

2. Запустите контейнеры:

   ```bash
   docker compose up -d
   ```

   Первый запуск занимает несколько минут: скачиваются образы, ставятся зависимости и применяются миграции базы. Следить за прогрессом можно так:

   ```bash
   docker compose logs -f app
   ```

   Готово, когда в логах появится строка вида `Local:  http://localhost:3000`.

3. Откройте сайт: **http://localhost:3002**

### Заполнить сайт примерами проектов

После первого запуска база пустая. Категории и проекты добавляются в админке: **http://localhost:3002/admin**.

Публичный `GET /api/seed` отключён. В локальной разработке (не production) демо-данные может один раз создать только вошедший администратор запросом `POST /api/seed`.

### Админка

- Адрес: **http://localhost:3002/admin**
- Логин и пароль по умолчанию — в файле `.env.example` (при желании переопределите их через свой `.env`).

### Настройки (необязательно)

Чтобы поменять порт или данные для входа, скопируйте `.env.example` в `.env` и отредактируйте значения:

```bash
cp .env.example .env
# затем заново:
docker compose up -d
```

### Остановить / перезапустить

```bash
docker compose stop     # остановить
docker compose up -d    # запустить снова
docker compose down     # остановить и удалить контейнеры (данные базы сохранятся в томе pgdata)
```

---

## Запуск без Docker (для разработки)

Нужны Node.js 20+ и запущенный PostgreSQL. Задайте `DATABASE_URL` в `.env`, затем:

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Сайт откроется на `http://localhost:3000`.

### Сборка production-версии

```bash
npm run build
npm run preview
```

Подробнее — в [документации Nuxt](https://nuxt.com/docs/getting-started/introduction).
