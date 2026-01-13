'use client'

import { FormProvider } from 'react-hook-form'
import { useSignupForm } from '@/hooks/customized/useSignupForm'
import { useSignupSteps } from '@/hooks/customized/useSignupSteps'

import Step1Account from './Steps/Step1Account'
import Step2Survey from './Steps/Step2Survey'
import Step3Category from './Steps/Step3Category'
import Step4Courses from './Steps/Step4Courses'
import Stepper from '@/components/ui/stepper'

type StepComponent = React.ComponentType<{ onNext: () => void }>

const STEPS: StepComponent[] = [
  Step1Account,
  Step2Survey,
  Step3Category,
  // Step4Courses requires additional props, handled separately
]

export default function SignupContainer() {
  const form = useSignupForm()
  const { step, next } = useSignupSteps(STEPS.length + 1)
  const formData = form.watch()
  const surveyAnswers = form.watch('answers') || null

  // Handle Step4Courses separately since it needs different props
  if (step === 3) {
    return (
      <FormProvider {...form}>
        <section className="min-h-screen flex flex-col items-center py-10 gap-8">
          <Stepper current={step} total={STEPS.length + 1} />
          <Step4Courses formData={formData} surveyAnswers={surveyAnswers} />
        </section>
      </FormProvider>
    )
  }

  const CurrentStep = STEPS[step]

  return (
    <FormProvider {...form}>
      <section className="min-h-screen flex flex-col items-center py-10 gap-8">
        <Stepper current={step} total={STEPS.length + 1} />
        <CurrentStep onNext={next} />
      </section>
    </FormProvider>
  )
}
