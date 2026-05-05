'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
    if (status === 'authenticated') {
      fetchFavorites()
    }
  }, [status])

  const fetchFavorites = async () => {
    const res = await fetch('/api/favorites')
    const data = await res.json()
    setFavorites(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  const handleRemoveFavorite = async (movieId) => {
    await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId })
    })
    fetchFavorites()
  }

  if (status === 'loading' || loading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <p className="text-white">Загрузка...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 p-4 flex justify-between items-center">
        <Link href="/" className="text-blue-400 hover:underline">
          ← На главную
        </Link>
        <button
          onClick={() => signOut()}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
        >
          Выйти
        </button>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {/* Информация о пользователе */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold">
              {session?.user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{session?.user?.name}</h1>
              <p className="text-gray-400">{session?.user?.email}</p>
            </div>
          </div>
        </div>

        {/* Избранное */}
        <div>
          <h2 className="text-xl font-bold mb-4">
            ❤️ Избранное ({favorites.length})
          </h2>

          {favorites.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-6 text-center">
              <p className="text-gray-400 mb-4">Список избранного пуст</p>
              <Link
                href="/"
                className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded"
              >
                Найти фильмы
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="bg-gray-800 rounded-lg overflow-hidden"
                >
                  {fav.movie.poster ? (
                    <img
                      src={fav.movie.poster}
                      alt={fav.movie.title}
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-700 flex items-center justify-center">
                      <span className="text-4xl">🎬</span>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-bold mb-1">{fav.movie.title}</h3>
                    <p className="text-gray-400 text-sm mb-3">
                      {fav.movie.genre} • {fav.movie.year}
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href={`/movies/${fav.movie.id}`}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-center text-sm"
                      >
                        Смотреть
                      </Link>
                      <button
                        onClick={() => handleRemoveFavorite(fav.movie.id)}
                        className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}