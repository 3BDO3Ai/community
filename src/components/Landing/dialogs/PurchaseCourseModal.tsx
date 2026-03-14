'use client'

import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Lock, Star, Users } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from '@/i18n/routing'
import { cn } from '@/lib/utils'
import { useParams } from 'next/navigation'
import { useStudentWebCheckout } from '@/hooks/student/useStudentDashboard'
import { useAuth } from '@/hooks/auth/useAuth'
import { toast } from 'sonner'

export interface PurchaseCourseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  courseId: string
  courseTitle?: string
  courseImage?: string | null
  courseThumbnail?: string | null
  price?: number
  priceWithDiscount?: number
  instructorName?: string
  studentsCount?: number
  rate?: number
}

export function PurchaseCourseModal({
  open,
  onOpenChange,
  courseId,
  courseTitle,
  courseImage,
  courseThumbnail,
  price,
  priceWithDiscount,
  instructorName,
  studentsCount,
  rate,
}: PurchaseCourseModalProps) {
  const router = useRouter()
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? 'en'
  const { isAuthenticated } = useAuth()
  const { mutateAsync: generateWebCheckout, isPending: isGeneratingCheckout } = useStudentWebCheckout()

  const displayImage = courseThumbnail ?? courseImage
  const hasDiscount =
    priceWithDiscount !== undefined &&
    price !== undefined &&
    priceWithDiscount < price

  const displayPrice = priceWithDiscount ?? price
  const isFree = displayPrice === 0

  const handleStartPurchase = async () => {
    if (!isAuthenticated) {
      onOpenChange(false)
      router.push(`/${locale}/login` as Parameters<typeof router.push>[0])
      return
    }

    try {
      const checkout = await generateWebCheckout(undefined)
      if (checkout.checkout_url) {
        onOpenChange(false)
        window.location.href = checkout.checkout_url
        return
      }
    } catch {
      // Fall back to in-app checkout flow.
    }

    onOpenChange(false)
    router.push('/student/checkout' as Parameters<typeof router.push>[0])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl bg-white p-0 overflow-hidden">
        {/* Course image header */}
        {displayImage ? (
          <div className="relative w-full h-44 bg-slate-100 overflow-hidden">
            <Image
              src={displayImage}
              alt={courseTitle ?? 'Course'}
              fill
              className="object-cover"
            />
            {/* Lock overlay */}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="rounded-full bg-white/20 backdrop-blur-sm p-4 border-2 border-white/60">
                <Lock className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <Lock className="h-10 w-10 text-primary/50" />
          </div>
        )}

        <div className="p-6">
          <DialogHeader className="text-start space-y-1 mb-4">
            <DialogTitle className="text-lg font-semibold leading-snug">
              {courseTitle ?? 'Course Access Required'}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 leading-relaxed">
              You need to purchase this course to access the content. Unlock all
              lessons, topics, and interactive exercises.
            </DialogDescription>
          </DialogHeader>

          {/* Meta row */}
          {(rate !== undefined || studentsCount !== undefined || instructorName) && (
            <div className="flex flex-wrap gap-3 mb-5 text-sm text-slate-600">
              {rate !== undefined && (
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{rate.toFixed(1)}</span>
                </span>
              )}
              {studentsCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-slate-400" />
                  {studentsCount.toLocaleString()} students
                </span>
              )}
              {instructorName && (
                <span className="text-slate-400">by {instructorName}</span>
              )}
            </div>
          )}

          {/* Price + CTA */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              {isFree ? (
                <span className="text-2xl font-bold text-green-600">Free</span>
              ) : (
                <>
                  {hasDiscount && (
                    <span className="text-base text-slate-400 line-through">
                      ${price}
                    </span>
                  )}
                  <span
                    className={cn(
                      'text-2xl font-bold',
                      hasDiscount ? 'text-primary' : 'text-slate-900'
                    )}
                  >
                    {displayPrice !== undefined ? `$${displayPrice}` : ''}
                  </span>
                </>
              )}
            </div>

            <Button
              onClick={() => void handleStartPurchase()}
              disabled={isGeneratingCheckout}
              className="flex items-center gap-2 h-11 px-6 rounded-xl"
            >
              <ShoppingCart className="h-4 w-4" />
              {isGeneratingCheckout
                ? 'Processing...'
                : isFree
                  ? 'Enroll for Free'
                  : 'Purchase Course'}
            </Button>
          </div>

          <Button
            variant="ghost"
            className="mt-3 w-full text-slate-500 hover:text-slate-700 text-sm"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
