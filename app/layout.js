import { getServerSession } from 'next-auth'
import Provider from '@/components/SessionProvider'
import './globals.css'

export const metadata = {
  title: 'FilmApp — поиск фильмов',
  description: 'Поиск фильмов, отзывы и оценки',
}

export default async function RootLayout({ children }) {
  const session = await getServerSession()

  return (
    <html lang="ru">
      <body>
        <Provider session={session}>
          {children}
        </Provider>
      </body>
    </html>
  )
}
