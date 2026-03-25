# looking-for-job

Автоматизований пошук вакансій з AI-аналізом та веб-дашбордом на **Next.js + TypeScript**.

## Що робить

- Моніторить українські job-борди (Djinni, DOU, Work.ua)
- AI аналізує вакансії під ваш профіль (скор 1–10)
- Веб-дашборд з фільтрами/пошуком/видаленням
- Автоматично пропускає нерелевантні вакансії (скор <= 2)

## Швидкий старт (5 хвилин)

### 1. Встановіть залежності

```bash
git clone https://github.com/OlehWhite/looking-for-job.git
cd looking-for-job
npm i
```

### 2. (Опційно) Додайте Groq API ключ

1. Зареєструйтесь на `https://console.groq.com`
2. Створіть API ключ
3. Скопіюйте `.env.example` в `.env.local` і впишіть `GROQ_API_KEY`

### 3. Запустіть дев-сервер

```bash
npm run dev
```

### 4. Оновіть вакансії

У UI натисніть кнопку **"Оновити"** — це запустить скрапінг і (якщо є `GROQ_API_KEY`) AI-аналіз.

### 5. Відкрийте дашборд

`http://localhost:8080`

## Налаштування

- **профіль/критерії/джерела**: `src/lib/appConfig.ts` (і частково `src/lib/config.ts`)
- **Groq ключ**: `.env.local` (див. `.env.example`)

## Структура

```
src/                 # Next.js app (UI + API)
vacancies.md         # (локально) список вакансій
analyses.json        # (локально) результати AI
check.log            # (локально) логи аналізатора/помилок
```

## Ліцензія

MIT

