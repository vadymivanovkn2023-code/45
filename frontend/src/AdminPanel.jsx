import { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingMovie, setEditingMovie] = useState(null);
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    year: new Date().getFullYear(),
    genre: "",
    country: "",
    duration_minutes: 0,
    rating: 0,
    poster_url: "",
    short_description: "",
  });

  const API_BASE = "";

  useEffect(() => {
    if (!user || !user.is_admin) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (activeTab === "movies") {
      fetchMovies();
    } else if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "registrations") {
      fetchRegistrations();
    }
  }, [activeTab]);

  const fetchMovies = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/movies`);
      if (response.ok) {
        const data = await response.json();
        setMovies(data);
      }
    } catch (err) {
      setError("Помилка при завантаженні фільмів");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      setError("Помилка при завантаженні користувачів");
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      setError("Помилка при завантаженні даних реєстрації");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    try {
      const method = editingMovie ? "PUT" : "POST";
      const url = editingMovie
        ? `${API_BASE}/api/admin/movies/${editingMovie.id}`
        : `${API_BASE}/api/admin/movies`;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setFormData({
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
        setShowMovieForm(false);
        fetchMovies();
      } else {
        setError("Помилка при збереженні фільму");
      }
    } catch (err) {
      setError("Помилка при збереженні фільму");
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm("Ви впевнені, що хочете видалити цей фільм?")) return;
    try {
      const response = await fetch(`${API_BASE}/api/admin/movies/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchMovies();
      } else {
        setError("Помилка при видаленні фільму");
      }
    } catch (err) {
      setError("Помилка при видаленні фільму");
    }
  };

  const handleToggleAdmin = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/admin/users/${id}/toggle-admin`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchUsers();
      } else {
        setError("Помилка при змінюванні статусу адміністратора");
      }
    } catch (err) {
      setError("Помилка при змінюванні статусу адміністратора");
    }
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setFormData(movie);
    setShowMovieForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Адмін-панель</h1>
        <div className="admin-user-info">
          <span>{user?.email}</span>
          <button onClick={logout}>Вихід</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === "movies" ? "active" : ""}`}
          onClick={() => setActiveTab("movies")}
        >
          Фільми
        </button>
        <button
          className={`tab ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Користувачі
        </button>
        <button
          className={`tab ${activeTab === "registrations" ? "active" : ""}`}
          onClick={() => setActiveTab("registrations")}
        >
          Реєстрації
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {activeTab === "movies" && (
        <div className="admin-content">
          <button
            className="btn-add"
            onClick={() => {
              setShowMovieForm(!showMovieForm);
              setEditingMovie(null);
              setFormData({
                title: "",
                year: new Date().getFullYear(),
                genre: "",
                country: "",
                duration_minutes: 0,
                rating: 0,
                poster_url: "",
                short_description: "",
              });
            }}
          >
            {showMovieForm ? "Скасувати" : "Додати фільм"}
          </button>

          {showMovieForm && (
            <form className="movie-form" onSubmit={handleSaveMovie}>
              <input
                type="text"
                name="title"
                placeholder="Назва"
                value={formData.title}
                onChange={handleFormChange}
                required
              />
              <input
                type="number"
                name="year"
                placeholder="Рік"
                value={formData.year}
                onChange={handleFormChange}
                required
              />
              <input
                type="text"
                name="genre"
                placeholder="Жанр"
                value={formData.genre}
                onChange={handleFormChange}
                required
              />
              <input
                type="text"
                name="country"
                placeholder="Країна"
                value={formData.country}
                onChange={handleFormChange}
                required
              />
              <input
                type="number"
                name="duration_minutes"
                placeholder="Тривалість (хв)"
                value={formData.duration_minutes}
                onChange={handleFormChange}
                required
              />
              <input
                type="number"
                step="0.1"
                name="rating"
                placeholder="Рейтинг"
                value={formData.rating}
                onChange={handleFormChange}
                required
              />
              <input
                type="url"
                name="poster_url"
                placeholder="URL постера"
                value={formData.poster_url}
                onChange={handleFormChange}
                required
              />
              <textarea
                name="short_description"
                placeholder="Короткий опис"
                value={formData.short_description}
                onChange={handleFormChange}
                required
              />
              <button type="submit">{editingMovie ? "Оновити" : "Додати"}</button>
            </form>
          )}

          {loading ? (
            <p>Завантаження...</p>
          ) : (
            <table className="movies-table">
              <thead>
                <tr>
                  <th>Назва</th>
                  <th>Рік</th>
                  <th>Жанр</th>
                  <th>Рейтинг</th>
                  <th>Дії</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie.id}>
                    <td>{movie.title}</td>
                    <td>{movie.year}</td>
                    <td>{movie.genre}</td>
                    <td>{movie.rating}</td>
                    <td>
                      <button onClick={() => handleEditMovie(movie)}>Редагувати</button>
                      <button onClick={() => handleDeleteMovie(movie.id)}>Видалити</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "users" && (
        <div className="admin-content">
          {loading ? (
            <p>Завантаження...</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Ім'я користувача</th>
                  <th>Адмін</th>
                  <th>Створено</th>
                  <th>Дії</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.username}</td>
                    <td>{u.is_admin ? "✓" : ""}</td>
                    <td>{new Date(u.created_at).toLocaleDateString("uk-UA")}</td>
                    <td>
                      <button onClick={() => handleToggleAdmin(u.id)}>
                        {u.is_admin ? "Прибрати адмін" : "Зробити адміном"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "registrations" && (
        <div className="admin-content">
          <div className="stats-container">
            <div className="stat-card">
              <div className="stat-value">{users.length}</div>
              <div className="stat-label">Всього користувачів</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{users.filter(u => u.is_admin).length}</div>
              <div className="stat-label">Адміністраторів</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{users.filter(u => !u.is_admin).length}</div>
              <div className="stat-label">Звичайних користувачів</div>
            </div>
          </div>

          <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}>Останні реєстрації</h3>
          {loading ? (
            <p>Завантаження...</p>
          ) : (
            <table className="registrations-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Ім'я користувача</th>
                  <th>Дата реєстрації</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {users.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((u) => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.username || "-"}</td>
                    <td>{new Date(u.created_at).toLocaleDateString("uk-UA", { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                    <td>
                      <span className={`status ${u.is_admin ? "admin" : "user"}`}>
                        {u.is_admin ? "Адміністратор" : "Користувач"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
