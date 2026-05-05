import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'

export async function GET(request) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      include: { movie: true }
    })

    return NextResponse.json(favorites)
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

    const { movieId } = await request.json()

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    const existing = await prisma.favorite.findFirst({
      where: { userId: user.id, movieId: parseInt(movieId) }
    })

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } })
      return NextResponse.json({ message: 'Удалено из избранного' })
    }

    const favorite = await prisma.favorite.create({
      data: { userId: user.id, movieId: parseInt(movieId) }
    })

    return NextResponse.json(favorite, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}