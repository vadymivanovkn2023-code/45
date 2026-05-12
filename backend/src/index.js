import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_change_me";
import { pool, healthCheckDb } from "./db.js";
const seedMovies = [
  {
    title: "Малголланд Драйв",
    year: 2001,
    genre: "Містичний трилер",
    country: "США",
    duration_minutes: 147,
    rating: 7.9,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/0/0f/Mulholland.png",
    short_description:
      "Мрія про Голлівуд перетворюється на заплутаний і тривожний лабіринт ідентичностей.",
  },
  {
    title: "Любовний настрій",
    year: 2000,
    genre: "Романтична драма",
    country: "Гонконг / Франція",
    duration_minutes: 98,
    rating: 8.1,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/4/45/In_the_Mood_for_Love_movie.jpg",
    short_description:
      "Двоє сусідів зближуються на тлі тихої самотності та невимовних почуттів.",
  },
  {
    title: "Нафта",
    year: 2007,
    genre: "Історична драма",
    country: "США",
    duration_minutes: 158,
    rating: 8.2,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/d/da/There_Will_Be_Blood_Poster.jpg",
    short_description:
      "Безжальний нафтовий магнат будує імперію, пожираючи все навколо.",
  },
  {
    title: "Віднесені привидами",
    year: 2001,
    genre: "Анімаційне фентезі",
    country: "Японія",
    duration_minutes: 125,
    rating: 8.6,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png",
    short_description:
      "Дівчинка потрапляє в магічний світ і мусить знайти шлях додому.",
  },
  {
    title: "Юність",
    year: 2014,
    genre: "Дорослішання",
    country: "США",
    duration_minutes: 165,
    rating: 7.9,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/a/a6/Boyhood_%282014%29.png",
    short_description:
      "Один хлопець дорослішає просто на наших очах протягом багатьох років.",
  },
  {
    title: "Вічне сяйво чистого розуму",
    year: 2004,
    genre: "Романтична наукова фантастика",
    country: "США",
    duration_minutes: 108,
    rating: 8.3,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/a/a4/Eternal_Sunshine_of_the_Spotless_Mind.png",
    short_description:
      "Пара намагається стерти спільні спогади, але почуття виявляються сильнішими.",
  },
  {
    title: "Сімейка Тененбаум",
    year: 2001,
    genre: "Комедійна драма",
    country: "США",
    duration_minutes: 110,
    rating: 7.6,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/3/3b/The_Tenenbaums.jpg",
    short_description:
      "Ексцентрична родина збирається разом, щоб розібратися зі старими ранами.",
  },
  {
    title: "Ла-Ла Ленд",
    year: 2016,
    genre: "Мюзикл",
    country: "США",
    duration_minutes: 128,
    rating: 8.0,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png",
    short_description:
      "Мрії про кіно та музику зіштовхуються з любов’ю у Лос-Анджелесі.",
  },
  {
    title: "Паразити",
    year: 2019,
    genre: "Трилер",
    country: "Південна Корея",
    duration_minutes: 132,
    rating: 8.5,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png",
    short_description:
      "Дві родини з різних світів поступово переплітають свої долі.",
  },
  {
    title: "Соціальна мережа",
    year: 2010,
    genre: "Біографічна драма",
    country: "США",
    duration_minutes: 120,
    rating: 7.8,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/8/8c/The_Social_Network_film_poster.png",
    short_description:
      "Історія створення Facebook і конфліктів, що змінили цифрову епоху.",
  },
  {
    title: "Список Шиндлера",
    year: 1993,
    genre: "Біографічна драма",
    country: "США",
    duration_minutes: 195,
    rating: 9.0,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/3/38/Schindler%27s_List_movie.jpg",
    short_description:
      "Історія німецького бізнесмена, який врятував понад тисячу польських євреїв під час Голокосту.",
  },
  {
    title: "Піаніст",
    year: 2002,
    genre: "Біографічна драма",
    country: "Польща / Франція / Велика Британія / Німеччина",
    duration_minutes: 150,
    rating: 8.5,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/a/a6/The_Pianist_movie.jpg",
    short_description:
      "Виживання польсько-єврейського піаніста Владислава Шпільмана у Варшаві під час Другої світової війни.",
  },
  {
    title: "Ігри розуму",
    year: 2001,
    genre: "Біографічна драма",
    country: "США",
    duration_minutes: 135,
    rating: 8.2,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/b/b8/A_Beautiful_Mind_Poster.jpg",
    short_description:
      "Біографія геніального математика Джона Неша, який боровся з шизофренією та здобув Нобелівську премію.",
  },
  {
    title: "Богемна рапсодія",
    year: 2018,
    genre: "Біографічна драма",
    country: "Велика Британія / США",
    duration_minutes: 134,
    rating: 7.9,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/2/2e/Bohemian_Rhapsody_poster.png",
    short_description:
      "Музична драма про життя Фредді Меркюрі та гурт Queen.",
  },
  {
    title: "Як приборкати дракона",
    year: 2010,
    genre: "Анімаційне фентезі",
    country: "США",
    duration_minutes: 98,
    rating: 8.1,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/9/99/How_to_Train_Your_Dragon_Poster.jpg",
    short_description:
      "Юний вікінг знаходить спільну мову з драконом і змінює долю свого племені.",
  },
  {
    title: "Мій сусід Тоторо",
    year: 1988,
    genre: "Анімаційне фентезі",
    country: "Японія",
    duration_minutes: 86,
    rating: 8.1,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/0/02/My_Neighbor_Totoro_-_Tonari_no_Totoro_%28Movie_Poster%29.jpg",
    short_description:
      "Дві сестри знайомляться з чарівними лісовими духами в тихій сільській Японії.",
  },
  {
    title: "Вовчі діти Аме та Юкі",
    year: 2012,
    genre: "Анімаційне фентезі",
    country: "Японія",
    duration_minutes: 117,
    rating: 8.1,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/9/9c/%C5%8Ckami_Kodomo_no_Ame_to_Yuki_poster.jpg",
    short_description:
      "Самотня мати виховує двох дітей-перевертнів між людським світом і дикою природою.",
  },
  {
    title: "Навсікая з Долини Вітрів",
    year: 1984,
    genre: "Анімаційне фентезі",
    country: "Японія",
    duration_minutes: 117,
    rating: 8.0,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/b/bc/Nausicaaposter.jpg",
    short_description:
      "Принцеса намагається примирити людство з природою у світі після екологічної катастрофи.",
  },
  {
    title: "Залишися зі мною",
    year: 1986,
    genre: "Дорослішання",
    country: "США",
    duration_minutes: 89,
    rating: 8.1,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/7/74/Stand_By_Me_1986_American_Theatrical_Release_Poster.jpg",
    short_description:
      "Класична історія про дружбу чотирьох хлопців, які вирушають у подорож, що назавжди змінює їхній погляд на життя.",
  },
  {
    title: "Переваги скромників",
    year: 2012,
    genre: "Дорослішання",
    country: "США",
    duration_minutes: 103,
    rating: 8.0,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/0/0b/The_Perks_of_Being_a_Wallflower_Poster.jpg",
    short_description:
      "Зворушлива історія про сором'язливого підлітка, який вчиться жити, любити та приймати себе через дружбу з групою старшокласників.",
  },
  {
    title: "Леді Берд",
    year: 2017,
    genre: "Дорослішання",
    country: "США",
    duration_minutes: 94,
    rating: 7.9,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/6/61/Lady_Bird_poster.jpeg",
    short_description:
      "Фільм про складні стосунки з матір'ю, перші почуття та бажання вирватися з рідного міста, щоб знайти свій шлях.",
  },
  {
    title: "Майже сімнадцять",
    year: 2016,
    genre: "Дорослішання",
    country: "США",
    duration_minutes: 104,
    rating: 7.3,
    poster_url: "https://upload.wikimedia.org/wikipedia/en/7/76/The_Edge_of_Seventeen_2016_film_poster.jpg",
    short_description:
      "Щира та смішна комедія про підліткові кризи, втрату близьких та складність дорослішання, коли здається, що всі навколо щасливіші за тебе.",
  },
];

