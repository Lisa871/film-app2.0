import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const movieId = searchParams.get('movieId')

    const reviews = await prisma.review.findMany({
      where: movieId ? { movieId: parseInt(movieId) } : {},
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(reviews)
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const { text, rating, movieId } = await request.json()

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    const review = await prisma.review.create({
      data: {
        text,
        rating: parseInt(rating),
        movieId: parseInt(movieId),
        userId: user.id
      }
    })

    await prisma.movie.update({
      where: { id: parseInt(movieId) },
      data: {
        rating: {
          set: await prisma.review.aggregate({
            where: { movieId: parseInt(movieId) },
            _avg: { rating: true }
          }).then(r => r._avg.rating || 0)
        }
      }
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    await prisma.review.delete({
      where: { id: parseInt(id) }
    })

    return NextResponse.json({ message: 'Отзыв удалён' })
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}