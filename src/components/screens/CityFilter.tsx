'use client'

import { SelectField } from '@/components/ui/SelectField'

/** «Все» в фильтрах раздела. */
export const ALL = 'all'

/** Город сети — общий фильтр списка и карты. */
export function CityFilter({
  cities,
  value,
  onChange,
}: {
  cities: string[]
  value: string
  onChange: (city: string) => void
}) {
  return (
    <SelectField
      name="cityFilter"
      label="Город"
      value={value}
      onChange={onChange}
      options={[
        { value: ALL, label: 'Все города' },
        ...cities.map((c) => ({ value: c, label: c })),
      ]}
    />
  )
}
