'use client'

import { useRef, useState } from 'react'
import { DatePicker } from '@/components/ui/DatePicker'
import { Field, Input } from '@/components/ui/Field'
import { FileDrop } from '@/components/ui/FileDrop'
import { SelectField } from '@/components/ui/SelectField'
import type { AdvertiserStatus } from '@/lib/advertisers'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import type { FormState } from '@/lib/forms'
import { readVideoMeta } from '@/lib/videoMeta'
import {
  MAX_DURATION,
  VIDEO_CATEGORIES,
  formatSeconds,
  mismatched,
  shortList,
} from '@/lib/videos'
import { todayTashkent } from '@/lib/week'
import { ScreenPicker } from './ScreenPicker'

export interface BrandOption {
  id: string
  name: string
  legalName: string
  status: AdvertiserStatus
}

/** Поля ролика — для добавления и правки. */
export function VideoFields({
  state: { errors },
  initial,
  brands,
  screens,
  screenIds = [],
}: {
  state: FormState
  initial?: VideoRow
  brands: BrandOption[]
  screens: ScreenRow[]
  /** Экраны, отмеченные в списке ещё до формы. */
  screenIds?: string[]
}) {
  const [picked, setPicked] = useState(initial?.screenIds ?? screenIds)
  // Версия на момент открытия: список под формой может обновиться.
  const [version] = useState(() => initial?.updatedAt.toISOString())
  const [frame, setFrame] = useState({
    width: initial?.width ?? null,
    height: initial?.height ?? null,
  })
  const [duration, setDuration] = useState(String(initial?.duration ?? ''))
  // Введённое руками файлом не затираем, только подсказываем расхождение.
  // Ref, а не состояние: введут и во время загрузки, когда readFile уже ждёт.
  const typed = useRef(false)
  // Файл выбран, а длительность из него не прочиталась.
  const [unreadable, setUnreadable] = useState(false)
  // Поля, исправленные после ответа с ошибками: под ними ошибку снимаем,
  // иначе она закрыла бы предупреждения о самом файле.
  const [fixed, setFixed] = useState({ errors, keys: [] as string[] })
  const errorOf = (key: string) =>
    fixed.errors === errors && fixed.keys.includes(key)
      ? undefined
      : errors?.[key]
  const fix = (key: string) =>
    setFixed((f) => {
      const keys = f.errors === errors ? f.keys : []
      return keys.includes(key) ? f : { errors, keys: [...keys, key] }
    })
  const [fileSeconds, setFileSeconds] = useState<number | null>(null)

  // Отключённые бренд и экран остаются только у ролика, где уже стоят.
  const brandOptions = brands.filter(
    (b) => b.status === 'active' || b.id === initial?.advertiserId,
  )
  const screenOptions = screens.filter(
    (s) => s.state !== 'disabled' || initial?.screenIds.includes(s.id),
  )
  const wrongRatio = mismatched(
    frame,
    screenOptions.filter((s) => picked.includes(s.id)),
  )

  const readFile = async (file: File | null) => {
    const meta = file && (await readVideoMeta(file))
    setFrame({ width: meta?.width ?? null, height: meta?.height ?? null })
    setFileSeconds(meta?.seconds ?? null)
    setUnreadable(file !== null && !meta)
    // И пустое значение тоже: длительность прежнего файла новому не подходит.
    if (!typed.current) {
      setDuration(meta ? String(meta.seconds) : '')
      if (meta) fix('duration')
    }
    if (file) fix('file')
  }

  return (
    <>
      {initial && (
        <>
          <input type="hidden" name="id" value={initial.id} />
          <input type="hidden" name="version" value={version} />
        </>
      )}
      <input type="hidden" name="width" value={frame.width ?? ''} />
      <input type="hidden" name="height" value={frame.height ?? ''} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Название ролика" required error={errorOf('name')}>
          <Input
            name="name"
            defaultValue={initial?.name}
            placeholder="Coca-Cola — New Taste 2027"
            onChange={() => fix('name')}
            maxLength={200}
            autoComplete="off"
          />
        </Field>

        <Field
          label="Бренд"
          required
          hint={
            <>
              Нет нужного?{' '}
              <a
                href="/advertisers"
                target="_blank"
                rel="noopener"
                className="font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
              >
                Добавьте бренд
              </a>{' '}
              и обновите страницу.
            </>
          }
          error={errorOf('advertiserId')}
        >
          <SelectField
            name="advertiserId"
            onChange={() => fix('advertiserId')}
            defaultValue={initial?.advertiserId}
            placeholder="Выберите бренд"
            options={brandOptions.map((b) => ({
              value: b.id,
              label: b.name,
              hint: b.legalName || undefined,
            }))}
          />
        </Field>
      </div>

      <Field label="Экраны" required error={errorOf('screenIds')}>
        <ScreenPicker
          name="screenIds"
          screens={screenOptions}
          value={picked}
          onChange={(ids) => {
            setPicked(ids)
            if (ids.length) fix('screenIds')
          }}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-[1.2fr_1.2fr_1fr]">
        <Field label="Категория" required error={errorOf('category')}>
          <SelectField
            name="category"
            onChange={() => fix('category')}
            defaultValue={initial?.category}
            placeholder="Выберите категорию"
            options={Object.entries(VIDEO_CATEGORIES).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </Field>

        <Field
          label="Дата размещения"
          required
          error={errorOf('placementDate')}
        >
          <DatePicker
            name="placementDate"
            onChange={() => fix('placementDate')}
            defaultValue={initial?.placementDate ?? todayTashkent()}
          />
        </Field>
        <Field
          label="Длительность, сек"
          required
          hint={
            unreadable
              ? 'Из файла прочитать не вышло — введите сами.'
              : 'Подставим из файла.'
          }
          warning={
            fileSeconds !== null &&
            duration !== '' &&
            Number(duration) !== fileSeconds &&
            `В файле ${formatSeconds(fileSeconds)}`
          }
          error={errorOf('duration')}
        >
          <Input
            name="duration"
            inputMode="numeric"
            value={duration}
            onChange={(e) => {
              setDuration(e.target.value)
              typed.current = e.target.value !== ''
              fix('duration')
            }}
            placeholder="15"
            maxLength={String(MAX_DURATION).length}
            autoComplete="off"
          />
        </Field>
      </div>

      <Field
        group
        label="Видео"
        required
        warning={
          wrongRatio.length > 0 &&
          `Кадр ${frame.width} × ${frame.height} не совпадает по пропорциям с экранами: ${shortList(
            wrongRatio.map((s) => `${s.name} (${s.width} × ${s.height})`),
          )}. Сохранить можно.`
        }
        error={errorOf('file')}
      >
        <FileDrop
          name="file"
          folder="videos"
          accept="video/mp4,video/quicktime"
          hint="MP4 или MOV — до 200 МБ"
          defaultValue={initial?.file}
          onPicked={readFile}
        />
      </Field>
    </>
  )
}
