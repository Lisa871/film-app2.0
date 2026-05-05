'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

export default function MoviePage() {
  const { data: session } = useSession()
  const { id } = useParams()
  const router = useRouter()
  const [movie, setMovie] = useState(null)
  const [reviews, setReviews] = useState([])
  const [isFavorite, setIsFavorite] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMovie()
    fetchReviews()
    if (session) checkFavorite()
  }, [id, session])

  const fetchMovie = async () => {
    const res = await fetch(`/api/movies/${id}`)
    const data = await res.json()
    setMovie(data)
    setLoading(false)
  }

  const fetchReviews = async () => {
    const res = await fetch(`/api/reviews?movieId=${id}`)
    const data = await res.json()
    setReviews(data)
  }

  const checkFavorite = async () => {
    const res = await fetch('/api/favorites')
    const data = await res.json()
    if (Array.isArray(data)) {
      setIsFavorite(data.some(f => f.movieId === parseInt(id)))
    }
  }

  const handleFavorite = async () => {
    if (!session) { router.push('/login'); return }
    await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: id })
    })
    setIsFavorite(!isFavorite)
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!session) { router.push('/login'); return }

    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: reviewText,
        rating: reviewRating,
        movieId: id
      })
    })

    setReviewText('')
    setReviewRating(5)
    fetchReviews()
    fetchMovie()
  }

  const handleDeleteReview = async (reviewId) => {
    await fetch(`/api/reviews?id=${reviewId}`, { method: 'DELETE' })
    fetchReviews()
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <p className="text-white">Загрузка...</p>
    </div>
  )

  if (!movie) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <p className="text-white">Фильм не найден</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 p-4">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Назад к списку
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {/* Информация о фильме */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 flex gap-6">
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-48 h-64 object-cover rounded"
            />
          ) : (
            <div className="w-48 h-64 bg-gray-700 rounded flex items-center justify-center">
              <span className="text-6xl">🎬</span>
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
            <p className="text-gray-400 mb-2">{movie.genre} • {movie.year}</p>
            <div className="flex items-center mb-4">
              <span className="text-yellow-400 text-xl">⭐</span>
              <span className="ml-2 text-xl">
                {movie.rating ? movie.rating.toFixed(1) : 'Нет оценок'}
              </span>
              <span className="text-gray-400 ml-2">
                ({reviews.length} отзывов)
              </span>
            </div>
            <p className="text-gray-300 mb-4">{movie.description}</p>
            <button
              onClick={handleFavorite}
              className={`px-6 py-2 rounded font-semibold ${
                isFavorite
                  ? 'bg-yellow-600 hover:bg-yellow-700'
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {isFavorite ? '❤️ В избранном' : '🤍 Добавить в избранное'}
            </button>
          </div>
        </div>

        {/* Форма отзыва */}
        {session && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Оставить отзыв</h2>
            <form onSubmit={handleReview} className="space-y-4">
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full bg-gray-700 text-white p-3 rounded"
                rows={4}
                placeholder="Ваш отзыв..."
                required
              />
              <div className="flex items-center gap-4">
                <label className="text-gray-300">Оценка:</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(e.target.value)}
                  className="bg-gray-700 text-white p-2 rounded"
                >
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded"
                >
                  Отправить
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Список отзывов */}
        <div>
          <h2 className="text-xl font-bold mb-4">Отзывы</h2>
          {reviews.length === 0 ? (
            <p className="text-gray-400">Отзывов пока нет</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-semibold">{review.user.name}</span>
                      <span className="text-yellow-400 ml-3">
                        ⭐ {review.rating}/10
                      </span>
                    </div>
                    {session?.user?.email === review.user.email && (
                      <button
                        onClick={() => handleDeleteReview(review.id)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                  <p className="text-gray-300">{review.text}</p>
                  <p className="text-gray-500 text-sm mt-2">
                    {new Date(review.createdAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}