import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Clapperboard } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { ContentView } from '@/components/content/ContentView'
import { NewVideo } from '@/components/content/VideoForm'
import { EmptyState } from '@/components/ui/EmptyState'
import { ViewSwitch } from '@/components/ui/ListOrGrid'
import { Loader } from '@/components/ui/Loader'
import { requireSection } from '@/lib/auth'
import { advertiserOptions } from '@/lib/data/advertisers'
import { listScreens } from '@/lib/data/screens'
import { listVideos } from '@/lib/data/videos'
import { isEditor } from '@/lib/roles'

export const metadata: Metadata = { title: 'Контент' }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Контент"
        subtitle="Ролики брендов: что, когда и на каких экранах идёт."
      >
        <Suspense>
          <CreateAction />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<Loader />}>
        <Videos />
      </Suspense>
    </>
  )
}

async function load() {
  const user = await requireSection('/content')
  const canEdit = isEditor(user.role)
  const [rows, screens, brands] = await Promise.all([
    listVideos(),
    listScreens(),
    // Бренды нужны только форме — наблюдателю их не грузим.
    canEdit ? advertiserOptions() : [],
  ])
  return { rows, screens, brands, canEdit }
}

/** Чего не хватает: без экрана и бренда ролик не сохранить. */
const missingFor = ({ screens, brands }: Awaited<ReturnType<typeof load>>) =>
  !screens.some((s) => s.isActive)
    ? { href: '/screens', label: 'К экранам', what: 'экран' }
    : !brands.some((b) => b.status === 'active')
      ? { href: '/advertisers', label: 'К брендам', what: 'бренд' }
      : null

// Кнопка стоит в шапке и при пустом списке: из пустого состояния она исчезла
// бы после первого ролика, и фокусу было бы некуда вернуться.
async function CreateAction() {
  const data = await load()
  if (!data.canEdit) return null
  const missing = missingFor(data)
  if (!missing) return <NewVideo brands={data.brands} screens={data.screens} />
  // При пустом списке то же самое скажет пустое состояние.
  return (
    data.rows.length > 0 && (
      <p className="text-sm text-ink-muted">
        Для нового ролика нужен работающий {missing.what}.{' '}
        <MissingLink missing={missing} />
      </p>
    )
  )
}

type Missing = NonNullable<ReturnType<typeof missingFor>>

function MissingLink({ missing }: { missing: Missing }) {
  return (
    <Link
      href={missing.href}
      className="text-sm font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
    >
      {missing.label}
    </Link>
  )
}

async function Videos() {
  const data = await load()
  const { rows, screens, brands, canEdit } = data
  return (
    <div
      id="videos"
      tabIndex={-1}
      role="group"
      aria-label="Ролики"
      className="outline-none"
    >
      {rows.length === 0 ? (
        <NoVideos missing={canEdit ? missingFor(data) : null} />
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <ViewSwitch
              storageKey="content-grid"
              caption={`Роликов: ${rows.length}`}
            />
          </div>
          <ContentView
            rows={rows}
            screens={screens}
            brands={brands}
            canEdit={canEdit}
          />
        </>
      )}
    </div>
  )
}

function NoVideos({ missing }: { missing: Missing | null }) {
  return (
    <EmptyState
      icon={Clapperboard}
      title="Роликов пока нет"
      description={
        missing
          ? `Чтобы добавить ролик, сначала нужен работающий ${missing.what}.`
          : 'Здесь будут ролики брендов и экраны, на которых они идут.'
      }
      action={missing && <MissingLink missing={missing} />}
    />
  )
}
