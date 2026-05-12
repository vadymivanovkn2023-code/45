import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import MovieList from "./MovieList";
import MovieDetail from "./MovieDetail";
import Login from "./Login";
import Register from "./Register";
import AdminPanel from "./AdminPanel";
import Favorites from "./Favorites";
import UserProfile from "./UserProfile";
import "./styles.css";

function NavigationBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          🎬 Cinema Atlas
        </Link>
        <div className="navbar-links">
          <Link to="/?filters=1" className="nav-link">
            Фільтри
          </Link>
          <Link to="/login" className="nav-link">
            Вхід
          </Link>
          <Link to="/register" className="nav-link">
            Реєстрація
          </Link>
          {user ? (
            <>
              <Link to="/favorites" className="nav-link">
                ⭐ Обрані
              </Link>
              <Link to="/profile" className="nav-link">
                👤 {user.email}
              </Link>
              {user.is_admin && (
                <Link to="/admin" className="nav-link">
                  Адмін-панель
                </Link>
              )}
              <button onClick={handleLogout} className="nav-link logout-btn">
                Вихід
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
}

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Завантаження...</div>;
  }

  return (
    <>
      <NavigationBar />
      <Routes>
        <Route path="/" element={<MovieList />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/profile" element={<UserProfile />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
