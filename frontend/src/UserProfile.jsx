import { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

export default function UserProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    favoritesCount: 0,
    commentsCount: 0,
  });
  const [movies, setMovies] = useState([]);
  const [editingMovie, setEditingMovie] = useState(null);
  const [movieForm, setMovieForm] = useState({
    title: "",
    year: new Date().getFullYear(),
    genre: "",
    country: "",
    duration_minutes: 0,
    rating: 0,
    poster_url: "",
    short_description: "",
  });
  const [moviesLoading, setMoviesLoading] = useState(false);
  const [moviesError, setMoviesError] = useState("");
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_BASE = "";

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchStats();
    if (user.is_admin) {
      fetchMovies();
    }
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      // Отримуємо обрані фільми
      const favoritesResponse = await fetch(`${API_BASE}/api/favorites`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      const favoritesData = favoritesResponse.ok ? await favoritesResponse.json() : [];

      setStats({
        favoritesCount: favoritesData.length,
        commentsCount: 0, // TODO: додати отримання кількості коментарів користувача
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMovies = async () => {
    setMoviesLoading(true);
    setMoviesError("");
    try {
      const response = await fetch(`${API_BASE}/api/movies`);
      if (!response.ok) {
        throw new Error("Failed to load movies");
      }
      const data = await response.json();
      setMovies(data);
    } catch (err) {
      setMoviesError("Помилка при завантаженні фільмів");
    } finally {
      setMoviesLoading(false);
    }
  };

  const resetMovieForm = () => {
    setMovieForm({
      title: "",
      year: new Date().getFullYear(),
      genre: "",
      country: "",
      duration_minutes: 0,
      rating: 0,
      poster_url: "",
      short_description: "",
    });
    setEditingMovie(null);
  };

  const handleMovieFormChange = (e) => {
    const { name, value, type } = e.target;
    setMovieForm((current) => ({
      ...current,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    setMoviesError("");
    try {
      const method = editingMovie ? "PUT" : "POST";
      const url = editingMovie
        ? `${API_BASE}/api/admin/movies/${editingMovie.id}`
        : `${API_BASE}/api/admin/movies`;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(movieForm),
      });

      if (!response.ok) {
        throw new Error("Failed to save movie");
      }

      resetMovieForm();
      setShowMovieForm(false);
      fetchMovies();
    } catch (err) {
      setMoviesError("Помилка при збереженні фільму");
    }
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setMovieForm({
      title: movie.title || "",
      year: movie.year || new Date().getFullYear(),
      genre: movie.genre || "",
      country: movie.country || "",
      duration_minutes: movie.duration_minutes || 0,
      rating: movie.rating || 0,
      poster_url: movie.poster_url || "",
      short_description: movie.short_description || "",
    });
    setShowMovieForm(true);
  };

  const handleDeleteMovie = async (movieId) => {
    if (!window.confirm("Видалити цей фільм?")) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/admin/movies/${movieId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });

      if (!response.ok) {
        throw new Error("Failed to delete movie");
      }

      fetchMovies();
    } catch (err) {
      setMoviesError("Помилка при видаленні фільму");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="page-shell">
      <div className="profile-container">
        <div className="profile-header">
          <h1>Профіль користувача</h1>
          <button onClick={handleLogout} className="logout-btn">
            Вихід
          </button>
        </div>

        <div className="profile-info">
          <div className="info-card">
            <div className="info-label">Email</div>
            <div className="info-value">{user.email}</div>
          </div>
          <div className="info-card">
            <div className="info-label">Ім'я користувача</div>
            <div className="info-value">{user.username || "Не вказано"}</div>
          </div>
          <div className="info-card">
            <div className="info-label">Статус</div>
            <div className="info-value">
              {user.is_admin ? "👑 Адміністратор" : "👤 Користувач"}
            </div>
          </div>
        </div>

        <div className="profile-stats">
          <h2>Статистика</h2>
          {loading ? (
            <p>Завантаження...</p>
          ) : (
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">{stats.favoritesCount}</div>
                <div className="stat-title">Фільмів в обраних</div>
                <button onClick={() => navigate("/favorites")} className="stat-link">
                  Переглянути →
                </button>
              </div>
            </div>
          )}
        </div>

        {user.is_admin && (
          <div className="admin-access">
            <h2>Адміністративні функції</h2>
            <button onClick={() => navigate("/admin")} className="admin-link">
              Перейти до адмін-панелі →
            </button>

            <div className="admin-movie-panel">
              <div className="admin-movie-panel-header">
                <h2>Панель фільмів</h2>
                <button
                  className="admin-link"
                  onClick={() => {
                    if (showMovieForm) {
                      setShowMovieForm(false);
                      resetMovieForm();
                    } else {
                      setShowMovieForm(true);
                      resetMovieForm();
                    }
                  }}
                >
                  {showMovieForm ? "Скасувати" : "Додати фільм"}
                </button>
              </div>

              {showMovieForm && (
                <form className="movie-form" onSubmit={handleSaveMovie}>
                  <input name="title" placeholder="Назва" value={movieForm.title} onChange={handleMovieFormChange} required />
                  <input name="year" type="number" placeholder="Рік" value={movieForm.year} onChange={handleMovieFormChange} required />
                  <input name="genre" placeholder="Жанр" value={movieForm.genre} onChange={handleMovieFormChange} required />
                  <input name="country" placeholder="Країна" value={movieForm.country} onChange={handleMovieFormChange} required />
                  <input name="duration_minutes" type="number" placeholder="Тривалість (хв)" value={movieForm.duration_minutes} onChange={handleMovieFormChange} required />
                  <input name="rating" type="number" step="0.1" placeholder="Рейтинг" value={movieForm.rating} onChange={handleMovieFormChange} required />
                  <input name="poster_url" type="url" placeholder="URL постера" value={movieForm.poster_url} onChange={handleMovieFormChange} required />
                  <textarea name="short_description" placeholder="Короткий опис" value={movieForm.short_description} onChange={handleMovieFormChange} required />
                  <button type="submit">{editingMovie ? "Оновити" : "Зберегти"}</button>
                </form>
              )}

              {moviesError && <div className="error-message">{moviesError}</div>}

              {moviesLoading ? (
                <p>Завантаження...</p>
              ) : (
                <div className="admin-movie-list">
                  {movies.map((movie) => (
                    <div className="admin-movie-item" key={movie.id}>
                      <div className="admin-movie-info">
                        <strong>{movie.title}</strong>
                        <span>{movie.year} • {movie.genre} • ⭐ {movie.rating}</span>
                      </div>
                      <div className="admin-movie-actions">
                        <button onClick={() => handleEditMovie(movie)} className="stat-link">Редагувати</button>
                        <button onClick={() => handleDeleteMovie(movie.id)} className="remove-favorite-btn">Видалити</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
