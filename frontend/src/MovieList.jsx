import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const API_BASE = "";

export default function MovieList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterOptions, setFilterOptions] = useState({
    genres: [],
    countries: [],
    yearRange: { min: 2000, max: 2024 },
  });
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [country, setCountry] = useState("");
  const [minRating, setMinRating] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [order, setOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [featuredMovie, setFeaturedMovie] = useState(null);
  const [topMovies, setTopMovies] = useState([]);

  useEffect(() => {
    const shouldShowFilters = searchParams.get("filters") === "1";
    setShowFilters(shouldShowFilters);
  }, [searchParams]);

  useEffect(() => {
    async function loadFilters() {
      try {
        const response = await fetch(`${API_BASE}/api/filters`);
        if (response.ok) {
          const data = await response.json();
          setFilterOptions(data);
        }
      } catch (err) {
        console.error("Failed to load filters:", err);
      }
    }
    loadFilters();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMovies() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (genre.trim()) params.set("genre", genre.trim());
        if (country.trim()) params.set("country", country.trim());
        if (minRating.trim()) params.set("minRating", minRating.trim());
        if (yearFrom.trim()) params.set("yearFrom", yearFrom.trim());
        if (yearTo.trim()) params.set("yearTo", yearTo.trim());
        if (sortBy) params.set("sortBy", sortBy);
        if (order) params.set("order", order);

        const response = await fetch(`${API_BASE}/api/movies?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load movies from server");
        }

        const data = await response.json();
        
        // Якщо немає фільтрів, показуємо featured + top
        if (!query && !genre && !country && !minRating && !yearFrom && !yearTo && sortBy === "rating" && order === "desc") {
          if (data.length > 0) {
            setFeaturedMovie(data[0]); // Best rated movie
            setTopMovies(data.slice(0, 6));
          }
        } else {
          setFeaturedMovie(null);
          setTopMovies([]);
        }
        
        setMovies(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
    return () => controller.abort();
  }, [query, genre, country, minRating, yearFrom, yearTo, sortBy, order]);

  const hasActiveFilters = useMemo(() => {
    return (
      query ||
      genre ||
      country ||
      minRating ||
      yearFrom ||
      yearTo ||
      sortBy !== "rating" ||
      order !== "desc"
    );
  }, [query, genre, country, minRating, yearFrom, yearTo, sortBy, order]);

  const resetFilters = () => {
    setQuery("");
    setGenre("");
    setCountry("");
    setMinRating("");
    setYearFrom("");
    setYearTo("");
    setSortBy("rating");
    setOrder("desc");
  };

  const closeFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("filters");
    setSearchParams(nextParams);
  };

  return (
    <div className="page-shell">
      <div className="noise-layer" aria-hidden="true" />

      {showFilters && (
        <>
          <button className="filters-backdrop" type="button" onClick={closeFilters} aria-label="Закрити фільтри" />
          <aside className="filters-drawer" aria-label="Панель фільтрів">
            <div className="filters-drawer-header">
              <h3>Фільтри</h3>
              <button type="button" className="drawer-close-btn" onClick={closeFilters}>✕</button>
            </div>

            {hasActiveFilters && (
              <button onClick={resetFilters} className="reset-btn" type="button">
                Скинути фільтри
              </button>
            )}

            <div className="filters-section drawer-content">
          <div className="filter-group">
            <label htmlFor="search-input">Пошук</label>
            <input
              id="search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Іскатель, драма..."
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="genre-select">Жанр</label>
            <select
              id="genre-select"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="filter-select"
            >
              <option value="">Усі жанри</option>
              {filterOptions.genres?.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="country-select">Країна</label>
            <select
              id="country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="filter-select"
            >
              <option value="">Усі країни</option>
              {filterOptions.countries?.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rating-input">Мін. рейтинг</label>
            <input
              id="rating-input"
              type="number"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              placeholder="Будь-який"
              className="filter-input"
              min="0"
              max="10"
              step="0.1"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="year-from">Рік від</label>
            <input
              id="year-from"
              type="number"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              placeholder="напр. 2000"
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="year-to">Рік до</label>
            <input
              id="year-to"
              type="number"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              placeholder="напр. 2024"
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="sort-select">Сортувати за</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="rating">Рейтингом</option>
              <option value="year">Роком</option>
              <option value="title">Назвою</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="order-select">Порядок</label>
            <select
              id="order-select"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="filter-select"
            >
              <option value="desc">За спаданням</option>
              <option value="asc">За зростанням</option>
            </select>
          </div>
            </div>
          </aside>
        </>
      )}

      <main>
        {loading && <p className="state">Завантажую кінематографічні шедеври...</p>}
        {!loading && error && <p className="state error">{error}</p>}

        {/* Featured Movie Hero */}
        {!loading && !hasActiveFilters && featuredMovie && (
          <section className="featured-hero">
            <div className="featured-content">
              <p className="featured-label">ХІТ ВЕЧОРА</p>
              <h1 className="featured-title">{featuredMovie.title}</h1>
              <p className="featured-description">{featuredMovie.short_description}</p>
              <div className="featured-meta">
                <span>⭐ {featuredMovie.rating}</span>
                <span>{featuredMovie.year}</span>
                <span>{featuredMovie.genre}</span>
                <span>{featuredMovie.duration_minutes} хв</span>
              </div>
              <div className="featured-buttons">
                <button 
                  className="btn-watch"
                  onClick={() => navigate(`/movie/${featuredMovie.id}`)}
                >
                  Дивитися зараз
                </button>
                <button 
                  className="btn-details"
                  onClick={() => navigate(`/movie/${featuredMovie.id}`)}
                >
                  Деталі
                </button>
              </div>
            </div>
            <div 
              className="featured-poster"
              style={{ backgroundImage: `url('${featuredMovie.poster_url}')` }}
              role="img"
              aria-label={featuredMovie.title}
            />
          </section>
        )}

        {/* Top Movies Section */}
        {!loading && !hasActiveFilters && topMovies.length > 0 && (
          <section className="top-movies-section">
            <h2>Топ за рейтингом</h2>
            <div className="top-movies-grid">
              {topMovies.map((movie, index) => (
                <article
                  className="card"
                  key={movie.id}
                  style={{ animationDelay: `${index * 70}ms`, cursor: "pointer" }}
                  onClick={() => navigate(`/movie/${movie.id}`)}
                >
                  <div className="card-badge">ТОП-ВИБІР</div>
                  <div
                    className="poster"
                    style={{ backgroundImage: `url('${movie.poster_url}')` }}
                    role="img"
                    aria-label={movie.title}
                  />
                  <div className="content">
                    <h3>{movie.title}</h3>
                    <p className="year-rating">
                      {movie.year} • ⭐ {movie.rating}
                    </p>
                    <p className="description">{movie.short_description}</p>
                    <p className="meta">
                      <span>{movie.genre}</span>
                      <span>{movie.country}</span>
                      <span>{movie.duration_minutes} хв</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {!loading && movies.length === 0 && (
          <p className="state">Не знайдені фільми. Спробуйте інший пошук.</p>
        )}

        {/* All Movies Grid */}
        {!loading && movies.length > 0 && (
          <section className="grid" aria-live="polite">
            {movies.map((movie, index) => (
              <article
                className="card"
                key={movie.id}
                style={{ animationDelay: `${index * 70}ms`, cursor: "pointer" }}
                onClick={() => navigate(`/movie/${movie.id}`)}
              >
                <div
                  className="poster"
                  style={{ backgroundImage: `url('${movie.poster_url}')` }}
                  role="img"
                  aria-label={movie.title}
                />
                <div className="content">
                  <h3>{movie.title}</h3>
                  <p className="year-rating">
                    {movie.year} • ⭐ {movie.rating}
                  </p>
                  <p className="description">{movie.short_description}</p>
                  <p className="meta">
                    <span>{movie.genre}</span>
                    <span>{movie.country}</span>
                    <span>{movie.duration_minutes} хв</span>
                  </p>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
