# mikoverr's studio — Контрольная работа №5 (React + Vite + Material UI)

## Тема контрольной работы №5
«Компонентная frontend-разработка на React или Vue с подготовкой проекта к подключению backend API»[cite: 27].

## Запуск проекта
```bash
npm install
npm run dev

## Основные возможности
- SPA-маршрутизация через react-router-dom (/, /catalog, /catalog/:productId, /about, /contacts, *);   
- Асинхронная загрузка 8 IT-решений из public/products.json через API-слой src/api/productsApi.js (fetch, response.ok, AbortController, состояния загрузки и ошибки);   
- Поиск по каталогу, фильтрация чекбоксами по направлениям и сортировка;   
- Корзина с расчётом суммы через reduce и выводом в таблицу, избранное, сравнение в таблице, промокоды (MIKOV-15, START-10), уведомления, виджет-чат, переключатель тёмной/светлой темы и сохранение в localStorage.   
