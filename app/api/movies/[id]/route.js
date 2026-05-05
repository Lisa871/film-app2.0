import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request, { params }) {
  try {
    const movie = await prisma.movie.findUnique({
      where: { id: parseInt(params.id) },
      include: { reviews: true }
    })

    if (!movie) {
      return NextResponse.json(
        { error: 'Фильм не найден' },
        { status: 404 }
      )
    }

    return NextResponse.json(movie)
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const { title, genre, year, description, poster } = await request.json()

    const movie = await prisma.movie.update({
      where: { id: parseInt(params.id) },
      data: { title, genre, year: parseInt(year), description, poster }
    })

    return NextResponse.json(movie)
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    await prisma.movie.delete({
      where: { id: parseInt(params.id) }
    })

    return NextResponse.json({ message: 'Фильм удалён' })
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}