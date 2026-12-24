import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  Clapperboard,
  ClipboardList,
  GitCompareArrows,
  LayoutDashboard,
  MonitorPlay,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import { OWNERS, ROLES, STAFF, type Role } from './roles'
import { HOME } from './routes'

export { HOME }

export interface NavItem {
  href: string
  label: string
  /** Пояснение раздела — подзаголовок страницы. */
  description: string
  icon: LucideIcon
  /** Кому раздел открыт, в том числе по прямой ссылке. */
  roles: readonly Role[]
  /** Кому он виден в меню; не задано — всем, кому открыт. */
  menu?: readonly Role[]
}

/** Публикации в соцсетях: работают по ссылке, в меню только у рекламодателя. */
const ADVERTISER_ONLY: readonly Role[] = ['advertiser']
const HIDDEN: readonly Role[] = []

export const NAV: NavItem[] = [
  {
    href: '/overview',
    label: 'Обзор',
    description: 'Сеть экранов одним взглядом',
    icon: LayoutDashboard,
    roles: STAFF,
  },
  {
    href: '/screens',
    label: 'Экраны',
    description: 'LED-экраны сети: список, карта и связь',
    icon: MonitorPlay,
    roles: STAFF,
  },
  {
    href: '/content',
    label: 'Контент',
    description: 'Ролики брендов и экраны, на которых они идут',
    icon: Clapperboard,
    roles: STAFF,
  },
  {
    href: '/analytics',
    label: 'Аналитика',
    description: 'Показы и время работы по экранам',
    icon: BarChart3,
    roles: STAFF,
  },
  {
    href: '/calendar',
    label: 'Календарь публикаций',
    description: 'Бронирование временных слотов',
    icon: CalendarDays,
    roles: ROLES,
    menu: ADVERTISER_ONLY,
  },
  {
    href: '/orders',
    label: 'Заказы и медиапланы',
    description: 'Публикации брендов: оплаты и статусы',
    icon: ClipboardList,
    roles: ROLES,
    menu: ADVERTISER_ONLY,
  },
  {
    href: '/facts',
    label: 'Стыковка публикаций',
    description: 'План публикаций и что вышло на самом деле',
    icon: GitCompareArrows,
    roles: STAFF,
    menu: HIDDEN,
  },
  {
    href: '/advertisers',
    label: 'Рекламодатели и бренды',
    description: 'Бренды, их договоры и реквизиты',
    icon: Building2,
    roles: STAFF,
    menu: HIDDEN,
  },
  {
    href: '/directory',
    label: 'Справочник',
    description: 'Форматы публикаций и их цвета в календаре',
    icon: BookOpen,
    roles: STAFF,
    menu: HIDDEN,
  },
  {
    href: '/staff',
    label: 'Настройки',
    description: 'Кто работает на площадке и что ему можно',
    icon: Settings,
    roles: OWNERS,
  },
]

/** Разделы меню для роли. */
export const navFor = (role: Role | undefined) =>
  NAV.filter((item) => !!role && (item.menu ?? item.roles).includes(role))

/** Куда попадает роль после входа: первый пункт её меню. */
export const homeFor = (role: Role | undefined) => navFor(role)[0]?.href ?? HOME

/** Номер раздела на «указателе»: 01, 02… */
export const sectionNo = (index: number) => String(index + 1).padStart(2, '0')
