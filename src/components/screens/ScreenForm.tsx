'use client'

import { MonitorPlay, Pencil } from 'lucide-react'
import { createScreen, updateScreen } from '@/app/actions/screens'
import { CreateDrawer, FormDrawer } from '@/components/forms/CreateDrawer'
import type { ScreenRow } from '@/lib/data/screens'
import { ScreenFields } from './ScreenFields'

export function NewScreen({ cities }: { cities: string[] }) {
  return (
    <CreateDrawer
      label="Добавить экран"
      title="Новый экран"
      description="Название, ID устройства, место и разрешение."
      icon={MonitorPlay}
      action={createScreen}
      submitLabel="Добавить экран"
    >
      {(state) => <ScreenFields state={state} cities={cities} />}
    </CreateDrawer>
  )
}

/** Панель правки экрана, открытием управляет список. */
export function EditScreenDrawer({
  screen,
  cities,
  ...drawer
}: {
  screen: ScreenRow
  cities: string[]
  open: boolean
  onClose: () => void
  round: number
}) {
  return (
    <FormDrawer
      {...drawer}
      title="Изменить экран"
      description={screen.name}
      icon={Pencil}
      action={updateScreen}
      submitLabel="Сохранить"
    >
      {(state) => (
        <ScreenFields state={state} initial={screen} cities={cities} />
      )}
    </FormDrawer>
  )
}
