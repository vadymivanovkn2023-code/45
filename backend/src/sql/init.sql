CREATE TABLE IF NOT EXISTS movies (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  year INTEGER NOT NULL,
  genre VARCHAR(120) NOT NULL,
  country VARCHAR(120) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  rating NUMERIC(3,1) NOT NULL,
  poster_url TEXT NOT NULL,
  short_description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO movies (title, year, genre, country, duration_minutes, rating, poster_url, short_description)
VALUES
  ('Малголланд Драйв', 2001, 'Містичний трилер', 'США', 147, 7.9, 'https://upload.wikimedia.org/wikipedia/en/0/0f/Mulholland.png', 'Мрія про Голлівуд перетворюється на заплутаний і тривожний лабіринт ідентичностей.'),
  ('Любовний настрій', 2000, 'Романтична драма', 'Гонконг / Франція', 98, 8.1, 'https://upload.wikimedia.org/wikipedia/en/4/45/In_the_Mood_for_Love_movie.jpg', 'Двоє сусідів зближуються на тлі тихої самотності та невимовних почуттів.'),
  ('Нафта', 2007, 'Історична драма', 'США', 158, 8.2, 'https://upload.wikimedia.org/wikipedia/en/d/da/There_Will_Be_Blood_Poster.jpg', 'Безжальний нафтовий магнат будує імперію, пожираючи все навколо.'),
  ('Віднесені привидами', 2001, 'Анімаційне фентезі', 'Японія', 125, 8.6, 'https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png', 'Дівчинка потрапляє в магічний світ і мусить знайти шлях додому.'),
  ('Юність', 2014, 'Дорослішання', 'США', 165, 7.9, 'https://upload.wikimedia.org/wikipedia/en/a/a6/Boyhood_%282014%29.png', 'Один хлопець дорослішає просто на наших очах протягом багатьох років.'),
  ('Вічне сяйво чистого розуму', 2004, 'Романтична наукова фантастика', 'США', 108, 8.3, 'https://upload.wikimedia.org/wikipedia/en/a/a4/Eternal_Sunshine_of_the_Spotless_Mind.png', 'Пара намагається стерти спільні спогади, але почуття виявляються сильнішими.'),
  ('Сімейка Тененбаум', 2001, 'Комедійна драма', 'США', 110, 7.6, 'https://upload.wikimedia.org/wikipedia/en/3/3b/The_Tenenbaums.jpg', 'Ексцентрична родина збирається разом, щоб розібратися зі старими ранами.'),
  ('Ла-Ла Ленд', 2016, 'Мюзикл', 'США', 128, 8.0, 'https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png', 'Мрії про кіно та музику зіштовхуються з любов’ю у Лос-Анджелесі.'),
  ('Паразити', 2019, 'Трилер', 'Південна Корея', 132, 8.5, 'https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png', 'Дві родини з різних світів поступово переплітають свої долі.'),
  ('Соціальна мережа', 2010, 'Біографічна драма', 'США', 120, 7.8, 'https://upload.wikimedia.org/wikipedia/en/8/8c/The_Social_Network_film_poster.png', 'Історія створення Facebook і конфліктів, що змінили цифрову епоху.')
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(100),
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  added_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 10),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
