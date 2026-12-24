/**
 * Стартовые данные: учётные записи и экраны сети.
 *
 *   npm run db:seed   добавить демо-входы и 11 экранов, если их ещё нет
 *
 * Существующие записи не трогаем. Пароль демо-входов совпадает с логином —
 * для продакшена задайте ADMIN_PASSWORD.
 */
import { getDb } from '../src/db'
import { screens, users } from '../src/db/schema'
import { hashPassword } from '../src/lib/password'
import type { Role } from '../src/lib/roles'

const DEMO_USERS: { login: string; name: string; role: Role }[] = [
  { login: 'admin', name: 'Администратор', role: 'admin' },
  { login: 'viewer', name: 'Наблюдатель', role: 'viewer' },
]

/*
  ID условные: репозиторий публичный, настоящие вносят через форму экрана.
  Координаты приблизительные, по району, — их тоже уточняют в форме.
*/
const SCREENS: [
  name: string,
  city: string,
  address: string,
  lat: number,
  lng: number,
][] = [
  ['Labzak', 'Ташкент', 'Юнусабадский район', 41.333, 69.27],
  ['Chirchiq', 'Чирчик', 'Центр', 41.469, 69.582],
  ['Qoraqamish Alo', 'Ташкент', 'Алмазарский район', 41.357, 69.215],
  ['Sayrab', 'Ташкент', 'Шайхантахурский район', 41.325, 69.235],
  ['Medgorodok', 'Ташкент', 'Яккасарайский район', 41.35, 69.18],
  ['Zenit', 'Ташкент', 'Мирабадский район', 41.298, 69.28],
  ['MegaPlanet', 'Ташкент', 'Чиланзарский район', 41.367, 69.29],
  ['Yangobod', 'Ташкент', 'Сергелийский район', 41.25, 69.33],
  ['Zangiota', 'Зангиата', '', 41.24, 69.15],
  ['Avtorinok', 'Ташкент', 'Сергелийский район', 41.22, 69.2],
  ['Sergeli', 'Ташкент', 'Сергелийский район', 41.228, 69.222],
]

async function main() {
  const db = getDb()
  for (const u of DEMO_USERS) {
    const password =
      u.login === 'admin' && process.env.ADMIN_PASSWORD
        ? process.env.ADMIN_PASSWORD
        : u.login
    const added = await db
      .insert(users)
      .values({ ...u, ...hashPassword(password) })
      .onConflictDoNothing()
      .returning({ login: users.login })
    console.log(added.length ? `Добавлен: ${u.login}` : `Уже есть: ${u.login}`)
  }

  // Только в пустую таблицу: ID могли сменить на настоящие, и повторный
  // запуск добавил бы те же экраны ещё раз.
  if (await db.$count(screens)) {
    console.log('Экраны уже есть, не трогаем')
    return
  }
  await db.insert(screens).values(
    SCREENS.map(([name, city, address, lat, lng], i) => ({
      name,
      code: `DEV-${String(i + 1).padStart(4, '0')}`,
      city,
      address,
      lat,
      lng,
      width: 312,
      height: 624,
      firmware: i % 2 ? '7.10.94.0' : '7.10.65.0',
    })),
  )
  console.log(`Добавлено экранов: ${SCREENS.length}`)
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e)
    process.exit(1)
  },
)
