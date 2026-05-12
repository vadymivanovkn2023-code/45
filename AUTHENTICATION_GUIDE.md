# Кіногід - Реєстрація, Авторизація та Адмін-панель

## 🎉 Нові можливості

Проект був успішно розширений наступними функціями:

### 1. **Реєстрація та Авторизація**
- Користувачі можуть реєструватися з email та паролем
- Вхід через email/пароль
- JWT токени для сесій (діють 7 днів)
- Токени зберігаються в localStorage

### 2. **Адмін-панель**
- Управління фільмами (додавання, редагування, видалення)
- Управління користувачами (перегляд, підвищення/зниження адміністраторських прав)
- Лише адміністратори мають доступ

### 3. **Навігація та Інтерфейс**
- Осередний навбар з посиланнями на Вхід/Реєстрацію
- Вihід для зареєстрованих користувачів
- Посилання на адмін-панель видне лише адміністраторам

## 🚀 Як запустити проект

### Backend
```bash
cd backend
npm install  # якщо ще не встановлені залежності
npm run dev
```

### Frontend
```bash
cd frontend
npm install  # якщо ще не встановлені залежності
npm run dev
```

Перейдіть на `http://localhost:5173` в браузері.

## 👤 Створення першого адміністратора

За умовчанням, ван повинна підключитися прямо до бази даних:

```bash
# Зайдіть в PostgreSQL
psql -U postgres -d movie_db

# Встановіть якогось користувача адміністратором
UPDATE users SET is_admin = TRUE WHERE email = 'your-email@example.com';
```

Або, якщо використовуєте Docker:
```bash
docker exec -it <postgres_container> psql -U postgres -d movie_db
```

## 📋 API Endpoints

### Аутентифікація
- `POST /api/auth/register` - Реєстрація
- `POST /api/auth/login` - Вхід
- `GET /api/auth/me` - Отримання інформації про поточного користувача

### Фільми (публічні)
- `GET /api/movies` - Отримання списку фільмів з фільтрацією
- `GET /api/movies/:id` - Отримання одного фільму
- `GET /api/filters` - Отримання доступних фільтрів

### Адмін (тільки адміни)
- `POST /api/admin/movies` - Додавання фільму
- `PUT /api/admin/movies/:id` - Редагування фільму
- `DELETE /api/admin/movies/:id` - Видалення фільму
- `GET /api/admin/users` - Список користувачів
- `PUT /api/admin/users/:id/toggle-admin` - Змінення статусу адміністратора

## 🔐 Безпека

- Паролі хешуються з bcryptjs (10 раундів)
- JWT токени підписані секретним ключем
- Адміністративні операції захищені: потрібна авторизація + адміністраторський статус
- Токени дійсні 7 днів

## 🎨 Змінені/Нові файли

### Backend
- `src/index.js` - додані auth routes та admin routes
- `src/sql/init.sql` - додана таблиця users
- `package.json` - додані bcryptjs та jsonwebtoken

### Frontend
- `src/App.jsx` - переписана з маршрутизацією
- `src/AuthContext.jsx` - контекст для управління авторизацією
- `src/Login.jsx` - сторінка входу
- `src/Register.jsx` - сторінка реєстрації
- `src/AdminPanel.jsx` - адмін-панель
- `src/MovieList.jsx` - основна сторінка з фільмами
- `src/styles.css` - додано стилів для нових компонентів
- `package.json` - додано react-router-dom

## 🧪 Тестування

1. Перейдіть на `http://localhost:5173`
2. Натисніть "Реєстрація" та створіть обліковий запис
3. Після реєстрації вас автоматично вважатимуть авторизованим
4. Щоб отримати доступ до адмін-панелі, потрібно установити `is_admin = TRUE` в БД

## 📝 Приклад запиту

### Реєстрація
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "username": "John"
  }'
```

### Вхід
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Додавання фільму (адмін)
```bash
curl -X POST http://localhost:4000/api/admin/movies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "title": "Мій фільм",
    "year": 2024,
    "genre": "Драма",
    "country": "Україна",
    "duration_minutes": 120,
    "rating": 8.5,
    "poster_url": "https://example.com/poster.jpg",
    "short_description": "Опис фільму"
  }'
```

## 🐛 Можливі проблеми та рішення

### Помилка: "Token verification failed"
- Очистіть localStorage: `localStorage.clear()`
- Перезавантажте сторінку

### Помилка при з'єднанні з БД
- Переконайтесь, що PostgreSQL запущена
- Перевірте `DATABASE_URL` в `.env` файлі backend

### Frontend не завантажується
- Переконайтесь, що backend запущений на `http://localhost:4000`
- Перевірте `VITE_API_URL` в `.env` якщо необхідно

## 🆘 Потреби подальшого розвитку?

Для додаткових функцій розгляньте:
- Email підтвердження при реєстрацій
- Забуття пароля / Reset пароля
- Social login (Google, Facebook)
- Більш детальні ролі та дозволи
- Пошук користувачів в адмін-панелі
- Статистика та аналітика
