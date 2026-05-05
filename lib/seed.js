const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const pool = new Pool({
  connectionString: 'postgresql://postgres:postgres@localhost:5432/filmapp',
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const movies = [
    { title: 'Властелин колец: Возвращение короля', genre: 'Фэнтези', year: 2003, description: 'Финальная битва за Средиземье. Фродо приближается к Мордору, а Арагорн ведёт армию людей против Саурона.', poster: 'https://m.media-amazon.com/images/M/MV5BNzA5ZDJhZWMtY2FlMS00NGE1LWI4NTgtZWU5NThmMGNkZjNhXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg', rating: 7.2 },
    { title: 'Начало', genre: 'Фантастика', year: 2010, description: 'Вор, крадущий секреты из снов людей, получает задание — внедрить идею в подсознание человека.', poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_.jpg', rating: 8.4 },
    { title: 'Матрица', genre: 'Фантастика', year: 1999, description: 'Хакер Нео узнаёт что реальность — это симуляция, созданная машинами для порабощения человечества.', poster: 'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVlLTM5YTgtZWNmNWJhYzMyZjU3XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_.jpg', rating: 6.8 },
    { title: 'Бойцовский клуб', genre: 'Триллер', year: 1999, description: 'Офисный работник создаёт подпольный бойцовский клуб вместе с харизматичным продавцом мыла.', poster: 'https://m.media-amazon.com/images/M/MV5BMmEzNTkxYjQtZTc0MC00YTVjLTg5ZTEtZWMwOWVlYzY0NWIwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg', rating: 5.9 },
    { title: 'Зелёная миля', genre: 'Драма', year: 1999, description: 'Надзиратель тюрьмы знакомится с осуждённым на смерть заключённым, обладающим сверхъестественными способностями.', poster: 'https://m.media-amazon.com/images/M/MV5BMTUxMzQyNjA5MF5BMl5BanBnXkFtZTYwOTU2NTY3._V1_.jpg', rating: 7.6 },
    { title: 'Pulp Fiction', genre: 'Криминал', year: 1994, description: 'Несколько криминальных историй переплетаются в Лос-Анджелесе.', poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg', rating: 4.3 },
    { title: 'Гладиатор', genre: 'Боевик', year: 2000, description: 'Римский генерал становится рабом и гладиатором, мечтая отомстить императору за смерть семьи.', poster: 'https://m.media-amazon.com/images/M/MV5BMDliMmNhNDEtODUyOS00MjNlLTgxODEtN2U3NzIxMGVkZTA1XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_.jpg', rating: 6.1 },
    { title: 'Титаник', genre: 'Мелодрама', year: 1997, description: 'История любви молодых людей из разных социальных слоёв на борту обречённого лайнера.', poster: 'https://m.media-amazon.com/images/M/MV5BMDdmZGU3NDQtY2E5My00ZTliLWIzOTUtMTY4ZGI1YjdiNjk3XkEyXkFqcGdeQXVyNTA4NTY3MzY@._V1_.jpg', rating: 5.5 },
    { title: 'Аватар', genre: 'Фантастика', year: 2009, description: 'Парализованный морской пехотинец отправляется на далёкую планету Пандора и влюбляется в коренную жительницу.', poster: 'https://m.media-amazon.com/images/M/MV5BZDA0OGQxNTItMDZkMC00N2UyLTg3MzMtYTJkNjg1Nzc4ZThhXkEyXkFqcGdeQXVyMjUzOTY1NTc@._V1_.jpg', rating: 3.8 },
    { title: 'Джокер', genre: 'Триллер', year: 2019, description: 'История превращения неудачливого комика в культового суперзлодея Готэм-сити.', poster: 'https://m.media-amazon.com/images/M/MV5BNGVjNWI4ZGUtNzE0MS00YTJmLWE0ZDctN2ZiYTk2YmI3NTYyXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_.jpg', rating: 7.9 },
    { title: 'Волк с Уолл-стрит', genre: 'Биография', year: 2013, description: 'История брокера Джордана Белфорта, чья жизнь превратилась в череду мошенничества и излишеств.', poster: 'https://m.media-amazon.com/images/M/MV5BMjIxMjgxNTk0MF5BMl5BanBnXkFtZTgwNjIyOTg2MDE@._V1_.jpg', rating: 6.4 },
    { title: 'Достучаться до небес', genre: 'Драма', year: 1997, description: 'Двое умирающих пациентов сбегают из больницы чтобы увидеть море.', poster: 'https://m.media-amazon.com/images/M/MV5BOWQ0ODU3NTgtMTIzOC00OWNiLWI4ZmYtYzhjNjk4NWVmMGM1XkEyXkFqcGdeQXVyMjUzOTY1NTc@._V1_.jpg', rating: 8.1 },
    { title: 'Леон', genre: 'Боевик', year: 1994, description: 'Профессиональный киллер берёт под защиту девочку после гибели её семьи.', poster: 'https://m.media-amazon.com/images/M/MV5BODllNWFkOWEtNTYxNC00NmUwLThlZWUtYzI4YWZiNGM4YzljXkEyXkFqcGdeQXVyNTc1NTQxODI@._V1_.jpg', rating: 9.1 },
    { title: 'Хороший, плохой, злой', genre: 'Вестерн', year: 1966, description: 'Три стрелка соперничают за золото конфедератов во время Гражданской войны.', poster: 'https://m.media-amazon.com/images/M/MV5BNjJlYmNkZGItM2NhYy00MjlmLTk5NmQtNjg1NmM2ODU4OTMwXkEyXkFqcGdeQXVyMjUzOTY1NTc@._V1_.jpg', rating: 4.7 },
    { title: 'Игра в имитацию', genre: 'История', year: 2014, description: 'История математика Алана Тьюринга, взломавшего немецкий шифр Энигма во Второй мировой войне.', poster: 'https://m.media-amazon.com/images/M/MV5BOTgwMzFiMWYtZDhlNS00ODNkLWJiODAtZDVhNzZiYTZiYmNiXkEyXkFqcGdeQXVyNzEzOTYxNTQ@._V1_.jpg', rating: 7.3 },
  ]

  for (const movie of movies) {
    await prisma.movie.create({ data: movie })
  }

  console.log('✅ Фильмы добавлены!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())