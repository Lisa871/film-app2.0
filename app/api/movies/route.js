import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const genre = searchParams.get('genre') || ''
    const year = searchParams.get('year') || ''
    const sort = searchParams.get('sort') || 'createdAt'

    const movies = await prisma.movie.findMany({
      where: {
        AND: [
          search ? { title: { contains: search, mode: 'insensitive' } } : {},
          genre ? { genre: { contains: genre, mode: 'insensitive' } } : {},
          year ? { year: parseInt(year) } : {},
        ]
      },
      include: { reviews: true },
      orderBy: sort === 'rating' ? { rating: 'desc' } :
               sort === 'year' ? { year: 'desc' } :
               { createdAt: 'desc' }
    })

    return NextResponse.json(movies)
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const { title, genre, year, description, poster } = await request.json()

    const movie = await prisma.movie.create({
      data: { title, genre, year: parseInt(year), description, poster }
    })

    return NextResponse.json(movie, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}