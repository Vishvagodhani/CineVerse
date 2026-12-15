import { useCallback, useEffect, useState } from 'react'
import { WatchlistContext } from './watchlist'

const WATCHLIST_KEY = 'watchlist'

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'

const TMDB_GENRES = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
}

function isSameMovieId(a, b) {
  return a != null && b != null && String(a) === String(b)
}

function getMovieGenre(movie) {
  if (movie.genre && movie.genre !== 'N/A') return movie.genre
  if (Array.isArray(movie.genres) && movie.genres.length > 0) {
    return movie.genres[0]?.name || 'Movie'
  }
  if (Array.isArray(movie.genre_ids) && movie.genre_ids.length > 0) {
    return TMDB_GENRES[movie.genre_ids[0]] || 'Movie'
  }
  if (movie.original_language) {
    return String(movie.original_language).toUpperCase()
  }
  return 'N/A'
}

function getMoviePoster(movie) {
  if (movie.image && !String(movie.image).endsWith('/null')) {
    return movie.image
  }
  if (movie.poster_path) {
    const cleanPath = String(movie.poster_path).replace(/^\/+/, '')
    return `https://image.tmdb.org/t/p/w500/${cleanPath}`
  }
  return FALLBACK_POSTER
}

function normalizeWatchlistMovie(movie) {
  const rawRating = movie.rating ?? movie.vote_average
  const numericRating = Number(rawRating)
  const formattedRating =
    rawRating !== undefined &&
    rawRating !== null &&
    rawRating !== '' &&
    !Number.isNaN(numericRating) &&
    numericRating > 0
      ? numericRating.toFixed(1)
      : 'N/A'

  return {
    id: movie.id,
    title: movie.title || movie.original_title || 'Untitled',
    year:
      movie.year ||
      (movie.release_date ? String(movie.release_date).substring(0, 4) : 'N/A'),
    rating: formattedRating,
    genre: getMovieGenre(movie),
    image: getMoviePoster(movie),
  }
}

function readWatchlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]')
    if (!Array.isArray(saved)) return []

    const seen = new Set()
    const uniqueMovies = []
    for (const item of saved) {
      if (!item || item.id == null) continue
      const key = String(item.id)
      if (seen.has(key)) continue
      seen.add(key)
      uniqueMovies.push(normalizeWatchlistMovie(item))
    }
    return uniqueMovies
  } catch {
    return []
  }
}

function writeWatchlist(items) {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage quota or access errors
  }
}

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(readWatchlist)

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === WATCHLIST_KEY || event.key === null) {
        setWatchlist(readWatchlist())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const isInWatchlist = useCallback(
    (id) => watchlist.some((item) => isSameMovieId(item.id, id)),
    [watchlist],
  )

  const addToWatchlist = useCallback((movie) => {
    if (!movie || movie.id == null) return false

    const normalized = normalizeWatchlistMovie(movie)
    setWatchlist((prev) => {
      if (prev.some((item) => isSameMovieId(item.id, normalized.id))) {
        return prev
      }
      const next = [...prev, normalized]
      writeWatchlist(next)
      return next
    })
    return true
  }, [])

  const removeFromWatchlist = useCallback((id) => {
    setWatchlist((prev) => {
      const next = prev.filter((item) => !isSameMovieId(item.id, id))
      if (next.length === prev.length) return prev
      writeWatchlist(next)
      return next
    })
  }, [])

  return (
    <WatchlistContext.Provider
      value={{ watchlist, isInWatchlist, addToWatchlist, removeFromWatchlist }}
    >
      {children}
    </WatchlistContext.Provider>
  )
}
