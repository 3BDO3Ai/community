'use client'

import { useTranslations } from 'next-intl'
import LocaleSwitcher from '@/components/shared/LocaleSwitcher'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  const t = useTranslations('login')

  return (
    <div className="p-8 space-y-4">
      <LocaleSwitcher />
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {/* <button className="px-4 py-2 bg-black text-white rounded">
        {t('submit')}
      </button> */}
      <Button variant={"default"}>{t('submit')}</Button>
    </div>
  )
}
