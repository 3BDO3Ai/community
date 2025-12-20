'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { useRouter } from '@/i18n/routing'

export function LoginDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()

  const handleLogin = () => {
    onOpenChange(false)
    router.push('/login')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-2xl bg-white">
        <DialogHeader className="items-center text-center">
          <Image src="/images/logo.png" alt="logo" width={120} height={120} />
          <DialogTitle className="mt-4">
            Delve into Engineering
          </DialogTitle>
        </DialogHeader>

        <Button
          onClick={handleLogin}
          className="mt-6 h-12 w-full rounded-full"
        >
          Login with Email
        </Button>
      </DialogContent>
    </Dialog>
  )
}