const app = express();
const port = Number(process.env.PORT || 4000);

const explicitFrontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }

    const isExplicitMatch = origin === explicitFrontendOrigin;
    const isLocalVitePort = /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);

    if (isExplicitMatch || isLocalVitePort) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
};

app.use(
  cors(corsOptions)
);
app.use(express.json());

// Auth Middleware
const verifyAuth = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

const verifyAdmin = (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

// Auth Routes
app.post("/api/auth/register", async (req, res) => {
  const { email, password, username } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (email, password_hash, username) VALUES ($1, $2, $3) RETURNING id, email, username",
      [email, hashedPassword, username || email]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, is_admin: false }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({ user, token });
  } catch (error) {
    console.error('Register error:', error);
    if (error.code === "23505") {
      return res.status(400).json({ message: "Email already registered" });
    }
    return res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    const result = await pool.query("SELECT id, email, username, password_hash, is_admin FROM users WHERE email = $1", [email]);
    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, is_admin: user.is_admin }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({ user: { id: user.id, email: user.email, username: user.username, is_admin: user.is_admin }, token });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
});

app.get("/api/auth/me", verifyAuth, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, email, username, is_admin FROM users WHERE id = $1", [req.user.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    await healthCheckDb();
    return res.json({ status: "ok" });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
});

