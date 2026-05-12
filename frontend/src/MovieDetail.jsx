import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function MovieDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [comments, setComments] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newComment, setNewComment] = useState({ text: "", rating: 5 });
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    fetchMovie();
    fetchComments();
    if (user) {
      checkFavorite();
    }
  }, [id, user]);

  const fetchMovie = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/movies/${id}`);
      if (response.ok) {
        const data = await response.json();
        setMovie(data);
      } else {
        setError("Фільм не знайдено");
      }
    } catch (err) {
      setError("Помилка при завантаженні фільму");
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/comments/${id}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  const checkFavorite = async () => {
    if (!user) return;
    try {
      const response = await fetch(`${API_BASE}/api/favorites/check/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.isFavorite);
      }
    } catch (err) {
      console.error("Error checking favorite:", err);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const method = isFavorite ? "DELETE" : "POST";
      const response = await fetch(`${API_BASE}/api/favorites/${id}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setIsFavorite(!isFavorite);
      }
    } catch (err) {
      setError("Помилка при збереженні обраного");
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!newComment.text.trim()) {
      setError("Коментар не може бути порожнім");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/comments/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newComment),
      });
      if (response.ok) {
        setNewComment({ text: "", rating: 5 });
        fetchComments();
      } else {
        setError("Помилка при додаванні коментаря");
      }
    } catch (err) {
      setError("Помилка при додаванні коментаря");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Видалити коментар?")) return;
    try {
      const response = await fetch(`${API_BASE}/api/comments/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchComments();
      } else {
        setError("Помилка при видаленні коментаря");
      }
    } catch (err) {
      setError("Помилка при видаленні коментаря");
    }
  };

  if (loading) return <div className="loading-screen">Завантаження...</div>;
  if (error && !movie) return <div className="error-page">{error}</div>;
  if (!movie) return <div className="error-page">Фільм не знайдено</div>;

  return (
    <div className="movie-detail-page">
      <div className="movie-detail-hero">
        <div
          className="movie-backdrop"
          style={{ backgroundImage: `url('${movie.poster_url}')` }}
        />
        <div className="movie-detail-container">
          <div className="movie-detail-content">
            <h1>{movie.title}</h1>
            <div className="movie-meta">
              <span>{movie.year}</span>
              <span>⭐ {movie.rating}/10</span>
              <span>{movie.genre}</span>
              <span>{movie.country}</span>
              <span>{movie.duration_minutes} хв</span>
            </div>
            <p className="movie-description">{movie.short_description}</p>
            {user && (
              <button
                className={`favorite-btn ${isFavorite ? "active" : ""}`}
                onClick={handleToggleFavorite}
              >
                {isFavorite ? "★ В обраних" : "☆ Додати в обрані"}
              </button>
            )}
          </div>
          <img src={movie.poster_url} alt={movie.title} className="movie-detail-poster" />
        </div>
      </div>

      <div className="comments-section">
        <div className="comments-container">
          <h2>Коментарі та відгуки</h2>

          {user ? (
            <form className="comment-form" onSubmit={handleSubmitComment}>
              <div className="form-group">
                <label>Ваш відгук</label>
                <textarea
                  value={newComment.text}
                  onChange={(e) => setNewComment({ ...newComment, text: e.target.value })}
                  placeholder="Поділіться вашою думкою про фільм..."
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label>Рейтинг: {newComment.rating}/10</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={newComment.rating}
                  onChange={(e) => setNewComment({ ...newComment, rating: Number(e.target.value) })}
                />
              </div>
              {error && <div className="error-message">{error}</div>}
              <button type="submit" disabled={submitting}>
                {submitting ? "Додавання..." : "Додати коментар"}
              </button>
            </form>
          ) : (
            <div className="login-prompt">
              <p>Щоб залишити коментар, будь ласка <a href="/login">увійдіть</a> або <a href="/register">зареєструйтесь</a></p>
            </div>
          )}

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">Коментарів ще немає. Будьте першим!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment-card">
                  <div className="comment-header">
                    <span className="comment-author">{comment.username || "Анонім"}</span>
                    <span className="comment-rating">⭐ {comment.rating}</span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                  <div className="comment-footer">
                    <span className="comment-date">
                      {new Date(comment.created_at).toLocaleDateString("uk-UA")}
                    </span>
                    {user && user.id === comment.user_id && (
                      <button
                        className="delete-comment-btn"
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        Видалити
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
