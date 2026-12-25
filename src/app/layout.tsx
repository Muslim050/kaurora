import type { Metadata } from 'next'
import { ToastProvider } from '@/components/ui/Toast'
import { ConfirmProvider } from '@/components/ui/Confirm'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Kaurora', template: '%s · Kaurora' },
  description:
    'Kaurora — управление сетью LED-экранов: экраны, ролики, показы и отчёты.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru">
      <body>
        <ToastProvider>
          <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
