# AI-трекер контрактов с исследовательскими площадками

Веб-сервис для управления контрактами фармацевтической компании с исследовательскими площадками. Включает реестр договоров, автоматическое AI-извлечение условий, сравнение контрактов и экспорт данных.

## Стек технологий

| Слой | Технология |
|------|-----------|
| Frontend + Backend | Next.js 14 (App Router, Server Components, Server Actions) |
| База данных | Neon Postgres + Prisma ORM |
| UI | Tailwind CSS, Radix UI, CVA, Lucide, Recharts |
| AI-слой | Provider abstraction (Mock / OpenAI-compatible) |
| Деплой | Vercel |

## Функциональность

- **Реестр контрактов** — таблица с фильтрами по статусу и площадке, подсветка истекающих договоров
- **Карточка контракта** — ключевые параметры, смена статуса, условия расторжения
- **AI-извлечение условий** — вставка текста контракта → автоматическое извлечение полей + риск-аналитика
- **Дашборд** — KPI-карточки, визуализация портфеля, алерты, AI-сводка
- **Сравнение условий** — выбор 2–3 контрактов, таблица отклонений от стандарта, AI-вывод
- **CSV-экспорт** — все контракты с 13 полями, совместимый с Excel (UTF-8 BOM)

## Статусы контрактов

`DRAFT` → `NEGOTIATION` → `SIGNED` → `EXPIRED`

## Локальная разработка

### 1. Установить зависимости

```bash
npm install
```

### 2. Настроить переменные окружения

```bash
cp .env.example .env.local
```

Заполнить `DATABASE_URL` — строка подключения к Neon Postgres (или любой Postgres-совместимой БД).

### 3. Применить схему БД и загрузить демо-данные

```bash
npm run db:push
npm run db:seed
```

Seed создаёт 22 исследовательские площадки и 23 контракта с реалистичными данными (включая 4 истекающих в ближайшие 30 дней).

### 4. Запустить dev-сервер

```bash
npm run dev
```

Приложение доступно на [http://localhost:3000](http://localhost:3000).

## Переменные окружения

| Переменная | Описание | По умолчанию |
|-----------|----------|-------------|
| `DATABASE_URL` | Строка подключения к Postgres | — (обязательно) |
| `AI_PROVIDER` | Провайдер AI: `mock` или `openai-compatible` | `mock` |
| `OPENAI_COMPATIBLE_BASE_URL` | Base URL для OpenAI-compatible API | `http://localhost:11434/v1` |
| `OPENAI_COMPATIBLE_API_KEY` | API-ключ (для облачных провайдеров) | — |
| `OPENAI_COMPATIBLE_MODEL` | Модель | `llama3.2` |

По умолчанию используется `mock` провайдер — приложение полностью работоспособно без AI-ключей.

## AI-провайдеры

Архитектура построена на provider abstraction (`AIProvider` interface):

- **`mock`** — детерминированные заглушки, работает без API-ключей. Подходит для демо и разработки.
- **`openai-compatible`** — подключается к любому OpenAI-совместимому API: OpenAI, Anthropic (через совместимый endpoint), Ollama, LM Studio, Groq и др.

Для переключения: `AI_PROVIDER=openai-compatible` в `.env.local`.

## Команды

```bash
npm run dev          # Dev-сервер
npm run build        # Production-сборка
npm run start        # Production-сервер
npm run db:push      # Применить схему Prisma (без миграций)
npm run db:migrate   # Создать и применить миграцию
npm run db:seed      # Загрузить демо-данные
npm run db:studio    # Открыть Prisma Studio
```

## Деплой на Vercel

1. Создать проект на [vercel.com](https://vercel.com) из этого репозитория
2. Добавить переменные окружения в настройках проекта (минимум `DATABASE_URL`)
3. Деплой запустится автоматически при пуше в `main`

После деплоя выполнить seed через Vercel CLI или Prisma Studio.
