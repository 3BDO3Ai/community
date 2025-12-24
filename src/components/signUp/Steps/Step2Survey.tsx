'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { useFormContext } from 'react-hook-form'
import { useSurveyQuery } from '@/hooks/landing/useSurvey'
import {Button} from '@/components/ui/button'
import { useTranslations } from 'next-intl'

export default function Step2Survey({ onNext }: { onNext: () => void }) {
  const t = useTranslations('common')
  const { data } = useSurveyQuery()

  const {
    setValue,
    watch,
    handleSubmit,
  } = useFormContext()

  const questions: any[] = data?.data?.data || []
  const answers = watch('answers') || []

  // helper: check selected
  const isSelected = (surveyId: number, answerId: number) =>
    answers.some(
      (a: any) => a.survey_id === surveyId && a.answer_id === answerId
    )

  // select answer
  const selectAnswer = (surveyId: number, answerId: number) => {
    const filtered = answers.filter((a: any) => a.survey_id !== surveyId)
    setValue('answers', [...filtered, { survey_id: surveyId, answer_id: answerId }], {
      shouldValidate: true,
    })
  }

  const canContinue = answers.length === questions.length

  return (
    <form
      onSubmit={handleSubmit(() => onNext())}
      className="mx-auto w-full max-w-[1200px] px-4"
    >
      {questions.map((question) => (
        <div key={question.id} className="mb-12">
          {/* Question title */}
          <div className="text-center py-4 px-6 bg-white rounded-full shadow mb-6">
            <p className="text-sm md:text-xl font-bold text-blue-700">
              {question.title}
            </p>
          </div>

          {/* Answers */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {question.answers?.map((answer: any) => {
              const active = isSelected(question.id, answer.id)

              return (
                <button
                  type="button"
                  key={answer.id}
                  onClick={() => selectAnswer(question.id, answer.id)}
                  className={`rounded-2xl p-4 transition border text-center
                    ${
                      active
                        ? 'border-orange-500 bg-orange-50 shadow'
                        : 'bg-white border-gray-200 hover:border-orange-400 hover:shadow-md'
                    }
                  `}
                >
                  <div className="flex flex-col items-center gap-4">
                    {answer.image && (
                      <div className="relative w-full h-[160px] rounded-xl overflow-hidden">
                        <Image
                          src={answer.image}
                          alt={answer.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <p className="font-medium text-base">{answer.title}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Continue */}
      <div className="flex justify-center mb-12">
        <Button type="submit" disabled={!canContinue}>
          {t('continue')}
        </Button>
      </div>
    </form>
  )
}
