'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'

export default function HomePage() {
  const { data: session } = useSession()
  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [year, setYear] = useState('')
  const [sort, setSort] = useState('createdAt')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMovies()
  }, [search, genre, year, sort])

  const fetchMovies = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (genre) params.append('genre', genre)
    if (year) params.append('year', year)
    if (sort) params.append('sort', sort)

    const res = await fetch(`/api/movies?${params}`)
    const data = await res.json()
    setMovies(data)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Навигация */}
      <nav className="bg-gray-800 p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-400">🎬 FilmApp</h1>
        <div className="flex gap-4 items-center">
          {session ? (
            <>
              <Link href="/profile" className="text-gray-300 hover:text-white">
                {session.user.name}
              </Link>
              <button
                onClick={() => signOut()}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-300 hover:text-white">
                Войти
              </Link>
              <Link
                href="/register"
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
              >
                Регистрация
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        {/* Поиск и фильтры */}
        <div className="bg-gray-800 p-4 rounded-lg mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Поиск по названию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-gray-700 text-white p-3 rounded col-span-1 md:col-span-2"
          />
          <input
            type="text"
            placeholder="Жанр"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-gray-700 text-white p-3 rounded"
          />
          <input
            type="number"
            placeholder="Год"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="bg-gray-700 text-white p-3 rounded"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-gray-700 text-white p-3 rounded col-span-1 md:col-span-4"
          >
            <option value="createdAt">По дате добавления</option>
            <option value="rating">По рейтингу</option>
            <option value="year">По году выхода</option>
          </select>
        </div>

        {/* Список фильмов */}
        {loading ? (
          <div className="text-center text-gray-400 py-10">Загрузка...</div>
        ) : movies.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            Фильмы не найдены
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <Link href={`/movies/${movie.id}`} key={movie.id}>
                <div className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition cursor-pointer">
                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
                      <span className="text-4xl">🎬</span>
                    </div>
                  )}
                  <div className="p-4">
                    <h2 className="font-bold text-lg mb-1">{movie.title}</h2>
                    <p className="text-gray-400 text-sm">{movie.genre} • {movie.year}</p>
                    <div className="flex items-center mt-2">
                      <span className="text-yellow-400">⭐</span>
                      <span className="ml-1 text-sm">
                        {movie.rating ? movie.rating.toFixed(1) : 'Нет оценок'}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}