// Debug: expose registered routes for local inspection
app.get("/api/filters", async (req, res) => {
  try {
    const genresResult = await pool.query("SELECT DISTINCT genre FROM movies ORDER BY genre");
    const countriesResult = await pool.query("SELECT DISTINCT country FROM movies ORDER BY country");
    const yearsResult = await pool.query("SELECT MIN(year) as min_year, MAX(year) as max_year FROM movies");
    
    const years = yearsResult.rows[0];
    return res.json({
      genres: genresResult.rows.map(r => r.genre),
      countries: countriesResult.rows.map(r => r.country),
      yearRange: { min: years.min_year, max: years.max_year }
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch filters", error: error.message });
  }
});

app.get("/api/movies", async (req, res) => {
  const { 
    q = "", 
    genre = "", 
    country = "",
    minRating = "",
    yearFrom = "",
    yearTo = "",
    sortBy = "rating",
    order = "desc"
  } = req.query;

  try {
    console.log("📍 Request params:", { q, genre, country, minRating, yearFrom, yearTo, sortBy, order });
    
    // Validate sort field to prevent SQL injection
    const validSortFields = ["title", "year", "rating", "genre"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "rating";
    const orderDir = order === "asc" ? "ASC" : "DESC";

    const result = await pool.query(
      `
      SELECT id, title, year, genre, country, duration_minutes, rating, poster_url, short_description
      FROM movies
      WHERE ($1::TEXT = '' OR title ILIKE $1 OR short_description ILIKE $1)
        AND ($2::TEXT = '' OR genre ILIKE $2)
        AND ($3::TEXT = '' OR country ILIKE $3)
        AND ($4::TEXT = '' OR CAST(rating AS NUMERIC) >= CAST($4 AS NUMERIC))
        AND ($5::TEXT = '' OR year >= CAST($5 AS INTEGER))
        AND ($6::TEXT = '' OR year <= CAST($6 AS INTEGER))
      ORDER BY ${sortField} ${orderDir}, year DESC
      `,
      [
        String(q).trim() ? `%${String(q).trim()}%` : '',
        String(genre).trim() ? String(genre).trim() : '',
        String(country).trim() ? String(country).trim() : '',
        String(minRating).trim() ? String(minRating).trim() : '',
        String(yearFrom).trim() ? String(yearFrom).trim() : '',
        String(yearTo).trim() ? String(yearTo).trim() : ''
      ]
    );
    
    console.log(`✅ Found ${result.rowCount} movies`);

    return res.json(result.rows);
  } catch (error) {
    console.error("❌ API Error:", error.message);
    return res.status(500).json({ message: "Failed to fetch movies", error: error.message });
  }
});

app.get("/api/movies/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }

  try {
    const result = await pool.query(
      `
      SELECT id, title, year, genre, country, duration_minutes, rating, poster_url, short_description
      FROM movies
      WHERE id = $1
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Movie not found" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch movie", error: error.message });
  }
});

// Admin Routes - Movie Management
app.post("/api/admin/movies", verifyAuth, verifyAdmin, async (req, res) => {
  const { title, year, genre, country, duration_minutes, rating, poster_url, short_description } = req.body;
  if (!title || !year || !genre || !country || !duration_minutes || !rating || !poster_url || !short_description) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    const result = await pool.query(
      "INSERT INTO movies (title, year, genre, country, duration_minutes, rating, poster_url, short_description) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
      [title, year, genre, country, duration_minutes, rating, poster_url, short_description]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create movie", error: error.message });
  }
});

app.put("/api/admin/movies/:id", verifyAuth, verifyAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { title, year, genre, country, duration_minutes, rating, poster_url, short_description } = req.body;
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query(
      "UPDATE movies SET title = $1, year = $2, genre = $3, country = $4, duration_minutes = $5, rating = $6, poster_url = $7, short_description = $8 WHERE id = $9 RETURNING *",
      [title, year, genre, country, duration_minutes, rating, poster_url, short_description, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Movie not found" });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update movie", error: error.message });
  }
});

app.delete("/api/admin/movies/:id", verifyAuth, verifyAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query("DELETE FROM movies WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Movie not found" });
    }
    return res.json({ message: "Movie deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete movie", error: error.message });
  }
});

// Get all users (admin only)
app.get("/api/admin/users", verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, email, username, is_admin, created_at FROM users ORDER BY created_at DESC");
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
});

// Toggle admin status (admin only)
app.put("/api/admin/users/:id/toggle-admin", verifyAuth, verifyAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid user id" });
  }
  try {
    const result = await pool.query(
      "UPDATE users SET is_admin = NOT is_admin WHERE id = $1 RETURNING id, email, username, is_admin",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to toggle admin status", error: error.message });
  }
});

// Favorites Routes
app.post("/api/favorites/:movieId", verifyAuth, async (req, res) => {
  const movieId = Number(req.params.movieId);
  const userId = req.user.id;
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query(
      "INSERT INTO favorites (user_id, movie_id) VALUES ($1, $2) RETURNING id",
      [userId, movieId]
    );
    return res.status(201).json({ message: "Added to favorites", id: result.rows[0].id });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({ message: "Already in favorites" });
    }
    return res.status(500).json({ message: "Failed to add to favorites", error: error.message });
  }
});

app.delete("/api/favorites/:movieId", verifyAuth, async (req, res) => {
  const movieId = Number(req.params.movieId);
  const userId = req.user.id;
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM favorites WHERE user_id = $1 AND movie_id = $2 RETURNING id",
      [userId, movieId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Not in favorites" });
    }
    return res.json({ message: "Removed from favorites" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to remove from favorites", error: error.message });
  }
});

app.get("/api/favorites", verifyAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.* FROM movies m 
       INNER JOIN favorites f ON m.id = f.movie_id 
       WHERE f.user_id = $1 
       ORDER BY f.added_at DESC`,
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch favorites", error: error.message });
  }
});

app.get("/api/favorites/check/:movieId", verifyAuth, async (req, res) => {
  const movieId = Number(req.params.movieId);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query(
      "SELECT id FROM favorites WHERE user_id = $1 AND movie_id = $2",
      [req.user.id, movieId]
    );
    return res.json({ isFavorite: result.rowCount > 0 });
  } catch (error) {
    return res.status(500).json({ message: "Failed to check favorite", error: error.message });
  }
});

// Comments Routes
app.get("/api/comments/:movieId", async (req, res) => {
  const movieId = Number(req.params.movieId);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  try {
    const result = await pool.query(
      `SELECT c.id, c.text, c.rating, c.created_at, u.username, u.email 
       FROM comments c 
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.movie_id = $1 
       ORDER BY c.created_at DESC`,
      [movieId]
    );
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch comments", error: error.message });
  }
});

app.post("/api/comments/:movieId", verifyAuth, async (req, res) => {
  const movieId = Number(req.params.movieId);
  const { text, rating } = req.body;
  
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ message: "Invalid movie id" });
  }
  if (!text || !rating) {
    return res.status(400).json({ message: "Text and rating are required" });
  }
  if (rating < 1 || rating > 10) {
    return res.status(400).json({ message: "Rating must be between 1 and 10" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO comments (user_id, movie_id, text, rating) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, text, rating, created_at`,
      [req.user.id, movieId, text, rating]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create comment", error: error.message });
  }
});

app.delete("/api/comments/:commentId", verifyAuth, async (req, res) => {
  const commentId = Number(req.params.commentId);
  if (!Number.isInteger(commentId) || commentId <= 0) {
    return res.status(400).json({ message: "Invalid comment id" });
  }
  try {
    const comment = await pool.query(
      "SELECT user_id FROM comments WHERE id = $1",
      [commentId]
    );
    if (comment.rowCount === 0) {
      return res.status(404).json({ message: "Comment not found" });
    }
    if (comment.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }
    await pool.query("DELETE FROM comments WHERE id = $1", [commentId]);
    return res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete comment", error: error.message });
  }
});

async function syncSeedMovies() {
  const client = await pool.connect();
  let inTransaction = false;
  try {
    await client.query(`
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
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        username VARCHAR(100),
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, movie_id)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
        text TEXT NOT NULL,
        rating INTEGER CHECK (rating >= 1 AND rating <= 10),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query("BEGIN");
    inTransaction = true;

    for (const movie of seedMovies) {
      await client.query(
        `
        INSERT INTO movies (title, year, genre, country, duration_minutes, rating, poster_url, short_description)
        SELECT $1, $2, $3, $4, $5, $6, $7, $8
        WHERE NOT EXISTS (
          SELECT 1 FROM movies WHERE title = $9 AND year = $10
        )
        `,
        [
          movie.title,
          movie.year,
          movie.genre,
          movie.country,
          movie.duration_minutes,
          movie.rating,
          movie.poster_url,
          movie.short_description,
          movie.title,
          movie.year,
        ]
      );
    }

    await client.query("COMMIT");
    inTransaction = false;
  } catch (error) {
    if (inTransaction) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
  }
}

syncSeedMovies()
  .then(() => {
    app.listen(port, () => {
      console.log(`Backend is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to sync seed movies", error);
    process.exit(1);
  });
