'use client'

import { useId } from 'react'
import { Field, Input } from '@/components/ui/Field'
import type { ScreenRow } from '@/lib/data/screens'
import type { FormState } from '@/lib/forms'
import { formatCoordinates } from '@/lib/screens'

/** Поля экрана — для добавления и правки. */
export function ScreenFields({
  state: { errors },
  initial,
  cities,
}: {
  state: FormState
  initial?: ScreenRow
  /** Уже введённые города — подсказки, чтобы не плодить варианты написания. */
  cities: string[]
}) {
  const listId = useId()
  return (
    <>
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <Field label="Название" required error={errors?.name}>
        <Input
          name="name"
          defaultValue={initial?.name}
          placeholder="Labzak"
          maxLength={120}
        />
      </Field>

      <Field
        label="ID устройства"
        required
        hint="Как в облаке управления экранами."
        error={errors?.code}
      >
        <Input
          name="code"
          defaultValue={initial?.code}
          placeholder="DEV-0001"
          maxLength={40}
          autoComplete="off"
          className="font-mono uppercase placeholder:normal-case"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Город" error={errors?.city}>
          <Input
            name="city"
            list={listId}
            defaultValue={initial?.city}
            placeholder="Ташкент"
            maxLength={80}
          />
          <datalist id={listId}>
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field label="Адрес" error={errors?.address}>
          <Input
            name="address"
            defaultValue={initial?.address}
            maxLength={300}
          />
        </Field>
      </div>

      <Field
        label="Координаты"
        hint="Широта и долгота, как в Google Картах: 41.3111, 69.2797. Без них экрана не будет на карте."
        error={errors?.coordinates}
      >
        <Input
          name="coordinates"
          defaultValue={initial && formatCoordinates(initial)}
          autoComplete="off"
          maxLength={80}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Ширина, px" required error={errors?.width}>
          <Input
            name="width"
            inputMode="numeric"
            defaultValue={initial?.width}
            placeholder="312"
            maxLength={5}
          />
        </Field>
        <Field label="Высота, px" required error={errors?.height}>
          <Input
            name="height"
            inputMode="numeric"
            defaultValue={initial?.height}
            placeholder="624"
            maxLength={5}
          />
        </Field>
        <Field label="Прошивка" error={errors?.firmware}>
          <Input
            name="firmware"
            defaultValue={initial?.firmware}
            autoComplete="off"
            maxLength={40}
          />
        </Field>
      </div>

      {initial && (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={initial.isActive}
            className="mt-0.5 h-4 w-4 accent-[var(--color-indigo-500)]"
          />
          <span>
            <span className="block text-sm font-semibold text-ink">
              Экран работает
            </span>
            <span className="block text-xs text-ink-muted">
              Отключённый экран остаётся в списке, но не входит в итоги сети.
            </span>
          </span>
        </label>
      )}
    </>
  )
}
