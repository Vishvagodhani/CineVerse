import { Link } from "react-router-dom";
import { useWatchlist } from "../context/watchlist";

const FALLBACK_POSTER =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80";

function Watchlist() {
  const { watchlist, removeFromWatchlist } = useWatchlist();

  return (
    <main className="watchlist-page">
      <div className="container">
        <h1>My Watchlist</h1>

        {watchlist.length === 0 ? (
          <p>No movies added to your watchlist.</p>
        ) : (
          <div className="movie-grid">
            {watchlist.map((movie) => (
              <article className="movie-card" key={movie.id}>
                <Link to={`/movie/${movie.id}`} className="card-link">
                  <div className="poster-wrap">
                    <img
                      src={movie.image || FALLBACK_POSTER}
                      alt={movie.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_POSTER;
                      }}
                    />

                    <span className="rating-chip">
                      ⭐ {movie.rating}
                    </span>
                  </div>
                </Link>

                <div className="card-body">
                  <Link to={`/movie/${movie.id}`} className="card-link">
                    <h3>{movie.title}</h3>
                  </Link>

                  <div className="card-meta">
                    <span>{movie.year}</span>
                    <span className="dot"></span>
                    <span>{movie.genre}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => removeFromWatchlist(movie.id)}
                    style={{ marginTop: "15px" }}
                  >
                    <i className="fa-solid fa-trash"></i>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Watchlist;
