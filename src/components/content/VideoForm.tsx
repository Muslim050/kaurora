'use client'

import { Clapperboard, Pencil } from 'lucide-react'
import { createVideo, updateVideo } from '@/app/actions/videos'
import { CreateDrawer, FormDrawer } from '@/components/forms/CreateDrawer'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { VideoFields, type BrandOption } from './VideoFields'

interface Options {
  brands: BrandOption[]
  screens: ScreenRow[]
}

interface Drawer {
  open: boolean
  onClose: () => void
  round: number
}

const CREATE = {
  title: 'Добавить видео',
  description: 'Ролик бренда и экраны, на которых он пойдёт.',
  icon: Clapperboard,
  submitLabel: 'Добавить видео',
  dialog: true,
}

export function NewVideo(options: Options) {
  return (
    <CreateDrawer {...CREATE} label="Добавить видео" action={createVideo}>
      {(state) => <VideoFields state={state} {...options} />}
    </CreateDrawer>
  )
}

/** Новое видео на экраны, отмеченные в списке; открытием управляет список. */
export function NewVideoDrawer({
  brands,
  screens,
  screenIds,
  onSaved,
  ...drawer
}: Options & Drawer & { screenIds: string[]; onSaved: () => void }) {
  return (
    <FormDrawer
      {...CREATE}
      {...drawer}
      action={async (prev, fd) => {
        const result = await createVideo(prev, fd)
        if (result.ok) onSaved()
        return result
      }}
    >
      {(state) => (
        <VideoFields
          state={state}
          brands={brands}
          screens={screens}
          screenIds={screenIds}
        />
      )}
    </FormDrawer>
  )
}

/** Панель правки ролика, открытием управляет список. */
export function EditVideoDrawer({
  video,
  brands,
  screens,
  ...drawer
}: Options & Drawer & { video: VideoRow }) {
  return (
    <FormDrawer
      {...drawer}
      dialog
      title="Изменить видео"
      description={video.name}
      icon={Pencil}
      action={updateVideo}
      submitLabel="Сохранить"
    >
      {(state) => (
        <VideoFields
          state={state}
          initial={video}
          brands={brands}
          screens={screens}
        />
      )}
    </FormDrawer>
  )
}
