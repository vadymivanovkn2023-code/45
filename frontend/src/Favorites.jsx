import { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function Favorites() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE = "";

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchFavorites();
  }, [user, navigate]);

  const fetchFavorites = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/favorites`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setFavorites(data);
      } else {
        setError("Помилка при завантаженні обраних");
      }
    } catch (err) {
      setError("Помилка при завантаженні обраних");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromFavorites = async (movieId) => {
    try {
      const response = await fetch(`${API_BASE}/api/favorites/${movieId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setFavorites(favorites.filter((m) => m.id !== movieId));
      }
    } catch (err) {
      setError("Помилка при видаленні з обраних");
    }
  };

  return (
    <div className="page-shell">
      <div className="noise-layer" aria-hidden="true" />

      <header className="hero">
        <p className="eyebrow">⭐ Мої обрані</p>
        <h1>Обрані фільми</h1>
        <p className="subtitle">
          Фільми, які ви збираєтесь переглянути
        </p>
      </header>

      <main>
        {error && <p className="state error">{error}</p>}
        {loading && <p className="state">Завантаження...</p>}
        {!loading && favorites.length === 0 && (
          <p className="state">Ви ще не додали фільмів в обрані. <Link to="/">Перейти до каталогу</Link></p>
        )}

        <section className="grid" aria-live="polite">
          {favorites.map((movie, index) => (
            <article
              className="card"
              key={movie.id}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div
                className="poster"
                style={{ backgroundImage: `url('${movie.poster_url}')`, cursor: "pointer" }}
                onClick={() => navigate(`/movie/${movie.id}`)}
                role="img"
                aria-label={movie.title}
              />
              <div className="content">
                <h3 onClick={() => navigate(`/movie/${movie.id}`)} style={{ cursor: 'pointer' }}>
                  {movie.title}
                </h3>
                <p className="year-rating">
                  {movie.year} • ⭐ {movie.rating}
                </p>
                <p className="description">{movie.short_description}</p>
                <p className="meta">
                  <span>{movie.genre}</span>
                  <span>{movie.country}</span>
                  <span>{movie.duration_minutes} хв</span>
                </p>
                <button
                  className="remove-favorite-btn"
                  onClick={() => handleRemoveFromFavorites(movie.id)}
                >
                  ✕ Видалити з обраних
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
