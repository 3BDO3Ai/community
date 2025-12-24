'use client'

import Image from 'next/image'
import { useFormContext } from 'react-hook-form'
import {useCategories} from '@/hooks/landing/useCategories'
import {Button} from '@/components/ui/button'

export default function Step3Category({ onNext }: { onNext: () => void }) {
  const { data } = useCategories()
  const categories = data?.data?.categories || []

  const {
    setValue,
    watch,
    handleSubmit,
  } = useFormContext()

  const selectedCategoryId = watch('category_id')

  const selectCategory = (id: number) => {
    setValue('category_id', id, { shouldValidate: true })
    setValue('course_id', 0)
  }

  return (
    <form
      onSubmit={handleSubmit(() => onNext())}
      className="mb-20"
    >
      {/* Question */}
      <div className="text-center py-5 px-7 shadow bg-white rounded-[40px] w-full md:w-[40%] mx-auto">
        <p className="text-sm md:text-2xl font-bold text-blue-700">
          What is your primary goal for registering on Delving?
        </p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap md:flex-nowrap justify-center gap-5 p-5 my-10">
        {categories.map((cat: any) => {
          const active = cat.id === selectedCategoryId

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(cat.id)}
              className={`flex flex-col items-center justify-center gap-3
                rounded-3xl p-4 shadow-xl transition-all
                h-[124px] w-[100px] md:h-[217px] md:w-[187px]
                ${
                  active
                    ? 'border-2 border-orange-500 bg-orange-50'
                    : 'bg-white hover:border-orange-400 border'
                }
              `}
            >
              <Image
                src={cat.image}
                alt={cat.title}
                width={60}
                height={60}
              />
              <p className="text-sm md:text-lg font-medium text-center">
                {cat.title}
              </p>
            </button>
          )
        })}
      </div>

      {/* Fun animation */}
      <div className="relative w-fit mx-auto my-10 group">
        <Image
          src="/images/icons-v2/animateIcons/NormalAye.gif"
          alt="hint"
          width={180}
          height={180}
          className="absolute bottom-[-30px] left-1/2 -translate-x-1/2
            opacity-0 group-hover:opacity-100
            group-hover:translate-x-[-170px]
            transition-all duration-700 pointer-events-none"
        />
      </div>

      {/* Continue */}
      <div className="flex justify-center">
        <Button type="submit" disabled={!selectedCategoryId}>
          Continue
        </Button>
      </div>
    </form>
  )
}
