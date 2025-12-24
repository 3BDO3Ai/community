'use client'

import { FormProvider } from 'react-hook-form'
import { useSignupForm } from '@/hooks/customized/useSignupForm'
import { useSignupSteps } from '@/hooks/customized/useSignupSteps'

import Step1Account from './Steps/Step1Account'
import Step2Survey from './Steps/Step2Survey'
import Step3Category from './Steps/Step3Category'
import Step4Courses from './Steps/Step4Courses'
import Stepper from '@/components/ui/stepper'

const STEPS = [
  Step1Account,
  Step2Survey,
  Step3Category,
  Step4Courses,
]

export default function SignupContainer() {
  const form = useSignupForm()
  const { step, next } = useSignupSteps(STEPS.length)

  const CurrentStep = STEPS[step]

  return (
    <FormProvider {...form}>
      <section className="min-h-screen flex flex-col items-center py-10 gap-8">
        <Stepper current={step} total={STEPS.length} />
        <CurrentStep onNext={next} />
      </section>
    </FormProvider>
  )
}
