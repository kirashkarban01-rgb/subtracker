# SubTracker
Менеджер підписок та регулярних витрат

**Стек:** React, Vite, TypeScript.

## Вимоги

- Node.js 20+ та npm

## Запуск

```bash
npm ci            # встановити залежності з package-lock.json
npm run dev       # режим розробки (http://localhost:5173)
npm run build     # збірка для продакшену (папка dist/)
npm run preview   # локальний перегляд зібраного застосунку
```

## Структура проєкту

```
src/
├── components/   # перевикористовувані UI-компоненти
├── pages/        # сторінки застосунку
├── hooks/        # власні React-хуки
├── utils/        # допоміжні функції
└── types/        # TypeScript-типи
```
